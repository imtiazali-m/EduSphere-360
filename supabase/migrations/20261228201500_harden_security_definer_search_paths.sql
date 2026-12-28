-- Harden SECURITY DEFINER search paths without changing function bodies or data.
-- Apply only after production migration-history reconciliation and a recoverable backup.
begin;

do $$
declare
  r record;
  v_search_path text;
begin
  for r in
    select
      n.nspname as schema_name,
      p.proname as function_name,
      pg_get_function_identity_arguments(p.oid) as identity_arguments,
      setting.value as current_setting
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    cross join lateral (
      select unnest(p.proconfig) as value
    ) setting
    where p.prosecdef
      and n.nspname in ('public', 'private')
      and setting.value like 'search_path=%'
      and setting.value ~ '(^|[=, ])public([, ]|$)'
  loop
    v_search_path := 'pg_catalog, public'
      || case when r.current_setting ~ '(^|[=, ])private([, ]|$)' then ', private' else '' end
      || ', pg_temp';

    execute format(
      'alter function %I.%I(%s) set search_path to %s',
      r.schema_name,
      r.function_name,
      r.identity_arguments,
      v_search_path
    );
  end loop;
end
$$;

-- This function is a trigger handler, not an application RPC.
-- PostgreSQL does not require the invoking role to hold EXECUTE when a trigger fires.
revoke execute on function public.guard_exam_result_mark_correction() from authenticated;

commit;
