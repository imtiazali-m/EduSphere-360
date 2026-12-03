-- Keep employee attendance corrections auditable across the manual register
-- and signed device-review workflow.
begin;

create or replace function public.guard_employee_attendance_correction()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $function$
begin
  if old.status is distinct from new.status
     or (old.check_in_time is not null and old.check_in_time is distinct from new.check_in_time)
     or (old.check_out_time is not null and old.check_out_time is distinct from new.check_out_time) then
    if auth.uid() is null then
      raise exception 'Sign in before changing a saved employee attendance entry.';
    end if;

    if not public.has_institution_role(
      old.institution_id,
      array['owner','admin']::text[]
    ) then
      raise exception 'Only an institution owner or administrator can correct employee attendance.';
    end if;

    if length(btrim(coalesce(new.correction_reason,''))) < 5 then
      raise exception 'A correction reason of at least five characters is required before changing a saved employee attendance entry.';
    end if;

    new.corrected_by := auth.uid();
    new.corrected_at := now();
  end if;

  return new;
end;
$function$;

drop trigger if exists employee_attendance_require_correction on public.employee_attendance;
create trigger employee_attendance_require_correction
before update of status, check_in_time, check_out_time
on public.employee_attendance
for each row
execute function public.guard_employee_attendance_correction();

revoke all on function public.guard_employee_attendance_correction() from public, anon;
grant execute on function public.guard_employee_attendance_correction() to authenticated;

commit;
