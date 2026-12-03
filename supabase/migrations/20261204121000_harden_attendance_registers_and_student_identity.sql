-- GIDC attendance register hardening.
-- This migration is additive for student identity fields and preserves existing attendance rows.
begin;

alter table public.students
  add column if not exists fr_number text,
  add column if not exists father_name text;

alter table public.attendance
  add column if not exists section_name text;

create unique index if not exists students_institution_fr_number_uq
  on public.students (institution_id, fr_number)
  where nullif(btrim(fr_number), '') is not null;

-- A register must be unique by class AND section. Repeated saves update the
-- existing register instead of colliding with this index or creating duplicates.
drop index if exists public.attendance_register_scope_uq;
create unique index attendance_register_scope_uq
  on public.attendance_registers (
    institution_id,
    population,
    (coalesce(class_name, '')),
    (coalesce(section_name, '')),
    attendance_date,
    period_label,
    (coalesce(academic_session_id, '00000000-0000-0000-0000-000000000000'::uuid))
  );

create or replace function public.save_student_attendance_register(
  p_institution_id uuid,
  p_attendance_date date,
  p_class_name text,
  p_section_name text,
  p_campus_id uuid,
  p_period_label text,
  p_rows jsonb,
  p_late_after time without time zone default '08:00:00'
)
returns jsonb
language plpgsql
set search_path = public, pg_temp
as $function$
declare
  v_item jsonb;
  v_student_id uuid;
  v_status text;
  v_count integer := 0;
  v_present integer := 0;
  v_absent integer := 0;
  v_late integer := 0;
  v_register_id uuid;
  v_student_name text;
  v_minutes_late integer;
  v_early_minutes integer;
  v_arrival time;
  v_departure time;
  v_academic_session_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record student attendance.';
  end if;
  if not public.has_institution_role(p_institution_id, array['owner','admin','teacher']) then
    raise exception 'You do not have permission to record student attendance.';
  end if;
  if coalesce(btrim(p_class_name), '') = '' or coalesce(btrim(p_period_label), '') = '' then
    raise exception 'Select a class and attendance period.';
  end if;
  if p_campus_id is not null and not exists(
    select 1 from public.campuses c
    where c.id = p_campus_id and c.institution_id = p_institution_id
  ) then
    raise exception 'The selected branch does not belong to this institution.';
  end if;

  if p_section_name is not null
     and not exists(
       select 1 from public.students s
       where s.institution_id = p_institution_id
         and s.class_name = p_class_name
         and s.section_name = p_section_name
         and s.status = 'active'
         and (p_campus_id is null or s.campus_id = p_campus_id)
     )
     and not exists(
       select 1
       from public.student_placements sp
       join public.classes c on c.id = sp.class_id and c.institution_id = sp.institution_id
       where sp.institution_id = p_institution_id
         and sp.status = 'active'
         and sp.effective_from <= p_attendance_date
         and (sp.effective_to is null or sp.effective_to >= p_attendance_date)
         and c.name = p_class_name
         and c.section = p_section_name
         and (p_campus_id is null or c.campus_id = p_campus_id)
     ) then
    raise exception 'The selected section is not assigned to this class and branch.';
  end if;

  if jsonb_typeof(p_rows) <> 'array'
     or jsonb_array_length(p_rows) < 1
     or jsonb_array_length(p_rows) > 500 then
    raise exception 'The attendance register must contain between 1 and 500 students.';
  end if;

  select s.id into v_academic_session_id
  from public.academic_sessions s
  where s.institution_id = p_institution_id
    and (s.is_current = true or s.status = 'active')
  order by s.is_current desc nulls last, s.start_date desc nulls last
  limit 1;

  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_student_id := (v_item->>'student_id')::uuid;
    v_status := coalesce(v_item->>'status', 'present');
    if v_status not in ('present','absent','late','approved_leave','excused','leave_pending') then
      raise exception 'Invalid student attendance status.';
    end if;

    select s.full_name into v_student_name
    from public.students s
    where s.id = v_student_id
      and s.institution_id = p_institution_id
      and (
        s.class_name = p_class_name
        or exists(
          select 1
          from public.student_placements sp
          join public.classes c on c.id = sp.class_id and c.institution_id = sp.institution_id
          where sp.institution_id = p_institution_id
            and sp.student_id = s.id
            and sp.status = 'active'
            and sp.effective_from <= p_attendance_date
            and (sp.effective_to is null or sp.effective_to >= p_attendance_date)
            and c.name = p_class_name
            and (p_campus_id is null or c.campus_id = p_campus_id)
        )
      )
      and s.status = 'active'
      and (p_campus_id is null or s.campus_id = p_campus_id)
      and (
        p_section_name is null
        or s.section_name = p_section_name
        or exists(
          select 1
          from public.student_placements sp
          join public.classes c on c.id = sp.class_id and c.institution_id = sp.institution_id
          where sp.institution_id = p_institution_id
            and sp.student_id = s.id
            and sp.status = 'active'
            and sp.effective_from <= p_attendance_date
            and (sp.effective_to is null or sp.effective_to >= p_attendance_date)
            and c.name = p_class_name
            and c.section = p_section_name
            and (p_campus_id is null or c.campus_id = p_campus_id)
        )
      );

    if v_student_name is null then
      raise exception 'A selected student is not active in this institution, branch, class and section.';
    end if;

    v_count := v_count + 1;
    if v_status in ('present','late') then v_present := v_present + 1; end if;
    if v_status in ('absent','leave_pending') then v_absent := v_absent + 1; end if;
    if v_status = 'late' then v_late := v_late + 1; end if;
  end loop;

  if (
    select count(distinct(value->>'student_id'))
    from jsonb_array_elements(p_rows)
  ) <> v_count then
    raise exception 'A student appears more than once in this attendance register.';
  end if;

  insert into public.attendance_registers (
    institution_id, campus_id, population, class_name, section_name,
    attendance_date, period_label, method, status, academic_session_id,
    total_count, present_count, absent_count, late_count,
    created_by, published_by, published_at
  ) values (
    p_institution_id, p_campus_id, 'student', p_class_name, nullif(p_section_name, ''),
    p_attendance_date, p_period_label, 'manual', 'saved', v_academic_session_id,
    v_count, v_present, v_absent, v_late,
    auth.uid(), auth.uid(), now()
  )
  on conflict (
    institution_id,
    population,
    (coalesce(class_name, '')),
    (coalesce(section_name, '')),
    attendance_date,
    period_label,
    (coalesce(academic_session_id, '00000000-0000-0000-0000-000000000000'::uuid))
  )
  do update set
    campus_id = excluded.campus_id,
    method = 'manual',
    status = 'saved',
    total_count = excluded.total_count,
    present_count = excluded.present_count,
    absent_count = excluded.absent_count,
    late_count = excluded.late_count,
    published_by = auth.uid(),
    published_at = now(),
    updated_at = now()
  returning id into v_register_id;

  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_student_id := (v_item->>'student_id')::uuid;
    v_status := coalesce(v_item->>'status', 'present');
    v_arrival := nullif(v_item->>'arrival_time', '')::time;
    v_departure := nullif(v_item->>'departure_time', '')::time;
    v_minutes_late := case
      when v_status = 'late' and v_arrival is not null
      then greatest(0, extract(epoch from (v_arrival - p_late_after)) / 60)::integer
      else 0
    end;
    v_early_minutes := greatest(0, coalesce((v_item->>'early_departure_minutes')::integer, 0));

    select s.full_name into v_student_name
    from public.students s
    where s.id = v_student_id
      and s.institution_id = p_institution_id
      and (
        s.class_name = p_class_name
        or exists(
          select 1
          from public.student_placements sp
          join public.classes c on c.id = sp.class_id and c.institution_id = sp.institution_id
          where sp.institution_id = p_institution_id
            and sp.student_id = s.id
            and sp.status = 'active'
            and sp.effective_from <= p_attendance_date
            and (sp.effective_to is null or sp.effective_to >= p_attendance_date)
            and c.name = p_class_name
            and (p_campus_id is null or c.campus_id = p_campus_id)
        )
      )
      and s.status = 'active'
      and (p_campus_id is null or s.campus_id = p_campus_id)
      and (
        p_section_name is null
        or s.section_name = p_section_name
        or exists(
          select 1
          from public.student_placements sp
          join public.classes c on c.id = sp.class_id and c.institution_id = sp.institution_id
          where sp.institution_id = p_institution_id
            and sp.student_id = s.id
            and sp.status = 'active'
            and sp.effective_from <= p_attendance_date
            and (sp.effective_to is null or sp.effective_to >= p_attendance_date)
            and c.name = p_class_name
            and c.section = p_section_name
            and (p_campus_id is null or c.campus_id = p_campus_id)
        )
      );

    insert into public.attendance as saved_attendance (
      institution_id, student_id, student_name, class_name, section_name,
      attendance_date, status, notes, created_by, period_label,
      register_id, campus_id, academic_session_id, source, recorded_at,
      arrival_time, departure_time, minutes_late, early_departure_minutes,
      correction_reason
    ) values (
      p_institution_id, v_student_id, v_student_name, p_class_name, nullif(p_section_name, ''),
      p_attendance_date, v_status, nullif(v_item->>'notes', ''), auth.uid(), p_period_label,
      v_register_id, p_campus_id, v_academic_session_id, 'manual', now(),
      v_arrival, v_departure, v_minutes_late, v_early_minutes,
      nullif(btrim(v_item->>'correction_reason'), '')
    )
    on conflict(institution_id, student_id, attendance_date, period_label)
      where student_id is not null
    do update set
      student_name = excluded.student_name,
      class_name = excluded.class_name,
      section_name = excluded.section_name,
      status = excluded.status,
      notes = excluded.notes,
      register_id = excluded.register_id,
      campus_id = excluded.campus_id,
      academic_session_id = excluded.academic_session_id,
      arrival_time = excluded.arrival_time,
      departure_time = excluded.departure_time,
      minutes_late = excluded.minutes_late,
      early_departure_minutes = excluded.early_departure_minutes,
      correction_reason = coalesce(excluded.correction_reason, saved_attendance.correction_reason),
      corrected_by = case when excluded.correction_reason is not null then auth.uid() else saved_attendance.corrected_by end,
      corrected_at = case when excluded.correction_reason is not null then now() else saved_attendance.corrected_at end,
      updated_at = now();
  end loop;

  return jsonb_build_object(
    'register_id', v_register_id,
    'total', v_count,
    'present', v_present,
    'absent', v_absent,
    'late', v_late,
    'academic_session_id', v_academic_session_id
  );
