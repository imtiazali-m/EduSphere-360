#!/usr/bin/env bash
set -euo pipefail

OWNER_ID='30000000-0000-4000-8000-000000000001'
INSTITUTION_ID='10000000-0000-4000-8000-000000000001'
INVOICE_A='20000000-0000-4000-8000-000000000002'
INVOICE_B='20000000-0000-4000-8000-000000000003'
REQUEST_KEY='40000000-0000-4000-8000-000000000003'
OUT_A="\${RUNNER_TEMP:-/tmp}/gidc-payment-race-a.out"
OUT_B="\${RUNNER_TEMP:-/tmp}/gidc-payment-race-b.out"
ERR_A="\${RUNNER_TEMP:-/tmp}/gidc-payment-race-a.err"
ERR_B="\${RUNNER_TEMP:-/tmp}/gidc-payment-race-b.err"

psql -X -v ON_ERROR_STOP=1 -f scripts/test-fee-payment-idempotency.sql

run_race_request() {
  local invoice_id="$1"
  local output="$2"
  local error="$3"
  psql -X -v ON_ERROR_STOP=1 -qAt \
    -c "SET \"request.jwt.claim.sub\" = '\${OWNER_ID}';
        SET ROLE authenticated;
        SELECT payment_id
        FROM public.record_fee_payment_idempotent(
          '\${REQUEST_KEY}'::uuid,
          '\${invoice_id}'::uuid,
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

PAYMENT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payments WHERE institution_id='\${INSTITUTION_ID}' AND idempotency_key='\${REQUEST_KEY}';")"
ALLOCATION_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_payment_allocations WHERE payment_id='\${PAYMENT_ID}';")"
AUDIT_COUNT="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM public.fee_audit_logs WHERE record_type='payment' AND record_id='\${PAYMENT_ID}';")"
PAID_TOTAL="$(psql -X -qAt -v ON_ERROR_STOP=1 -c "SELECT sum(paid_amount) FROM public.fee_invoices WHERE id IN ('\${INVOICE_A}','\${INVOICE_B}');")"

[[ "$PAYMENT_COUNT" == "1" ]] || { echo "Concurrent request created $PAYMENT_COUNT payment rows (expected 1)."; exit 1; }
[[ "$ALLOCATION_COUNT" == "1" ]] || { echo "Concurrent request created $ALLOCATION_COUNT allocations (expected 1)."; exit 1; }
[[ "$AUDIT_COUNT" == "1" ]] || { echo "Concurrent request created $AUDIT_COUNT audit rows (expected 1)."; exit 1; }
[[ "$PAID_TOTAL" == "400.00" || "$PAID_TOTAL" == "400" ]] || { echo "Unexpected invoice paid total after duplicate-key race: $PAID_TOTAL"; exit 1; }

echo "PASS: concurrent requests sharing one institution-scoped key produced one payment, one allocation, one audit record and one invoice update."
