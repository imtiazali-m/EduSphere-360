do $test$
begin
 if has_table_privilege('authenticated','public.workflow_approvals','UPDATE') then raise exception 'authenticated must not have direct UPDATE on workflow_approvals'; end if;
 if has_table_privilege('authenticated','public.workflow_approvals','DELETE') then raise exception 'authenticated must not have direct DELETE on workflow_approvals'; end if;
 if exists(select 1 from pg_policies where schemaname='public' and tablename='workflow_approvals' and cmd in ('UPDATE','DELETE','ALL') and 'authenticated'=any(roles)) then raise exception 'direct authenticated UPDATE/DELETE/ALL approval policies remain'; end if;
 if not exists(select 1 from pg_trigger where tgrelid='public.workflow_approvals'::regclass and tgname='workflow_approvals_guard_request_metadata' and not tgisinternal and tgenabled<>'D') then raise exception 'approval metadata insert guard trigger is missing or disabled'; end if;
 if not has_function_privilege('authenticated','public.decide_institution_setting_approval(uuid,uuid,text,text)','EXECUTE') then raise exception 'authenticated decision RPC grant was removed'; end if;
end;
$test$;
