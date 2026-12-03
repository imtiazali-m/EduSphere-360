-- Keep the legacy QR attendance RPC available only to signed-in callers.
-- The function validates an active owner/admin/teacher membership internally.
-- The current GIDC QR interface uses the authorised pending attendance register,
-- not this RPC; anonymous callers must not be able to execute this SECURITY DEFINER function.
revoke execute on function public.record_student_attendance_scan(uuid, text, date, text, text, text, uuid) from public, anon;
grant execute on function public.record_student_attendance_scan(uuid, text, date, text, text, text, uuid) to authenticated, service_role;
