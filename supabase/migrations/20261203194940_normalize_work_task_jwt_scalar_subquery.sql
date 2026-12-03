-- Preserve the assigned-email check while keeping auth.jwt() in a statement-scoped scalar subquery.
-- The expression is equivalent to the previous comparison; this is a planner/linter optimization.

ALTER POLICY "admins and assignees update work tasks"
ON public.work_tasks
USING (
  has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])
  OR (
    has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text])
    AND lower(assigned_to_email) = lower(((select auth.jwt()) ->> 'email'))
  )
)
WITH CHECK (
  has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])
  OR (
    has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text])
    AND lower(assigned_to_email) = lower(((select auth.jwt()) ->> 'email'))
  )
);

ALTER POLICY "staff view assigned work and admins view all"
ON public.work_tasks
USING (
  has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])
  OR (
    has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text])
    AND lower(assigned_to_email) = lower(((select auth.jwt()) ->> 'email'))
  )
);
