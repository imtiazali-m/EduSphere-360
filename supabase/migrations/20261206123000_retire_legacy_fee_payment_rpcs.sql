-- GIDC 360: phase 2 (contract) — retire legacy non-idempotent payment RPCs.
-- Apply only after the idempotent frontend is deployed and live-verified.
-- The earlier expand migration has already installed the replacement RPC.
begin;

revoke all on function public.record_fee_payment(uuid,numeric,text,text,date,text) from public, anon, authenticated;
revoke all on function public.record_fee_payment(uuid,numeric,text,text,text,text,text) from public, anon, authenticated;

comment on function public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text) is
  'Only supported fee-payment writer. Records a payment once per institution-scoped idempotency UUID and returns the canonical payment on retry.';

notify pgrst, 'reload schema';
commit;
