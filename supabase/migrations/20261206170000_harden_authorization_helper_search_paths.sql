-- Harden shared SECURITY DEFINER authorization helpers against search_path shadowing.
-- Every relation/function reference in these reviewed helper bodies is schema-qualified.
-- Keep their logic and caller grants unchanged; only pin the function-local search_path.
alter function public.can_teach_class(uuid, uuid) set search_path = '';
alter function public.can_view_class(uuid, text) set search_path = '';
alter function public.can_view_student(uuid) set search_path = '';
alter function public.has_institution_role(uuid, text) set search_path = '';
alter function public.has_institution_role(uuid, text[]) set search_path = '';
alter function public.is_admin_for_user(uuid) set search_path = '';
alter function public.is_institution_member(uuid) set search_path = '';

