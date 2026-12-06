-- Prevent anonymous clients from invoking bulk student and employee attendance writes.
-- Signed-in clients continue to use the existing role-scoped checks in each RPC.
revoke all on function public.save_employee_attendance_register(uuid,date,text,uuid,uuid,jsonb) from public, anon;
grant execute on function public.save_employee_attendance_register(uuid,date,text,uuid,uuid,jsonb) to authenticated, service_role;

revoke all on function public.save_student_attendance_register(uuid,date,text,text,uuid,text,jsonb,time without time zone) from public, anon;
grant execute on function public.save_student_attendance_register(uuid,date,text,text,uuid,text,jsonb,time without time zone) to authenticated, service_role;
