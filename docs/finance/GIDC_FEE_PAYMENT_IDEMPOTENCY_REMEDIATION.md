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

Phase 1 — expand: `supabase/migrations/20261206120000_fee_payment_idempotency.sql`  
Phase 2 — manual contract proposal (kept outside the automatic migration directory): `supabase/proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql`

- Adds nullable `fee_payments.idempotency_key uuid`; historical payments remain null and are not rewritten.
- Adds a unique partial index on `(institution_id,idempotency_key)` where the key is not null.
- Adds `public.record_fee_payment_idempotent` with a required UUID request key and the existing payment response shape.
- Locks the invoice and verifies authenticated owner/admin/accountant membership.
- Looks up an existing payment by institution + request key **before** checking current outstanding balance. That ordering is important: after a successful partial payment, the retry returns the original payment even though the outstanding balance has changed.
- Compares the original invoice, amount, method, reference, date and notes. A reused key with changed details is rejected instead of silently returning or creating an unrelated payment.
- Creates the payment, allocation, finance audit entry and invoice update in the same database transaction.
- Uses the unique index as the concurrency guard. A concurrent unique-key collision reloads and validates the canonical payment instead of creating another.
- Grants the new RPC to authenticated users only, with a fixed search path.
- Phase 1 deliberately retains authenticated execution of both legacy overloads so the already-deployed frontend remains available during the deployment window.
- Phase 2 revokes both unkeyed legacy overloads only after the new frontend has been deployed and verified. Emergency rollback file: `supabase/rollback/rollback_20261206123000_restore_legacy_payment_rpc_grants.sql` restores authenticated execution only (never anon/PUBLIC) while retaining the new RPC.
- Notifies PostgREST to reload the function schema.



**Important migration sequencing:** Phase 2 is deliberately stored under `supabase/proposed/`, not `supabase/migrations/`. A normal `supabase db push` must never revoke the legacy payment RPCs before the new frontend is deployed and verified. After Phase 1 is applied, deploy and verify both new frontend payment writers, reconcile a controlled payment and receipt, wait for old sessions to expire, confirm the new RPC is the only active client path, and then apply the Phase-2 SQL as a separately approved/manual change. Move it into the timestamped migration history only in that dedicated release after the gate is met.

### Frontend retry continuity

Files:
- `src/lib/feePaymentAttempts.ts`
- `src/lib/data.ts`
- `src/components/FinanceWorkspace.tsx` and `src/components/RecordModule.tsx`

- A new payment dialog reserves a UUID and persists it before any payment request.
- Before the first RPC call, the exact immutable request payload is saved in browser local storage, scoped by institution and invoice.
- On a network timeout or unknown outcome, the key and exact payload remain saved; the form locks those fields and offers a retry of the same request.
- Only definite SQLSTATE rejections that prove the transaction failed release the attempt so staff can correct input. PostgREST error codes, connection errors, serialization/commit-unknown outcomes and idempotency-key conflicts do not clear the marker; the original exact payload stays locked for reconciliation/retry.
- If a prior request is restored after refresh or from another tab, the UI restores the exact saved amount, method, date, reference and notes.
- A pending request remains available from the invoice register even if the invoice now shows a zero balance; this supports recovery after a server commit whose response was lost.
- Malformed saved retry state fails closed instead of being silently discarded.
- On confirmed success, the client attempts to clear the retry marker. If that local cleanup fails, a repeat remains safe because the server returns the canonical payment.
- Formal receipt issuance remains a separate, already-idempotent operation keyed by the canonical payment ID.

The browser stores only the payment attempt UUID and the form fields required to replay that attempt; it does not store credentials or access tokens. The request key is browser-local: clearing site data or changing devices/browsers removes the key. In that situation, staff must inspect and reconcile the invoice payment/receipt history before creating a new collection attempt; the system cannot safely infer whether a user-entered cash or bank payment on another device is the same real-world transfer.

### Invoice balance constraint alignment discovered during implementation

The live invoice table uses a generated balance formula of `amount + fine_amount - discount_amount - paid_amount`, and existing finance UI/payment/discount logic calculates the collectible total using the same adjusted formula. However, the table also had a separate check constraint `paid_amount <= amount`, which could reject a legitimate fully paid invoice where a fine makes the adjusted total greater than the base amount.

Phase 1 now includes a guarded preflight:
- It requires the live constraint definition to match the audited old rule exactly: `CHECK ((paid_amount <= amount))`
- It counts any existing invoice whose `paid_amount` would exceed `greatest(amount + fine_amount - discount_amount, 0)` and aborts if any are found
- Only when the preflight passes does it replace the old check with `fee_invoices_paid_amount_adjusted_total_check`, aligned to the generated balance formula

