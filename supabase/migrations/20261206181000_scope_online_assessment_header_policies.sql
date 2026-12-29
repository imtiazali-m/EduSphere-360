-- Enforce the same teacher-to-class boundary for direct assessment header writes
-- as for the atomic create RPC and assessment-question link trigger.
drop policy if exists online_assessments_staff_insert on public.online_assessments;
create policy online_assessments_staff_insert
on public.online_assessments
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and (
    public.has_institution_role(
      institution_id,
      array['owner','admin','exam_officer']::text[]
    )
    or (
      public.has_institution_role(institution_id,'teacher')
      and class_id is not null
      and public.can_teach_class(institution_id,class_id)
    )
  )
);

drop policy if exists online_assessments_staff_update on public.online_assessments;
create policy online_assessments_staff_update
on public.online_assessments
for update
to authenticated
using (
  public.has_institution_role(
    institution_id,
    array['owner','admin','exam_officer']::text[]
  )
  or (
    public.has_institution_role(institution_id,'teacher')
    and created_by = (select auth.uid())
    and class_id is not null
    and public.can_teach_class(institution_id,class_id)
  )
)
with check (
  public.has_institution_role(
    institution_id,
    array['owner','admin','exam_officer']::text[]
  )
  or (
    public.has_institution_role(institution_id,'teacher')
    and created_by = (select auth.uid())
    and class_id is not null
    and public.can_teach_class(institution_id,class_id)
  )
);
