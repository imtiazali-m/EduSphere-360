-- Permit a suspended student identity from a rejected, not-yet-linked application
-- to reapply only after the college issues a fresh invitation. A previously approved
-- student has students.user_id set and remains ineligible for this recovery path.
create or replace function public.portal_claim_access_request(
  p_request_id uuid,
  p_auth_user_id uuid,
  p_claim_token_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_request public.portal_access_requests%rowtype;
  v_invitation public.portal_access_invitations%rowtype;
  v_user_email text;
  v_email_verified_at timestamptz;
  v_role text;
  v_membership public.memberships%rowtype;
  v_student public.students%rowtype;
  v_settings public.portal_registration_settings%rowtype;
  v_reopened_unlinked_parent boolean := false;
  v_reopened_unlinked_student boolean := false;
begin
  if p_request_id is null or p_auth_user_id is null
     or p_claim_token_hash is null or p_claim_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid portal claim details' using errcode = '22023';
  end if;

  select lower(u.email), u.email_confirmed_at
  into v_user_email, v_email_verified_at
  from auth.users u
  where u.id = p_auth_user_id;

  if v_user_email is null or v_email_verified_at is null then
    raise exception 'A verified email account is required' using errcode = '42501';
  end if;

  select * into v_request
  from public.portal_access_requests r
  where r.id = p_request_id
  for update;

  if not found then
    raise exception 'Portal access request is unavailable' using errcode = 'P0002';
  end if;

  if v_request.auth_user_id = p_auth_user_id
     and v_request.request_status in ('pending_management_review','correction_requested','documents_required','approved') then
    return jsonb_build_object('success',true,'already_claimed',true,'request_id',v_request.id,'request_status',v_request.request_status);
  end if;

  if v_request.request_status <> 'contact_verification_pending'
     or v_request.auth_user_id is not null
     or v_request.claim_token_hash is distinct from p_claim_token_hash
     or v_request.applicant_email <> v_user_email then
    raise exception 'Portal claim could not be verified' using errcode = '42501';
  end if;

  select * into v_invitation
  from public.portal_access_invitations i
  where i.id = v_request.invitation_id
  for update;

  if not found
     or v_invitation.consumed_at is not null
     or v_invitation.revoked_at is not null
     or v_invitation.expires_at <= now()
     or v_invitation.institution_id <> v_request.institution_id
     or v_invitation.student_id <> v_request.student_id
     or v_invitation.request_type <> v_request.request_type
     or (v_invitation.invited_email is not null and v_invitation.invited_email <> v_user_email) then
    raise exception 'Portal invitation is no longer valid' using errcode = '42501';
  end if;

  v_role := case when v_request.request_type = 'student' then 'student' else 'parent' end;

  select * into v_membership
  from public.memberships m
  where m.institution_id = v_request.institution_id
    and m.user_id = p_auth_user_id
  for update;

  if found then
    if v_membership.role <> v_role then
      raise exception 'This account is not eligible for the requested portal role' using errcode = '42501';
    end if;
    if v_membership.status = 'suspended' then
      if v_role = 'parent' then
        if exists (
          select 1
          from public.student_guardians sg
          where sg.institution_id = v_request.institution_id
            and sg.parent_user_id = p_auth_user_id
        ) then
          raise exception 'This account is not eligible for the requested portal role' using errcode = '42501';
        end if;
        v_reopened_unlinked_parent := true;
      elsif v_role = 'student' then
        select * into v_student
        from public.students s
        where s.id = v_request.student_id
          and s.institution_id = v_request.institution_id
        for update;

        if not found
           or v_student.user_id is not null
           or coalesce(v_student.application_status,'') not in ('approved','enrolled')
           or coalesce(v_student.status,'') not in ('active','graduated') then
          raise exception 'This account is not eligible for student portal recovery' using errcode = '42501';
        end if;

        if v_student.status = 'graduated' then
          select * into v_settings
          from public.portal_registration_settings ps
          where ps.institution_id = v_request.institution_id;
          if coalesce(v_settings.allow_graduated_student_accounts,false) = false then
            raise exception 'Graduated student portal recovery is not enabled' using errcode = '42501';
          end if;
        end if;
        v_reopened_unlinked_student := true;
      else
        raise exception 'This account is not eligible for the requested portal role' using errcode = '42501';
      end if;

      update public.memberships
      set status = 'invited'
      where id = v_membership.id
        and status = 'suspended';
      v_membership.status := 'invited';
    end if;
  else
    insert into public.memberships (institution_id,user_id,role,status)
    values (v_request.institution_id,p_auth_user_id,v_role,'invited');
    v_membership.status := 'invited';
  end if;

  update public.portal_access_requests
  set auth_user_id = p_auth_user_id,
      claim_token_hash = null,
      request_status = 'pending_management_review',
      contact_verified_at = v_email_verified_at,
      updated_at = now()
  where id = v_request.id;

  update public.portal_access_invitations
  set consumed_at = now(),
      consumed_by = p_auth_user_id
  where id = v_invitation.id;

  insert into public.portal_access_audit_events
    (institution_id,actor_user_id,target_user_id,request_id,event_key,entity_type,entity_id,event_metadata)
  values
    (v_request.institution_id,p_auth_user_id,p_auth_user_id,v_request.id,
     'portal_access.contact_verified','portal_access_request',v_request.id,
     jsonb_build_object(
       'request_type',v_request.request_type,
       'reopened_unlinked_parent',v_reopened_unlinked_parent,
       'reopened_unlinked_student',v_reopened_unlinked_student
     ));

  return jsonb_build_object(
    'success',true,
    'already_claimed',false,
    'request_id',v_request.id,
    'request_status','pending_management_review',
    'membership_status',coalesce(v_membership.status,'invited'),
    'reopened_unlinked_parent',v_reopened_unlinked_parent,
    'reopened_unlinked_student',v_reopened_unlinked_student
  );
end;
$$;

revoke all on function public.portal_claim_access_request(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.portal_claim_access_request(uuid,uuid,text) to service_role;
