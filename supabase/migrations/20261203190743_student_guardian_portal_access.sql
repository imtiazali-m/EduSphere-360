-- GIDC 360: secure, additive student and guardian portal registration.
-- This migration does not change or create any official student/admission records.
-- A portal identity can be linked only after email verification and management approval.

create table if not exists public.portal_registration_settings (
  institution_id uuid primary key references public.institutions(id) on delete cascade,
  registration_enabled boolean not null default false,
  student_registration_enabled boolean not null default false,
  guardian_registration_enabled boolean not null default false,
  require_invitation_code boolean not null default true,
  require_management_approval boolean not null default true,
  allow_graduated_student_accounts boolean not null default false,
  opening_at timestamptz,
  closing_at timestamptz,
  required_student_fields text[] not null default array['admission_no','full_name','date_of_birth','guardian_name','academic_session']::text[],
  required_guardian_fields text[] not null default array['admission_no','student_name','guardian_name','relationship','email']::text[],
  required_document_types text[] not null default array[]::text[],
  max_document_size_bytes integer not null default 8388608,
  allowed_document_mime_types text[] not null default array['application/pdf','image/jpeg','image/png']::text[],
  notification_rules jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portal_registration_settings_date_window_chk
    check (opening_at is null or closing_at is null or closing_at > opening_at),
  constraint portal_registration_settings_document_size_chk
    check (max_document_size_bytes between 1024 and 20971520)
);

-- A composite key is needed so guardian records remain institution-scoped on portal requests.
create unique index if not exists parent_guardians_id_institution_uq
  on public.parent_guardians (id,institution_id);

create table if not exists public.portal_access_invitations (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete restrict,
  request_type text not null check (request_type in ('student','parent')),
  invited_email text,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  consumed_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint portal_access_invitation_email_chk
    check (invited_email is null or invited_email = lower(btrim(invited_email)))
);

create index if not exists portal_access_invitations_lookup_idx
  on public.portal_access_invitations (institution_id, student_id, request_type, expires_at)
  where consumed_at is null and revoked_at is null;

create table if not exists public.portal_access_requests (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete restrict,
  invitation_id uuid not null references public.portal_access_invitations(id) on delete restrict,
  request_type text not null check (request_type in ('student','parent')),
  applicant_full_name text not null check (length(btrim(applicant_full_name)) between 2 and 160),
  applicant_email text not null check (applicant_email = lower(btrim(applicant_email))),
  applicant_phone text,
  relationship text,
  guardian_id uuid,
  auth_user_id uuid references auth.users(id) on delete set null,
  claim_token_hash text check (claim_token_hash is null or claim_token_hash ~ '^[0-9a-f]{64}$'),
  request_status text not null default 'contact_verification_pending'
    check (request_status in (
      'contact_verification_pending','pending_management_review','correction_requested',
      'documents_required','approved','rejected','duplicate','suspended','incomplete'
    )),
  request_details jsonb not null default '{}'::jsonb,
  document_paths text[] not null default array[]::text[],
  contact_verified_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portal_access_requests_guardian_relationship_chk
    check (request_type <> 'parent' or (relationship is not null and length(btrim(relationship)) between 2 and 60)),
  constraint portal_access_requests_auth_user_chk
    check (request_status = 'contact_verification_pending' or auth_user_id is not null),
  constraint portal_access_requests_verified_chk
    check (request_status = 'contact_verification_pending' or contact_verified_at is not null),
  constraint portal_access_requests_reviewed_chk
    check (
      request_status not in ('approved','rejected','duplicate','suspended')
      or (reviewed_by is not null and reviewed_at is not null)
    )
);

alter table public.portal_access_requests
  add constraint portal_access_requests_guardian_fk
  foreign key (guardian_id, institution_id)
  references public.parent_guardians(id, institution_id)
  on delete set null (guardian_id);

create index if not exists portal_access_requests_management_idx
  on public.portal_access_requests (institution_id, request_status, created_at desc);

create index if not exists portal_access_requests_applicant_idx
  on public.portal_access_requests (auth_user_id, created_at desc)
  where auth_user_id is not null;

create unique index if not exists portal_access_requests_open_duplicate_idx
  on public.portal_access_requests (institution_id, student_id, request_type, applicant_email)
  where request_status in (
    'contact_verification_pending','pending_management_review','correction_requested',
    'documents_required','approved'
  );

