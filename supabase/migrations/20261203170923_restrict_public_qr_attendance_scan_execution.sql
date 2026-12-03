-- Restrict the legacy QR attendance RPC to signed-in callers when it is present.
-- Its owner/admin/teacher active-membership check remains inside the function.
-- Some GIDC environments do not contain this legacy RPC because the current QR
-- workspace records into the authorised pending register. Keep this migration
-- safe for those environments while hardening the live deployment that has it.
do $migration$
begin
  if to_regprocedure('public.record_student_attendance_scan(uuid,text,date,text,text,text,uuid)') is not null then
    execute 'revoke execute on function public.record_student_attendance_scan(uuid,text,date,text,text,text,uuid) from public, anon';
    execute 'grant execute on function public.record_student_attendance_scan(uuid,text,date,text,text,text,uuid) to authenticated, service_role';
  end if;
end
$migration$;
