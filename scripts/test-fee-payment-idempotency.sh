#!/usr/bin/env bash
set -euo pipefail

OWNER_ID='30000000-0000-4000-8000-000000000001'
INSTITUTION_ID='10000000-0000-4000-8000-000000000001'
INVOICE_A='20000000-0000-4000-8000-000000000002'
INVOICE_B='20000000-0000-4000-8000-000000000003'
REQUEST_KEY='40000000-0000-4000-8000-000000000003'
IDENTICAL_REQUEST_KEY='40000000-0000-4000-8000-000000000004'
INVOICE_C='20000000-0000-4000-8000-000000000004'
OUT_A="${RUNNER_TEMP:-/tmp}/gidc-payment-race-a.out"
OUT_B="${RUNNER_TEMP:-/tmp}/gidc-payment-race-b.out"
ERR_A="${RUNNER_TEMP:-/tmp}/gidc-payment-race-a.err"
ERR_B="${RUNNER_TEMP:-/tmp}/gidc-payment-race-b.err"

# Prove Phase 1 refuses to relax the invoice constraint when an existing
# row is already above its adjusted total. This is an isolated second database.
PREFLIGHT_DB='gidc_payment_preflight_bad'
PREFLIGHT_OUT="${RUNNER_TEMP:-/tmp}/gidc-payment-preflight.out"
PREFLIGHT_ERR="${RUNNER_TEMP:-/tmp}/gidc-payment-preflight.err"
createdb "$PREFLIGHT_DB"
psql -X -v ON_ERROR_STOP=1 -d "$PREFLIGHT_DB" <<'SQL'
CREATE TABLE public.fee_invoices (
  id uuid PRIMARY KEY,
  amount numeric(12,2) NOT NULL,
  fine_amount numeric(12,2) NOT NULL DEFAULT 0,
  discount_amount numeric(12,2) NOT NULL DEFAULT 0,
  paid_amount numeric(12,2) NOT NULL DEFAULT 0,
  CONSTRAINT fee_invoices_check CHECK (paid_amount <= amount)
);
CREATE TABLE public.fee_payments (id uuid PRIMARY KEY, institution_id uuid NOT NULL);
-- Old check passes (950 <= 1000), but adjusted total is only 900.
INSERT INTO public.fee_invoices (id,amount,fine_amount,discount_amount,paid_amount)
VALUES ('90000000-0000-4000-8000-000000000001',1000,0,100,950);
SQL
if psql -X -v ON_ERROR_STOP=1 -d "$PREFLIGHT_DB" -f supabase/migrations/20261206120000_fee_payment_idempotency.sql >"$PREFLIGHT_OUT" 2>"$PREFLIGHT_ERR"; then
  echo "ERROR: Phase 1 migration accepted an existing invoice above its adjusted total."
  dropdb "$PREFLIGHT_DB"
  exit 1
fi
if ! grep -qi "existing invoice rows exceed their adjusted total" "$PREFLIGHT_ERR"; then
  echo "ERROR: Phase 1 aborted for an unexpected reason instead of the adjusted-total preflight."
  cat "$PREFLIGHT_ERR"
  dropdb "$PREFLIGHT_DB"
  exit 1
fi
PREFLIGHT_CONSTRAINT="$(psql -X -qAt -v ON_ERROR_STOP=1 -d "$PREFLIGHT_DB" -c "SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid='public.fee_invoices'::regclass AND conname='fee_invoices_check';")"
PREFLIGHT_KEY_COLUMN="$(psql -X -qAt -v ON_ERROR_STOP=1 -d "$PREFLIGHT_DB" -c "SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='fee_payments' AND column_name='idempotency_key';")"
[[ "$PREFLIGHT_CONSTRAINT" == "CHECK ((paid_amount <= amount))" ]] || { echo "Original invoice constraint changed despite the preflight abort."; exit 1; }
[[ "$PREFLIGHT_KEY_COLUMN" == "0" ]] || { echo "Payment schema changed despite the preflight abort."; exit 1; }
dropdb "$PREFLIGHT_DB"
echo "PASS: adjusted-total preflight aborted safely on an invalid historical invoice and left the original constraint/schema unchanged."

psql -X -v ON_ERROR_STOP=1 -f scripts/test-fee-payment-idempotency.sql

