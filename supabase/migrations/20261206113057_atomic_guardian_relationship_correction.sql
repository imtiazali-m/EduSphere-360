-- Make guardian relationship correction atomic: relationship rows, membership state,
-- request status and audit history succeed or roll back together.
create or replace function public.portal_unlink_guardian_relationship(
  p_request_id uuid,
  p_actor_id uuid,
  p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_request public.portal_access_requests%rowtype;
  v_role text;
  v_deleted integer;
  v_remaining integer;
begin
  if p_request_id is null or p_actor_id is null or length(btrim(coalesce(p_notes,''))) < 3 then
    raise exception 'A valid request, reviewer and correction reason are required' using errcode = '22023';
  end if;

  select m.role into v_role
  from public.memberships m
  where m.user_id = p_actor_id
    and m.status = 'active'
    and m.role in ('owner','admin')
    and exists (
      select 1
      from public.portal_access_requests r
      where r.id = p_request_id
        and r.institution_id = m.institution_id
    )
  order by case when m.role = 'owner' then 0 else 1 end
  limit 1;

  if v_role is null then
    raise exception 'Only an active owner or administrator for this institution can correct guardian links' using errcode = '42501';
  end if;

  select * into v_request
  from public.portal_access_requests r
  where r.id = p_request_id
  for update;

  if not found
     or v_request.request_type <> 'parent'
     or v_request.request_status <> 'approved'
     or v_request.auth_user_id is null then
    raise exception 'Only an approved guardian-to-student relationship can be corrected' using errcode = '55000';
  end if;

  delete from public.student_guardians
  where institution_id = v_request.institution_id
    and student_id = v_request.student_id
    and parent_user_id = v_request.auth_user_id;

  get diagnostics v_deleted = row_count;
  if v_deleted = 0 then
    raise exception 'The approved guardian-to-student relationship no longer exists' using errcode = 'P0002';
  end if;

  if v_request.guardian_id is not null then
    delete from public.guardian_students
    where institution_id = v_request.institution_id
      and student_id = v_request.student_id
      and guardian_id = v_request.guardian_id;
  end if;

  select count(*) into v_remaining
  from public.student_guardians sg
  where sg.institution_id = v_request.institution_id
    and sg.parent_user_id = v_request.auth_user_id;

  if v_remaining = 0 then
    update public.memberships
    set status = 'suspended'
    where institution_id = v_request.institution_id
      and user_id = v_request.auth_user_id
      and role = 'parent'
      and status in ('active','invited');
  end if;

  update public.portal_access_requests
  set request_status = 'correction_requested',
      review_notes = btrim(p_notes),
      reviewed_by = p_actor_id,
      reviewed_at = now(),
      updated_at = now()
  where id = v_request.id;

  insert into public.portal_access_audit_events
    (institution_id,actor_user_id,target_user_id,request_id,event_key,entity_type,entity_id,event_metadata)
  values
    (v_request.institution_id,p_actor_id,v_request.auth_user_id,v_request.id,
     'portal_access.relationship_unlinked','portal_access_request',v_request.id,
     jsonb_build_object(
       'student_id',v_request.student_id,
       'guardian_id',v_request.guardian_id,
       'remaining_child_links',v_remaining,
       'notes',btrim(p_notes)
     ));

  return jsonb_build_object(
    'success',true,
    'request_id',v_request.id,
    'request_status','correction_requested',
    'remaining_child_links',v_remaining,
    'membership_suspended',(v_remaining = 0)
  );
end;
$$;

revoke all on function public.portal_unlink_guardian_relationship(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.portal_unlink_guardian_relationship(uuid,uuid,text) to service_role;
