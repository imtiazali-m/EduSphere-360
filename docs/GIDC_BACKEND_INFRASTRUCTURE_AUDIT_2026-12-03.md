# GIDC 360 — Backend, Database, Storage, Security & Infrastructure Audit

**Audit date:** 4 December 2026 (refreshed live baseline)  
**Target website:** https://gidcbadin.pages.dev  
**Supabase project ID:** `osqhgsqrqhollxxtwrgy`  
**Repository:** `imtiazali-m/EduSphere-360`  
**Audited base commit:** `ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7`  
**Branch:** `audit/gidc-backend-infrastructure-2026-12-03`

## Executive status

The connected Supabase project is active and healthy. The live schema has grown since the December 3 baseline and now includes current portal-access and website-content workflows. The current evidence is a **read-only refresh plus proposed remediation**, not a declaration that every production acceptance test has passed.

No production DDL, grants, policy changes, bucket settings or record cleanup were performed. Production hardening remains gated by migration reconciliation, a verified database-and-object backup, non-production tests and real role-scoped API tests. A Supabase development branch was not created: the connected organization quoted **$0.01344/hour** for a branch. The user’s zero-budget constraint was preserved.

### Release verification

GitHub Actions run [47171636222](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47171636222), started 3 December 2026 at 18:15 UTC, completed successfully.

- Source verification and build job: success.
- Production deployment job: success.
- The deployment job checked the configured release credentials and production variables without exposing their values, ensured the Pages project existed, and deployed verified assets to the Cloudflare Pages project `gidcbadin`.

This verifies the workflow's deployment operation. It is not a substitute for post-deployment functional testing of every public page and each authenticated role against production data.

## 1. Project and database identity

The supplied project ID resolves to:

| Field | Observed value |
|---|---|
| Project ID | `osqhgsqrqhollxxtwrgy` |
| Supabase project name | `edusphere360-dev` |
| Project state | `ACTIVE_HEALTHY` |
| Region | `ap-northeast-1` |
| PostgreSQL | 17 |
| Organization plan | Free |

The project label `edusphere360-dev` is not the same as the GIDC production website name. However, the database contains a row named **GOVERNMENT ISLAMIA DEGREE COLLEGE**, so the project does contain GIDC records. The database is multi-institution: six institution rows are present, including Aspire and other “New Institution” rows. Do not reset, rename, merge, or delete those rows without a separately approved data-mapping exercise.

Two institution IDs are used by the current public GIDC frontend and public-read policies:
- `20b0493c-1e73-421f-91f0-6868eeadd838` — GOVERNMENT ISLAMIA DEGREE COLLEGE
- `1df694ac-22c1-4b5c-a2c3-a176382511bf` — Islamia degree college

The second row may be a duplicate or a distinct record. Its ownership, data references and public purpose must be confirmed before consolidation.

## 2. Schema inventory

The live catalog reports:

| Area | Observed count |
|---|---:|
| Application tables in `public` | 174 |
| Foreign-key constraints in `public` | 651 |
| Indexes in `public` | 686 |
| Public RLS policies | 788 |
| Public triggers | 50 |
| Public functions | 108 |
| SECURITY DEFINER public functions | 69 |
| Public views | 0 |
| Public materialized views | 0 |
| Public tables with RLS disabled | 0 |
| RLS-enabled public tables without a policy | 2 |

The two RLS-enabled tables without public policies are `public.platform_setup_control` and `public.portal_access_rate_limits`. Direct table privileges for both `anon` and `authenticated` are absent. This is a deny-by-default, service-only configuration; do not add client policies unless an audited application requirement demonstrates they are needed.

