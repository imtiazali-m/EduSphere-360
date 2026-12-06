-- Enforce at the database level that one Auth identity maps to at most one student
-- record per institution. The read-only preflight found no existing duplicate links.
create unique index if not exists students_unique_linked_user_per_institution
  on public.students (institution_id, user_id)
  where user_id is not null;
