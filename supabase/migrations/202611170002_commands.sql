create function private.transition_allowed(p_kind text,p_from text,p_to text) returns boolean language sql immutable set search_path='' as $$
select p_from=p_to or case when p_kind='campaigns' then
  (p_from='draft' and p_to in ('planned','cancelled')) or (p_from='planned' and p_to in ('active','cancelled')) or
  (p_from='active' and p_to in ('awaiting_approval','completed','cancelled')) or (p_from='awaiting_approval' and p_to in ('active','completed','cancelled'))
else
  (p_from='todo' and p_to in ('in_progress','cancelled')) or (p_from='in_progress' and p_to in ('submitted','cancelled')) or
  (p_from='submitted' and p_to in ('changes_requested','approved','cancelled')) or (p_from='changes_requested' and p_to in ('in_progress','submitted','cancelled')) or
  (p_from='approved' and p_to in ('published','changes_requested','cancelled')) end;
$$;
revoke all on function private.transition_allowed(text,text,text) from public;

create function public.workspace_command(p_org uuid,p_command jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare
  v_role text; v_action text:=p_command->>'action'; v_resource text:=p_command->>'resource';
  v_id uuid:=coalesce((p_command->>'id')::uuid,gen_random_uuid()); v_data jsonb:=coalesce(p_command->'data','{}');
  v_exists boolean:=p_command->>'id' is not null; v_c public.campaigns; v_d public.deliverables;
  v_status text; v_old_status text; v_sub public.subscriptions; v_limit int; v_creator uuid; v_members public.organization_members;
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  v_role:=private.org_role(p_org);
  if v_role is null then raise insufficient_privilege; end if;
  perform 1 from public.organizations where id=p_org for update; -- Serialize quota checks and writes per tenant.
  select * into v_sub from public.subscriptions where organization_id=p_org;
  if v_sub.status in ('past_due','paused','cancelled') or v_sub.period_end<now() then raise exception 'subscription_unavailable'; end if;
  if v_action='organization' then
    if v_role not in ('owner','admin') then raise insufficient_privilege; end if;
    update public.organizations set name=trim(v_data->>'name'),updated_at=now() where id=p_org; v_id:=p_org;
  elsif v_action='member' then
    if v_role not in ('owner','admin') then raise insufficient_privilege; end if;
    select * into v_members from public.organization_members where id=v_id and organization_id=p_org;
    if not found or v_members.role='owner' or v_members.user_id=auth.uid() then raise insufficient_privilege; end if;
    if v_data->>'role' not in ('admin','member') then raise insufficient_privilege; end if;
    if v_members.status='inactive' and v_data->>'status'='active' and (select count(*) from public.organization_members where organization_id=p_org and status='active')>=(case when v_sub.plan='agency' then 5 else 2 end) then raise exception 'member_limit'; end if;
    update public.organization_members set role=v_data->>'role',status=v_data->>'status',updated_at=now() where id=v_id;
  elsif v_action='comment' then
    if not v_exists or not private.can_deliverable(p_org,v_id) then raise insufficient_privilege; end if;
    insert into public.comments(organization_id,deliverable_id,actor_user_id,body) values(p_org,v_id,auth.uid(),trim(v_data->>'body'));
    v_resource:='deliverables';
  elsif v_action in ('save','archive') and v_resource in ('brands','creators','campaigns','deliverables') then
    if v_resource in ('brands','creators') then
      if v_role not in ('owner','admin') then raise insufficient_privilege; end if;
      if v_exists then execute format('select status from public.%I where id=$1 and organization_id=$2',v_resource) into v_old_status using v_id,p_org; if v_old_status is null then raise insufficient_privilege; end if; end if;
      v_status:=case when v_action='archive' then 'archived' else coalesce(v_data->>'status','active') end;
      if v_action='archive' then
        if not v_exists then raise exception 'id_required'; end if;
        execute format('update public.%I set status=$1,updated_at=now() where id=$2 and organization_id=$3',v_resource) using v_status,v_id,p_org;
      elsif v_resource='brands' then
        if v_exists then update public.brands set name=trim(v_data->>'name'),contact_name=coalesce(v_data->>'contact_name',''),email=coalesce(v_data->>'email',''),notes=coalesce(v_data->>'notes',''),status=v_status,updated_at=now() where id=v_id and organization_id=p_org;
        else insert into public.brands(id,organization_id,name,contact_name,email,notes,status) values(v_id,p_org,trim(v_data->>'name'),coalesce(v_data->>'contact_name',''),coalesce(v_data->>'email',''),coalesce(v_data->>'notes',''),v_status); end if;
      else
        v_limit:=case when v_sub.plan='agency' then 20 else 5 end;
        if v_status='active' and (not v_exists or v_old_status='archived') and (select count(*) from public.creators where organization_id=p_org and status='active')>=v_limit then raise exception 'creator_limit'; end if;
        if v_exists then update public.creators set display_name=trim(v_data->>'display_name'),handle=trim(v_data->>'handle'),primary_platform=v_data->>'primary_platform',email=coalesce(v_data->>'email',''),status=v_status,updated_at=now() where id=v_id and organization_id=p_org;
        else insert into public.creators(id,organization_id,display_name,handle,primary_platform,email,status) values(v_id,p_org,trim(v_data->>'display_name'),trim(v_data->>'handle'),v_data->>'primary_platform',coalesce(v_data->>'email',''),v_status); end if;
      end if;
    elsif v_resource='campaigns' and v_action='save' then
      if v_exists then
        if not private.can_campaign(p_org,v_id) then raise insufficient_privilege; end if;
        select * into v_c from public.campaigns where id=v_id and organization_id=p_org;
        if not private.transition_allowed('campaigns',v_c.status,v_data->>'status') then raise exception 'invalid_transition'; end if;
      else
        if v_role not in ('owner','admin') then raise insufficient_privilege; end if;
        if v_data->>'status'<>'draft' then raise exception 'initial_status'; end if;
        if (select count(*) from public.campaigns where organization_id=p_org and status not in ('completed','cancelled'))>=(case when v_sub.plan='agency' then 50 else 10 end) then raise exception 'campaign_limit'; end if;
      end if;
      if v_role='member' and (v_data->>'assignee_id')::uuid<>auth.uid() then raise insufficient_privilege; end if;
      if not exists(select 1 from public.organization_members where organization_id=p_org and user_id=(v_data->>'assignee_id')::uuid and status='active') then raise exception 'invalid_assignee'; end if;
      if not exists(select 1 from public.brands where organization_id=p_org and id=(v_data->>'brand_id')::uuid and (status='active' or id=v_c.brand_id)) then raise exception 'invalid_brand'; end if;
      if coalesce(jsonb_array_length(v_data->'creator_ids'),0) not between 1 and 20 then raise exception 'creators_required'; end if;
      if v_data->>'status'='completed' and exists(select 1 from public.deliverables where organization_id=p_org and campaign_id=v_id and status not in ('approved','published','cancelled')) then raise exception 'pending_deliverables'; end if;
      if exists(select 1 from public.deliverables where organization_id=p_org and campaign_id=v_id and due_at > ((v_data->>'due_date')::date+time '23:59:59') at time zone 'America/Sao_Paulo') then raise exception 'invalid_campaign_deadline'; end if;
      if v_exists then update public.campaigns set name=trim(v_data->>'name'),description=coalesce(v_data->>'description',''),brand_id=(v_data->>'brand_id')::uuid,status=v_data->>'status',start_date=(v_data->>'start_date')::date,due_date=(v_data->>'due_date')::date,budget_brl_cents=(v_data->>'budget_brl_cents')::bigint,assignee_id=(v_data->>'assignee_id')::uuid,updated_at=now() where id=v_id and organization_id=p_org;
      else insert into public.campaigns(id,organization_id,name,description,brand_id,status,start_date,due_date,budget_brl_cents,created_by,assignee_id) values(v_id,p_org,trim(v_data->>'name'),coalesce(v_data->>'description',''),(v_data->>'brand_id')::uuid,'draft',(v_data->>'start_date')::date,(v_data->>'due_date')::date,(v_data->>'budget_brl_cents')::bigint,auth.uid(),(v_data->>'assignee_id')::uuid); end if;
      for v_creator in select value::uuid from jsonb_array_elements_text(v_data->'creator_ids') loop
        if not exists(select 1 from public.creators where id=v_creator and organization_id=p_org and (status='active' or exists(select 1 from public.campaign_creators where organization_id=p_org and campaign_id=v_id and creator_id=v_creator))) then raise exception 'invalid_creator'; end if;
        insert into public.campaign_creators(organization_id,campaign_id,creator_id) values(p_org,v_id,v_creator) on conflict do nothing;
      end loop;
      delete from public.campaign_creators where organization_id=p_org and campaign_id=v_id and creator_id not in(select value::uuid from jsonb_array_elements_text(v_data->'creator_ids'));
    elsif v_resource='deliverables' and v_action='save' then
      if v_exists then
        if not private.can_deliverable(p_org,v_id) then raise insufficient_privilege; end if;
        select * into v_d from public.deliverables where id=v_id and organization_id=p_org;
        if not private.transition_allowed('deliverables',v_d.status,v_data->>'status') or v_d.campaign_id<>(v_data->>'campaign_id')::uuid then raise exception 'invalid_transition'; end if;
      elsif v_data->>'status'<>'todo' then raise exception 'initial_status'; end if;
      if not private.can_campaign(p_org,(v_data->>'campaign_id')::uuid) then raise insufficient_privilege; end if;
      select * into v_c from public.campaigns where organization_id=p_org and id=(v_data->>'campaign_id')::uuid;
      if v_c.status in ('completed','cancelled') or (v_data->>'due_at')::timestamptz>(v_c.due_date+time '23:59:59') at time zone 'America/Sao_Paulo' then raise exception 'invalid_campaign_or_deadline'; end if;
      if v_exists then update public.deliverables set creator_id=(v_data->>'creator_id')::uuid,title=trim(v_data->>'title'),platform=v_data->>'platform',content_type=v_data->>'content_type',briefing=coalesce(v_data->>'briefing',''),due_at=(v_data->>'due_at')::timestamptz,status=v_data->>'status',submission_url=coalesce(v_data->>'submission_url',''),updated_at=now() where id=v_id and organization_id=p_org;
      else insert into public.deliverables(id,organization_id,campaign_id,creator_id,title,platform,content_type,briefing,due_at,status,submission_url) values(v_id,p_org,(v_data->>'campaign_id')::uuid,(v_data->>'creator_id')::uuid,trim(v_data->>'title'),v_data->>'platform',v_data->>'content_type',coalesce(v_data->>'briefing',''),(v_data->>'due_at')::timestamptz,'todo',coalesce(v_data->>'submission_url','')); end if;
    else raise exception 'invalid_action'; end if;
  else raise exception 'unsupported_action'; end if;
  insert into public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,summary)
  values(p_org,auth.uid(),v_action,coalesce(v_resource,v_action),v_id,case v_action when 'save' then 'Registro salvo' when 'archive' then 'Registro arquivado' when 'comment' then 'Comentário adicionado' else 'Configuração atualizada' end);
  return v_id;
end $$;
revoke all on function public.workspace_command(uuid,jsonb) from public;
grant execute on function public.workspace_command(uuid,jsonb) to authenticated;
