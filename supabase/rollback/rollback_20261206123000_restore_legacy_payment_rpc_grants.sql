-- Emergency rollback for Phase 2 only.
-- Restores the prior authenticated grants to both legacy RPC overloads.
-- Do not grant PUBLIC or anon. The idempotent RPC remains installed and granted.
begin;

grant execute on function public.record_fee_payment(uuid,numeric,text,text,date,text) to authenticated;
grant execute on function public.record_fee_payment(uuid,numeric,text,text,text,text,text) to authenticated;

notify pgrst, 'reload schema';
commit;
