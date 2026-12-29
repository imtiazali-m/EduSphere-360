-- Proposed hardening for institutional approval metadata.
-- Apply only after the live migration ledger has been reconciled.
begin;
create or replace function private.guard_workflow_approval_request_metadata()
returns trigger language plpgsql security invoker set search_path = ''
as $function$
declare v_actor uuid := auth.uid();
begin
  if v_actor is not null then
    new.requested_by := v_actor;
    new.status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.decision_notes := null;
  end if;
  return new;
end;
$function$;
revoke all on function private.guard_workflow_approval_request_metadata() from public, anon, authenticated;
drop trigger if exists workflow_approvals_guard_request_metadata on public.workflow_approvals;
create trigger workflow_approvals_guard_request_metadata before insert on public.workflow_approvals
for each row execute function private.guard_workflow_approval_request_metadata();
drop policy if exists workflow_approvals_admin_update on public.workflow_approvals;
drop policy if exists college_custom_scope_update on public.workflow_approvals;
drop policy if exists college_custom_scope_delete on public.workflow_approvals;
revoke update, delete on table public.workflow_approvals from anon, authenticated;
comment on function private.guard_workflow_approval_request_metadata() is
  'For authenticated approval requests, force pending status and server-attributed requester metadata; approval decisions are made only by the guarded decision RPC.';
commit;
