begin;

-- Build a complete, immutable receipt snapshot from the payment and its linked
-- invoice, student and institution. The trigger is the trusted source of data.
create or replace function public.guard_fee_receipt_payment_eligibility()
returns trigger
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  payment_data jsonb;
  payment_state text;
begin
  select to_jsonb(p)
    into payment_data
  from public.fee_payments p
  where p.id=new.payment_id
    and p.institution_id=new.institution_id;

  if payment_data is null then
    raise exception 'Cannot issue a receipt for a missing or cross-institution payment';
  end if;

  payment_state:=lower(coalesce(payment_data->>'payment_status',payment_data->>'status',''));
  if payment_state in ('pending','initiated','processing','awaiting','failed','failure','cancelled','canceled','void','reversed','unpaid') then
    raise exception 'Cannot issue an official receipt for a payment with status %',payment_state;
  end if;

  select payment_data || jsonb_build_object(
    'student_name',coalesce(nullif(s.full_name,''),i.student_name),
    'student_full_name',coalesce(nullif(s.full_name,''),i.student_name),
    'admission_no',s.admission_no,
    'father_name',s.father_name,
    'class_name',coalesce(nullif(s.class_name,''),nullif(i.class_name,'')),
    'academic_session',i.academic_session,
    'invoice_number',coalesce(nullif(i.invoice_number,''),nullif(i.invoice_no,'')),
    'invoice_no',coalesce(nullif(i.invoice_no,''),nullif(i.invoice_number,'')),
    'fee_title',coalesce(nullif(nullif(btrim(i.fee_title),''),'Paid'),nullif(i.fee_category,''),'Fee payment'),
    'fee_category',i.fee_category,
    'invoice_amount',i.amount,
    'invoice_discount',coalesce(i.discount_amount,0),
    'invoice_fine',coalesce(i.fine_amount,0),
    'invoice_paid_amount',i.paid_amount,
    'invoice_balance',i.balance,
    'institution_name',inst.name,
    'institution_address',inst.address,
    'institution_phone',inst.phone,
    'institution_email',inst.email,
    'institution_website',inst.website,
    'institution_logo_path',inst.logo_path,
    'receipt_snapshot_version',2,
    'receipt_snapshot_captured_at',now()
  )
    into new.payment_snapshot
  from public.fee_invoices i
  join public.institutions inst
    on inst.id=i.institution_id
  left join public.students s
    on s.id=i.student_id
   and s.institution_id=i.institution_id
  where i.id=(payment_data->>'invoice_id')::uuid
    and i.institution_id=new.institution_id;

  if new.payment_snapshot is null then
    raise exception 'Cannot create a complete receipt snapshot without its invoice and institution';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_fee_receipt_payment_eligibility() from public,anon,authenticated;

