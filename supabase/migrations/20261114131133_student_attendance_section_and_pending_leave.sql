alter table public.attendance drop constraint if exists attendance_status_check;
alter table public.attendance add constraint attendance_status_check
check (status = any (array['present','absent','late','excused','approved_leave','leave_pending']::text[]));

create or replace function public.save_student_attendance_register(
  p_institution_id uuid,
  p_attendance_date date,
  p_class_name text,
  p_section_name text,
  p_campus_id uuid,
  p_period_label text,
  p_rows jsonb,
  p_late_after time without time zone default '08:00:00'
) returns jsonb
language plpgsql
set search_path=public
as $function$
declare
  v_item jsonb;
  v_student_id uuid;
  v_status text;
  v_count integer:=0;
  v_present integer:=0;
  v_absent integer:=0;
  v_late integer:=0;
  v_register_id uuid;
  v_student_name text;
  v_minutes_late integer;
  v_early_minutes integer;
  v_arrival time;
  v_departure time;
begin
  if not public.has_institution_role(p_institution_id,array['owner','admin','teacher']) then
    raise exception 'You do not have permission to record student attendance.';
  end if;
  if coalesce(btrim(p_class_name),'')='' or coalesce(btrim(p_period_label),'')='' then
    raise exception 'Select a class and attendance period.';
  end if;
  if p_campus_id is not null and not exists(select 1 from public.campuses c where c.id=p_campus_id and c.institution_id=p_institution_id) then
    raise exception 'The selected branch does not belong to this institution.';
  end if;
  if p_section_name is not null and not exists(
    select 1 from public.classes c
    where c.institution_id=p_institution_id and c.name=p_class_name and c.section=p_section_name
      and (p_campus_id is null or c.campus_id=p_campus_id) and c.is_active=true
  ) then raise exception 'The selected section is not part of this class and branch.'; end if;
  if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)<1 or jsonb_array_length(p_rows)>500 then
    raise exception 'The attendance register must contain between 1 and 500 students.';
  end if;
  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_student_id:=(v_item->>'student_id')::uuid;
    v_status:=coalesce(v_item->>'status','present');
    if v_status not in ('present','absent','late','approved_leave','excused','leave_pending') then raise exception 'Invalid student attendance status.'; end if;
    select s.full_name into v_student_name from public.students s
    where s.id=v_student_id and s.institution_id=p_institution_id
      and s.class_name=p_class_name and s.status='active'
      and (p_campus_id is null or s.campus_id=p_campus_id)
      and (
        p_section_name is null
        or exists(
          select 1 from public.student_placements sp
          join public.classes c on c.id=sp.class_id and c.institution_id=sp.institution_id
          where sp.institution_id=p_institution_id and sp.student_id=s.id
            and sp.status='active' and sp.effective_from<=p_attendance_date
            and (sp.effective_to is null or sp.effective_to>=p_attendance_date)
            and c.name=p_class_name and c.section=p_section_name
            and (p_campus_id is null or c.campus_id=p_campus_id)
        )
      );
    if v_student_name is null then raise exception 'A selected student is not active in this institution, branch, class and section.'; end if;
    v_count:=v_count+1;
    if v_status in ('present','late') then v_present:=v_present+1; end if;
    if v_status in ('absent','leave_pending') then v_absent:=v_absent+1; end if;
    if v_status='late' then v_late:=v_late+1; end if;
  end loop;
  if (select count(distinct(value->>'student_id')) from jsonb_array_elements(p_rows))<>v_count then
    raise exception 'A student appears more than once in this attendance register.';
  end if;
  insert into public.attendance_registers(
    institution_id,campus_id,population,class_name,section_name,attendance_date,period_label,method,status,
    total_count,present_count,absent_count,late_count,created_by,published_by,published_at
  ) values(
    p_institution_id,p_campus_id,'student',p_class_name,nullif(p_section_name,''),p_attendance_date,
    p_period_label,'manual','saved',v_count,v_present,v_absent,v_late,(select auth.uid()),(select auth.uid()),now()
  ) returning id into v_register_id;
  for v_item in select value from jsonb_array_elements(p_rows) loop
    v_student_id:=(v_item->>'student_id')::uuid;
    v_status:=coalesce(v_item->>'status','present');
    v_arrival:=nullif(v_item->>'arrival_time','')::time;
    v_departure:=nullif(v_item->>'departure_time','')::time;
    v_minutes_late:=case when v_status='late' and v_arrival is not null then greatest(0,extract(epoch from(v_arrival-p_late_after))/60)::integer else 0 end;
    v_early_minutes:=greatest(0,coalesce((v_item->>'early_departure_minutes')::integer,0));
    select s.full_name into v_student_name from public.students s
    where s.id=v_student_id and s.institution_id=p_institution_id
      and s.class_name=p_class_name and s.status='active'
      and (p_campus_id is null or s.campus_id=p_campus_id)
      and (
        p_section_name is null
        or exists(
          select 1 from public.student_placements sp
          join public.classes c on c.id=sp.class_id and c.institution_id=sp.institution_id
          where sp.institution_id=p_institution_id and sp.student_id=s.id
            and sp.status='active' and sp.effective_from<=p_attendance_date
            and (sp.effective_to is null or sp.effective_to>=p_attendance_date)
            and c.name=p_class_name and c.section=p_section_name
            and (p_campus_id is null or c.campus_id=p_campus_id)
        )
      );
    insert into public.attendance(
      institution_id,student_id,student_name,class_name,attendance_date,status,notes,created_by,period_label,
      register_id,campus_id,source,recorded_at,arrival_time,departure_time,minutes_late,early_departure_minutes
    ) values(
      p_institution_id,v_student_id,v_student_name,p_class_name,p_attendance_date,v_status,nullif(v_item->>'notes',''),
      (select auth.uid()),p_period_label,v_register_id,p_campus_id,'manual',now(),v_arrival,v_departure,v_minutes_late,v_early_minutes
    )
    on conflict(institution_id,student_id,attendance_date,period_label) where student_id is not null
    do update set student_name=excluded.student_name,class_name=excluded.class_name,status=excluded.status,notes=excluded.notes,
      register_id=excluded.register_id,campus_id=excluded.campus_id,arrival_time=excluded.arrival_time,departure_time=excluded.departure_time,
      minutes_late=excluded.minutes_late,early_departure_minutes=excluded.early_departure_minutes,
      correction_reason=nullif(v_item->>'correction_reason',''),corrected_by=(select auth.uid()),corrected_at=now(),updated_at=now();
  end loop;
  return jsonb_build_object('register_id',v_register_id,'total',v_count,'present',v_present,'absent',v_absent,'late',v_late);
end;
$function$;

grant execute on function public.save_student_attendance_register(uuid,date,text,text,uuid,text,jsonb,time) to authenticated;
