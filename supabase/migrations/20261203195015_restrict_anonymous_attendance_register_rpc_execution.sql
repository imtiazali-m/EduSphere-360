-- Attendance register RPCs are called from authenticated college workspaces.
-- Remove inherited/public anonymous execution while retaining signed-in users.
REVOKE ALL ON FUNCTION public.save_employee_attendance_register(uuid, date, text, uuid, uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_employee_attendance_register(uuid, date, text, uuid, uuid, jsonb) TO authenticated;

REVOKE ALL ON FUNCTION public.save_student_attendance_register(uuid, date, text, text, uuid, text, jsonb, time without time zone) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_student_attendance_register(uuid, date, text, text, uuid, text, jsonb, time without time zone) TO authenticated;
