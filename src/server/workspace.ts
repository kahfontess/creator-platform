import 'server-only';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { AppError, assertRole, parseResource, type Command } from '@/domain/rules';
import type { Campaign, Member, Organization, Workspace } from '@/domain/model';
import { isDemo } from './config';
import { requireUser } from './auth';
import { transact } from './repositories/demo-store';
import { context, execute, snapshot } from './repositories/demo-workspace';
import { supabaseServer } from '@/lib/supabase/server';

export async function getWorkspace(): Promise<Workspace> {
  const user = await requireUser();
  const orgId = (await cookies()).get('cp_org')?.value;
  if (isDemo()) return transact((db) => snapshot(db, context(db, user.id, orgId)));
  const client = await supabaseServer();
  const { data: memberships, error } = await client
    .from('organization_members')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active');
  if (error) throw new AppError('Não foi possível carregar as organizações.', 503);
  const all = (memberships ?? []) as Member[];
  const member = orgId ? all.find((m) => m.organization_id === orgId) : all[0];
  if (!member) throw new AppError('Organização não encontrada.', 404);
  const { data: orgs } = await client
    .from('organizations')
    .select('*')
    .in(
      'id',
      all.map((m) => m.organization_id),
    );
  const organizations = (orgs ?? []) as Organization[];
  const organization = organizations.find((o) => o.id === member.organization_id);
  if (!organization) throw new AppError('Organização não encontrada.', 404);
  const names = [
    'brands',
    'creators',
    'campaigns',
    'deliverables',
    'audit_logs',
    'comments',
    'subscriptions',
    'organization_members',
    'campaign_creators',
  ] as const;
  const values = await Promise.all(
    names.map(async (name) => {
      const result = await client.from(name).select('*').eq('organization_id', organization.id);
      if (result.error) throw new AppError('Não foi possível carregar o espaço.', 503);
      return [name, result.data] as const;
    }),
  );
  const tables = Object.fromEntries(values);
  const campaigns = (tables.campaigns as Campaign[]).map((c) => ({
    ...c,
    creator_ids: (tables.campaign_creators as { campaign_id: string; creator_id: string }[])
      .filter((l) => l.campaign_id === c.id)
      .map((l) => l.creator_id),
  }));
  return {
    ...tables,
    campaigns,
    organization,
    organizations,
    members: tables.organization_members,
    user,
    demo: false,
    role: member.role,
  } as Workspace;
}
export async function runCommand(command: Command) {
  const user = await requireUser();
  const orgId = (await cookies()).get('cp_org')?.value;
  if (isDemo()) return transact((db) => execute(db, context(db, user.id, orgId), command));
  const ws = await getWorkspace();
  if (command.action === 'billing')
    throw new AppError('Cobrança sandbox ainda não configurada. Nenhuma cobrança realizada.', 503);
  if (command.action === 'save') {
    if (!command.resource) throw new AppError('Recurso necessário.');
    parseResource(command.resource, command.data);
  }
  if (
    ['organization', 'member'].includes(command.action) ||
    ['brands', 'creators'].includes(command.resource ?? '')
  )
    assertRole({ user_id: user.id, organization_id: ws.organization.id, role: ws.role }, [
      'owner',
      'admin',
    ]);
  const client = await supabaseServer();
  const { data, error } = await client.rpc('workspace_command', {
    p_org: ws.organization.id,
    p_command: command,
  });
  if (error)
    throw new AppError(
      ['42501', 'PGRST116'].includes(error.code)
        ? 'Ação não permitida ou registro não encontrado.'
        : 'Não foi possível salvar. Confira os campos, vínculos e limites.',
      error.code === '42501' ? 403 : 400,
    );
  return data as string;
}
export async function createOrganization(input: unknown) {
  const { name } = z
    .object({ name: z.string().trim().min(2).max(120) })
    .strict()
    .parse(input);
  const user = await requireUser();
  if (isDemo())
    return transact((db) => {
      if (
        db.organization_members.filter((m) => m.user_id === user.id && m.role === 'owner').length >=
        5
      )
        throw new AppError('Limite de organizações da demonstração atingido.', 409);
      const id = randomUUID(),
        now = new Date().toISOString();
      db.organizations.push({ id, name, slug: `org-${id}`, owner_id: user.id, created_at: now });
      db.organization_members.push({
        id: randomUUID(),
        organization_id: id,
        user_id: user.id,
        role: 'owner',
        status: 'active',
      });
      db.subscriptions.push({
        id: randomUUID(),
        organization_id: id,
        plan: 'studio',
        status: 'trialing',
        external_subscription_id: null,
        period_end: new Date(Date.now() + 30 * 86400000).toISOString(),
        created_at: now,
        updated_at: now,
      });
      return id;
    });
  const client = await supabaseServer();
  const { data, error } = await client.rpc('create_organization', { p_name: name });
  if (error) throw new AppError('Não foi possível criar a organização.', 400);
  return data as string;
}