The database includes existing structures for:
- Institution profiles, campuses, departments, classes, subjects, sessions and institutional settings.
- Students, applications, placements, guardian links, documents and student history.
- Teachers, employment history, qualifications, leave, staff documents and payroll.
- Attendance, registers, device events and correction workflows.
- Examinations, assessment papers, results, grading and approval/publication states.
- Fee structures, invoices, payments, payment allocations, receipt sequences, receipt ledger, refunds and finance journals.
- Announcements, delivery records, public website settings, reports, audit events, library, inventory, procurement, transport, hostel and other campus operations.
- Role profiles, institutional assignments and Google Classroom OAuth connection/state records.

The catalog also reports 27 tables in `auth`, 10 in `storage`, 10 in `realtime`, one in `vault`, and one in `supabase_migrations`. These are platform-managed schemas and should not be redesigned as application tables.

## 3. Data integrity and historical records

A refreshed read-only aggregate inspection found:
- 4 student rows; 0 missing admission numbers and 0 duplicate institution/admission-number groups.
- 0 `student_guardians` rows and 0 duplicate/orphan guardian links; 0 `guardian_students` rows and 0 orphan links.
- 3 fee invoices and 1 fee-payment row; 0 orphan invoice/payment references and 0 duplicate receipt groups.
- 1 fee-payment allocation; 0 orphan payment/invoice references.
- 4 attendance rows; 0 orphan student references.
- 0 exams and 1 examination-result row; 0 orphan student references.
- 1 student placement; 0 orphan student/class references.
- 0 student documents and 0 staff documents; no orphan document references.
- 0 portal access requests, invitations or portal audit events.

These are current small-sample checks, not a forecast or proof of high-concurrency correctness.

Key uniqueness protections already exist:
- Student admission number: unique by institution and admission number.
- Student-to-guardian links: unique by student and parent user.
- Attendance: unique student/institution/date/period, plus a separate register-scope uniqueness rule.
- Exam result: one result per institution/exam/student where exam ID is populated.
- Fee invoice number: unique by institution.
- Payment receipt number and the receipt ledger: institution-scoped unique receipt constraints and a unique payment-to-receipt ledger relationship.

Compatibility columns are present in the fee invoice and payment tables. Their synchronization triggers should be preserved during any future finance changes. Do not treat the existence of a unique receipt constraint alone as proof that every client retry is idempotent; the payment RPC and transaction behavior still require an integration test.

Student, staff, attendance, exam and finance history tables and audit triggers already exist. Official records should continue to be corrected through auditable correction workflows rather than destructive overwrites.

## 4. Migration source-of-truth discrepancy — high priority

The refreshed Supabase ledger reports **105 applied migrations**. The current `main` tree contains **103 SQL files** in `supabase/migrations`: 92 timestamped files and 11 legacy numbered files. Matching by both the exact 14-digit version prefix and normalized migration name yields:

- 80 matches by exact version prefix.
- 11 additional matches by normalized migration name (including historical version/name changes).
- 14 remote-applied migrations with no matching source file on `main`.
- 1 timestamped file in `main` with no matching remote version/name: `20261115060000_attendance_device_event_review_approval.sql`.

This is a source-of-truth gap, **not evidence that 14 migrations should be re-applied**. Three website-content migrations are on `feat/gidc-public-website-portal`; `student_guardian_portal_access` is on `auth-family-portal` with a different timestamp; and `claim_verified_portal_access` is present by name but its local version differs from the remote ledger. A further recovery pass found source files for three earlier November 14 migrations on `integration/college-operations-2026-11-14`: the exact source for `20261114032847_college_operations_custom_permission_guards`, the exact source for `20261114033406_college_permission_role_variable_fix`, and a same-name source file `20261114040000_college_self_service_privacy_bounds` for live version `20261114034316`. These were archived under `docs/recovered-applied-migrations/` on the WS1 branch, outside the CLI migration directory, to prevent accidental execution. Seven earlier November 14 remote migrations remain unrecovered. The local-only attendance-device review migration must be compared to live function/trigger definitions; it must not be applied merely to close a filename gap.

