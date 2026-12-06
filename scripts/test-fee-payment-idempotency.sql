\set ON_ERROR_STOP on

-- Disposable PostgreSQL fixture. It applies the exact proposed migration below.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE TABLE public.institutions (id uuid PRIMARY KEY);
CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid LANGUAGE sql STABLE
AS $$ SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid; $$;
GRANT USAGE ON SCHEMA auth TO PUBLIC;
GRANT EXECUTE ON FUNCTION auth.uid() TO PUBLIC;

CREATE TABLE public.test_memberships (
  institution_id uuid NOT NULL, user_id uuid NOT NULL, role text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  PRIMARY KEY (institution_id, user_id, role)
);
CREATE OR REPLACE FUNCTION public.has_institution_role(p_institution_id uuid, p_roles text[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.test_memberships AS m
    WHERE m.institution_id = p_institution_id
      AND m.user_id = auth.uid()
      AND m.status = 'active'
      AND m.role = ANY (p_roles)
  );
$$;
GRANT EXECUTE ON FUNCTION public.has_institution_role(uuid, text[]) TO PUBLIC;

CREATE TABLE public.fee_invoices (
  id uuid PRIMARY KEY,
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  fine_amount numeric(12,2) NOT NULL DEFAULT 0,
  discount_amount numeric(12,2) NOT NULL DEFAULT 0,
  paid_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  due_date date,
  status text NOT NULL DEFAULT 'unpaid'
    CHECK (status IN ('unpaid','partial','paid','overdue')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  balance numeric GENERATED ALWAYS AS (
    ((coalesce(amount,0) + coalesce(fine_amount,0)) - coalesce(discount_amount,0)) - coalesce(paid_amount,0)
  ) STORED,
  CONSTRAINT fee_invoices_check CHECK (paid_amount <= amount)
);
CREATE TABLE public.fee_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES public.fee_invoices(id),
  receipt_number text NOT NULL, receipt_no text,
  payment_date timestamptz NOT NULL DEFAULT now(),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  payment_method text NOT NULL,
  transaction_reference text, payment_reference text,
  status text NOT NULL, remarks text, notes text,
  received_by uuid REFERENCES auth.users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX fee_payments_institution_receipt_no_compat_uidx
  ON public.fee_payments (institution_id, receipt_no)
  WHERE receipt_no IS NOT NULL;
CREATE TABLE public.fee_payment_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  payment_id uuid NOT NULL REFERENCES public.fee_payments(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES public.fee_invoices(id),
  amount numeric(12,2) NOT NULL CHECK (amount > 0)
);
CREATE TABLE public.fee_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  record_type text NOT NULL,
  record_id uuid, action text NOT NULL, details jsonb NOT NULL,
  performed_by uuid REFERENCES auth.users(id), created_at timestamptz NOT NULL DEFAULT now()
);

-- Stand-ins for currently deployed unkeyed legacy overloads.
CREATE OR REPLACE FUNCTION public.record_fee_payment(uuid, numeric, text, text, date, text)
RETURNS void LANGUAGE plpgsql AS $legacy6$ BEGIN RETURN; END; $legacy6$;
CREATE OR REPLACE FUNCTION public.record_fee_payment(uuid, numeric, text, text, text, text, text)
RETURNS void LANGUAGE plpgsql AS $legacy7$ BEGIN RETURN; END; $legacy7$;
REVOKE ALL ON FUNCTION public.record_fee_payment(uuid, numeric, text, text, date, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_fee_payment(uuid, numeric, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_fee_payment(uuid, numeric, text, text, date, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_fee_payment(uuid, numeric, text, text, text, text, text) TO authenticated;

-- Mirror the live fee_payments compatibility trigger so receipt/reference/notes
-- columns are synchronized exactly as they are in the connected project.
CREATE OR REPLACE FUNCTION public.sync_fee_payment_compat_columns()
RETURNS trigger LANGUAGE plpgsql SET search_path = public, pg_temp
AS $payment_compat$
BEGIN
  IF NEW.receipt_no IS NULL OR btrim(NEW.receipt_no) = '' THEN
    NEW.receipt_no := NULLIF(btrim(NEW.receipt_number), '');
  END IF;
  IF NEW.receipt_no IS NULL OR btrim(NEW.receipt_no) = '' THEN
    NEW.receipt_no := 'RCP-' || to_char(coalesce(NEW.payment_date, now()) at time zone 'Asia/Karachi', 'YYYYMMDD')
      || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  END IF;
  NEW.receipt_number := NEW.receipt_no;
  NEW.payment_reference := coalesce(nullif(btrim(NEW.payment_reference), ''), nullif(btrim(NEW.transaction_reference), ''));
  NEW.transaction_reference := NEW.payment_reference;
  NEW.notes := coalesce(nullif(btrim(NEW.notes), ''), nullif(btrim(NEW.remarks), ''));
  NEW.remarks := NEW.notes;
  RETURN NEW;
END;
$payment_compat$;
CREATE TRIGGER sync_fee_payment_compat_columns
BEFORE INSERT OR UPDATE ON public.fee_payments
FOR EACH ROW EXECUTE FUNCTION public.sync_fee_payment_compat_columns();

-- Seed institution and auth identities to retain production-style foreign-key checks.
INSERT INTO public.institutions (id)
VALUES ('10000000-0000-4000-8000-000000000001')
ON CONFLICT DO NOTHING;
INSERT INTO auth.users (id) VALUES
  ('30000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002')
ON CONFLICT DO NOTHING;

-- Verify existing rows are left intact when the nullable request-key column is added.
INSERT INTO public.fee_invoices (id, institution_id, amount, paid_amount, due_date, status)
VALUES ('20000000-0000-4000-8000-000000000099',
        '10000000-0000-4000-8000-000000000001', 1000, 50, current_date + 30, 'partial');
INSERT INTO public.fee_payments (
  id, institution_id, invoice_id, receipt_number, receipt_no,
  payment_date, amount, payment_method, status, received_by
) VALUES (
  '50000000-0000-4000-8000-000000000099',
  '10000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000099',
  'RCP-HISTORY-001', 'RCP-HISTORY-001', now(), 50, 'cash', 'completed',
  '30000000-0000-4000-8000-000000000001'
);

\ir ../supabase/migrations/20261206120000_fee_payment_idempotency.sql

INSERT INTO public.test_memberships (institution_id, user_id, role) VALUES
  ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'owner'),
  ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', 'student');

INSERT INTO public.fee_invoices (
  id, institution_id, amount, fine_amount, discount_amount, paid_amount, due_date, status
) VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1000, 0, 0, 0, current_date + 30, 'unpaid'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 2000, 0, 0, 0, current_date + 30, 'unpaid'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 2000, 0, 0, 0, current_date + 30, 'unpaid'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 2000, 0, 0, 0, current_date + 30, 'unpaid'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', 1000, 150, 50, 0, current_date + 30, 'unpaid');

SELECT set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', false);
SET ROLE authenticated;

DO $retry_test$
DECLARE first_result record; retry_result record;
BEGIN
  SELECT * INTO first_result FROM public.record_fee_payment_idempotent(
    '40000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    300, 'cash', NULL, current_date, 'same-request retry test'
  );
  SELECT * INTO retry_result FROM public.record_fee_payment_idempotent(
    '40000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    300, 'cash', NULL, current_date, 'same-request retry test'
  );
  IF first_result.payment_id IS DISTINCT FROM retry_result.payment_id THEN
    RAISE EXCEPTION 'Same-key retry returned a different payment ID';
  END IF;
  IF first_result.receipt_no IS DISTINCT FROM retry_result.receipt_no THEN
    RAISE EXCEPTION 'Same-key retry returned a different receipt number';
  END IF;
END;
$retry_test$;

DO $changed_payload_test$
BEGIN
  BEGIN
    PERFORM * FROM public.record_fee_payment_idempotent(
      '40000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000001',
      301, 'cash', NULL, current_date, 'same-request retry test'
    );
    RAISE EXCEPTION 'Changed payload was not rejected' USING ERRCODE = 'P9999';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN NULL;
            WHEN SQLSTATE 'P9999' THEN RAISE;
  END;
END;
$changed_payload_test$;

DO $overpayment_test$
BEGIN
  BEGIN
    PERFORM * FROM public.record_fee_payment_idempotent(
      '40000000-0000-4000-8000-000000000004',
      '20000000-0000-4000-8000-000000000001',
      800, 'cash', NULL, current_date, 'must exceed remaining balance'
    );
    RAISE EXCEPTION 'Overpayment was not rejected' USING ERRCODE = 'P9999';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN NULL;
            WHEN SQLSTATE 'P9999' THEN RAISE;
  END;
END;
$overpayment_test$;

DO $partial_payment_test$
BEGIN
  PERFORM * FROM public.record_fee_payment_idempotent(
    '40000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000001',
    200, 'cash', NULL, current_date, 'separate partial payment'
  );
END;
$partial_payment_test$;

DO $adjusted_total_test$
DECLARE v_result record; v_retry record;
BEGIN
  SELECT * INTO v_result
  FROM public.record_fee_payment_idempotent(
    '40000000-0000-4000-8000-000000000006',
    '20000000-0000-4000-8000-000000000005',
    1100, 'cash', 'FINE-INVOICE-TEST', current_date, 'pay adjusted invoice total'
  );
  IF v_result.paid_amount <> 1100 OR v_result.balance <> 0 OR v_result.invoice_status <> 'paid' THEN
    RAISE EXCEPTION 'Fine/discount adjusted invoice did not settle at its true total: paid %, balance %, status %',
      v_result.paid_amount,v_result.balance,v_result.invoice_status;
  END IF;

  -- A retry after the balance reaches zero must return the same canonical payment.
  SELECT * INTO v_retry
  FROM public.record_fee_payment_idempotent(
    '40000000-0000-4000-8000-000000000006',
    '20000000-0000-4000-8000-000000000005',
    1100, 'cash', 'FINE-INVOICE-TEST', current_date, 'pay adjusted invoice total'
  );
  IF v_result.payment_id IS DISTINCT FROM v_retry.payment_id
    OR v_result.receipt_no IS DISTINCT FROM v_retry.receipt_no THEN
    RAISE EXCEPTION 'Full-balance retry created or returned a different payment/receipt.';
  END IF;
END;
$adjusted_total_test$;

RESET ROLE;

DO $integrity_test$
BEGIN
  IF (SELECT paid_amount FROM public.fee_invoices WHERE id = '20000000-0000-4000-8000-000000000005') <> 1100
     OR (SELECT balance FROM public.fee_invoices WHERE id = '20000000-0000-4000-8000-000000000005') <> 0 THEN
    RAISE EXCEPTION 'Fine/discount adjusted invoice should settle at 1100 with zero balance';
  END IF;
  IF (SELECT count(*) FROM public.fee_payments WHERE invoice_id = '20000000-0000-4000-8000-000000000005') <> 1 THEN
    RAISE EXCEPTION 'Fine/discount invoice should have one canonical payment';
  END IF;
  IF (SELECT count(*) FROM public.fee_payments WHERE invoice_id = '20000000-0000-4000-8000-000000000001') <> 2 THEN
    RAISE EXCEPTION 'Expected exactly two distinct legitimate payments for the invoice';
  END IF;
  IF (SELECT sum(amount) FROM public.fee_payments WHERE invoice_id = '20000000-0000-4000-8000-000000000001') <> 500 THEN
    RAISE EXCEPTION 'Payment totals do not match the two legitimate partial payments';
  END IF;
  IF (SELECT paid_amount FROM public.fee_invoices WHERE id = '20000000-0000-4000-8000-000000000001') <> 500 THEN
    RAISE EXCEPTION 'Invoice paid_amount was not updated atomically';
  END IF;
  IF (SELECT count(*) FROM public.fee_payment_allocations a JOIN public.fee_payments p ON p.id = a.payment_id WHERE p.invoice_id = '20000000-0000-4000-8000-000000000001') <> 2 THEN
    RAISE EXCEPTION 'Expected one allocation per canonical payment';
  END IF;
  IF (SELECT count(*) FROM public.fee_audit_logs WHERE record_type = 'payment' AND record_id IN (SELECT id FROM public.fee_payments WHERE invoice_id = '20000000-0000-4000-8000-000000000001')) <> 2 THEN
    RAISE EXCEPTION 'Expected one audit event per canonical payment';
  END IF;
  IF NOT (SELECT idempotency_key IS NULL FROM public.fee_payments WHERE id = '50000000-0000-4000-8000-000000000099') THEN
    RAISE EXCEPTION 'Historical payment row was modified by the idempotency migration';
  END IF;
  IF has_function_privilege('anon', 'public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous role must not execute the new payment RPC';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated role must execute the new payment RPC';
  END IF;
  -- Phase 1 is backward-compatible: old browser sessions keep working until
  -- the new frontend has been deployed and verified.
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Legacy six-argument RPC must remain executable during the expand phase';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Legacy seven-argument RPC must remain executable during the expand phase';
  END IF;
END;
$integrity_test$;

SELECT set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000002', false);
SET ROLE authenticated;
DO $student_denial_test$
BEGIN
  BEGIN
    PERFORM * FROM public.record_fee_payment_idempotent(
      '40000000-0000-4000-8000-000000000005',
      '20000000-0000-4000-8000-000000000001',
      10, 'cash', NULL, current_date, 'student must not collect'
    );
    RAISE EXCEPTION 'Student role was able to record a payment' USING ERRCODE = 'P9999';
  EXCEPTION WHEN SQLSTATE 'P0001' THEN NULL;
            WHEN SQLSTATE 'P9999' THEN RAISE;
  END;
END;
$student_denial_test$;
RESET ROLE;

-- Delay inserts so two distinct invoice locks can race on the same global
-- institution/request key in separate PostgreSQL sessions.
CREATE OR REPLACE FUNCTION public.test_delay_duplicate_payment_insert()
RETURNS trigger LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.invoice_id IN (
    '20000000-0000-4000-8000-000000000002'::uuid,
    '20000000-0000-4000-8000-000000000003'::uuid,
    '20000000-0000-4000-8000-000000000004'::uuid
  ) THEN
    PERFORM pg_sleep(2);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER test_delay_duplicate_payment_insert
BEFORE INSERT ON public.fee_payments
FOR EACH ROW EXECUTE FUNCTION public.test_delay_duplicate_payment_insert();

\echo 'PASS: isolated PostgreSQL 17 migration and core behavior checks passed.'
