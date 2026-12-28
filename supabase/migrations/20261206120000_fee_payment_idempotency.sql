-- GIDC 360: phase 1 (expand) — install idempotent fee-payment RPC while retaining legacy compatibility.
-- Safe for existing payment history: idempotency_key is nullable for historical rows.
-- This migration intentionally does not rewrite or backfill any financial records.

begin;

-- The application and the legacy payment RPCs calculate invoice total as
-- amount + fine_amount - discount_amount. The old table constraint capped
-- paid_amount at amount alone, rejecting a legitimate payment that includes
-- a fine. Replace it only if the live constraint is exactly the known old
-- rule, and refuse to change it if any existing invoice would be invalid.
do $invoice_total_constraint$
declare
  v_existing_constraint text;
  v_invalid_rows bigint;
begin
  select pg_get_constraintdef(c.oid)
    into v_existing_constraint
  from pg_constraint c
  where c.conrelid = 'public.fee_invoices'::regclass
    and c.conname = 'fee_invoices_check'
    and c.contype = 'c';

  if v_existing_constraint is distinct from 'CHECK ((paid_amount <= amount))' then
    raise exception 'Fee invoice balance constraint differs from the audited schema. Stop and review before changing payment logic.';
  end if;

  select count(*)
    into v_invalid_rows
  from public.fee_invoices
  where paid_amount > greatest(
    coalesce(amount,0) + coalesce(fine_amount,0) - coalesce(discount_amount,0),
    0
  );

  if v_invalid_rows > 0 then
    raise exception 'Cannot align invoice paid-amount constraint: % existing invoice rows exceed their adjusted total. Reconcile finance records first.', v_invalid_rows;
  end if;

  alter table public.fee_invoices
    drop constraint fee_invoices_check;

  alter table public.fee_invoices
    add constraint fee_invoices_paid_amount_adjusted_total_check
    check (
      paid_amount <= greatest(
        coalesce(amount,0) + coalesce(fine_amount,0) - coalesce(discount_amount,0),
        0
      )
    );

  comment on constraint fee_invoices_paid_amount_adjusted_total_check on public.fee_invoices is
    'Paid amount cannot exceed the invoice balance formula: amount + fine_amount - discount_amount.';
end;
$invoice_total_constraint$;

alter table public.fee_payments
  add column if not exists idempotency_key uuid;

create unique index if not exists fee_payments_institution_idempotency_key_uq
  on public.fee_payments (institution_id, idempotency_key)
  where idempotency_key is not null;

comment on column public.fee_payments.idempotency_key is
  'Stable client request UUID. Repeated submissions of one payment attempt resolve to the same canonical payment row. Null is retained for historical rows.';

