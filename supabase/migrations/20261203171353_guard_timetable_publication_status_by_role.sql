-- Teachers may create timetable entries, but the server keeps those entries in draft
-- until an active institution owner or administrator publishes them. Status changes
-- are guarded server-side so a teacher cannot bypass the publishing controls with a
-- direct PostgREST update or by supplying status='published' during an insert.
create or replace function private.guard_timetable_publication_status_by_role()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    if current_user not in ('service_role', 'postgres')
       and not public.has_institution_role(new.institution_id, array['owner','admin']::text[]) then
      new.status := 'draft';
    end if;
    return new;
  end if;

  if new.status is distinct from old.status
     and current_user not in ('service_role', 'postgres')
     and not public.has_institution_role(old.institution_id, array['owner','admin']::text[]) then
    raise exception 'Only an institution owner or administrator can change timetable publication status.'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function private.guard_timetable_publication_status_by_role() from public, anon;
grant execute on function private.guard_timetable_publication_status_by_role() to authenticated, service_role;

drop trigger if exists timetable_publication_role_guard on public.timetable_entries;
create trigger timetable_publication_role_guard
before insert or update of status on public.timetable_entries
for each row
execute function private.guard_timetable_publication_status_by_role();
