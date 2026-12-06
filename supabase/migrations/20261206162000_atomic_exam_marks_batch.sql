-- Save an examination class mark register as one all-or-nothing database transaction.
-- This function deliberately runs as SECURITY INVOKER so existing RLS policies remain in force.
create or replace function public.save_exam_marks_batch(
  p_institution_id uuid,
  p_exam_id uuid,
  p_rows jsonb
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_exam public.exams%rowtype;
  v_item jsonb;
  v_student_id uuid;
  v_student public.students%rowtype;
  v_placement_count integer;
  v_placement_class_id uuid;
  v_has_placement_history boolean;
  v_marks numeric;
  v_absent boolean;
  v_remarks text;
  v_correction_reason text;
  v_expected_updated_at timestamptz;
  v_expected_marks numeric;
  v_expected_absent boolean;
  v_expected_remarks text;
  v_expected_approval_status text;
  v_existing public.exam_results%rowtype;
  v_has_existing boolean;
  v_changed boolean;
  v_affected integer;
  v_processed integer := 0;
  v_seen_students uuid[] := array[]::uuid[];
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to save examination marks.';
  end if;

  if p_institution_id is null or p_exam_id is null then
    raise exception 'Select a valid institution and examination.';
  end if;

  if not public.has_institution_role(
    p_institution_id,
    array['owner','admin','teacher','exam_officer']::text[]
  ) then
    raise exception 'Your institution role cannot enter examination marks.';
  end if;

  if pg_catalog.jsonb_typeof(p_rows) is distinct from 'array' then
    raise exception 'Provide a JSON array of student mark rows.';
  end if;

  if pg_catalog.jsonb_array_length(p_rows) = 0 then
    raise exception 'Provide at least one valid student mark row.';
  end if;

  if pg_catalog.jsonb_array_length(p_rows) > 5000 then
    raise exception 'A single mark register cannot contain more than 5,000 rows.';
  end if;

  -- Serialize mark saves and workflow transitions for this examination.
  select e.*
    into v_exam
    from public.exams as e
   where e.id = p_exam_id
     and e.institution_id = p_institution_id
   for share;

  if not found then
    raise exception 'The selected examination is not available in this institution.';
  end if;

  for v_item in
    select item
      from pg_catalog.jsonb_array_elements(p_rows) as rows(item)
  loop
    if pg_catalog.jsonb_typeof(v_item) is distinct from 'object' then
      raise exception 'Every mark row must be a JSON object.';
    end if;

    if pg_catalog.jsonb_typeof(v_item -> 'student_id') is distinct from 'string'
       or pg_catalog.jsonb_typeof(v_item -> 'marks_obtained') is distinct from 'number'
       or pg_catalog.jsonb_typeof(v_item -> 'is_absent') is distinct from 'boolean' then
      raise exception 'Each mark row requires a student ID, numeric marks and an absence flag.';
    end if;

    begin
      v_student_id := (v_item ->> 'student_id')::uuid;
      v_marks := (v_item ->> 'marks_obtained')::numeric;
    exception
      when invalid_text_representation or numeric_value_out_of_range then
        raise exception 'A mark row contains an invalid student ID or numeric mark.';
    end;

    if v_student_id = any(v_seen_students) then
      raise exception 'A student appears more than once in this mark register.';
    end if;
    v_seen_students := pg_catalog.array_append(v_seen_students, v_student_id);

    v_absent := (v_item ->> 'is_absent')::boolean;
    if v_marks < 0 or v_marks > v_exam.total_marks then
      raise exception 'Marks for student % must be between zero and %.',
        v_student_id, v_exam.total_marks;
    end if;
    if v_absent and v_marks <> 0 then
      raise exception 'An absent student must have zero marks.';
    end if;

    select s.*
      into v_student
      from public.students as s
     where s.id = v_student_id
       and s.institution_id = p_institution_id
     for share;

    if not found then
      raise exception 'Student % does not belong to the examination institution.',
        v_student_id;
    end if;

    select pg_catalog.count(*)::integer
      into v_placement_count
      from public.student_placements as sp
     where sp.institution_id = p_institution_id
       and sp.student_id = v_student_id
       and sp.effective_from <= v_exam.exam_date
       and (sp.effective_to is null or sp.effective_to >= v_exam.exam_date);

    if v_placement_count > 1 then
      raise exception 'Student % has overlapping class placements on the examination date. Correct the placement history before saving marks.',
        v_student_id;
    elsif v_placement_count = 1 then
      select sp.class_id
        into v_placement_class_id
        from public.student_placements as sp
       where sp.institution_id = p_institution_id
         and sp.student_id = v_student_id
         and sp.effective_from <= v_exam.exam_date
         and (sp.effective_to is null or sp.effective_to >= v_exam.exam_date)
       order by sp.effective_from desc, sp.created_at desc
       limit 1
       for share;

      if v_exam.class_id is not null then
        if v_placement_class_id is distinct from v_exam.class_id then
          raise exception 'Student % was assigned to a different class on the examination date.',
            v_student_id;
        end if;
      elsif not exists (
        select 1
          from public.classes as c
         where c.id = v_placement_class_id
           and c.institution_id = p_institution_id
           and c.name = v_exam.class_name
      ) then
        raise exception 'Student % was assigned to a different class on the examination date.',
          v_student_id;
      end if;
    else
      select exists (
        select 1
          from public.student_placements as sp
         where sp.institution_id = p_institution_id
           and sp.student_id = v_student_id
      )
      into v_has_placement_history;

      if v_has_placement_history then
        raise exception 'Student % has placement history but no class placement covering the examination date.',
          v_student_id;
      end if;

      if v_student.status <> 'active'
         or v_student.class_name is distinct from v_exam.class_name then
        raise exception 'Student % has no verified class placement for this examination date.',
          v_student_id;
      end if;
    end if;

    if v_item ? 'remarks'
       and pg_catalog.jsonb_typeof(v_item -> 'remarks') not in ('string','null') then
      raise exception 'Remarks must be text or null.';
    end if;
    v_remarks := nullif(pg_catalog.btrim(v_item ->> 'remarks'), '');

    if v_item ? 'correction_reason'
       and pg_catalog.jsonb_typeof(v_item -> 'correction_reason') not in ('string','null') then
      raise exception 'A correction reason must be text or null.';
    end if;
    v_correction_reason := nullif(pg_catalog.btrim(v_item ->> 'correction_reason'), '');
    if pg_catalog.length(coalesce(v_correction_reason,'')) > 1500 then
      raise exception 'A correction reason cannot exceed 1,500 characters.';
    end if;

    if not (
      v_item ? 'expected_updated_at'
      and v_item ? 'expected_marks_obtained'
      and v_item ? 'expected_is_absent'
      and v_item ? 'expected_remarks'
      and v_item ? 'expected_approval_status'
    ) then
      raise exception 'The mark row is missing its concurrency snapshot. Refresh the register and try again.';
    end if;

    select r.*
      into v_existing
      from public.exam_results as r
     where r.institution_id = p_institution_id
       and r.exam_id = p_exam_id
       and r.student_id = v_student_id
     for update;
    v_has_existing := found;

    if v_has_existing then
      if pg_catalog.jsonb_typeof(v_item -> 'expected_updated_at') is distinct from 'string'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_marks_obtained') is distinct from 'number'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_is_absent') is distinct from 'boolean'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_approval_status') is distinct from 'string'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_remarks') not in ('string','null') then
        raise exception 'The saved result changed or was removed while this register was open. Refresh and try again.';
      end if;

      begin
        v_expected_updated_at := (v_item ->> 'expected_updated_at')::timestamptz;
        v_expected_marks := (v_item ->> 'expected_marks_obtained')::numeric;
        v_expected_absent := (v_item ->> 'expected_is_absent')::boolean;
      exception
        when invalid_text_representation or numeric_value_out_of_range or invalid_datetime_format or datetime_field_overflow then
          raise exception 'The saved result snapshot is invalid. Refresh the register and try again.';
      end;

      v_expected_remarks := case
        when pg_catalog.jsonb_typeof(v_item -> 'expected_remarks') = 'null' then null
        else v_item ->> 'expected_remarks'
      end;
      v_expected_approval_status := v_item ->> 'expected_approval_status';

      if v_existing.updated_at is distinct from v_expected_updated_at
         or v_existing.marks_obtained is distinct from v_expected_marks
         or v_existing.is_absent is distinct from v_expected_absent
         or v_existing.remarks is distinct from v_expected_remarks
         or v_existing.approval_status is distinct from v_expected_approval_status then
        raise exception 'A saved result for student % changed while this register was open. Refresh and review the latest result.',
          v_student_id;
      end if;

      v_changed :=
        v_existing.marks_obtained is distinct from v_marks
        or v_existing.is_absent is distinct from v_absent
        or v_existing.remarks is distinct from v_remarks;

      if v_changed and v_existing.approval_status <> 'draft' then
        if not public.has_institution_role(
          p_institution_id,
          array['owner','admin','exam_officer']::text[]
        ) then
          raise exception 'Only an owner, administrator or examination officer can correct submitted examination results.';
        end if;
        if pg_catalog.length(coalesce(v_correction_reason,'')) < 10 then
          raise exception 'A correction reason of at least 10 characters is required for a submitted result correction.';
        end if;
      end if;

      if v_changed then
        update public.exam_results as r
           set marks_obtained = v_marks,
               is_absent = v_absent,
               remarks = v_remarks,
               correction_reason = case
                 when v_existing.approval_status <> 'draft' then v_correction_reason
                 else r.correction_reason
               end,
               updated_at = pg_catalog.now()
         where r.id = v_existing.id
           and r.institution_id = p_institution_id;
        get diagnostics v_affected = row_count;
        if v_affected <> 1 then
          raise exception 'The result for student % could not be updated. No mark rows were saved.', v_student_id;
        end if;
      end if;
    else
      if pg_catalog.jsonb_typeof(v_item -> 'expected_updated_at') <> 'null'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_marks_obtained') <> 'null'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_is_absent') <> 'null'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_remarks') <> 'null'
         or pg_catalog.jsonb_typeof(v_item -> 'expected_approval_status') <> 'null' then
        raise exception 'A result row changed while this register was open. Refresh and try again.';
      end if;

      if v_exam.status = 'published'
         or exists (
           select 1
             from public.exam_results as r
            where r.institution_id = p_institution_id
              and r.exam_id = p_exam_id
              and r.approval_status <> 'draft'
         ) then
        raise exception 'New marks cannot be added after the examination approval workflow has started. Ask an authorised examination officer to review the workflow.';
      end if;

      insert into public.exam_results (
        institution_id,
        exam_id,
        student_id,
        marks_obtained,
        total_marks,
        is_absent,
        remarks,
        created_by,
        campus_id,
        approval_status,
        result_status
      ) values (
        p_institution_id,
        p_exam_id,
        v_student_id,
        v_marks,
        v_exam.total_marks,
        v_absent,
        v_remarks,
        auth.uid(),
        v_exam.campus_id,
        'draft',
        'draft'
      );
    end if;

    v_processed := v_processed + 1;
  end loop;

  return v_processed;
end;
$function$;

revoke all on function public.save_exam_marks_batch(uuid,uuid,jsonb) from public, anon;
grant execute on function public.save_exam_marks_batch(uuid,uuid,jsonb) to authenticated;
comment on function public.save_exam_marks_batch(uuid,uuid,jsonb) is
  'Atomically validates and saves one examination mark register. SECURITY INVOKER preserves row-level security; audit and correction history continue through existing table triggers.';