**Required resolution:**
1. Recover the remaining seven November 14 migration sources from their original branch/commit or authoritative deployed migration record.
2. Complete exact version-to-file mapping, content hashes, applied timestamp and owning PR for all 105 entries; include the archived three-file source recovery and name/version mismatches in `docs/recovered-applied-migrations/MANIFEST.md`.
3. Explicitly mark legacy numbered files and archived applied-source copies as historical material, not deployable migrations.
4. Compare the local-only attendance-review file with live objects and document whether it was superseded, applied under another version or genuinely unapplied.
5. Reconstruct a clean database only in a non-production environment; compare schema, constraints, policies, functions and triggers to production.
6. Obtain a safe test environment and backup/restore proof before proposing production DDL.

No production migration was run as part of this audit.

## 5. RLS and database security

Observed:
- All 174 public application tables have RLS enabled; none has RLS disabled.
- 788 public RLS policies are present. Two tables without client policies are `platform_setup_control` and `portal_access_rate_limits`; both deny table privileges to `anon` and `authenticated`.
- Anonymous policies are limited to specifically published GIDC faculty, announcements and site settings, plus a deny policy for Google Classroom OAuth state.
- 46 SECURITY DEFINER functions are executable by `authenticated`; none are executable by `anon`. The current database query found no SECURITY DEFINER function without a fixed `search_path` and no weak candidates under a source-body heuristic. This is static screening, not function-by-function negative authorization testing.

Supabase issue checks currently report no critical findings. Warning findings include:
- Leaked-password protection is disabled (one Auth setting).
- 27 RLS initialization-plan warnings.
- 39 table/action pairs with multiple permissive policies.
- 46 authenticated-executable SECURITY DEFINER functions.

Do not blindly combine permissive policies or change function grants: many policies intentionally combine owner/admin and creator/self access, and all RPCs need a per-function contract review. The earlier baseline’s 307 unindexed-FK count and 136 unused-index count are not reasserted here because the refreshed advisor response did not provide verified counts for those items. Do not remove overlapping policies or indexes without policy-semantic review and actual query-plan evidence. Enable leaked-password protection in the Supabase Auth dashboard after reviewing sign-in impact and notifying administrators.

**Read-only role simulation (4 December 2026):** Using the three existing active membership identities, a transaction set `request.jwt.claim.sub` and `request.jwt.claims`, switched to the `authenticated` role and queried only counts; each transaction was rolled back. Owner and administrator sessions each saw 2 student rows, 1 fee invoice, 1 payment, 2 attendance rows, 1 result and 6 teacher rows in the scope visible to that membership. The student session saw 1 student row and zero invoices, payments, attendance, results or teachers. This is SQL-level SELECT/RLS evidence only; it did not test HTTP/PostgREST, INSERT, UPDATE or DELETE.


**Role authorization tests still required:** owner, administrator, teacher, student, parent, accountant and examination officer; SELECT, INSERT, UPDATE and DELETE must be checked separately with actual test identities and direct API requests. Source-level tests alone do not certify the production role matrix.

No active teacher user is linked to the current teacher records, no guardian-user link exists, and no active accountant or exam-officer membership exists in the current live membership table. Those four role identities must be provisioned in a safe test environment before their policies can be tested.

## 6. Public website anonymous read permission review — column ACLs present; API test pending

The current `CollegeHomePage.tsx` uses the anonymous Supabase client to query:
- `institution_settings` for public site content;
- `teachers` for public faculty profiles;
- `announcements` for public notices.

The first catalog pass showed no anonymous **table-level** SELECT grants on these three tables. A more precise PostgreSQL column-privilege check confirmed that **all 26 columns used by the three current frontend queries (selected fields, filters and sort fields) have anonymous SELECT privilege**. The public RLS policies further scope rows to the two configured GIDC institution IDs and public/active content.

