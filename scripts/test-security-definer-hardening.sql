-- Read-only acceptance checks for SECURITY DEFINER hardening.
-- Run after the migration. Each query should return the expected result noted above it.

-- 1) Must return zero: SECURITY DEFINER functions with public in search_path but
-- without pg_catalog first and pg_temp explicitly last.
select count(*) as unsafe_search_path_count
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef
  and n.nspname in ('public', 'private')
  and exists (
    select 1
    from unnest(coalesce(p.proconfig, array[]::text[])) setting
    where setting like 'search_path=%'
      and setting ~ '(^|[=, ])public([, ]|$)'
      and (
        setting !~ '^search_path=pg_catalog'
        or setting !~ 'pg_temp$'
      )
  );

-- 2) Must return zero: trigger-only function still directly executable by authenticated.
select count(*) as trigger_rpc_execute_count
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
where n.nspname = 'public'
  and p.proname = 'guard_exam_result_mark_correction'
  and pg_get_function_identity_arguments(p.oid) = ''
  and a.grantee = (select oid from pg_roles where rolname = 'authenticated')
  and a.privilege_type = 'EXECUTE';

-- 3) Must return zero: PUBLIC or anon can execute public-schema SECURITY DEFINER functions.
select count(*) as public_or_anon_execute_count
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
where p.prosecdef
  and n.nspname = 'public'
  and a.privilege_type = 'EXECUTE'
  and (
    a.grantee = 0
    or a.grantee = (select oid from pg_roles where rolname = 'anon')
  );

-- 4) Inventory retained authenticated RPCs for owner review; these are intentionally not blanket-revoked.
select p.proname, pg_get_function_identity_arguments(p.oid) as arguments,
       p.proconfig as function_settings
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef
  and n.nspname = 'public'
  and has_function_privilege('authenticated', p.oid, 'EXECUTE')
order by p.proname, arguments;