create or replace function public.record_fee_payment_idempotent(
  p_idempotency_key uuid,
  p_invoice_id uuid,
  p_amount numeric,
  p_payment_method text,
  p_payment_reference text default null,
  p_payment_date date default current_date,
  p_notes text default null
)
returns table (
  payment_id uuid,
  receipt_no text,
  invoice_id uuid,
  paid_amount numeric,
  balance numeric,
  invoice_status text
)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $function$
declare
  v_invoice public.fee_invoices%rowtype;
  v_existing_payment public.fee_payments%rowtype;
  v_payment_id uuid;
  v_receipt text;
  v_paid numeric(12,2);
  v_total numeric(12,2);
  v_balance numeric(12,2);
  v_status text;
  v_reference text;
  v_notes text;
  v_date date;
  v_today date;
  v_duplicate boolean := false;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record a payment.';
  end if;

  if p_idempotency_key is null then
    raise exception 'A stable payment request key is required. Refresh the payment form and retry.';
  end if;

  if p_amount is null or p_amount <= 0 or round(p_amount,2) <> p_amount then
    raise exception 'Enter a positive payment amount with at most two decimal places.';
  end if;

  if p_payment_method is null
    or p_payment_method not in ('cash','bank_transfer','card','online','cheque','other') then
    raise exception 'Select a valid payment method.';
  end if;

  if length(coalesce(p_payment_reference,'')) > 2000 or length(coalesce(p_notes,'')) > 5000 then
    raise exception 'Payment reference or notes exceed the allowed length.';
  end if;

  v_today := (now() at time zone 'Asia/Karachi')::date;
  v_date := coalesce(p_payment_date,v_today);
  if v_date > v_today then
    raise exception 'A fee payment date cannot be in the future.';
  end if;

  v_reference := nullif(btrim(p_payment_reference),'');
  v_notes := nullif(btrim(p_notes),'');

  -- Serialise all collections against this invoice. The idempotency lookup
  -- intentionally happens before outstanding-balance validation: a retry
  -- after the first request committed must return that payment, not fail
  -- because its own successful payment reduced the invoice balance.
  select *
    into v_invoice
  from public.fee_invoices
  where id = p_invoice_id
  for update;

  if not found then
    raise exception 'Invoice not found.';
  end if;

  if not public.has_institution_role(
    v_invoice.institution_id,
    array['owner','admin','accountant']::text[]
  ) then
    raise exception 'You do not have permission to record fee payments.';
  end if;

  select *
    into v_existing_payment
  from public.fee_payments
  where institution_id = v_invoice.institution_id
    and idempotency_key = p_idempotency_key;

  v_duplicate := found;

  if not v_duplicate then
    v_total := coalesce(v_invoice.amount,0)
      + coalesce(v_invoice.fine_amount,0)
      - coalesce(v_invoice.discount_amount,0);
    v_balance := v_total - coalesce(v_invoice.paid_amount,0);

    if v_balance < 0 then
      raise exception 'This invoice has an invalid negative balance. Review it before collecting another payment.';
    end if;

    if p_amount > v_balance then
      raise exception 'Payment exceeds the outstanding balance of %.', v_balance;
    end if;

    v_paid := coalesce(v_invoice.paid_amount,0) + p_amount;
    v_balance := v_total - v_paid;

    if v_balance <= 0 then
      v_status := 'paid';
    elsif v_invoice.due_date is not null and v_invoice.due_date < v_today then
      v_status := 'overdue';
    elsif v_paid > 0 then
      v_status := 'partial';
    else
      v_status := 'unpaid';
    end if;

    v_receipt := 'RCP-' || to_char(v_date,'YYYYMMDD') || '-'
      || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));

    -- A concurrent call using this key on a different invoice can race past
    -- the invoice row lock. The unique index is the final guard. If it wins
    -- elsewhere, load and validate the committed canonical row below.
    begin
      insert into public.fee_payments (
        institution_id,
        invoice_id,
        receipt_number,
        receipt_no,
        payment_date,
        amount,
        payment_method,
        transaction_reference,
        payment_reference,
        status,
        remarks,
        notes,
        received_by,
        idempotency_key
      ) values (
        v_invoice.institution_id,
        v_invoice.id,
        v_receipt,
        v_receipt,
        v_date::timestamp at time zone 'Asia/Karachi',
        p_amount,
        p_payment_method,
        v_reference,
        v_reference,
        'completed',
        v_notes,
        v_notes,
        auth.uid(),
        p_idempotency_key
      )
      returning id into v_payment_id;
    exception when unique_violation then
      select *
        into v_existing_payment
      from public.fee_payments
      where institution_id = v_invoice.institution_id
        and idempotency_key = p_idempotency_key;

      if not found then
        raise;
      end if;
      v_duplicate := true;
    end;
  end if;

  if v_duplicate then
    if v_existing_payment.invoice_id is distinct from v_invoice.id
      or v_existing_payment.amount is distinct from p_amount
      or v_existing_payment.payment_method is distinct from p_payment_method
      or nullif(btrim(coalesce(v_existing_payment.transaction_reference,'')),'') is distinct from v_reference
      or nullif(btrim(coalesce(v_existing_payment.payment_reference,'')),'') is distinct from v_reference
      or (v_existing_payment.payment_date at time zone 'Asia/Karachi')::date is distinct from v_date
      or nullif(btrim(coalesce(v_existing_payment.notes,v_existing_payment.remarks,'')),'') is distinct from v_notes then
      raise exception using
        errcode = 'P0001',
        message = 'This payment retry key is already linked to different payment details. Do not submit a second payment. Reopen the original payment attempt and reconcile the ledger.';
    end if;

    v_total := coalesce(v_invoice.amount,0)
      + coalesce(v_invoice.fine_amount,0)
      - coalesce(v_invoice.discount_amount,0);
    v_paid := coalesce(v_invoice.paid_amount,0);
    v_balance := v_total - v_paid;

    return query
      select v_existing_payment.id,
        coalesce(v_existing_payment.receipt_no,v_existing_payment.receipt_number),
        v_invoice.id,
        v_paid,
        v_balance,
        v_invoice.status;
    return;
  end if;

  -- Side effects only happen after a new payment row is secured. Any failure
  -- below aborts the full RPC transaction, including the payment insert.
  insert into public.fee_payment_allocations (
    institution_id,payment_id,invoice_id,amount
  ) values (
    v_invoice.institution_id,v_payment_id,v_invoice.id,p_amount
  );

  insert into public.fee_audit_logs (
    institution_id,record_type,record_id,action,details,performed_by
  ) values (
    v_invoice.institution_id,
    'payment',
    v_payment_id,
    'payment_recorded',
    jsonb_build_object('invoice_id',v_invoice.id,'amount',p_amount,'receipt',v_receipt,'idempotency_key',p_idempotency_key),
    auth.uid()
  );

  update public.fee_invoices
  set paid_amount = v_paid,
      status = v_status,
      updated_at = now()
  where id = v_invoice.id;

  return query
    select v_payment_id,v_receipt,v_invoice.id,v_paid,v_balance,v_status;
end;
$function$;

revoke all on function public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text) from public, anon, authenticated;
grant execute on function public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text) to authenticated;

-- Keep both legacy RPCs executable during the compatibility window.
-- Retire them only after the new frontend has been deployed and verified, in
-- the follow-up 20261206123000 migration.

comment on function public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text) is
  'Records a fee payment exactly once per institution-scoped idempotency UUID and returns the canonical payment on retry.';

notify pgrst, 'reload schema';

commit;