A direct SQL role simulation (`BEGIN; SET LOCAL ROLE anon; ...; ROLLBACK`) then confirmed:
- Public announcements query: permitted; 1 published row visible.
- Public website settings query: permitted; 1 public settings row visible.
- Public faculty query: permitted; 0 faculty rows currently match the published-profile filter.
- Student table query: denied.
- Fee invoice table query: denied.
- Teacher phone column query: denied.

The column privilege catalog also confirms anonymous SELECT is **not** granted for teacher `phone`, `email`, `emergency_contact` or `employee_no`. The current database therefore has a column-limited public-read design. **Do not add broad table-level SELECT grants** or expose other private staff columns.

An additional count-only check found 6 active GIDC staff rows and 0 published faculty profiles for the official GIDC institution ID. The empty public faculty result is therefore explained by current publication settings, not by a failed SELECT permission check.

Remaining verification:
- Run direct anonymous PostgREST/API smoke tests for each of the three queries against the deployed project; SQL role simulation does not exercise the HTTP/PostgREST layer.
- Verify the public page displays the published announcement and site content and handles an empty faculty result cleanly.
- Confirm anonymous SELECT remains denied for guardian and payment records as well as the student, invoice and private-staff records already tested (guardian and payment table queries were also denied in the SQL role simulation).
- Verify the public pages and error states in Playwright against the deployed production origin.

No public read grants were changed in production by this PR.

## 7. Storage

Six buckets exist:

| Bucket | Visibility | Limit | MIME allowlist |
|---|---|---:|---|
| `institution-files` | Private | 10 MB | Present |
| `staff-files` | Private | 10 MB | Present |
| `student-files` | Private | 10 MB | Present |
| `attendance-private` | Private | 10 MB | PDF/JPEG/PNG |
| `portal-registration-private` | Private | 8 MiB | PDF/JPEG/PNG |
| `gidc-public-media` | Public | No configured limit | None configured |

20 policies exist on `storage.objects`. The five private buckets use authenticated, institution/path/user-scoped policies. The private `portal-registration-private` bucket is limited to PDF/JPEG/PNG and 8 MiB; the other four private buckets have 10 MiB limits with per-bucket MIME allowlists. Student file reads include a guardian/student visibility branch; staff files have self/admin branches; attendance support documents are scoped to linked student/guardian or employee records. The public-media bucket has anonymous read access, while upload/update/delete operations are restricted to active GIDC owner/admin membership and institution-scoped object paths.

**Storage remediation:**
- Set a defensible maximum object size and MIME allowlist for `gidc-public-media`.
- Add server-side file-content validation where supported; client file-extension checks are not a security boundary.
- Keep all student, staff, attendance and financial files private.
- Use signed URLs or authenticated download paths for private records.
- Record uploader, owner, purpose, MIME type, size, original filename and object path in metadata.
- Test replacement and deletion paths, including orphan cleanup and failure recovery.