The current live sample had no nonzero fines/discounts and no rows exceeding their adjusted balance. The migration does not update invoice data. Disposable PostgreSQL regression now creates an invoice with amount 1,000, fine 150 and discount 50, records the adjusted 1,100 total, then retries the same request after the invoice reaches zero balance and checks that the exact payment ID and receipt are returned again. This newest test is pending CI; it is not production acceptance.

## Scope and limitations

The request UUID guarantees idempotency for retries of the same persisted payment attempt. It does not by itself detect a second, independently-created attempt on another device for the same real-world bank transfer or cash collection. External provider reference uniqueness is intentionally not added until reference normalization and uniqueness semantics are approved for each provider; a vague free-text reference must not be turned into a dangerous global constraint.

Every other payment writer must be checked before rollout. The live database inspection found no other database function calling either legacy overload. Both active browser payment entry points (`FinanceWorkspace` and the Student Record fee window) now target the new RPC. Gateway review records and the hostel/transport payment ledgers are separate workflows/tables and are not being converted by this migration.

Release is staged to avoid downtime: apply the additive Phase 1 migration first (the old frontend keeps working); deploy the new frontend that calls the idempotent RPC; verify both finance entry points and a controlled test payment; only then apply Phase 2 to revoke the old unkeyed RPCs. Do not apply Phase 2 before the deployed frontend and old browser sessions have been checked.

## Required verification and acceptance

### Completed source-level work

- [x] Both live legacy payment RPCs inspected.
- [x] Both current browser payment entry points traced and migrated.
- [x] Existing receipt issuance retry behavior confirmed.
- [x] Nullable idempotency column and unique institution-scoped index implemented in the PR migration.
- [x] New idempotent database RPC implemented with invoice lock, canonical retry lookup, immutable payload comparison and concurrent unique-key fallback.
- [x] Phase 1 retains legacy RPC execution for backwards compatibility.
- [x] Phase 1 has an exact-definition preflight for the legacy invoice paid-total constraint and replaces it with the adjusted total rule only when existing rows are valid.
- [x] Phase 2 retires both legacy RPCs after frontend verification.
- [x] Rollback SQL restores authenticated-only grants to the legacy RPCs and preserves the new idempotent RPC.
- [x] Frontend sends a stable key and persists exact attempt details before submitting.
- [x] Retry dialog preserves exact data and remains accessible when the invoice balance reaches zero.
- [x] Source regression checks added to `scripts/test-finance.mjs` for both payment screens.
- [x] Disposable PostgreSQL 17 migration and concurrency test harness added to GitHub Actions, including separate preflight-failure and adjusted-total settlement cases; latest execution is pending.

### Not yet proven

- [x] Finance source regression checks passed in GitHub Actions run #4722.
- [x] TypeScript type-check and production asset build passed in PR checks #4724 / #1257.
- [x] Disposable PostgreSQL 17 CI execution applied the exact proposed migration and passed (GitHub Actions run #4722 on commit `f6d1d85`).
- [x] Same-key/same-payload sequential retry returned one payment and the same receipt, with exactly one allocation and audit entry.
- [x] Same-key/different-payload request was rejected.
- [x] Cross-invoice concurrent use of one institution-scoped key was guarded by the unique index; only one payment persisted and the conflicting payload was rejected.
- [x] Two legitimate, different-key partial payments updated the invoice and created one allocation/audit event per payment.
- [x] Historical payment row remained unchanged; owner collection allowed; student and anon denied; legacy unkeyed functions revoked in the disposable test.
- [x] Simultaneous same-invoice/same-key/same-payload test has passed on the earlier staged migration revision (run #4811); the same scenario is retained in the current fixture.
- [x] Fine/discount adjusted invoice settlement (1,100 PKR), full-balance retry returning the same payment/receipt, invalid-existing-row preflight abort with unchanged schema, and Phase 2 rollback grants passed in run #5094.
- [ ] Owner/admin/accountant positive and student/parent/teacher/exam-officer negative API tests.
- [ ] Backup and restore verified before a production migration. The encrypted manual-only workflow is source-checked, but no GitHub secrets, R2 bucket, private age identity or real backup/restore has been configured. The encrypted manual-only workflow is prepared, but no GitHub credentials, R2 bucket, private age identity or real backup object has been configured.
- [ ] Production migration and frontend release executed together.
- [ ] Post-release HTTP/PostgREST retry test with a controlled test invoice and full ledger reconciliation.

## Release decision

**Do not apply these migrations to production yet.** Both staged migrations and frontend changes are on the WS1 review branch, not deployed. The prior audit found no verified off-site backup-and-restore drill and no zero-cost Supabase development branch. Supabase's current Free-plan guidance confirms no automatic backups; it recommends manual Supabase CLI exports. The standard CLI dump excludes platform-managed `auth` and `storage` schemas, and database backups do not contain Storage file contents, so a complete recovery set must separately cover user identity data and every Storage object. This has not yet been accomplished.

No existing payment, receipt, allocation, invoice, audit record, RLS policy, production RPC or production Storage setting has been changed by this branch work.
