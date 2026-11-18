import 'server-only';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Context, Database, Campaign, Deliverable, Resource, Workspace } from '@/domain/model';
import { quotas } from '@/domain/model';
import {
  AppError,
  assertRole,
  canCampaign,
  checkTransition,
  findEntity,
  parseResource,
  type Command,
} from '@/domain/rules';

export function context(db: Database, userId: string, orgId?: string): Context {
  const m = db.organization_members.find(
    (m) => m.user_id === userId && m.status === 'active' && (!orgId || m.organization_id === orgId),
  );
  if (!m) throw new AppError('Organização não encontrada.', 404);
  return { user_id: userId, organization_id: m.organization_id, role: m.role };
}
export function snapshot(db: Database, ctx: Context): Workspace {
  const org = db.organizations.find((o) => o.id === ctx.organization_id)!;
  const user = db.users.find((u) => u.id === ctx.user_id)!;
  const campaigns = db.campaigns.filter((c) => canCampaign(ctx, c));
  const ids = new Set(campaigns.map((c) => c.id));
  const deliverables = db.deliverables.filter(
    (d) => d.organization_id === org.id && ids.has(d.campaign_id),
  );
  const deliveryIds = new Set(deliverables.map((d) => d.id));
  return {
    organization: org,
    organizations: db.organizations.filter((o) =>
      db.organization_members.some(
        (m) => m.organization_id === o.id && m.user_id === user.id && m.status === 'active',
      ),
    ),
    role: ctx.role,
    user: { id: user.id, name: user.name },
    demo: true,
    members: db.organization_members.filter(
      (m) => m.organization_id === org.id && (ctx.role !== 'member' || m.user_id === user.id),
    ),
    brands: db.brands.filter((b) => b.organization_id === org.id),
    creators: db.creators.filter((c) => c.organization_id === org.id),
    campaigns,
    deliverables,
    subscriptions:
      ctx.role === 'member' ? [] : db.subscriptions.filter((s) => s.organization_id === org.id),
    audit_logs: db.audit_logs.filter(
      (a) =>
        a.organization_id === org.id &&
        (ctx.role !== 'member' || ids.has(a.entity_id) || deliveryIds.has(a.entity_id)),
    ),
    comments: db.comments.filter(
      (c) => c.organization_id === org.id && deliveryIds.has(c.deliverable_id),
    ),
  };
}
export function execute(db: Database, ctx: Context, command: Command) {
  const { action, resource, id, data } = command;
  const now = new Date().toISOString();
  const base = {
    id: id ?? randomUUID(),
    organization_id: ctx.organization_id,
    created_at: now,
    updated_at: now,
  };
  let entityId = base.id;
  let entityType: string = resource ?? action;
  if (action === 'organization') {
    assertRole(ctx, ['owner', 'admin']);
    const { name } = z
      .object({ name: z.string().trim().min(2).max(120) })
      .strict()
      .parse(data);
    db.organizations.find((o) => o.id === ctx.organization_id)!.name = name;
    entityId = ctx.organization_id;
  } else if (action === 'billing') {
    assertRole(ctx, ['owner']);
    const { plan } = z
      .object({ plan: z.enum(['studio', 'agency']) })
      .strict()
      .parse(data);
    let sub = db.subscriptions.find((s) => s.organization_id === ctx.organization_id);
    if (!sub) {
      sub = { ...base, plan, status: 'trialing', external_subscription_id: null, period_end: null };
      db.subscriptions.push(sub);
    }
    sub.plan = plan;
    sub.updated_at = now;
    entityId = sub.id;
  } else if (action === 'member') {
    assertRole(ctx, ['owner', 'admin']);
    const input = z
      .object({ role: z.enum(['admin', 'member']), status: z.enum(['active', 'inactive']) })
      .strict()
      .parse(data);
    const member = db.organization_members.find(
      (m) => m.id === id && m.organization_id === ctx.organization_id,
    );
    if (!member) throw new AppError('Membro não encontrado.', 404);
    if (member.role === 'owner' || member.user_id === ctx.user_id)
      throw new AppError('Essa alteração não é permitida.', 403);
    const sub = db.subscriptions.find((s) => s.organization_id === ctx.organization_id);
    if (
      member.status === 'inactive' &&
      input.status === 'active' &&
      db.organization_members.filter(
        (m) => m.organization_id === ctx.organization_id && m.status === 'active',
      ).length >= quotas[sub?.plan ?? 'studio'].members
    )
      throw new AppError('Limite de membros atingido.', 409);
    Object.assign(member, input);
    entityId = member.id;
  } else if (action === 'comment') {
    if (!id) throw new AppError('Entrega necessária.');
    findEntity(db, ctx, 'deliverables', id);
    const { body } = z
      .object({ body: z.string().trim().min(1).max(2000) })
      .strict()
      .parse(data);
    db.comments.push({
      ...base,
      id: randomUUID(),
      deliverable_id: id,
      actor_user_id: ctx.user_id,
      body,
    });
    entityId = id;
    entityType = 'deliverables';
  } else {
    if (!resource) throw new AppError('Recurso necessário.');
    const existing = id ? findEntity(db, ctx, resource, id) : undefined;
    if (resource === 'brands' || resource === 'creators') assertRole(ctx, ['owner', 'admin']);
    const sub = db.subscriptions.find((s) => s.organization_id === ctx.organization_id);
    if (
      sub &&
      (['cancelled', 'past_due', 'paused'].includes(sub.status) ||
        (sub.period_end && Date.parse(sub.period_end) < Date.now()))
    )
      throw new AppError('Assinatura indisponível para novas alterações.', 403);
    if (action === 'archive') {
      if (!existing || !['brands', 'creators'].includes(resource))
        throw new AppError('Arquivamento indisponível.');
      Object.assign(existing, { status: 'archived', updated_at: now });
    } else {
      const values = parseResource(resource, data);
      if (
        resource === 'creators' &&
        'status' in values &&
        values.status === 'active' &&
        (!existing || existing.status === 'archived') &&
        db.creators.filter(
          (c) => c.organization_id === ctx.organization_id && c.status === 'active',
        ).length >= quotas[sub?.plan ?? 'studio'].creators
      )
        throw new AppError('Limite de criadores atingido. Revise seu plano.', 409);
      if (resource === 'campaigns') {
        const c = values as Omit<
          Campaign,
          'id' | 'organization_id' | 'created_at' | 'updated_at' | 'created_by'
        >;
        if (!existing) {
          assertRole(ctx, ['owner', 'admin']);
          if (
            db.campaigns.filter(
              (v) =>
                v.organization_id === ctx.organization_id &&
                !['completed', 'cancelled'].includes(v.status),
            ).length >= quotas[sub?.plan ?? 'studio'].campaigns
          )
            throw new AppError('Limite de campanhas atingido.', 409);
          if (c.status !== 'draft') throw new AppError('Novas campanhas começam em rascunho.');
        }
        if (ctx.role === 'member' && c.assignee_id !== ctx.user_id)
          throw new AppError('Sem permissão para transferir a campanha.', 403);
        const brand = findEntity(db, ctx, 'brands', c.brand_id);
        if (
          brand.status !== 'active' &&
          (!existing || (existing as Campaign).brand_id !== c.brand_id)
        )
          throw new AppError('Selecione uma marca ativa.');
        for (const creatorId of c.creator_ids) {
          const creator = findEntity(db, ctx, 'creators', creatorId);
          if (
            creator.status !== 'active' &&
            (!existing || !(existing as Campaign).creator_ids.includes(creatorId))
          )
            throw new AppError('Selecione criadores ativos.');
        }
        if (
          !db.organization_members.some(
            (m) =>
              m.user_id === c.assignee_id &&
              m.organization_id === ctx.organization_id &&
              m.status === 'active',
          )
        )
          throw new AppError('Responsável inválido.');
        if (existing) {
          checkTransition(resource, existing.status, c.status);
          const linked = db.deliverables.filter((d) => d.campaign_id === id);
          if (linked.some((d) => !c.creator_ids.includes(d.creator_id)))
            throw new AppError('Há entregas vinculadas ao criador removido.');
          if (
            c.status === 'completed' &&
            linked.some((d) => !['approved', 'published', 'cancelled'].includes(d.status))
          )
            throw new AppError(
              'Conclua ou dispense todas as entregas antes de concluir a campanha.',
            );
        }
        if (
          db.deliverables.some(
            (d) =>
              d.campaign_id === id &&
              Date.parse(d.due_at) > Date.parse(`${c.due_date}T23:59:59-03:00`),
          )
        )
          throw new AppError('O prazo da campanha não pode ser anterior às entregas existentes.');
      }
      if (resource === 'deliverables') {
        const d = values as Omit<Deliverable, keyof typeof base>;
        const campaign = findEntity(db, ctx, 'campaigns', d.campaign_id) as Campaign;
        findEntity(db, ctx, 'creators', d.creator_id);
        if (!campaign.creator_ids.includes(d.creator_id))
          throw new AppError('O criador precisa estar vinculado à campanha.');
        if (['completed', 'cancelled'].includes(campaign.status))
          throw new AppError('Campanha encerrada.');
        if (!existing && d.status !== 'todo')
          throw new AppError('Novas entregas começam em A fazer.');
        if (existing) {
          if ((existing as Deliverable).campaign_id !== d.campaign_id)
            throw new AppError('A campanha da entrega não pode mudar.');
          checkTransition(resource, existing.status, d.status);
        }
        if (['submitted', 'approved', 'published'].includes(d.status) && !d.submission_url)
          throw new AppError('Informe o link do conteúdo antes de enviar para revisão.');
        if (
          new Date(d.due_at).getTime() > new Date(`${campaign.due_date}T23:59:59-03:00`).getTime()
        )
          throw new AppError('O prazo da entrega deve estar dentro do prazo da campanha.');
      }
      if (existing) Object.assign(existing, values, { updated_at: now });
      else {
        const target = db[resource] as Array<Database[Resource][number]>;
        target.push({
          ...base,
          ...values,
          ...(resource === 'campaigns' ? { created_by: ctx.user_id } : {}),
        } as Database[Resource][number]);
      }
    }
  }
  db.audit_logs.push({
    ...base,
    id: randomUUID(),
    actor_user_id: ctx.user_id,
    action,
    entity_type: entityType,
    entity_id: entityId,
    summary: {
      save: 'Registro salvo',
      archive: 'Registro arquivado',
      comment: 'Comentário adicionado',
      organization: 'Organização atualizada',
      billing: 'Plano demonstrativo alterado',
      member: 'Permissão de membro atualizada',
    }[action],
  });
  return entityId;
}