create table if not exists public.portal_access_audit_events (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  target_user_id uuid references auth.users(id) on delete set null,
  request_id uuid references public.portal_access_requests(id) on delete set null,
  event_key text not null,
  entity_type text not null default 'portal_access_request',
  entity_id uuid,
  event_metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

create index if not exists portal_access_audit_timeline_idx
  on public.portal_access_audit_events (institution_id, occurred_at desc);

create table if not exists public.portal_access_rate_limits (
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (key_hash, window_start)
);

alter table public.portal_registration_settings enable row level security;
alter table public.portal_access_invitations enable row level security;
alter table public.portal_access_requests enable row level security;
alter table public.portal_access_audit_events enable row level security;
alter table public.portal_access_rate_limits enable row level security;

drop policy if exists portal_registration_settings_admin_manage on public.portal_registration_settings;
create policy portal_registration_settings_admin_manage
  on public.portal_registration_settings for all to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]))
  with check (public.has_institution_role(institution_id, array['owner','admin']::text[]));

drop policy if exists portal_access_invitations_admin_read on public.portal_access_invitations;
create policy portal_access_invitations_admin_read
  on public.portal_access_invitations for select to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]));

drop policy if exists portal_access_requests_applicant_or_admin_read on public.portal_access_requests;
create policy portal_access_requests_applicant_or_admin_read
  on public.portal_access_requests for select to authenticated
  using (
    auth_user_id = (select auth.uid())
    or public.has_institution_role(institution_id, array['owner','admin']::text[])
  );

drop policy if exists portal_access_audit_admin_read on public.portal_access_audit_events;
create policy portal_access_audit_admin_read
  on public.portal_access_audit_events for select to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]));

revoke all on table public.portal_registration_settings from anon, authenticated;
revoke all on table public.portal_access_invitations from anon, authenticated;
revoke all on table public.portal_access_requests from anon, authenticated;
revoke all on table public.portal_access_audit_events from anon, authenticated;
revoke all on table public.portal_access_rate_limits from anon, authenticated;

grant select on table public.portal_registration_settings to authenticated;
grant select on table public.portal_access_invitations to authenticated;
grant select on table public.portal_access_requests to authenticated;
grant select on table public.portal_access_audit_events to authenticated;
grant all on table public.portal_registration_settings to service_role;
grant all on table public.portal_access_invitations to service_role;
grant all on table public.portal_access_requests to service_role;
grant all on table public.portal_access_audit_events to service_role;
grant all on table public.portal_access_rate_limits to service_role;

create or replace function public.portal_consume_registration_rate_limit(
  p_key_hash text,
  p_window_start timestamptz,
  p_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_attempts integer;
begin
  if p_key_hash is null or p_key_hash !~ '^[0-9a-f]{64}$'
     or p_window_start is null or p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'Invalid rate-limit request' using errcode = '22023';
  end if;

  insert into public.portal_access_rate_limits (key_hash, window_start, attempt_count, updated_at)
  values (p_key_hash, p_window_start, 1, now())
  on conflict (key_hash, window_start)
  do update set
    attempt_count = public.portal_access_rate_limits.attempt_count + 1,
    updated_at = now()
  returning attempt_count into v_attempts;

  return v_attempts <= p_limit;
end;
$$;

revoke all on function public.portal_consume_registration_rate_limit(text,timestamptz,integer) from public, anon, authenticated;
grant execute on function public.portal_consume_registration_rate_limit(text,timestamptz,integer) to service_role;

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
      ) then
        raise exception 'The selected guardian contact does not match the verified email' using errcode = '42501';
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

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values (
  'portal-registration-private',
  'portal-registration-private',
  false,
  8388608,
  array['application/pdf','image/jpeg','image/png']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists portal_registration_document_read on storage.objects;
create policy portal_registration_document_read
  on storage.objects for select to authenticated
  using (
    bucket_id = 'portal-registration-private'
    and exists (
      select 1
      from public.portal_access_requests r
      where r.id::text = split_part(name,'/',1)
        and (
          r.auth_user_id = (select auth.uid())
          or public.has_institution_role(r.institution_id,array['owner','admin']::text[])
        )
    )
  );

drop policy if exists portal_registration_document_upload on storage.objects;
create policy portal_registration_document_upload
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portal-registration-private'
    and exists (
      select 1
      from public.portal_access_requests r
      where r.id::text = split_part(name,'/',1)
        and r.auth_user_id = (select auth.uid())
        and r.request_status in ('pending_management_review','correction_requested','documents_required')
    )
  );
