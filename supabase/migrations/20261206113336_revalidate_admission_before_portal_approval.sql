-- Require selected existing guardian contact to match both verified email and applicant name.
-- Enforce management-configured supporting documents before portal access is approved.
create or replace function public.portal_approve_access_request(
  p_request_id uuid,
  p_actor_id uuid,
  p_guardian_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_request public.portal_access_requests%rowtype;
  v_student public.students%rowtype;
  v_membership public.memberships%rowtype;
  v_settings public.portal_registration_settings%rowtype;
  v_guardian_id uuid;
  v_guardian_matches integer;
  v_role text;
  v_missing_doc_type text;
begin
  if p_request_id is null or p_actor_id is null then
    raise exception 'Request and reviewer are required' using errcode = '22023';
  end if;

  select m.role into v_role
  from public.memberships m
  where m.user_id = p_actor_id
    and m.status = 'active'
    and m.role in ('owner','admin')
  order by case when m.role = 'owner' then 0 else 1 end
  limit 1;

  if v_role is null then
    raise exception 'Only an active owner or administrator can approve portal access' using errcode = '42501';
  end if;

  select * into v_request
  from public.portal_access_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Portal access request is unavailable' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.memberships m
    where m.user_id = p_actor_id
      and m.institution_id = v_request.institution_id
      and m.status = 'active'
      and m.role in ('owner','admin')
  ) then
    raise exception 'Reviewer is not authorised for this institution' using errcode = '42501';
  end if;

  if v_request.request_status not in ('pending_management_review','correction_requested','documents_required')
     or v_request.contact_verified_at is null
     or v_request.auth_user_id is null then
    raise exception 'The request is not ready for approval' using errcode = '55000';
  end if;

  select * into v_student
  from public.students s
  where s.id = v_request.student_id
    and s.institution_id = v_request.institution_id
  for update;

  if not found then
    raise exception 'The linked admission record is unavailable' using errcode = 'P0002';
  end if;

  select * into v_settings
  from public.portal_registration_settings ps
  where ps.institution_id = v_request.institution_id;

  -- Revalidate the authoritative admission immediately before activating either
  -- a student account or a guardian link. Admission status may have changed
  -- after an invitation was issued or an applicant submitted the request.
  if coalesce(v_student.application_status,'') not in ('approved','enrolled') then
    raise exception 'The admission record is no longer approved for portal access' using errcode = '55000';
  end if;
  if coalesce(v_student.status,'') not in ('active','graduated') then
    raise exception 'The student record is not active for portal access' using errcode = '55000';
  end if;
  if v_student.status = 'graduated'
     and coalesce(v_settings.allow_graduated_student_accounts,false) = false then
    raise exception 'Graduated student portal access is not enabled' using errcode = '55000';
  end if;

  if v_settings.required_document_types is not null
     and cardinality(v_settings.required_document_types) > 0 then
    for v_missing_doc_type in
      select unnest(v_settings.required_document_types)
    loop
      if not exists (
        select 1
        from jsonb_array_elements(
          case
            when jsonb_typeof(v_request.request_details->'documents') = 'array'
              then v_request.request_details->'documents'
            else '[]'::jsonb
          end
        ) as uploaded(doc)
        where lower(btrim(coalesce(uploaded.doc->>'type',''))) = lower(btrim(v_missing_doc_type))
      ) then
        raise exception 'Required supporting document is missing: %', v_missing_doc_type
          using errcode = '55000';
      end if;
    end loop;
  end if;

  if v_request.request_type = 'student' then
    if v_student.application_status not in ('approved','enrolled') then
      raise exception 'The admission record is not approved for portal activation' using errcode = '55000';
    end if;
    if v_student.status = 'inactive'
       or (v_student.status = 'graduated' and coalesce(v_settings.allow_graduated_student_accounts,false) = false) then
      raise exception 'The student record is not eligible for portal activation' using errcode = '55000';
    end if;
    if v_student.user_id is not null and v_student.user_id <> v_request.auth_user_id then
      raise exception 'The admission record already has a different linked login' using errcode = '23505';
    end if;

    select * into v_membership
    from public.memberships m
    where m.institution_id = v_request.institution_id and m.user_id = v_request.auth_user_id
    for update;

    if found then
      if v_membership.role <> 'student' or v_membership.status = 'suspended' then
        raise exception 'The existing account membership cannot be activated as a student' using errcode = '42501';
      end if;
      if v_membership.status = 'invited' then
        update public.memberships set status = 'active'
        where id = v_membership.id;
      end if;
    else
      insert into public.memberships (institution_id,user_id,role,status)
      values (v_request.institution_id,v_request.auth_user_id,'student','active');
    end if;

    update public.students
    set user_id = v_request.auth_user_id,
        updated_at = now()
    where id = v_request.student_id
      and institution_id = v_request.institution_id
      and (user_id is null or user_id = v_request.auth_user_id);

    if not found then
      raise exception 'The admission record was linked by another request' using errcode = '23505';
    end if;

  elsif v_request.request_type = 'parent' then
    if v_request.applicant_email is null or v_request.applicant_email = '' then
      raise exception 'A verified guardian email is required' using errcode = '22023';
    end if;

    v_guardian_id := coalesce(p_guardian_id, v_request.guardian_id);

    if v_guardian_id is null then
      select count(*), min(g.id::text)::uuid
      into v_guardian_matches, v_guardian_id
      from public.parent_guardians g
      where g.institution_id = v_request.institution_id
        and lower(coalesce(g.email,'')) = lower(v_request.applicant_email)
        and lower(btrim(g.full_name)) = lower(btrim(v_request.applicant_full_name));

      if v_guardian_matches > 1 then
        raise exception 'More than one guardian contact matches; select the correct guardian record for review' using errcode = '21000';
      elsif v_guardian_matches = 0 then
        insert into public.parent_guardians
          (institution_id,full_name,relationship,phone,email)
        values
          (v_request.institution_id,v_request.applicant_full_name,v_request.relationship,
           v_request.applicant_phone,v_request.applicant_email)
        returning id into v_guardian_id;
      end if;
    else
      if not exists (
        select 1 from public.parent_guardians g
        where g.id = v_guardian_id
          and g.institution_id = v_request.institution_id
          and lower(coalesce(g.email,'')) = lower(v_request.applicant_email)
          and lower(btrim(g.full_name)) = lower(btrim(v_request.applicant_full_name))
      ) then
        raise exception 'The selected guardian contact does not match the verified applicant name and email' using errcode = '42501';
      end if;
    end if;

    select * into v_membership
    from public.memberships m
    where m.institution_id = v_request.institution_id and m.user_id = v_request.auth_user_id
    for update;

    if found then
      if v_membership.role <> 'parent' or v_membership.status = 'suspended' then
        raise exception 'The existing account membership cannot be activated as a guardian' using errcode = '42501';
      end if;
      if v_membership.status = 'invited' then
        update public.memberships set status = 'active'
        where id = v_membership.id;
      end if;
    else
      insert into public.memberships (institution_id,user_id,role,status)
      values (v_request.institution_id,v_request.auth_user_id,'parent','active');
    end if;

    insert into public.guardian_students
      (guardian_id,student_id,institution_id,relationship)
    values
      (v_guardian_id,v_request.student_id,v_request.institution_id,coalesce(v_request.relationship,'Guardian'))
    on conflict (guardian_id,student_id) do nothing;

    insert into public.student_guardians
      (institution_id,student_id,parent_user_id,relationship)
    values
      (v_request.institution_id,v_request.student_id,v_request.auth_user_id,v_request.relationship)
    on conflict (student_id,parent_user_id) do nothing;

    update public.portal_access_requests
    set guardian_id = v_guardian_id
    where id = v_request.id;
  else
    raise exception 'Unsupported portal request type' using errcode = '22023';
  end if;

  update public.portal_access_requests
  set request_status = 'approved',
      reviewed_by = p_actor_id,
      reviewed_at = now(),
      updated_at = now(),
      review_notes = null
  where id = v_request.id;

  insert into public.portal_access_audit_events
    (institution_id,actor_user_id,target_user_id,request_id,event_key,entity_type,entity_id,event_metadata)
  values
    (v_request.institution_id,p_actor_id,v_request.auth_user_id,v_request.id,
     'portal_access.approved','portal_access_request',v_request.id,
     jsonb_build_object('request_type',v_request.request_type,'student_id',v_request.student_id));

  return jsonb_build_object(
    'success',true,
    'request_id',v_request.id,
    'request_type',v_request.request_type,
    'student_id',v_request.student_id,
    'auth_user_id',v_request.auth_user_id,
    'membership_status','active'
  );
end;
$$;
revoke all on function public.portal_approve_access_request(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.portal_approve_access_request(uuid,uuid,uuid) to service_role;

