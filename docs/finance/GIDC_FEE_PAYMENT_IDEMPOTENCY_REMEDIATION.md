# GIDC fee-payment retry protection — implementation and release gates

**Implementation branch:** `redesign/platform-backend`  
**Production project:** `osqhgsqrqhollxxtwrgy`  
**Reviewed:** 6 December 2026  
**Production status:** Not applied. The implementation is committed to the review branch only.

## Defect confirmed in the production source

The production database currently exposes two authenticated, SECURITY DEFINER overloads of `public.record_fee_payment`:

- `record_fee_payment(uuid,numeric,text,text,date,text)`
- `record_fee_payment(uuid,numeric,text,text,text,text,text)`

Both lock the invoice and validate the remaining balance, but neither accepts a stable request key. If an accepted partial-payment request commits and its HTTP response is lost, a user retry can create a second payment while the invoice still has an outstanding balance. The invoice lock prevents concurrent over-collection; it does not identify the second request as a retry of the first.

The current GIDC finance form uses the six-argument overload from `src/lib/data.ts`, then issues a formal receipt through `issue_fee_receipt`. The receipt function already has a unique `(institution_id,payment_id)` guard and returns the existing receipt on repeat. The payment transaction itself was not retry-safe.

## What has been implemented on this branch

### Database migration

File: `supabase/migrations/20261206120000_fee_payment_idempotency.sql`

- Adds nullable `fee_payments.idempotency_key uuid`; historical payments remain null and are not rewritten.
- Adds a unique partial index on `(institution_id,idempotency_key)` where the key is not null.
- Adds `public.record_fee_payment_idempotent` with a required UUID request key and the existing payment response shape.
- Locks the invoice and verifies authenticated owner/admin/accountant membership.
- Looks up an existing payment by institution + request key **before** checking current outstanding balance. That ordering is important: after a successful partial payment, the retry returns the original payment even though the outstanding balance has changed.
- Compares the original invoice, amount, method, reference, date and notes. A reused key with changed details is rejected instead of silently returning or creating an unrelated payment.
- Creates the payment, allocation, finance audit entry and invoice update in the same database transaction.
- Uses the unique index as the concurrency guard. A concurrent unique-key collision reloads and validates the canonical payment instead of creating another.
- Grants the new RPC to authenticated users only, with a fixed search path.
- Revokes authenticated/public execution of both unkeyed legacy overloads so old clients cannot bypass retry protection once the migration is released.
- Notifies PostgREST to reload the function schema.

### Frontend retry continuity

Files:
- `src/lib/feePaymentAttempts.ts`
- `src/lib/data.ts`
- `src/components/FinanceWorkspace.tsx` and `src/components/RecordModule.tsx`

- A new payment dialog reserves a UUID and persists it before any payment request.
- Before the first RPC call, the exact immutable request payload is saved in browser local storage, scoped by institution and invoice.
- On a network timeout or unknown outcome, the key and exact payload remain saved; the form locks those fields and offers a retry of the same request.
- If a prior request is restored after refresh or from another tab, the UI restores the exact saved amount, method, date, reference and notes.
- A pending request remains available from the invoice register even if the invoice now shows a zero balance; this supports recovery after a server commit whose response was lost.
- Malformed saved retry state fails closed instead of being silently discarded.
- On confirmed success, the client attempts to clear the retry marker. If that local cleanup fails, a repeat remains safe because the server returns the canonical payment.
- Formal receipt issuance remains a separate, already-idempotent operation keyed by the canonical payment ID.

The browser stores only the payment attempt UUID and the form fields required to replay that attempt; it does not store credentials or access tokens. The request key is browser-local: clearing site data or changing devices/browsers removes the key. In that situation, staff must inspect and reconcile the invoice payment/receipt history before creating a new collection attempt; the system cannot safely infer whether a user-entered cash or bank payment on another device is the same real-world transfer.

## Scope and limitations

The request UUID guarantees idempotency for retries of the same persisted payment attempt. It does not by itself detect a second, independently-created attempt on another device for the same real-world bank transfer or cash collection. External provider reference uniqueness is intentionally not added until reference normalization and uniqueness semantics are approved for each provider; a vague free-text reference must not be turned into a dangerous global constraint.

Every other payment writer must be checked before rollout. The live database inspection found no other database function calling either legacy overload. Both active browser payment entry points (`FinanceWorkspace` and the Student Record fee window) now target the new RPC. Gateway review records and the hostel/transport payment ledgers are separate workflows/tables and are not being converted by this migration.

Because old frontends call the six-argument RPC, the new frontend and migration must be released together. The migration revokes those old RPCs; a stale client will receive a permission error rather than bypass idempotency.

## Required verification and acceptance

### Completed source-level work

- [x] Both live legacy payment RPCs inspected.
- [x] Both current browser payment entry points traced and migrated.
- [x] Existing receipt issuance retry behavior confirmed.
- [x] Nullable idempotency column and unique institution-scoped index implemented in the PR migration.
- [x] New idempotent database RPC implemented with invoice lock, canonical retry lookup, immutable payload comparison and concurrent unique-key fallback.
- [x] Unkeyed legacy RPC execution revoked in the proposed migration.
- [x] Frontend sends a stable key and persists exact attempt details before submitting.
- [x] Retry dialog preserves exact data and remains accessible when the invoice balance reaches zero.
- [x] Source regression checks added to `scripts/test-finance.mjs` for both payment screens.
- [x] Disposable PostgreSQL 17 migration and concurrency test harness added to GitHub Actions; final CI execution result is pending.

### Not yet proven

- [x] Finance source regression checks passed in GitHub Actions run #4722.
- [x] TypeScript type-check and production asset build passed in PR checks #4724 / #1257.
- [x] Disposable PostgreSQL 17 CI execution applied the exact proposed migration and passed (GitHub Actions run #4722 on commit `f6d1d85`).
- [x] Same-key/same-payload sequential retry returned one payment and the same receipt, with exactly one allocation and audit entry.
- [x] Same-key/different-payload request was rejected.
- [x] Cross-invoice concurrent use of one institution-scoped key was guarded by the unique index; only one payment persisted and the conflicting payload was rejected.
- [x] Two legitimate, different-key partial payments updated the invoice and created one allocation/audit event per payment.
- [x] Historical payment row remained unchanged; owner collection allowed; student and anon denied; legacy unkeyed functions revoked in the disposable test.
- [ ] Additional simultaneous same-invoice/same-key/same-payload test (both callers must receive the same canonical payment ID) is added on the latest commit and is awaiting CI run #4760.
- [ ] Owner/admin/accountant positive and student/parent/teacher/exam-officer negative API tests.
- [ ] Backup and restore verified before a production migration.
- [ ] Production migration and frontend release executed together.
- [ ] Post-release HTTP/PostgREST retry test with a controlled test invoice and full ledger reconciliation.

## Release decision

**Do not apply this migration to production yet.** The code and migration are on the WS1 review branch, not deployed. The prior audit found no verified backup-and-restore drill and no zero-cost non-production database. This work therefore closes the implementation gap in source, but it does not yet prove production acceptance.

No existing payment, receipt, allocation, invoice, audit record, RLS policy, production RPC or production Storage setting has been changed by this branch work.