-- The canonical payment operation now issues the formal receipt in the same
-- PostgreSQL transaction as the payment, allocation, audit entry and invoice update.
create or replace function public.record_fee_payment(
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
set search_path=public,pg_temp
as $$
declare
  v_invoice public.fee_invoices%rowtype;
  v_payment_id uuid;
  v_receipt_no text;
  v_new_paid numeric(12,2);
  v_new_balance numeric(12,2);
  v_total numeric(12,2);
  v_new_status text;
  v_date date;
  v_today date;
  v_campus_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to record a payment.';
  end if;

  if p_amount is null or p_amount<=0 or round(p_amount,2)<>p_amount then
    raise exception 'Enter a positive payment amount with at most two decimal places.';
  end if;

  if p_payment_method is null or p_payment_method not in ('cash','bank_transfer','card','online','cheque','other') then
    raise exception 'Select a valid payment method.';
  end if;

  v_today:=(now() at time zone 'Asia/Karachi')::date;
  v_date:=coalesce(p_payment_date,v_today);
  if v_date>v_today then
    raise exception 'A fee payment date cannot be in the future.';
  end if;

  select *
    into v_invoice
  from public.fee_invoices
  where id=p_invoice_id
  for update;

  if not found then
    raise exception 'Invoice not found.';
  end if;

  if not public.has_institution_role(v_invoice.institution_id,array['owner','admin','accountant']) then
    raise exception 'You do not have permission to record fee payments.';
  end if;

  v_campus_id:=coalesce(
    v_invoice.campus_id,
    (select s.campus_id from public.students s where s.id=v_invoice.student_id and s.institution_id=v_invoice.institution_id)
  );

  if not private.has_institution_permission(
    v_invoice.institution_id,
    'fees',
    'create',
    v_campus_id,
    private.college_department_for_student(v_invoice.student_id)
  ) then
    raise exception 'Your college role cannot record fee payments for this student.';
  end if;

  v_total:=coalesce(v_invoice.amount,0)+coalesce(v_invoice.fine_amount,0)-coalesce(v_invoice.discount_amount,0);
  v_new_balance:=v_total-coalesce(v_invoice.paid_amount,0);

  if v_new_balance<0 then
    raise exception 'This invoice has an invalid negative balance. Review it before collecting another payment.';
  end if;
  if p_amount>v_new_balance then
    raise exception 'Payment exceeds the outstanding balance of %.',v_new_balance;
  end if;

  v_new_paid:=coalesce(v_invoice.paid_amount,0)+p_amount;
  v_new_balance:=v_total-v_new_paid;

  if v_new_balance<=0 then
    v_new_status:='paid';
  elsif v_invoice.due_date is not null and v_invoice.due_date<v_date then
    v_new_status:='overdue';
  elsif v_new_paid>0 then
    v_new_status:='partial';
  else
    v_new_status:='unpaid';
  end if;

  v_receipt_no:='RCP-'||to_char(v_date,'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));

  insert into public.fee_payments(
    institution_id,invoice_id,receipt_number,receipt_no,payment_date,amount,
    payment_method,transaction_reference,payment_reference,status,remarks,notes,
    received_by,campus_id
  )
  values(
    v_invoice.institution_id,v_invoice.id,v_receipt_no,v_receipt_no,
    v_date::timestamp at time zone 'Asia/Karachi',p_amount,p_payment_method,
    nullif(btrim(p_payment_reference),''),nullif(btrim(p_payment_reference),''),
    'completed',nullif(btrim(p_notes),''),nullif(btrim(p_notes),''),auth.uid(),v_campus_id
  )
  returning id into v_payment_id;

  insert into public.fee_payment_allocations(institution_id,payment_id,invoice_id,amount)
  values(v_invoice.institution_id,v_payment_id,v_invoice.id,p_amount);

  insert into public.fee_audit_logs(institution_id,record_type,record_id,action,details,performed_by)
  values(
    v_invoice.institution_id,
    'payment',
    v_payment_id,
    'payment_recorded',
    jsonb_build_object('invoice_id',v_invoice.id,'amount',p_amount,'receipt',v_receipt_no),
    auth.uid()
  );

  update public.fee_invoices
  set paid_amount=v_new_paid,status=v_new_status,updated_at=now()
  where id=v_invoice.id;

  -- Any receipt failure aborts this transaction and rolls back the payment too.
  perform public.issue_fee_receipt(v_invoice.institution_id,v_payment_id,'default');

  return query
  select v_payment_id,v_receipt_no,v_invoice.id,v_new_paid,v_new_balance,v_new_status;
end;
$$;

revoke all on function public.record_fee_payment(uuid,numeric,text,text,date,text) from public,anon;
grant execute on function public.record_fee_payment(uuid,numeric,text,text,date,text) to authenticated;

-- Return the formal receipt number in the same response as the successful
-- payment operation, avoiding a second client-side write request.
create or replace function public.record_fee_payment_with_receipt(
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
  invoice_status text,
  formal_receipt_number text
)
language plpgsql
security invoker
set search_path=public,pg_temp
as $$
declare
  v_payment record;
  v_institution_id uuid;
  v_formal_receipt_number text;
begin
  select *
    into v_payment
  from public.record_fee_payment(
    p_invoice_id,p_amount,p_payment_method,p_payment_reference,p_payment_date,p_notes
  );

  if v_payment.payment_id is null then
    raise exception 'The database did not confirm the fee payment.';
  end if;

  select institution_id
    into v_institution_id
  from public.fee_payments
  where id=v_payment.payment_id;

  select r.receipt_number
    into v_formal_receipt_number
  from public.fee_receipt_ledger r
  where r.institution_id=v_institution_id
    and r.payment_id=v_payment.payment_id;

  if v_formal_receipt_number is null then
    raise exception 'The payment was not accompanied by a formal receipt. The transaction has been cancelled.';
  end if;

  return query
  select
    v_payment.payment_id,
    v_payment.receipt_no,
    v_payment.invoice_id,
    v_payment.paid_amount,
    v_payment.balance,
    v_payment.invoice_status,
    v_formal_receipt_number;
end;
$$;

revoke all on function public.record_fee_payment_with_receipt(uuid,numeric,text,text,date,text) from public,anon,authenticated;
grant execute on function public.record_fee_payment_with_receipt(uuid,numeric,text,text,date,text) to authenticated;

-- Enrich historical receipt snapshots with linked institutional/student details.
-- Existing payment amounts, payment dates and receipt numbers are not changed.
with enriched as (
  select
    r.id,
    r.institution_id,
    r.payment_id,
    r.payment_snapshot || jsonb_build_object(
      'student_name',coalesce(nullif(s.full_name,''),i.student_name),
      'student_full_name',coalesce(nullif(s.full_name,''),i.student_name),
      'admission_no',s.admission_no,
      'father_name',s.father_name,
      'class_name',coalesce(nullif(s.class_name,''),nullif(i.class_name,'')),
      'academic_session',i.academic_session,
      'invoice_number',coalesce(nullif(i.invoice_number,''),nullif(i.invoice_no,'')),
      'invoice_no',coalesce(nullif(i.invoice_no,''),nullif(i.invoice_number,'')),
      'fee_title',coalesce(nullif(nullif(btrim(i.fee_title),''),'Paid'),nullif(i.fee_category,''),'Fee payment'),
      'fee_category',i.fee_category,
      'invoice_amount',i.amount,
      'invoice_discount',coalesce(i.discount_amount,0),
      'invoice_fine',coalesce(i.fine_amount,0),
      'invoice_paid_amount',i.paid_amount,
      'invoice_balance',i.balance,
      'institution_name',inst.name,
      'institution_address',inst.address,
      'institution_phone',inst.phone,
      'institution_email',inst.email,
      'institution_website',inst.website,
      'institution_logo_path',inst.logo_path,
      'receipt_snapshot_version',2,
      'receipt_snapshot_captured_at',now()
    ) as payment_snapshot
  from public.fee_receipt_ledger r
  join public.fee_payments p
    on p.id=r.payment_id and p.institution_id=r.institution_id
  join public.fee_invoices i
    on i.id=p.invoice_id and i.institution_id=p.institution_id
  join public.institutions inst
    on inst.id=r.institution_id
  left join public.students s
    on s.id=i.student_id and s.institution_id=i.institution_id
  where r.payment_snapshot->>'student_name' is null
     or r.payment_snapshot->>'invoice_number' is null
     or r.payment_snapshot->>'institution_name' is null
), updated as (
  update public.fee_receipt_ledger r
  set payment_snapshot=e.payment_snapshot
  from enriched e
  where r.id=e.id
  returning r.id,r.institution_id,r.payment_id
)
insert into public.fee_audit_logs(institution_id,record_type,record_id,action,details,performed_by)
select
  u.institution_id,
  'receipt',
  u.id,
  'receipt_snapshot_enriched',
  jsonb_build_object(
    'payment_id',u.payment_id,
    'fields_added',jsonb_build_array('student_name','admission_no','class_name','invoice_number','fee_title','institution_name','institution_contact')
  ),
  null
from updated u;

commit;
