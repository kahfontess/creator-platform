import { z } from 'zod';
import type { Campaign, Context, Database, Deliverable, Resource } from './model';

export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function assertRole(ctx: Context, roles: Context['role'][]) {
  if (!roles.includes(ctx.role)) throw new AppError('Você não tem permissão para esta ação.', 403);
}
export const idSchema = z.uuid();
const text = z.string().trim().min(2, 'Informe pelo menos 2 caracteres.').max(160);
const email = z.union([z.email(), z.literal('')]).default('');
const date = z.iso.date();
export const brandSchema = z
  .object({
    name: text,
    contact_name: z.string().trim().max(120).default(''),
    email,
    notes: z.string().trim().max(4000).default(''),
    status: z.enum(['active', 'archived']).default('active'),
  })
  .strict();
export const creatorSchema = z
  .object({
    display_name: text,
    handle: z.string().trim().min(2).max(80),
    primary_platform: z.enum(['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'Outra']),
    email,
    status: z.enum(['active', 'archived']).default('active'),
  })
  .strict();
export const campaignSchema = z
  .object({
    name: text,
    description: z.string().trim().max(8000).default(''),
    brand_id: idSchema,
    creator_ids: z
      .array(idSchema)
      .min(1)
      .max(20)
      .refine((a) => new Set(a).size === a.length, 'Criadores repetidos.'),
    status: z
      .enum(['draft', 'planned', 'active', 'awaiting_approval', 'completed', 'cancelled'])
      .default('draft'),
    start_date: date,
    due_date: date,
    budget_brl_cents: z.number().int().min(0).max(1000000000).nullable().default(null),
    assignee_id: idSchema,
  })
  .strict()
  .refine((v) => v.due_date >= v.start_date, {
    message: 'O prazo deve ser igual ou posterior ao início.',
    path: ['due_date'],
  });
export const deliverableSchema = z
  .object({
    title: text,
    campaign_id: idSchema,
    creator_id: idSchema,
    platform: z.enum(['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'Outra']),
    content_type: text,
    briefing: z.string().trim().max(8000).default(''),
    due_at: z.iso.datetime({ offset: true }),
    status: z
      .enum([
        'todo',
        'in_progress',
        'submitted',
        'changes_requested',
        'approved',
        'published',
        'cancelled',
      ])
      .default('todo'),
    submission_url: z
      .union([
        z.url().refine((u) => {
          try {
            const v = new URL(u);
            return v.protocol === 'https:' && !v.username && !v.password;
          } catch {
            return false;
          }
        }, 'Use um link HTTPS sem credenciais.'),
        z.literal(''),
      ])
      .default(''),
  })
  .strict();
export const commandSchema = z
  .object({
    action: z.enum(['save', 'archive', 'comment', 'organization', 'billing', 'member']),
    resource: z.enum(['brands', 'creators', 'campaigns', 'deliverables']).optional(),
    id: idSchema.optional(),
    data: z.record(z.string(), z.unknown()).default({}),
  })
  .strict();
export type Command = z.infer<typeof commandSchema>;
export function parseResource(resource: Resource, data: unknown) {
  return {
    brands: brandSchema,
    creators: creatorSchema,
    campaigns: campaignSchema,
    deliverables: deliverableSchema,
  }[resource].parse(data);
}
const campaignFlow: Record<Campaign['status'], Campaign['status'][]> = {
  draft: ['planned', 'cancelled'],
  planned: ['active', 'cancelled'],
  active: ['awaiting_approval', 'completed', 'cancelled'],
  awaiting_approval: ['active', 'completed', 'cancelled'],
  completed: [],
  cancelled: [],
};
const deliveryFlow: Record<Deliverable['status'], Deliverable['status'][]> = {
  todo: ['in_progress', 'cancelled'],
  in_progress: ['submitted', 'cancelled'],
  submitted: ['changes_requested', 'approved', 'cancelled'],
  changes_requested: ['in_progress', 'submitted', 'cancelled'],
  approved: ['published', 'changes_requested', 'cancelled'],
  published: [],
  cancelled: [],
};
export function checkTransition(kind: 'campaigns' | 'deliverables', from: string, to: string) {
  if (from === to) return;
  const flow: Record<string, string[]> = kind === 'campaigns' ? campaignFlow : deliveryFlow;
  if (!flow[from]?.includes(to))
    throw new AppError('Essa mudança de status não é permitida. Siga as etapas do fluxo.');
}
export function canCampaign(ctx: Context, campaign: Campaign) {
  return (
    campaign.organization_id === ctx.organization_id &&
    (ctx.role !== 'member' || campaign.assignee_id === ctx.user_id)
  );
}
export function findEntity(db: Database, ctx: Context, resource: Resource, id: string) {
  const entity = db[resource].find((v) => v.id === id && v.organization_id === ctx.organization_id);
  if (!entity) throw new AppError('Registro não encontrado.', 404);
  if (resource === 'campaigns' && !canCampaign(ctx, entity as Campaign))
    throw new AppError('Registro não encontrado.', 404);
  if (resource === 'deliverables') {
    const c = db.campaigns.find((c) => c.id === (entity as Deliverable).campaign_id);
    if (!c || !canCampaign(ctx, c)) throw new AppError('Registro não encontrado.', 404);
  }
  return entity;
}
export function isLate(d: Deliverable, now = new Date()) {
  return (
    !['approved', 'published', 'cancelled'].includes(d.status) &&
    new Date(d.due_at).getTime() < now.getTime()
  );
}
export function dashboard(campaigns: Campaign[], deliverables: Deliverable[], now = new Date()) {
  const pending = deliverables.filter(
    (d) => !['approved', 'published', 'cancelled'].includes(d.status),
  );
  return {
    active: campaigns.filter((c) => ['active', 'awaiting_approval'].includes(c.status)).length,
    pending: pending.length,
    late: pending.filter((d) => isLate(d, now)).length,
    review: pending.filter((d) => d.status === 'submitted').length,
  };
}
