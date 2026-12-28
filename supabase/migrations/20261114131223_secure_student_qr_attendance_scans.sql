create or replace function public.record_student_attendance_scan(
  p_institution_id uuid,
  p_admission_no text,
  p_attendance_date date,
  p_period_label text,
  p_class_name text,
  p_section_name text default null,
  p_campus_id uuid default null
) returns jsonb
language plpgsql
security definer
set search_path=public,private
as $function$
declare
  v_student record;
  v_existing record;
begin
  if not public.has_institution_role(p_institution_id,array['owner','admin','teacher']) then
    raise exception 'You do not have permission to record student attendance.';
  end if;
  if coalesce(btrim(p_admission_no),'')='' or coalesce(btrim(p_class_name),'')='' or coalesce(btrim(p_period_label),'')='' then
    raise exception 'A valid student ID, class and period are required.';
  end if;
  if p_campus_id is not null and not exists(select 1 from public.campuses c where c.id=p_campus_id and c.institution_id=p_institution_id) then
    raise exception 'The selected campus does not belong to this institution.';
  end if;
  select s.id,s.full_name,s.class_name,s.campus_id into v_student
  from public.students s
  where s.institution_id=p_institution_id and s.admission_no=btrim(p_admission_no)
    and s.status='active' and s.class_name=p_class_name
    and (p_campus_id is null or s.campus_id=p_campus_id)
    and (
      p_section_name is null or exists(
        select 1 from public.student_placements sp
        join public.classes c on c.id=sp.class_id and c.institution_id=sp.institution_id
        where sp.institution_id=p_institution_id and sp.student_id=s.id and sp.status='active'
          and sp.effective_from<=p_attendance_date and (sp.effective_to is null or sp.effective_to>=p_attendance_date)
          and c.name=p_class_name and c.section=p_section_name
          and (p_campus_id is null or c.campus_id=p_campus_id)
      )
    )
  limit 1;
  if not found then raise exception 'No active student matches this ID, class, section and campus.'; end if;

  select a.id,a.status into v_existing
  from public.attendance a
  where a.institution_id=p_institution_id and a.student_id=v_student.id
    and a.attendance_date=p_attendance_date and a.period_label=p_period_label
  for update;
  if found then
    return jsonb_build_object('duplicate',true,'student_id',v_student.id,'student_name',v_student.full_name,'status',v_existing.status);
  end if;

  insert into public.attendance(
    institution_id,student_id,student_name,class_name,attendance_date,status,notes,created_by,
    period_label,campus_id,source,recorded_at,minutes_late,early_departure_minutes
  ) values(
    p_institution_id,v_student.id,v_student.full_name,v_student.class_name,p_attendance_date,'present',
    'QR / barcode attendance scan',(select auth.uid()),p_period_label,p_campus_id,'qr',now(),0,0
  );
  return jsonb_build_object('duplicate',false,'student_id',v_student.id,'student_name',v_student.full_name,'status','present');
exception
  when unique_violation then
    return jsonb_build_object('duplicate',true,'status','already_marked');
end;
$function$;
grant execute on function public.record_student_attendance_scan(uuid,text,date,text,text,text,uuid) to authenticated;
