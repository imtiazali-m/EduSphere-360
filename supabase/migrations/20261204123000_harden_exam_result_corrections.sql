-- Require meaningful, user-supplied reasons for corrections to all submitted exam results.
-- Preserve existing role restrictions and append-only mark history triggers.
begin;

create or replace function public.guard_exam_result_mark_correction()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if (
    new.marks_obtained is distinct from old.marks_obtained
    or new.is_absent is distinct from old.is_absent
    or new.remarks is distinct from old.remarks
  ) and old.approval_status <> 'draft'
    and not public.has_institution_role(
      new.institution_id,
      array['owner','admin','exam_officer']::text[]
    ) then
    raise exception 'Submitted marks can only be corrected by an owner, administrator or examination officer.';
  end if;

  if (
    new.marks_obtained is distinct from old.marks_obtained
    or new.is_absent is distinct from old.is_absent
    or new.remarks is distinct from old.remarks
  ) and old.approval_status <> 'draft'
    and length(trim(coalesce(new.correction_reason,''))) < 10 then
    raise exception 'A correction reason of at least 10 characters is required for a submitted result correction.';
  end if;

  return new;
end;
$function$;

revoke all on function public.guard_exam_result_mark_correction() from public, anon;
grant execute on function public.guard_exam_result_mark_correction() to authenticated;

commit;
