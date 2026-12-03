-- Keep the legacy seven-argument fee-payment signature compatible without
-- preserving its weaker validation. Delegate collection to the six-argument
-- canonical RPC, then persist bank/cheque metadata on the newly created payment.
begin;

create or replace function public.record_fee_payment(
  p_invoice_id uuid,
  p_amount numeric,
  p_payment_method text default 'cash'::text,
  p_transaction_reference text default null::text,
  p_bank_name text default null::text,
  p_cheque_number text default null::text,
  p_remarks text default null::text
)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_institution_id uuid;
  v_payment_id uuid;
  v_payment record;
  v_payment_reference text;
  v_today date;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record a fee payment.';
  end if;

  select institution_id into v_institution_id
  from public.fee_invoices
  where id = p_invoice_id;

  if v_institution_id is null then
    raise exception 'Invoice not found.';
  end if;

  if not public.has_institution_role(
    v_institution_id,
    array['owner','admin','accountant']::text[]
  ) then
    raise exception 'You do not have permission to record fee payments.';
  end if;

  v_today := (now() at time zone 'Asia/Karachi')::date;
  v_payment_reference := coalesce(
    nullif(btrim(p_transaction_reference), ''),
    nullif(btrim(p_cheque_number), '')
  );

  select * into v_payment
  from public.record_fee_payment(
    p_invoice_id,
    p_amount,
    p_payment_method,
    v_payment_reference,
    v_today,
    nullif(btrim(p_remarks), '')
  );

  v_payment_id := v_payment.payment_id;
  if v_payment_id is null then
    raise exception 'The canonical fee payment service did not confirm the payment.';
  end if;

  update public.fee_payments
  set bank_name = nullif(btrim(p_bank_name), ''),
      cheque_number = nullif(btrim(p_cheque_number), '')
  where id = v_payment_id
    and institution_id = v_institution_id
    and received_by = auth.uid();

  if not found then
    raise exception 'The fee payment was recorded but its bank/cheque metadata could not be verified.';
  end if;

  return v_payment_id;
end;
$function$;

revoke all on function public.record_fee_payment(uuid,numeric,text,text,text,text,text) from public, anon;
grant execute on function public.record_fee_payment(uuid,numeric,text,text,text,text,text) to authenticated;

commit;
