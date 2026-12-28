-- Keep full website-admission details on the resulting student record.
-- This is additive and only captures a website enquiry when staff converts it.

create table if not exists public.student_admission_details (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  student_id uuid not null,
  admission_enquiry_id uuid,
  gender text,
  b_form_number text,
  student_phone text,
  residential_address text,
  city text,
  previous_institution text,
  previous_exam text,
  previous_board text,
  previous_roll_number text,
  passing_year integer,
  total_marks numeric,
  obtained_marks numeric,
  guardian_occupation text,
  emergency_contact text,
  details jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_admission_details_student_fk
    foreign key (student_id, institution_id)
    references public.students(id, institution_id)
    on delete cascade,
  constraint student_admission_details_enquiry_fk
    foreign key (admission_enquiry_id, institution_id)
    references public.admission_enquiries(id, institution_id)
    on delete set null,
  constraint student_admission_details_year_check
    check (passing_year is null or passing_year between 1900 and 2200),
  constraint student_admission_details_total_marks_check
    check (total_marks is null or total_marks >= 0),
  constraint student_admission_details_obtained_marks_check
    check (obtained_marks is null or obtained_marks >= 0),
  constraint student_admission_details_marks_range_check
    check (obtained_marks is null or total_marks is null or obtained_marks <= total_marks)
);

create unique index if not exists student_admission_details_student_uq
  on public.student_admission_details(institution_id, student_id);
create index if not exists student_admission_details_enquiry_idx
  on public.student_admission_details(institution_id, admission_enquiry_id);

alter table public.student_admission_details enable row level security;
revoke all on public.student_admission_details from public, anon;
grant select, insert, update, delete on public.student_admission_details to authenticated;

drop policy if exists student_admission_details_admin_read on public.student_admission_details;
create policy student_admission_details_admin_read
  on public.student_admission_details for select to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]));

drop policy if exists student_admission_details_admin_insert on public.student_admission_details;
create policy student_admission_details_admin_insert
  on public.student_admission_details for insert to authenticated
  with check (public.has_institution_role(institution_id, array['owner','admin']::text[]));

drop policy if exists student_admission_details_admin_update on public.student_admission_details;
create policy student_admission_details_admin_update
  on public.student_admission_details for update to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]))
  with check (public.has_institution_role(institution_id, array['owner','admin']::text[]));

drop policy if exists student_admission_details_admin_delete on public.student_admission_details;
create policy student_admission_details_admin_delete
  on public.student_admission_details for delete to authenticated
  using (public.has_institution_role(institution_id, array['owner','admin']::text[]));

create or replace function public.capture_website_admission_details()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_details jsonb;
  v_actor uuid;
  v_passing_year integer;
  v_total_marks numeric;
  v_obtained_marks numeric;
begin
  if new.source <> 'website'
     or new.status <> 'converted'
     or new.converted_student_id is null
     or (old.status = 'converted' and old.converted_student_id = new.converted_student_id) then
    return new;
  end if;

  v_details := coalesce(new.application_details, '{}'::jsonb);
  select s.created_by into v_actor
  from public.students s
  where s.id = new.converted_student_id
    and s.institution_id = new.institution_id;

  if coalesce(v_details->>'passing_year','') ~ '^\d{4}$' then
    v_passing_year := (v_details->>'passing_year')::integer;
  end if;
  if coalesce(v_details->>'total_marks','') ~ '^\d+(\.\d{1,2})?$' then
    v_total_marks := (v_details->>'total_marks')::numeric;
  end if;
  if coalesce(v_details->>'obtained_marks','') ~ '^\d+(\.\d{1,2})?$' then
    v_obtained_marks := (v_details->>'obtained_marks')::numeric;
  end if;

  insert into public.student_admission_details (
    institution_id, student_id, admission_enquiry_id,
    gender, b_form_number, student_phone, residential_address, city,
    previous_institution, previous_exam, previous_board, previous_roll_number,
    passing_year, total_marks, obtained_marks, guardian_occupation,
    emergency_contact, details, created_by, updated_at
  ) values (
    new.institution_id,
    new.converted_student_id,
    new.id,
    nullif(btrim(v_details->>'gender'),''),
    nullif(btrim(v_details->>'b_form_number'),''),
    nullif(btrim(v_details->>'student_phone'),''),
    nullif(btrim(v_details->>'address'),''),
    nullif(btrim(v_details->>'city'),''),
    nullif(btrim(v_details->>'previous_institution'),''),
    nullif(btrim(v_details->>'previous_exam'),''),
    nullif(btrim(v_details->>'previous_board'),''),
    nullif(btrim(v_details->>'previous_roll_number'),''),
    v_passing_year,
    v_total_marks,
    v_obtained_marks,
    nullif(btrim(v_details->>'guardian_occupation'),''),
    nullif(btrim(v_details->>'emergency_contact'),''),
    v_details - 'document_labels',
    v_actor,
    now()
  )
  on conflict (institution_id, student_id) do update
  set admission_enquiry_id = excluded.admission_enquiry_id,
      gender = excluded.gender,
      b_form_number = excluded.b_form_number,
      student_phone = excluded.student_phone,
      residential_address = excluded.residential_address,
      city = excluded.city,
      previous_institution = excluded.previous_institution,
      previous_exam = excluded.previous_exam,
      previous_board = excluded.previous_board,
      previous_roll_number = excluded.previous_roll_number,
      passing_year = excluded.passing_year,
      total_marks = excluded.total_marks,
      obtained_marks = excluded.obtained_marks,
      guardian_occupation = excluded.guardian_occupation,
      emergency_contact = excluded.emergency_contact,
      details = excluded.details,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists capture_website_admission_details_after_conversion on public.admission_enquiries;
create trigger capture_website_admission_details_after_conversion
after update of status, converted_student_id on public.admission_enquiries
for each row
execute function public.capture_website_admission_details();

revoke all on function public.capture_website_admission_details() from public, anon, authenticated;
