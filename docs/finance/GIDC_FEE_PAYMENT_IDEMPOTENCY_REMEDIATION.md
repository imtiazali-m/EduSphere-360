# GIDC fee-payment idempotency — P0 remediation design

**Status:** Design only; no production change applied.  
**Live project:** `osqhgsqrqhollxxtwrgy`  
**Reviewed:** 4 December 2026

## Why this is P0

The live database exposes two authenticated, SECURITY DEFINER overloads of `public.record_fee_payment`. Both lock the target invoice row with `SELECT ... FOR UPDATE`, validate the amount against the outstanding balance, create a fresh random receipt number, insert a new `fee_payments` row, insert an allocation and audit event, and then update the invoice paid amount.

The primary frontend path in `src/lib/data.ts` calls the first overload using `p_payment_reference`, `p_payment_date`, and `p_notes`. `FinanceWorkspace.tsx` then issues a formal receipt as a separate step. The frontend does not provide a stable idempotency key.

The live `fee_payments` unique indexes are currently only:
- `fee_payments_pkey` on `id`;
- `fee_payments_institution_receipt_no_compat_uidx` on `(institution_id, receipt_no)` when receipt number is non-null.

There is no unique index on `transaction_reference`, `payment_reference`, or a request/idempotency key. The current sample has one payment row, no non-empty reference, and no duplicate reference groups. No duplicate is observed in current data.

**Risk:** when an invoice is partially paid, a client retry after a timeout may run the same accepted payment a second time. The invoice lock prevents concurrent over-collection, but it does not identify the retry as the same request if an outstanding balance remains. A new receipt ID is generated on every accepted execution.

## Required idempotency contract

Every attempt to record a payment must carry a client-generated, stable UUID `p_idempotency_key`:

1. Generate the UUID once when the payment form/attempt is created.
2. Reuse exactly the same UUID after timeouts, lost responses, double-clicks, reconnects and explicit retry.
3. Keep the pending key until the server confirms the operation or the user explicitly cancels the payment attempt.
4. Do not generate a new key just because a request failed at the transport layer.
5. Once the payment is confirmed, retire the key and clear it from pending client state.

The key is only a request token; the official financial record remains server-side. Do not use browser-side totals or local data as the source of truth.

## Proposed schema change (not applied)

Add nullable `idempotency_key uuid` to `public.fee_payments`, then add:

```sql
create unique index fee_payments_institution_idempotency_key_uq
on public.fee_payments (institution_id, idempotency_key)
where idempotency_key is not null;
```

Consider a second partial unique index for non-empty external transaction references:

```sql
create unique index fee_payments_institution_transaction_reference_uq
on public.fee_payments (institution_id, lower(btrim(transaction_reference)))
where nullif(btrim(transaction_reference), '') is not null;
```

Before adding either index, run duplicate preflight queries on the complete historical dataset, normalise provider references using agreed provider-specific rules, review collision groups and preserve an approved exception path. Do not assume all banks/gateways format references identically.

## Proposed RPC behavior

Implement a new typed/idempotent payment RPC and migrate the one frontend caller to it. Preserve a compatibility wrapper only if existing deployed callers genuinely require it.

Within one database transaction:

1. Authenticate and require the active institutional finance role.
2. Validate amount, method, date, invoice scope and tenant.
3. Lock the invoice row.
4. Look for an existing payment by `(institution_id, idempotency_key)`.
5. If found, compare the immutable request attributes (invoice, amount, method, normalized external reference, date). If they match, return the existing payment ID and receipt number without inserting another payment, allocation or audit event. If they differ, return a conflict error.
6. If no existing request exists, check whether a non-empty external transaction reference is already used for another payment in the institution. Reject conflicting reference reuse.
7. Insert one payment, one allocation and one audit event; update the invoice exactly once.
8. Return the canonical payment result.
9. A database unique constraint is the final concurrency guard. Handle unique-conflict races by loading and validating the winning row; never generate a second payment on retry.

The new function must have a fixed search path, institution/role/permission checks, bounded input validation, explicit EXECUTE grants, and regression tests for both overloads. Review whether the current legacy overload is still used outside the main frontend before deprecating or restricting it.

## Frontend integration

The current caller is `recordFeePayment` in `src/lib/data.ts`, invoked by `FinanceWorkspace.tsx`. It currently passes invoice ID, amount, payment method, optional user-entered reference, date and notes only.

The frontend must generate a stable UUID before the first RPC request, preserve it across retry and pass it to the new RPC. It must not reset the key on a network timeout or a receipt-printing failure. Formal receipt issuance remains a separate idempotent RPC keyed by the canonical payment ID; receipt issuance must not create a second payment.

Review the other entry points (bulk imports, gateway reviews, manual payment entry, refunds and any legacy app clients) before rollout so every payment writer uses the same idempotency contract.

## Mandatory non-production tests

- Same idempotency key + identical payload submitted twice → one payment ID, one receipt number, one allocation, one audit event, invoice balance changes once.
- Same key + different amount → conflict; no extra payment.
- Same key + different invoice → conflict; no extra payment.
- Same external transaction reference with a new idempotency key → rejected as already used.
- Two concurrent requests with the same key → one committed payment, both callers resolve to the same canonical result.
- Two separate keys for two legitimate partial payments → two distinct payments and allocations; correct final invoice balance.
- Timeout after server commit, followed by client retry → return the existing payment.
- Timeout before commit, followed by retry → process once.
- Cash payment with no external transaction reference → idempotency key still prevents duplicate.
- Owner/admin/accountant can record within permission scope; teacher/student/parent/exam-officer cannot.
- A receipt issue retry cannot create another payment or another formal receipt for an already-issued payment.
- Audit event remains immutable and no historical payment/receipt is rewritten.

## Current acceptance status

- [x] Existing payment RPC source inspected (both overloads).
- [x] Current frontend caller traced.
- [x] Current payment unique indexes and constraints inspected.
- [x] Current data checked for reference collisions (one payment; no non-empty references and no duplicate groups).
- [ ] Idempotency column and unique index designed and applied in a non-production environment.
- [ ] Both RPC overloads reconciled and idempotent behavior implemented.
- [ ] Frontend stable key persisted through retry and wired to new RPC.
- [ ] Concurrency and negative permission tests passed in non-production.
- [ ] Backup/restore verified before production migration.
- [ ] Production migration approved and applied.

Do not declare fee-payment duplicate prevention complete until every unchecked test above has evidence. No production table, function, index, or frontend code was modified by this design document.
