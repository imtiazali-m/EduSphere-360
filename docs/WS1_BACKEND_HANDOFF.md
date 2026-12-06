# Workstream 1 — Backend, Database, Architecture and Infrastructure

**Branch:** redesign/platform-backend  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Workstream 1 specialist; migration approval remains with the Master Coordinator.

## Mission
Audit and harden the actual GIDC Supabase backend and its deployment contracts. Do not build a substitute database, demo backend or local-only fallback.

## Owned paths
- supabase/migrations/**
- supabase/config.toml
- supabase/proposed/**
- Database-specific architecture and migration documentation under docs/

## Coordinator-controlled or shared paths
Do not independently edit src/lib/supabase.ts, src/App.tsx, src/main.tsx, global theme files, shared auth/navigation contracts or production release workflows. Request shared-file changes through the coordinator.

Authentication-specific Edge Function code is owned by WS3. Provider/automation Edge Functions are owned by WS5. Any required schema change from WS3 or WS5 must be proposed to WS1 and reviewed centrally before implementation.

## Required audit
Inspect all public tables, views, materialized views, functions, triggers, constraints, indexes, RLS policies, Storage buckets and policies, Edge Functions, Auth settings, migration history, logs and retention controls. Confirm tenant isolation and access patterns for all seven roles.

Initial Supabase reference observed in the GIDC repository:
- Project ref: osqhgsqrqhollxxtwrgy
- Project display name: edusphere360-dev
- Status: ACTIVE_HEALTHY
The production Cloudflare variables must be checked to confirm the intended project binding. Do not copy or expose keys.

## Migration gate
Before every migration: inspect current applied history; identify dependencies; provide a schema diff and backward-compatibility analysis; identify lock/data-loss risks; test against a safe non-production environment; provide rollback/forward-fix steps; obtain coordinator approval. No destructive changes or production migration without approval.

## Required evidence
- Table/view/function/trigger inventory and applied-vs-repository migration reconciliation.
- RLS and tenant-isolation test results for each applicable role.
- SECURITY DEFINER function review with exact grant and authorization evidence.
- Storage bucket and signed-URL access tests.
- Query/performance and backup/restore evidence.
- Migration IDs, test environment, commit SHA, PR and rollback notes.

## Current priority findings — refreshed 4 December 2026

- Live project: `osqhgsqrqhollxxtwrgy`, project label `edusphere360-dev`, status `ACTIVE_HEALTHY`, PostgreSQL 17.11.0.011, Free plan.
- Current `public` schema: 174 tables, 651 foreign keys, 686 indexes, 788 RLS policies, 50 triggers, 108 functions, 69 SECURITY DEFINER functions, 0 views and 0 materialized views.
- All 174 public tables have RLS enabled. Two policy-less tables (`platform_setup_control`, `portal_access_rate_limits`) have no client SELECT/INSERT privileges for anon or authenticated and are service-only.
- Current warnings: leaked-password protection disabled (1 Auth setting); 27 RLS init-plan findings; 39 multiple-permissive-policy table/action pairs; 46 SECURITY DEFINER functions executable by authenticated; 0 SECURITY DEFINER functions executable by anon; 0 SECURITY DEFINER functions without a fixed search_path. A code-body heuristic found no unguarded candidates; per-function negative tests remain required.
- Storage: 6 buckets, 20 `storage.objects` policies. Five are private and scoped; `gidc-public-media` is public without size/MIME limits. 19 objects, ~7.44 MB total.
- Edge Functions: 9 ACTIVE. `portal-access` v3 requires JWT and its deployed source matches `auth-family-portal`. Three other JWT-disabled handlers (bootstrap, OAuth callback, device webhook) have additional in-handler secret/state/signature controls but still need negative-request penetration tests.
- Read-only data integrity checks found no sampled duplicate admission numbers, duplicate guardian links, duplicate fee receipt numbers, orphan invoice/payment/allocation references, orphan attendance/results/placements/documents, or missing admission numbers. Only 4 student rows exist; this is not a load or capacity test.
- Read-only authenticated SQL role simulations were completed for the three active existing memberships (owner, admin, student) using JWT claim settings in rolled-back transactions. Owner/admin each saw 2 students, 1 invoice, 1 payment, 2 attendance rows, 1 result and 6 teachers in their current visible institution scope. Student saw 1 linked student row and no invoices, payments, attendance, results or teachers. This confirms selected SELECT scopes only; it does not test HTTP/PostgREST or writes.
- No teacher user is linked to the current teacher records, no guardian link/user exists, and no active accountant or examination-officer membership exists. Do not fabricate production identities to complete the matrix; use non-production accounts for the remaining four roles and for INSERT/UPDATE/DELETE tests.
- **New P0 finance gap — source implementation now on PR #103:** both live `record_fee_payment` overloads were confirmed to lack request keys. The PR adds a nullable `fee_payments.idempotency_key`, an institution-scoped unique partial index, a new RPC with same-key payload validation and concurrent unique-key recovery, frontend persistence of the UUID + exact request data, and a retry-locked payment dialog. Phase 1 preserves old RPC permissions; Phase 2 revokes legacy overloads only after the new frontend has been deployed and verified. A rollback SQL script restores authenticated-only legacy grants without restoring anon/PUBLIC access. The branch migration has not been applied to the live database. Both current payment entry points (`FinanceWorkspace` and the Student Record fee window) now use the idempotent RPC, persist the exact request payload and issue the formal receipt against the canonical payment ID. Disposable PostgreSQL 17 tests for both staged migrations, sequential and simultaneous identical retries, cross-invoice key conflicts, changed-payload rejection, partial payments and role denial passed in run #4811; the latest rollback-grant and production-schema fixture refinements are still being verified. Production backup/restore and the staged rollout are still required; the one-payment production sample cannot prove live behaviour. Detailed status: `docs/finance/GIDC_FEE_PAYMENT_IDEMPOTENCY_REMEDIATION.md`.
- Anonymous SQL-role simulation allows only the selected public columns for site settings, published announcements and published faculty; student, guardian, fee and private teacher contact data were denied. Public faculty profile count is currently zero although six GIDC staff records are active.
- Remote ledger: 105 applied versions. Current main: 103 migration SQL files (92 timestamped, 11 legacy). 80 exact version-prefix matches + 11 normalized-name matches; 14 remote-applied versions lack a matching source file on main; one timestamped local file has no remote version/name match. A recovery pass located three earlier November 14 applied migrations on `integration/college-operations-2026-11-14`; their original SQL is archived outside the CLI migration directory under `docs/recovered-applied-migrations/`. Seven earlier November 14 remote-applied migration sources remain unresolved. Three website-content migrations are on `feat/gidc-public-website-portal`; the student/guardian portal migration is on `auth-family-portal` with a version mismatch; the verified-portal-claim source exists by name on main but also has a version mismatch.
- Supabase quotes $0.01344/hour for a development branch; no branch was created under the zero-budget constraint.
- Free-plan automatic daily backup/PITR was not verified as available. No encrypted off-site backup or successful restore has been confirmed.
- Successful GIDC Cloudflare production build and deployment were verified in GitHub Actions run 47171636222 (3 December 2026). This does not prove every module/role is live-functional.

## Constraints
- Keep the project online/cloud-first; do not introduce offline/local database modes.
- Do not add paid infrastructure or paid services without explicit approval.
- Never expose service-role keys, OAuth secrets, signing keys or personal student data.
- Keep long-term academic, financial and audit history intact.

## PR acceptance
Submit a PR to main. Include migration review, exact files, test evidence, affected policies/functions, rollback plan and the coordinator's requested shared-contract changes. Do not deploy this branch directly.




## Live source/deployment drift refreshed 2026-12-04

### Migration reconciliation

The latest read-only comparison is 105 remote applied migrations against 103 SQL files on `main` (92 timestamped + 11 legacy). The 92 timestamped files map to 80 exact version prefixes plus 11 additional matches by normalized migration name. Fourteen applied remote migrations have no matching version/name file on main; one timestamped main file (`20261115060000_attendance_device_event_review_approval.sql`) has no remote version/name match.

Do not replay or mark any migration as applied merely to align filenames. Three applied website-content migrations exist on `feat/gidc-public-website-portal`; the student/guardian portal-access migration exists on `auth-family-portal` with a different version prefix; the verified-portal-claim migration exists by name on main but uses a different version than the remote ledger. Three of the earlier November 14 SQL sources were recovered from `integration/college-operations-2026-11-14` and archived under `docs/recovered-applied-migrations/` outside the CLI migration directory; the third archive file retains the original filename version `20261114040000` while the live ledger reports `20261114034316`. Seven earlier November 14 sources remain unrecovered. The archive manifest records source branch, commit and blob hashes. Compare the local-only attendance-device-review SQL with current live RPC/trigger definitions before classifying it.

### Current Edge Functions

Nine functions are ACTIVE. `portal-access` is v3 with `verify_jwt=true`; the deployed source matches `auth-family-portal/supabase/functions/portal-access/index.ts`. Keep its owning branch as the source of truth until coordinator-approved integration merges it into main. Do not redeploy it from main while the source path is absent there.

### Safe hardening queue

1. Recover the remaining seven earlier November 14 migration sources; record content hashes/owners, original PR and exact applied-version mapping. Do not move archived files into `supabase/migrations` until version mapping is confirmed.
2. **P0 — payment idempotency acceptance:** verify the PR #103 migration and frontend together in a safe non-production database; prove same-key retry, payload-conflict rejection, and concurrent calls; complete backup/restore validation before coordinated production rollout. No production payment schema change before these gates.
3. Configure and verify encrypted database and Storage exports to an approved off-site destination; restore into an isolated non-production target and record evidence.
4. Test Storage and public/private RLS behavior using real HTTP/API clients and the actual roles.
5. Propose a bounded MIME/size policy for `gidc-public-media` that matches all current uploader types; test upload, overwrite, read and delete in non-production.
6. Enable Auth leaked-password protection after coordinating sign-in regression testing.
7. Tune the 27 RLS init-plan findings and 39 permissive-policy warnings only after policy-semantic and EXPLAIN review; do not bulk rewrite security logic.
8. Execute synthetic admissions, attendance, examination, finance and concurrency tests outside production.

### WS1 artefacts added in this refresh

- `docs/recovered-applied-migrations/MANIFEST.md` and three SQL source copies preserve recovered applied migration provenance outside the CLI migration directory. They must not be replayed.
- `supabase/proposed/P003_gidc_public_media_limits.sql` proposes (but does not apply) a 20 MiB cap and JPEG/PNG/WebP allowlist for `gidc-public-media`. It verifies existing object metadata and preserves public read visibility. Frontend uploaders must be aligned and the policy tested before approval.
- `docs/GIDC_BACKUP_AND_RECOVERY_RUNBOOK.md` documents database dump, separate object export, encryption, off-site retention and non-production restore verification. It records that no backup/restore has yet been executed.
- `supabase/migrations/README.md` now contains the current December 4 ledger/source reconciliation, while retaining historical migration notes.


### Budget/test-environment limitation

Supabase quoted the development-branch price at **$0.01344/hour**. No Supabase branch was created because this adds recurring cost and conflicts with the zero-budget constraint. No non-production Supabase environment is currently available through this connected account for validating production DDL, bucket settings, restore behavior or load tests.

### Current release gate

No new production migration, grant, RLS policy, Storage setting, secret or Edge Function was modified by the WS1 audit. The production database remains unchanged by this workstream. Coordinator approval and real non-production acceptance evidence are required before any of these hardening changes are deployed.


## Active PR integration updates — 2026-12-03
- [PR #108](https://github.com/imtiazali-m/EduSphere-360/pull/108) supplies exact source files matching three live website-content migration IDs: 20261203190304, 20261203190705 and 20261203191205. They remain applied in production; never replay them. Review them from source and coordinate merge with WS2.
- [PR #110](https://github.com/imtiazali-m/EduSphere-360/pull/110) proposes `20261204121000_harden_attendance_registers_and_student_identity.sql`, adding students.fr_number/father_name, section-aware register uniqueness, attendance correction trigger and revised register RPCs. Read-only preflight found no duplicates under the proposed register unique scope; `students.fr_number` does not yet exist in live DB. Test on non-production and inspect existing correction/device review flows before approval.
- The applied portal-related migration source is on [PR #109](https://github.com/imtiazali-m/EduSphere-360/pull/109); reconcile its three migrations with the five live applied entries and the main claim migration version discrepancy.
- PR #102 remains the detailed read-only backend audit. Do not run DDL directly from any draft PR.
### Detailed schema inventory

The current public application schema inventory is committed at `docs/GIDC_PUBLIC_SCHEMA_INVENTORY_2026-12-04.md`. It covers all 174 public tables, every column's SQL type/nullability, primary keys, declared unique constraints and foreign-key column mappings. It is metadata-only and contains no row-level records. Supabase-managed schemas are listed separately as platform-owned and are not application migration targets.


## Complete catalogue artefacts

- `docs/GIDC_PUBLIC_SCHEMA_INVENTORY_2026-12-04.md` — all 174 public tables, every column/type/nullability, primary keys, declared unique constraints and foreign-key mappings.
- `docs/GIDC_PUBLIC_INDEX_INVENTORY_2026-12-04.md` — all 686 public indexes and full live index definitions.
- `docs/GIDC_RLS_FUNCTION_TRIGGER_INVENTORY_2026-12-04.md` — all 788 public RLS policies and predicates, 108 function signatures/security attributes, 50 trigger definitions and 20 Storage object policies.

All three are read-only catalogue snapshots. They contain no student/staff/finance row values and are not migration scripts.
