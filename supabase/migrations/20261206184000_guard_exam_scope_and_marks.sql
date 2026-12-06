-- Enforce examination header integrity and tenant relationships at the database boundary.
-- Existing exam result history is not rewritten; this trigger applies to future inserts/updates.
alter table public.exams
  add constraint exams_total_marks_positive
  check (total_marks > 0);

alter table public.exams
  add constraint exams_pass_marks_valid
  check (pass_marks is null or (pass_marks >= 0 and pass_marks <= total_marks));

alter table public.exams
  add constraint exams_marks_distribution_object
  check (pg_catalog.jsonb_typeof(marks_distribution) = 'object');

create or replace function public.guard_exam_scope_and_marks()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_class_session_id uuid;
  v_class_campus_id uuid;
  v_component record;
  v_component_sum numeric := 0;
  v_component_count integer := 0;
  v_component_mark numeric;
begin
  if nullif(pg_catalog.btrim(new.title),'') is null
     or nullif(pg_catalog.btrim(new.exam_type),'') is null
     or nullif(pg_catalog.btrim(new.class_name),'') is null
     or nullif(pg_catalog.btrim(new.subject),'') is null then
    raise exception 'An examination requires its title, type, class and subject.';
  end if;

  if new.total_marks <= 0 then
    raise exception 'Examination maximum marks must be greater than zero.';
  end if;

  if new.pass_marks is not null
     and (new.pass_marks < 0 or new.pass_marks > new.total_marks) then
    raise exception 'The examination pass mark must be between zero and the maximum marks.';
  end if;

  if pg_catalog.jsonb_typeof(new.marks_distribution) is distinct from 'object' then
    raise exception 'Examination marks distribution must be a JSON object.';
  end if;

  for v_component in
    select component_key, component_value
      from pg_catalog.jsonb_each(new.marks_distribution)
           as components(component_key,component_value)
  loop
    if pg_catalog.jsonb_typeof(v_component.component_value) is distinct from 'number' then
      raise exception 'Every marks-distribution component must contain a numeric mark value.';
    end if;

    v_component_mark := (v_component.component_value #>> '{}')::numeric;
    if v_component_mark < 0 then
      raise exception 'Marks-distribution components cannot be negative.';
    end if;

    v_component_sum := v_component_sum + v_component_mark;
    v_component_count := v_component_count + 1;
  end loop;

  if v_component_count > 0
     and pg_catalog.abs(v_component_sum - new.total_marks) > 0.01 then
    raise exception 'Marks-distribution components must add up to the examination maximum (%).',
      new.total_marks;
  end if;

  if new.class_id is not null then
    select c.academic_session_id, c.campus_id
      into v_class_session_id, v_class_campus_id
      from public.classes as c
     where c.id = new.class_id
       and c.institution_id = new.institution_id
     for share;

    if not found then
      raise exception 'The selected class does not belong to this institution.';
    end if;

    if v_class_session_id is not null
       and new.academic_session_id is distinct from v_class_session_id then
      raise exception 'The selected academic session does not match the class academic session.';
    end if;

    if new.campus_id is not null
       and v_class_campus_id is not null
       and new.campus_id is distinct from v_class_campus_id then
      raise exception 'The selected examination campus does not match the class campus.';
    end if;
  end if;

  if new.subject_id is not null
     and not exists (
       select 1
         from public.subjects as s
        where s.id = new.subject_id
          and s.institution_id = new.institution_id
     ) then
    raise exception 'The selected subject does not belong to this institution.';
  end if;

  if new.academic_session_id is not null
     and not exists (
       select 1
         from public.academic_sessions as s
        where s.id = new.academic_session_id
          and s.institution_id = new.institution_id
     ) then
    raise exception 'The selected academic session does not belong to this institution.';
  end if;

  if new.responsible_staff_id is not null
     and not exists (
       select 1
         from public.teachers as t
        where t.id = new.responsible_staff_id
          and t.institution_id = new.institution_id
     ) then
    raise exception 'The selected responsible staff member does not belong to this institution.';
  end if;

  return new;
end;
$function$;

revoke all on function public.guard_exam_scope_and_marks() from public, anon, authenticated;

drop trigger if exists guard_exam_scope_and_marks on public.exams;
create trigger guard_exam_scope_and_marks
before insert or update on public.exams
for each row execute function public.guard_exam_scope_and_marks();