run_race_request() {
  local invoice_id="$1"
  local output="$2"
  local error="$3"
  psql -X -v ON_ERROR_STOP=1 -qAt \
    -c "SET \"request.jwt.claim.sub\" = '${OWNER_ID}';
        SET ROLE authenticated;
        SELECT payment_id
        FROM public.record_fee_payment_idempotent(
          '${REQUEST_KEY}'::uuid,
          '${invoice_id}'::uuid,
          400,
          'bank_transfer',
          'CONCURRENT-REF',
          current_date,
          'concurrent key collision'
        );
        RESET ROLE;" >"$output" 2>"$error"
}

set +e
run_race_request "$INVOICE_A" "$OUT_A" "$ERR_A" &
PID_A=$!
sleep 0.2
run_race_request "$INVOICE_B" "$OUT_B" "$ERR_B" &
PID_B=$!
wait "$PID_A"
STATUS_A=$?
wait "$PID_B"
STATUS_B=$?
set -e

if [[ "$STATUS_A" -eq 0 && "$STATUS_B" -ne 0 ]]; then
  WINNER_OUT="$OUT_A"
  LOSER_ERR="$ERR_B"
elif [[ "$STATUS_B" -eq 0 && "$STATUS_A" -ne 0 ]]; then
  WINNER_OUT="$OUT_B"
  LOSER_ERR="$ERR_A"
else
  echo "Expected one successful request and one rejected cross-invoice duplicate key. statuses: A=$STATUS_A B=$STATUS_B"
  cat "$ERR_A" "$ERR_B"
  exit 1
fi

if ! grep -qi "already linked to different payment details" "$LOSER_ERR"; then
  echo "The concurrent loser did not fail with the expected idempotency-key payload conflict."
  cat "$LOSER_ERR"
  exit 1
fi

PAYMENT_ID="$(tr -d '\r\n' < "$WINNER_OUT")"
if [[ ! "$PAYMENT_ID" =~ ^[0-9a-fA-F-]{36}$ ]]; then
  echo "The winning call did not return a valid canonical payment ID: $PAYMENT_ID"
  cat "$OUT_A" "$OUT_B" "$ERR_A" "$ERR_B"
  exit 1
fi

PAYMENT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payments WHERE institution_id='${INSTITUTION_ID}' AND idempotency_key='${REQUEST_KEY}';")"
ALLOCATION_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payment_allocations WHERE payment_id='${PAYMENT_ID}';")"
AUDIT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_audit_logs WHERE record_type='payment' AND record_id='${PAYMENT_ID}';")"
PAID_TOTAL="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT sum(paid_amount) FROM public.fee_invoices WHERE id IN ('${INVOICE_A}','${INVOICE_B}');")"

[[ "$PAYMENT_COUNT" == "1" ]] || { echo "Concurrent request created $PAYMENT_COUNT payment rows (expected 1)."; exit 1; }
[[ "$ALLOCATION_COUNT" == "1" ]] || { echo "Concurrent request created $ALLOCATION_COUNT allocations (expected 1)."; exit 1; }
[[ "$AUDIT_COUNT" == "1" ]] || { echo "Concurrent request created $AUDIT_COUNT audit rows (expected 1)."; exit 1; }
[[ "$PAID_TOTAL" == "400.00" || "$PAID_TOTAL" == "400" ]] || { echo "Unexpected invoice paid total after duplicate-key race: $PAID_TOTAL"; exit 1; }

echo "PASS: concurrent requests sharing one institution-scoped key across different invoices reject the conflicting request and persist one payment."

# Two simultaneous submissions for the same invoice/key/payload must both
# receive the same canonical payment ID. The invoice row lock serialises them;
# the second request finds the first committed row before the balance check.
OUT_C="${RUNNER_TEMP:-/tmp}/gidc-payment-identical-c.out"
OUT_D="${RUNNER_TEMP:-/tmp}/gidc-payment-identical-d.out"
ERR_C="${RUNNER_TEMP:-/tmp}/gidc-payment-identical-c.err"
ERR_D="${RUNNER_TEMP:-/tmp}/gidc-payment-identical-d.err"

run_identical_request() {
  local output="$1"
  local error="$2"
  psql -X -v ON_ERROR_STOP=1 -qAt \
    -c "SET \"request.jwt.claim.sub\" = '${OWNER_ID}';
        SET ROLE authenticated;
        SELECT payment_id
        FROM public.record_fee_payment_idempotent(
          '${IDENTICAL_REQUEST_KEY}'::uuid,
          '${INVOICE_C}'::uuid,
          400,
          'bank_transfer',
          'IDENTICAL-CONCURRENT-REF',
          current_date,
          'identical concurrent retry'
        );
        RESET ROLE;" >"$output" 2>"$error"
}

