-- Forward-only, versioned migration. Run once through a migration ledger, never on a live database.
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public;

create table public.organizations (
  id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 2 and 120),
  slug text not null unique, owner_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.organization_members (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  user_id uuid not null references auth.users(id), role text not null check (role in ('owner','admin','member')),
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(organization_id,user_id)
);
create unique index one_owner on public.organization_members(organization_id) where role='owner';
create index members_user on public.organization_members(user_id,status);
create table public.brands (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  name text not null check(char_length(name) between 2 and 160), contact_name text not null default '' check(char_length(contact_name)<=120),
  email text not null default '' check(email='' or email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'), notes text not null default '' check(char_length(notes)<=4000),
  status text not null default 'active' check(status in ('active','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(organization_id,id)
);
create table public.creators (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  display_name text not null check(char_length(display_name) between 2 and 160), handle text not null check(char_length(handle) between 2 and 80),
  primary_platform text not null check(primary_platform in ('Instagram','TikTok','YouTube','LinkedIn','Outra')),
  email text not null default '' check(email='' or email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  status text not null default 'active' check(status in ('active','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(organization_id,id)
);
create table public.campaigns (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  brand_id uuid not null, name text not null check(char_length(name) between 2 and 160), description text not null default '' check(char_length(description)<=8000),
  status text not null default 'draft' check(status in ('draft','planned','active','awaiting_approval','completed','cancelled')),
  start_date date not null, due_date date not null, check(due_date>=start_date),
  budget_brl_cents bigint check(budget_brl_cents between 0 and 1000000000), created_by uuid not null references auth.users(id),
  assignee_id uuid not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(organization_id,brand_id) references public.brands(organization_id,id),
  foreign key(organization_id,assignee_id) references public.organization_members(organization_id,user_id), unique(organization_id,id)
);
create table public.campaign_creators (
  organization_id uuid not null, campaign_id uuid not null, creator_id uuid not null,
  primary key(organization_id,campaign_id,creator_id),
  foreign key(organization_id,campaign_id) references public.campaigns(organization_id,id),
  foreign key(organization_id,creator_id) references public.creators(organization_id,id)
);
create table public.deliverables (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  campaign_id uuid not null, creator_id uuid not null, title text not null check(char_length(title) between 2 and 160),
  platform text not null check(platform in ('Instagram','TikTok','YouTube','LinkedIn','Outra')),
  content_type text not null check(char_length(content_type) between 2 and 160), briefing text not null default '' check(char_length(briefing)<=8000),
  due_at timestamptz not null, status text not null default 'todo' check(status in ('todo','in_progress','submitted','changes_requested','approved','published','cancelled')),
  submission_url text not null default '' check(submission_url='' or (submission_url ~ '^https://[^/@[:space:]]+([/:?][^[:space:]]*)?$' and char_length(submission_url)<=2048)),
  private_asset_path text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(organization_id,id),
  foreign key(organization_id,campaign_id,creator_id) references public.campaign_creators(organization_id,campaign_id,creator_id),
  check(status not in ('submitted','approved','published') or submission_url<>'')
);
create table public.comments (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null, deliverable_id uuid not null,
  actor_user_id uuid not null references auth.users(id), body text not null check(char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(organization_id,deliverable_id) references public.deliverables(organization_id,id)
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id), actor_user_id uuid references auth.users(id),
  action text not null, entity_type text not null, entity_id uuid not null, summary text not null check(char_length(summary)<=160),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null unique references public.organizations(id),
  plan text not null default 'studio' check(plan in ('studio','agency')),
  status text not null default 'trialing' check(status in ('trialing','active','past_due','cancelled','paused')),
  external_subscription_id text unique, period_end timestamptz,
  quotas jsonb not null default '{"creators":5,"campaigns":10,"members":2}', reconciled_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(), organization_id uuid references public.organizations(id), provider text not null,
  external_event_id text not null, processed_at timestamptz, result text not null default 'pending', metadata jsonb not null default '{}',
  created_at timestamptz not null default now(), unique(provider,external_event_id)
);
create table public.invites (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
  email_normalized text not null, role text not null check(role in ('admin','member')), token_hash text not null unique,
  expires_at timestamptz not null, accepted_at timestamptz, invited_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(expires_at>created_at)
);

create function private.org_role(p_org uuid) returns text language sql stable security definer set search_path='' as $$
  select role from public.organization_members where organization_id=p_org and user_id=auth.uid() and status='active';
$$;
create function private.can_campaign(p_org uuid,p_campaign uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.campaigns c where c.id=p_campaign and c.organization_id=p_org and (private.org_role(p_org) in ('owner','admin') or (private.org_role(p_org)='member' and c.assignee_id=auth.uid())));
$$;
create function private.can_deliverable(p_org uuid,p_delivery uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.deliverables d where d.id=p_delivery and d.organization_id=p_org and private.can_campaign(p_org,d.campaign_id));
$$;
revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

do $$ declare t text; begin
  foreach t in array array['organizations','organization_members','brands','creators','campaigns','campaign_creators','deliverables','comments','audit_logs','subscriptions','webhook_events','invites'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    if t<>'webhook_events' then execute format('grant select on public.%I to authenticated',t); end if;
    if t not in ('organizations','organization_members') then execute format('create index %I on public.%I(organization_id)',t||'_org',t); end if;
  end loop;
end $$;
create policy org_read on public.organizations for select to authenticated using(private.org_role(id) is not null);
create policy members_read on public.organization_members for select to authenticated using(user_id=auth.uid() or private.org_role(organization_id) in ('owner','admin'));
create policy brands_read on public.brands for select to authenticated using(private.org_role(organization_id) is not null);
create policy creators_read on public.creators for select to authenticated using(private.org_role(organization_id) is not null);
create policy campaigns_read on public.campaigns for select to authenticated using(private.can_campaign(organization_id,id));
create policy links_read on public.campaign_creators for select to authenticated using(private.can_campaign(organization_id,campaign_id));
create policy deliverables_read on public.deliverables for select to authenticated using(private.can_campaign(organization_id,campaign_id));
create policy comments_read on public.comments for select to authenticated using(private.can_deliverable(organization_id,deliverable_id));
create policy audit_read on public.audit_logs for select to authenticated using(private.org_role(organization_id) in ('owner','admin') or (private.org_role(organization_id)='member' and ((entity_type='campaigns' and private.can_campaign(organization_id,entity_id)) or (entity_type='deliverables' and private.can_deliverable(organization_id,entity_id)))));
create policy subscription_read on public.subscriptions for select to authenticated using(private.org_role(organization_id) in ('owner','admin'));
create policy invite_read on public.invites for select to authenticated using(false); -- Tokens and emails are never exposed by the SDK.

create index delivery_due on public.deliverables(organization_id,due_at,status);
create index campaign_assignee on public.campaigns(organization_id,assignee_id);
create index comments_delivery on public.comments(organization_id,deliverable_id,created_at);
create index audit_entity on public.audit_logs(organization_id,entity_id,created_at);

create function public.create_organization(p_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid := gen_random_uuid(); begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  if (select count(*) from public.organization_members where user_id=auth.uid() and role='owner')>=5 then raise exception 'organization_limit'; end if;
  insert into public.organizations(id,name,slug,owner_id) values(v_id,trim(p_name),'org-'||v_id,auth.uid());
  insert into public.organization_members(organization_id,user_id,role) values(v_id,auth.uid(),'owner');
  insert into public.subscriptions(organization_id,period_end) values(v_id,now()+interval '30 days');
  insert into public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,summary) values(v_id,auth.uid(),'created','organizations',v_id,'Organização criada');
  return v_id;
end $$;
revoke all on function public.create_organization(text) from public;
grant execute on function public.create_organization(text) to authenticated;

-- No upload policy: fail closed until MIME/content checks and Storage adversarial tests pass.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('campaign-assets','campaign-assets',false,10485760,array['application/pdf','image/jpeg','image/png','video/mp4']) on conflict(id) do nothing;
create policy assets_read on storage.objects for select to authenticated using(bucket_id='campaign-assets' and exists(select 1 from public.deliverables d where d.private_asset_path=name and (storage.foldername(name))[1]=d.organization_id::text and private.can_campaign(d.organization_id,d.campaign_id)));
-- Signed download endpoint intentionally disabled. No public URLs, no insert/update/delete grants.