Current Storage usage at audit time: 19 objects and approximately 7.44 MB of object bytes. The 16 objects in `gidc-public-media` and 3 in `institution-files` were JPEGs in the inspected metadata; the public website uploader accepts image/* in the client, while the ZIP importer filters JPG/PNG/WebP. The bucket still needs server-enforced MIME/size restrictions aligned with every uploader. This is a small baseline, not a growth trend.

## 8. Backend services and auditability

The repository has reusable modules such as `src/lib/auth.ts`, `data.ts`, `fileAccess.ts`, `finance.ts`, navigation/permission modules and typed models. The database has 50 public triggers and established audit/history tables, including institutional audit events, student history, employee history and fee audit logs.

A full module-by-module service-boundary review has not yet been completed. The target architecture should consistently route writes through typed services/RPCs with:
- runtime input validation;
- institution and campus scope checks;
- role and module permission checks;
- transaction-safe writes;
- consistent error mapping;
- pagination, search and bounded sorting;
- audit events for create/update/correction/approval;
- retry-safe idempotency keys for payments and other externally retried writes.

Do not move service-role credentials into the browser. Keep Supabase service credentials and OAuth secrets in server-side secret stores only.

## 9. Edge Functions

Nine Edge Functions were listed as ACTIVE:

| Function | Version | JWT gateway verification |
|---|---:|---|
| `portal-access` | 3 | Enabled |
| `online-session-control` | 5 | Enabled |
| `create-user` | 13 | Enabled |
| `ai-assistant` | 12 | Enabled |
| `openai-live-session` | 4 | Enabled |
| `bootstrap-admin` | 13 | Disabled |
| `google-classroom-oauth` | 7 | Disabled |
| `attendance-device-webhook` | 5 | Disabled |
| `attendance-device-admin` | 4 | Enabled |

A disabled JWT gateway check is not proof of an unauthenticated endpoint, but it means the handler itself must validate the callback state, user/session or cryptographic webhook signature. Static inspection of the deployed code found:

- `bootstrap-admin`: requires an `x-bootstrap-secret` that matches server-side `EDU_BOOTSTRAP_SECRET`; validates required setup fields; uses a one-time `claim_edu_bootstrap` guard; and attempts account/institution cleanup plus claim release after a failed setup.
- `google-classroom-oauth`: verifies a Bearer token with Supabase Auth; checks active owner/admin institution membership; creates high-entropy state, nonce and PKCE verifier; stores the state hash with a 10-minute expiry; and rejects missing/invalid credentials. The callback's complete token-persistence flow still needs a separate review.
- `attendance-device-webhook`: requires a valid device UUID and a timestamp inside a five-minute window; verifies an HMAC signature over the timestamp and raw request body; limits payload size; rejects sensitive biometric/credential keys; and treats a unique-event conflict as a duplicate.

The deployed `portal-access` version 3 source was retrieved and compared byte-for-byte with `supabase/functions/portal-access/index.ts` on the `auth-family-portal` branch; the content matches. The directory is not yet present on `main`, so that branch must be merged/reconciled before a future release that expects portal code from `main`.

These are deployed-source inspections, not live negative-request penetration tests. Required next tests include missing/invalid/expired credentials, wrong institution/role, replayed OAuth state, invalid/old device signatures, duplicate device events and oversized/malformed payloads. Compare deployed source hashes and behavior with version-controlled source before each future Edge Function release.

## 10. Backup, recovery and retention

The Supabase organization is on the Free plan. Official Supabase plan documentation states that Free projects do not include automatic daily database backups or Point-in-Time Recovery. Therefore **automatic backups and PITR are not verified as available** for this project.

Observed current database size is approximately 31.18 MB (about 29.7 MiB); storage object bytes are approximately 7.44 MB (about 7.1 MiB). Supabase's Free plan includes a 500 MB database size quota and 1 GB file storage quota per project, subject to the currently published plan terms.

**Backup requirement before production launch:**
1. Establish a scheduled, encrypted logical database export using the supported Supabase CLI workflow.
2. Back up Storage object bytes separately; database dumps alone do not preserve uploaded object contents.
3. Keep encrypted off-site copies under a documented retention schedule, with access separated from normal app accounts.
4. Include migration source, environment/configuration inventory (never secret values), and restore instructions.
5. Verify backups by restoring to an isolated non-production project and reconciling row counts, schema, policies, functions, triggers, and sampled object downloads.
6. Record last successful backup, restore test date, retention expiry and responsible operator.

No verified automated backup or successful restore was found during this audit. The repo's 14-day GitHub Actions artifact retention is for QA/build artifacts, not a database backup system.

## 11. Capacity and performance

Current measured baseline:
- Database: ~31.18 MB of a published 500 MB Free-plan database quota.
- Storage: ~7.44 MB across 19 objects against the published 1 GB Free-plan Storage quota.
- Student count: 4.

The institution's planning target of approximately 2,000 additional admissions annually is not an immediate size problem based on these small current totals, but the sample is too small to make a defensible concurrency or long-term storage forecast. Attendance, audit events, finance history, documents and media may grow faster than student profiles.

Read-only `EXPLAIN (ANALYZE, BUFFERS)` was captured for four institution-scoped query patterns on 4 December 2026:
- Student directory ordered by creation time, 2 rows returned: 0.117 ms execution.
- Attendance in the last 30 days ordered by attendance date, 2 rows returned: 0.908 ms execution.
- Fee receivables by unpaid/partial/overdue status, 0 rows returned: 0.103 ms execution.
- Examination results ordered by creation time, 1 row returned: 0.120 ms execution.

All four plans used sequential scans on the current very small tables. These measured database execution times are a current baseline only; they do not establish API latency, p95/p99, concurrency capacity or performance at 2,000 annual admissions. Do not add indexes solely from these tiny-sample plans.

Before claiming capacity for 2,000 annual admissions, use synthetic, non-production datasets to test:
- admission and student search/pagination;
- attendance register inserts and dashboard aggregation;
- examination result entry/publication;
- invoice/payment recording and receipt idempotency;
- reports over multi-session history;
- concurrent teacher/admin/accountant traffic;
- large file uploads and object listing/download;
- connection saturation, query plans, indexes and response percentiles.

Use bounded pagination and selective indexes based on measured slow queries. Do not run load tests with fabricated rows in production.

## 12. Infrastructure verification

Verified from the repository:
- Vite production build: `npm run build`.
- Supabase client configured through `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; no secret values were inspected.
- GIDC Cloudflare release workflow includes source checks, finance and file-access tests, authentication provisioning tests, security checks, browser-based responsive checks and asset verification.
- Production release is manually dispatched and gated behind the main-branch verification job.
- Production Cloudflare Pages project name in workflow: `gidcbadin`.
- Successful production deployment on 3 December 2026, Actions run 47171636222.

Not independently verified through connected tools:
- Cloudflare dashboard's exact production/preview environment variable values (values were intentionally not accessed).
- Cloudflare Pages custom-domain settings, cache rules, build settings and account-level limits.
- Real production browser/API behavior after deployment for every role.
- Supabase backup execution/restore history.
- Production concurrent-user load and response-time percentiles.

## 13. Remediation order / exit criteria

| Priority | Work | Exit criteria |
|---|---|---|
| P0 | Reconcile migration ledger with canonical SQL source | Clean non-production rebuild matches production schema |
| P0 | Validate the fee-payment idempotency implementation in safe non-production and production rollout | Same request retried/concurrently submitted results in one payment, one allocation and one receipt; backup/restore and coordinated release verified |
| P0 | Verify backup and restore | Encrypted DB + Storage backup restored successfully off production |
| P1 | Complete HTTP/PostgREST tests and 7-role CRUD/API matrix | Public pages and all supported roles pass real API permission tests |
| P1 | Restrict public-media upload size and MIME types | Oversized/unsupported files rejected at storage/API level |
| P1 | Inspect all JWT-disabled Edge Function handlers | State/signature/session validation and negative tests pass |
| P1 | Enable leaked-password protection | Auth setting enabled and sign-in regression tests pass |
| P2 | Tune RLS plans, overlapping policies and unindexed FKs | Query-plan evidence supports every change |
| P2 | Run synthetic 2,000-admission capacity tests | Published load profile, p95 latency and quota headroom recorded |
| P2 | Finish common service-layer audit | Typed services and error/retry/audit behavior consistent across modules |

## 14. Work completed in this audit PR

- Connected to the supplied Supabase project and verified active healthy status.
- Catalogued schemas, public tables, relationships, RLS policies, indexes, triggers, functions, Storage buckets and Edge Functions.
- Inspected existing uniqueness constraints and ran aggregate duplicate/orphan-risk checks without exposing personal records.
- Reviewed key public RLS and Storage policy predicates.
- Retrieved Supabase issue checks and separated critical findings from warnings.
- Compared live migration ledger versions/names with `main`, inspected active workstream branches, and recovered three original applied migration SQL files to a non-deployable provenance archive under `docs/recovered-applied-migrations/`.
- Inspected the GIDC production release workflow and confirmed both verification and production deployment jobs succeeded.
- Recorded concrete remediation steps and acceptance criteria.

## 15. Explicitly not completed / not claimed

- No database table, row, constraint, policy, grant, function, trigger, bucket or Storage object was modified.
- No production migration was applied.
- No secret or service-role key was read or printed.
- No database/Storage backup was created or restored; no verified restore test exists.
- No authenticated production JWT role matrix or live HTTP/PostgREST smoke-test suite was executed.
- No safe non-production test branch was created because the quoted branch price is $0.01344/hour.
- No synthetic 2,000-admission load test was run.
- Leaked-password protection could not be changed through the available connected tools; it requires an authorised Auth dashboard setting change.
- No claim is made that every API endpoint or every app role is 100% verified.

These are remaining acceptance gates, not completed deliverables.


## 16. 4 December 2026 live refresh and supplemental checks

The counts above have been refreshed against the live project as of 4 December 2026. In addition to the checks in sections 3, 5 and 9:

- `platform_setup_control` and `portal_access_rate_limits` both have RLS enabled, no client policies and no SELECT/INSERT privileges for `anon` or `authenticated`. This is a deny-by-default service-only posture; do not add browser access.
- The current source sample confirms zero orphan student, guardian, invoice, payment, allocation, attendance, examination-result, student-placement, student-document and staff-document relationships in the inspected rows.
- Current live row counts remain small: 4 students, 4 attendance rows, 3 invoices, 1 payment, 1 fee allocation, 1 exam result and 1 placement. These counts are not representative of annual growth or multi-user concurrency.
- The `portal-access` Edge Function is ACTIVE version 3 with gateway JWT verification enabled. Its deployed source matches the file on branch `auth-family-portal`; the file is not yet on `main`.
- A Supabase development branch was quoted at $0.01344/hour. It was not created because the user's budget requirement is zero. No alternative free branch was verified.

### Current acceptance gates

The database is healthy, key existing unique constraints remain in place, no sampled orphan/duplicate issues were found, and the public/private anonymous access split behaved as expected in SQL role simulation. That is meaningful progress, but **not 100% acceptance**. The production launch gate remains blocked on verified off-site DB + Storage backup/restore, migration source recovery, real HTTP and seven-role CRUD tests, `gidc-public-media` server-side size/MIME restrictions, Auth leaked-password protection, and a non-production capacity test.


## 17. P0 finance issue discovered — payment retry idempotency

A deeper review of the live fee-payment RPCs and their frontend caller found an important gap that was not visible from the earlier uniqueness/duplicate-row check.

The live database has two authenticated `SECURITY DEFINER` overloads of `public.record_fee_payment`. Both lock an invoice row, validate the outstanding balance and create a new payment row with a freshly generated receipt number. The current frontend path in `src/lib/data.ts` calls the first overload but does not pass a stable request/idempotency key. The only unique indexes on `fee_payments` are the primary key and the institution-scoped receipt number index. There is no unique constraint on a request key or transaction reference.

The live sample currently contains one fee payment with no external reference and no duplicate group. This is not proof of retry safety. For a partially paid invoice, a retried request after a lost response can execute again while balance remains, creating a second payment and receipt.

**Implemented on the WS1 review branch (not production):** a stable client-generated UUID is persisted with the exact request payload; a nullable `fee_payments.idempotency_key` and unique `(institution_id,idempotency_key)` partial index are defined; the replacement RPC returns the canonical payment for identical retries, rejects key reuse with changed details, and handles concurrent key collisions; the main FinanceWorkspace caller now uses that RPC. Phase 1 retains both old overloads for compatibility; Phase 2 revokes them only after new frontend deployment and verification. The existing formal receipt RPC remains keyed to the canonical payment ID. A separate unique external-reference index is deferred because reference normalization and uniqueness rules have not been approved.

The full contract, proposed schema, front-end scope and mandatory concurrency tests are in `docs/finance/GIDC_FEE_PAYMENT_IDEMPOTENCY_REMEDIATION.md`.

**Updated status (6 December 2026):** both staged migrations and frontend changes are implemented on PR #103. Earlier GitHub Actions run #4811 passed disposable PostgreSQL testing for sequential retries, simultaneous identical retries, conflicting payloads, cross-invoice key reuse, partial payments, role restrictions and phase-two retirement. Full production build and responsive browser checks passed in run #4722. A live-schema review then identified the invoice constraint mismatch (`paid_amount <= amount` versus the generated adjusted balance formula); Phase 1 now has an exact-definition/pre-existing-row preflight before replacing it with an adjusted-total check. The PostgreSQL fixture now includes the generated balance, a fine/discount settlement, full-balance retry, invalid-existing-row preflight failure, and Phase 2 rollback. GitHub Actions run #5094 passed the finance source checks and disposable PostgreSQL test stage on commit `c694da4`; the current full build and responsive browser checks are still running. Neither migration has been applied to production; no live payment schema, function or data was changed. Complete off-site DB/Auth/Storage backup and restore, migration ledger reconciliation, coordinated frontend rollout and post-release HTTP/PostgREST tests remain P0 gates.


## 18. Complete catalogue inventory

The machine-readable-by-markdown table/column/relationship inventory is committed in `docs/GIDC_PUBLIC_SCHEMA_INVENTORY_2026-12-04.md`. It lists all 174 public application tables, columns, SQL types/nullability, primary keys, declared unique constraints and foreign-key targets. It excludes row values. Supabase-managed schemas remain platform-owned and are not intended to be managed through the institution's application migrations.


## Complete catalogue artefacts

- `docs/GIDC_PUBLIC_SCHEMA_INVENTORY_2026-12-04.md` — all 174 public tables, every column/type/nullability, primary keys, declared unique constraints and foreign-key mappings.
- `docs/GIDC_PUBLIC_INDEX_INVENTORY_2026-12-04.md` — all 686 public indexes and full live index definitions.
- `docs/GIDC_RLS_FUNCTION_TRIGGER_INVENTORY_2026-12-04.md` — all 788 public RLS policies and predicates, 108 function signatures/security attributes, 50 trigger definitions and 20 Storage object policies.

All three are read-only catalogue snapshots. They contain no student/staff/finance row values and are not migration scripts.


## 19. Google Classroom OAuth token storage — source and live-state verification

The deployed `google-classroom-oauth` Edge Function is active v7 with gateway JWT verification disabled. Its handlers perform their own Bearer JWT validation and institution owner/admin membership checks. The function delegates token persistence to five database RPCs:

- `gidc_store_google_classroom_connection` creates a Vault secret using `vault.create_secret` and writes only its UUID to `google_classroom_connections.token_secret_id` with non-secret connection metadata.
- `gidc_read_google_classroom_tokens` reads the secret through `vault.decrypted_secrets`.
- `gidc_update_google_classroom_tokens` rotates the secret value with `vault.update_secret`.
- `gidc_disconnect_google_classroom` deletes the connection row and its Vault secret.
- `gidc_record_google_classroom_test` stores only the status/message of a connection test.

All five RPCs require `auth.jwt()->>'role' = 'service_role'`; catalogue grant checks report EXECUTE denied to `anon` and `authenticated`, and allowed to `service_role`. The connection table does not hold the raw token payload. This is a positive source/grant-level security finding.

**Live connection status (4 December 2026):** zero rows in `google_classroom_connections`, zero OAuth state rows and zero `gidc-google-classroom-%` Vault secrets. Therefore token persistence is implemented in the deployed source but no Google Classroom account is currently connected. End-to-end OAuth callback, Vault write/read/refresh and classroom API tests remain pending until an authorised account completes consent.