run_identical_request "$OUT_C" "$ERR_C" &
PID_C=$!
sleep 0.2
run_identical_request "$OUT_D" "$ERR_D" &
PID_D=$!
wait "$PID_C"
wait "$PID_D"

PAYMENT_ID_C="$(tr -d '\r\n' < "$OUT_C")"
PAYMENT_ID_D="$(tr -d '\r\n' < "$OUT_D")"
[[ "$PAYMENT_ID_C" =~ ^[0-9a-fA-F-]{36}$ ]] || { echo "First identical retry returned no canonical payment ID: $PAYMENT_ID_C"; cat "$ERR_C"; exit 1; }
[[ "$PAYMENT_ID_C" == "$PAYMENT_ID_D" ]] || { echo "Identical concurrent retries returned different payment IDs: $PAYMENT_ID_C vs $PAYMENT_ID_D"; cat "$OUT_C" "$OUT_D" "$ERR_C" "$ERR_D"; exit 1; }

IDENTICAL_PAYMENT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payments WHERE institution_id='${INSTITUTION_ID}' AND idempotency_key='${IDENTICAL_REQUEST_KEY}';")"
IDENTICAL_ALLOCATION_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payment_allocations WHERE payment_id='${PAYMENT_ID_C}';")"
IDENTICAL_AUDIT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_audit_logs WHERE record_type='payment' AND record_id='${PAYMENT_ID_C}';")"
IDENTICAL_PAID="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT paid_amount FROM public.fee_invoices WHERE id='${INVOICE_C}';")"

[[ "$IDENTICAL_PAYMENT_COUNT" == "1" ]] || { echo "Identical concurrent retry created $IDENTICAL_PAYMENT_COUNT payments (expected 1)."; exit 1; }
[[ "$IDENTICAL_ALLOCATION_COUNT" == "1" ]] || { echo "Identical concurrent retry created $IDENTICAL_ALLOCATION_COUNT allocations (expected 1)."; exit 1; }
[[ "$IDENTICAL_AUDIT_COUNT" == "1" ]] || { echo "Identical concurrent retry created $IDENTICAL_AUDIT_COUNT audit rows (expected 1)."; exit 1; }
[[ "$IDENTICAL_PAID" == "400.00" || "$IDENTICAL_PAID" == "400" ]] || { echo "Identical concurrent retry changed invoice paid amount unexpectedly: $IDENTICAL_PAID"; exit 1; }

echo "PASS: simultaneous same-invoice/same-key/same-payload requests returned the same canonical payment ID, with one payment, one allocation, one audit record and one invoice update."

# Phase 2: retire the old non-idempotent RPCs only after the test suite has
# completed the compatibility phase and exercised all new RPC scenarios.
psql -X -v ON_ERROR_STOP=1 -f supabase/proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql
psql -X -v ON_ERROR_STOP=1 -qAt <<'SQL'
DO $retirement_check$
BEGIN
  IF has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Legacy six-argument payment RPC remains executable after phase 2';
  END IF;
  IF has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Legacy seven-argument payment RPC remains executable after phase 2';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'New idempotent payment RPC must remain executable after phase 2';
  END IF;
END;
$retirement_check$;
SQL
echo "PASS: phase-two migration retires both legacy RPCs while retaining authenticated access to the idempotent RPC."

# Prove the documented rollback restores the prior authenticated grants only.
psql -X -v ON_ERROR_STOP=1 -f supabase/rollback/rollback_20261206123000_restore_legacy_payment_rpc_grants.sql
psql -X -v ON_ERROR_STOP=1 -qAt <<'SQL'
DO $rollback_check$
BEGIN
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Rollback failed to restore the legacy six-argument authenticated grant';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment(uuid,numeric,text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Rollback failed to restore the legacy seven-argument authenticated grant';
  END IF;
  IF has_function_privilege('anon', 'public.record_fee_payment(uuid,numeric,text,text,date,text)', 'EXECUTE')
    OR has_function_privilege('anon', 'public.record_fee_payment(uuid,numeric,text,text,text,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Rollback must not restore anonymous payment execution';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.record_fee_payment_idempotent(uuid,uuid,numeric,text,text,date,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Rollback must retain the new idempotent payment RPC';
  END IF;
END;
$rollback_check$;
SQL
echo "PASS: Phase 2 rollback restored authenticated legacy RPC grants without restoring anon/PUBLIC access or removing the new idempotent RPC."
