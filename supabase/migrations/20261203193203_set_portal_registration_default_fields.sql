-- Ensure new college registration settings require a current session and class.
alter table public.portal_registration_settings
  alter column required_student_fields
  set default array['admission_no','full_name','date_of_birth','guardian_name','academic_session','class_name']::text[];