end;
$function$;

create or replace function public.save_employee_attendance_register(
  p_institution_id uuid,
  p_attendance_date date,
  p_population text,
  p_campus_id uuid,
  p_shift_id uuid,
  p_rows jsonb
)
returns jsonb
language plpgsql
set search_path = public, pg_temp
as $function$
declare
  v_item jsonb;
  v_teacher_id uuid;
  v_status text;
  v_employee_type text;
  v_count integer := 0;
  v_present integer := 0;
  v_absent integer := 0;
  v_late integer := 0;
  v_register_id uuid;
  v_check_in time;
  v_check_out time;
  v_shift_start time;
  v_shift_end time;
  v_grace integer;
  v_late_minutes integer;
  v_early_minutes integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record employee attendance.';
  end if;
  if p_population not in ('teacher','staff') then
    raise exception 'Invalid employee group.';
  end if;
  if not public.has_institution_role(p_institution_id, array['owner','admin']) then
    raise exception 'Only an owner or administrator can record employee attendance.';
  end if;
  if p_campus_id is not null and not exists(
    select 1 from public.campuses c
    where c.id = p_campus_id and c.institution_id = p_institution_id
  ) then
    raise exception 'The selected branch does not belong to this institution.';
  end if;
  if jsonb_typeof(p_rows) <> 'array'
     or jsonb_array_length(p_rows) < 1
     or jsonb_array_length(p_rows) > 500 then
    raise exception 'The attendance register must contain between 1 and 500 employees.';
  end if;

  if p_shift_id is not null then
    select start_time,end_time,grace_minutes
    into v_shift_start,v_shift_end,v_grace
    from public.employee_shifts
    where id = p_shift_id and institution_id = p_institution_id and is_active;
    if not found then
      raise exception 'The selected shift is not available for this institution.';
    end if;
  end if;

  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_teacher_id := (v_item->>'teacher_id')::uuid;
    v_status := coalesce(v_item->>'status', 'present');
    if v_status not in ('present','absent','late','approved_leave','excused','remote','half_day') then
      raise exception 'Invalid employee attendance status.';
    end if;
    select t.employee_type into v_employee_type
    from public.teachers t
    where t.id = v_teacher_id
      and t.institution_id = p_institution_id
      and t.employment_status = 'active'
      and (p_campus_id is null or t.campus_id = p_campus_id);
    if v_employee_type is null then
      raise exception 'An employee is not active in this institution and branch.';
    end if;
    if p_population = 'teacher' and lower(v_employee_type) <> 'teaching' then
      raise exception 'A non-teaching employee was included in teacher attendance.';
    end if;
    if p_population = 'staff' and lower(v_employee_type) = 'teaching' then
      raise exception 'A teacher was included in staff attendance.';
    end if;
    v_count := v_count + 1;
    if v_status in ('present','late','remote') then v_present := v_present + 1; end if;
    if v_status = 'absent' then v_absent := v_absent + 1; end if;
    if v_status = 'late' then v_late := v_late + 1; end if;
  end loop;

  if (
    select count(distinct(value->>'teacher_id'))
    from jsonb_array_elements(p_rows)
  ) <> v_count then
    raise exception 'An employee appears more than once in this attendance register.';
  end if;

  insert into public.attendance_registers (
    institution_id, campus_id, population, class_name, section_name,
    attendance_date, period_label, method, status, academic_session_id,
    total_count, present_count, absent_count, late_count,
    created_by, published_by, published_at
  ) values (
    p_institution_id, p_campus_id, 'staff',
    case when p_population = 'teacher' then 'Teachers' else 'Staff' end,
    null, p_attendance_date, 'Daily', 'manual', 'saved', null,
    v_count, v_present, v_absent, v_late, auth.uid(), auth.uid(), now()
  )
  on conflict (
    institution_id,
    population,
    (coalesce(class_name, '')),
    (coalesce(section_name, '')),
    attendance_date,
    period_label,
    (coalesce(academic_session_id, '00000000-0000-0000-0000-000000000000'::uuid))
  )
  do update set
    campus_id = excluded.campus_id,
    method = 'manual',
    status = 'saved',
    total_count = excluded.total_count,
    present_count = excluded.present_count,
    absent_count = excluded.absent_count,
    late_count = excluded.late_count,
    published_by = auth.uid(),
    published_at = now(),
    updated_at = now()
  returning id into v_register_id;

  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_teacher_id := (v_item->>'teacher_id')::uuid;
    v_status := coalesce(v_item->>'status', 'present');
    v_check_in := nullif(v_item->>'check_in_time', '')::time;
    v_check_out := nullif(v_item->>'check_out_time', '')::time;
    v_late_minutes := case
      when v_shift_start is not null and v_check_in is not null
        and v_check_in > (v_shift_start + make_interval(mins => coalesce(v_grace,0)))
      then greatest(0, extract(epoch from (v_check_in-v_shift_start))/60-coalesce(v_grace,0))::integer
      else 0
    end;
    v_early_minutes := case
      when v_shift_end is not null and v_check_out is not null and v_check_out < v_shift_end
      then greatest(0, extract(epoch from (v_shift_end-v_check_out))/60)::integer
      else 0
    end;
    insert into public.employee_attendance as saved_employee_attendance (
      institution_id,teacher_id,attendance_date,check_in_time,check_out_time,status,notes,recorded_by,
      register_id,source,campus_id,shift_id,minutes_late,early_departure_minutes
    ) values (
      p_institution_id,v_teacher_id,p_attendance_date,v_check_in,v_check_out,v_status,
      nullif(v_item->>'notes',''),auth.uid(),v_register_id,'manual',p_campus_id,p_shift_id,
      v_late_minutes,v_early_minutes
    )
    on conflict(institution_id,teacher_id,attendance_date) do update set
      check_in_time=excluded.check_in_time,
      check_out_time=excluded.check_out_time,
      status=excluded.status,
      notes=excluded.notes,
      recorded_by=auth.uid(),
      register_id=excluded.register_id,
      source='manual',
      campus_id=excluded.campus_id,
      shift_id=excluded.shift_id,
      minutes_late=excluded.minutes_late,
      early_departure_minutes=excluded.early_departure_minutes,
      correction_reason=coalesce(nullif(btrim(v_item->>'correction_reason'),''),saved_employee_attendance.correction_reason),
      corrected_by=case when nullif(btrim(v_item->>'correction_reason'),'') is not null then auth.uid() else saved_employee_attendance.corrected_by end,
      corrected_at=case when nullif(btrim(v_item->>'correction_reason'),'') is not null then now() else saved_employee_attendance.corrected_at end,
      updated_at=now();
  end loop;

  return jsonb_build_object(
    'register_id', v_register_id,
    'population', p_population,
    'total', v_count,
    'present', v_present,
    'absent', v_absent,
    'late', v_late
  );
