export type Role = 'owner' | 'admin' | 'member';
export type CampaignStatus =
  'draft' | 'planned' | 'active' | 'awaiting_approval' | 'completed' | 'cancelled';
export type DeliverableStatus =
  | 'todo'
  | 'in_progress'
  | 'submitted'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'cancelled';
export type Resource = 'brands' | 'creators' | 'campaigns' | 'deliverables';
export interface Organization {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
}
export interface Member {
  id: string;
  organization_id: string;
  user_id: string;
  role: Role;
  status: 'active' | 'inactive';
}
export interface Base {
  id: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}
export interface Brand extends Base {
  name: string;
  contact_name: string;
  email: string;
  notes: string;
  status: 'active' | 'archived';
}
export interface Creator extends Base {
  display_name: string;
  handle: string;
  primary_platform: string;
  email: string;
  status: 'active' | 'archived';
}
export interface Campaign extends Base {
  name: string;
  description: string;
  brand_id: string;
  creator_ids: string[];
  status: CampaignStatus;
  start_date: string;
  due_date: string;
  budget_brl_cents: number | null;
  created_by: string;
  assignee_id: string;
}
export interface Deliverable extends Base {
  campaign_id: string;
  creator_id: string;
  title: string;
  platform: string;
  content_type: string;
  briefing: string;
  due_at: string;
  status: DeliverableStatus;
  submission_url: string;
}
export interface Audit extends Base {
  actor_user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
}
export interface Comment extends Base {
  deliverable_id: string;
  actor_user_id: string;
  body: string;
}
export interface Subscription extends Base {
  plan: 'studio' | 'agency';
  status: 'trialing' | 'active' | 'past_due' | 'cancelled' | 'paused';
  external_subscription_id: string | null;
  period_end: string | null;
}
export interface Tables {
  brands: Brand[];
  creators: Creator[];
  campaigns: Campaign[];
  deliverables: Deliverable[];
  audit_logs: Audit[];
  comments: Comment[];
  subscriptions: Subscription[];
}
export interface Database extends Tables {
  organizations: Organization[];
  organization_members: Member[];
  users: { id: string; email: string; name: string; password_hash: string }[];
  sessions: { token_hash: string; user_id: string; expires_at: string }[];
  webhook_events: {
    provider: string;
    external_event_id: string;
    processed_at: string;
    result: string;
  }[];
}
export interface Context {
  user_id: string;
  organization_id: string;
  role: Role;
}
export interface Workspace extends Tables {
  organization: Organization;
  organizations: Organization[];
  members: Member[];
  user: { id: string; name: string };
  role: Role;
  demo: boolean;
}
export const campaignLabels: Record<CampaignStatus, string> = {
  draft: 'Rascunho',
  planned: 'Planejada',
  active: 'Em andamento',
  awaiting_approval: 'Em aprovação',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};
export const deliverableLabels: Record<DeliverableStatus, string> = {
  todo: 'A fazer',
  in_progress: 'Em produção',
  submitted: 'Em revisão',
  changes_requested: 'Ajustes pedidos',
  approved: 'Aprovada',
  published: 'Publicada',
  cancelled: 'Cancelada',
};
export const platforms = ['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'Outra'];
export const quotas = {
  studio: { creators: 5, campaigns: 10, members: 2 },
  agency: { creators: 20, campaigns: 50, members: 5 },
} as const;
