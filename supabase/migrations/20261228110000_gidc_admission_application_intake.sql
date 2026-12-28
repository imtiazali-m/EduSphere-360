-- GIDC website admission intake: college-issued, single-use application references.
-- This migration is additive and preserves existing student/admission records.

alter table public.admission_enquiries
  alter column created_by drop not null,
  add column if not exists application_details jsonb not null default '{}'::jsonb,
  add column if not exists document_paths text[] not null default '{}'::text[],
  add column if not exists submitted_by_email text,
  add column if not exists submitted_by_phone text;

create table if not exists public.admission_application_codes (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  code_hash text not null,
  code_last4 text not null check (length(code_last4) between 4 and 6),
  intended_email text,
  intended_phone text,
  class_applied_for text not null,
  academic_session text,
  expires_at timestamptz not null,
  used_at timestamptz,
  used_enquiry_id uuid,
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  constraint admission_application_codes_hash_uq unique (institution_id, code_hash),
  constraint admission_application_codes_used_enquiry_fk
    foreign key (used_enquiry_id, institution_id)
    references public.admission_enquiries(id, institution_id)
    on delete set null
);

alter table public.admission_enquiries
  add column if not exists application_code_id uuid
  references public.admission_application_codes(id) on delete set null;

create index if not exists admission_application_codes_institution_created_idx
  on public.admission_application_codes(institution_id, created_at desc);
create index if not exists admission_enquiries_application_details_idx
  on public.admission_enquiries using gin(application_details);

alter table public.admission_application_codes enable row level security;
revoke all on public.admission_application_codes from anon, authenticated;
grant all on public.admission_application_codes to service_role;

create table if not exists public.admission_application_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.admission_application_rate_limits enable row level security;
revoke all on public.admission_application_rate_limits from anon, authenticated;
grant all on public.admission_application_rate_limits to service_role;

create or replace function public.admission_application_rate_limit(
  p_rate_key text,
  p_window_seconds integer default 900,
  p_max_requests integer default 8
)
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_count integer;
  v_window integer := greatest(60, least(coalesce(p_window_seconds, 900), 3600));
  v_limit integer := greatest(1, least(coalesce(p_max_requests, 8), 30));
begin
  if p_rate_key is null or length(p_rate_key) < 32 then
    raise exception using errcode = '22023', message = 'Invalid rate-limit key';
  end if;

  insert into public.admission_application_rate_limits(rate_key, window_started_at, request_count, updated_at)
  values (p_rate_key, now(), 1, now())
  on conflict (rate_key) do update
  set window_started_at = case
        when public.admission_application_rate_limits.window_started_at
          < now() - make_interval(secs => v_window)
        then now()
        else public.admission_application_rate_limits.window_started_at
      end,
      request_count = case
        when public.admission_application_rate_limits.window_started_at
          < now() - make_interval(secs => v_window)
        then 1
        else public.admission_application_rate_limits.request_count + 1
      end,
      updated_at = now()
  returning request_count into v_count;

  return v_count <= v_limit;
end;
$$;

revoke all on function public.admission_application_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.admission_application_rate_limit(text, integer, integer) to service_role;

create or replace function public.submit_website_admission_application(
  p_code_hash text,
  p_student_name text,
  p_date_of_birth date,
  p_guardian_name text,
  p_guardian_relationship text,
  p_guardian_phone text,
  p_guardian_email text,
  p_submitted_by_email text,
  p_submitted_by_phone text,
  p_application_details jsonb,
  p_document_paths text[]
)
returns table(enquiry_id uuid, enquiry_no text)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_code public.admission_application_codes%rowtype;
  v_enquiry_id uuid;
  v_enquiry_no text;
begin
  if nullif(trim(coalesce(p_student_name, '')), '') is null
     or nullif(trim(coalesce(p_guardian_name, '')), '') is null
     or nullif(trim(coalesce(p_guardian_phone, '')), '') is null then
    raise exception using errcode = '22023', message = 'REQUIRED_FIELDS_MISSING';
  end if;

  if length(trim(p_student_name)) > 160
     or length(trim(p_guardian_name)) > 160
     or length(trim(coalesce(p_guardian_phone, ''))) > 40 then
    raise exception using errcode = '22023', message = 'FIELD_LENGTH_INVALID';
  end if;

  if p_date_of_birth is not null and p_date_of_birth > current_date then
    raise exception using errcode = '22023', message = 'DATE_OF_BIRTH_INVALID';
  end if;

  select * into v_code
  from public.admission_application_codes
  where code_hash = p_code_hash
    and revoked_at is null
    and used_at is null
    and expires_at > now()
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'REFERENCE_INVALID_OR_USED';
  end if;

  if v_code.intended_email is not null
     and lower(trim(coalesce(p_submitted_by_email, ''))) <> v_code.intended_email then
    raise exception using errcode = 'P0001', message = 'REFERENCE_EMAIL_MISMATCH';
  end if;

  if v_code.intended_phone is not null
     and regexp_replace(coalesce(p_submitted_by_phone, ''), '[^0-9]', '', 'g')
       <> regexp_replace(v_code.intended_phone, '[^0-9]', '', 'g') then
    raise exception using errcode = 'P0001', message = 'REFERENCE_PHONE_MISMATCH';
  end if;

  v_enquiry_no := 'WEB-' || to_char(now(), 'YYYY') || '-'
    || upper(substr(translate(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into public.admission_enquiries (
    institution_id,
    enquiry_no,
    student_name,
    date_of_birth,
    class_applied_for,
    academic_session,
    guardian_name,
    guardian_relationship,
    guardian_phone,
    guardian_email,
    source,
    status,
    notes,
    created_by,
    created_at,
    updated_at,
    application_details,
    document_paths,
    submitted_by_email,
    submitted_by_phone,
    application_code_id
  ) values (
    v_code.institution_id,
    v_enquiry_no,
    trim(p_student_name),
    p_date_of_birth,
    v_code.class_applied_for,
    v_code.academic_session,
    trim(p_guardian_name),
    nullif(trim(coalesce(p_guardian_relationship, '')), ''),
    trim(p_guardian_phone),
    nullif(lower(trim(coalesce(p_guardian_email, ''))), ''),
    'website',
    'new',
    'Application submitted through the official college website.',
    null,
    now(),
    now(),
    coalesce(p_application_details, '{}'::jsonb),
    coalesce(p_document_paths, '{}'::text[]),
    nullif(lower(trim(coalesce(p_submitted_by_email, ''))), ''),
    nullif(trim(coalesce(p_submitted_by_phone, '')), ''),
    v_code.id
  )
  returning id into v_enquiry_id;

  update public.admission_application_codes
  set used_at = now(),
      used_enquiry_id = v_enquiry_id
  where id = v_code.id;

  return query select v_enquiry_id, v_enquiry_no;
end;
$$;

revoke all on function public.submit_website_admission_application(
  text, text, date, text, text, text, text, text, text, jsonb, text[]
) from public, anon, authenticated;
grant execute on function public.submit_website_admission_application(
  text, text, date, text, text, text, text, text, text, jsonb, text[]
) to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values (
  'admission-applications',
  'admission-applications',
  false,
  5242880,
  array['application/pdf','image/jpeg','image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