end;
$function$;

-- Enforce correction history at the row boundary as well as in the UI/RPC.
-- The signed device-review RPC already supplies a correction reason before replacing an existing manual mark.
create or replace function public.guard_student_attendance_correction()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $function$
begin
  if old.status is distinct from new.status
     or (old.arrival_time is not null and old.arrival_time is distinct from new.arrival_time)
     or (old.departure_time is not null and old.departure_time is distinct from new.departure_time) then
    if auth.uid() is null then
      raise exception 'Sign in before changing a saved student attendance mark.';
    end if;
    if not public.has_institution_role(new.institution_id, array['owner','admin','teacher']) then
      raise exception 'You do not have permission to correct student attendance.';
    end if;
    if length(btrim(coalesce(new.correction_reason, ''))) < 5 then
      raise exception 'Enter a correction reason of at least five characters before changing a saved attendance mark.';
    end if;
    new.corrected_by := auth.uid();
    new.corrected_at := now();
  end if;
  return new;
end;
$function$;

drop trigger if exists attendance_require_student_correction on public.attendance;
create trigger attendance_require_student_correction
before update of status, arrival_time, departure_time on public.attendance
for each row execute function public.guard_student_attendance_correction();

revoke all on function public.guard_student_attendance_correction() from public, anon;
grant execute on function public.guard_student_attendance_correction() to authenticated;

-- Attendance register writers are signed-in workflows, never anonymous endpoints.
revoke all on function public.save_student_attendance_register(uuid,date,text,text,uuid,text,jsonb,time without time zone) from public, anon;
revoke all on function public.save_employee_attendance_register(uuid,date,text,uuid,uuid,jsonb) from public, anon;
grant execute on function public.save_student_attendance_register(uuid,date,text,text,uuid,text,jsonb,time without time zone) to authenticated;
grant execute on function public.save_employee_attendance_register(uuid,date,text,uuid,uuid,jsonb) to authenticated;

commit;
