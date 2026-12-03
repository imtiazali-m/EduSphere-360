# GIDC 360 — Backend, Database, Storage, Security & Infrastructure Audit

**Audit date:** 3 December 2026  
**Target website:** https://gidcbadin.pages.dev  
**Supabase project ID:** `osqhgsqrqhollxxtwrgy`  
**Repository:** `imtiazali-m/EduSphere-360`  
**Audited base commit:** `ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7`  
**Branch:** `audit/gidc-backend-infrastructure-2026-12-03`

## Executive status

The connected Supabase project is active and healthy. The database already contains a broad institutional schema, RLS policies, scoped Storage policies, audit triggers, transactional workflow functions and several active Edge Functions. The current repository also has a successful GIDC Cloudflare production release workflow.

This is an **audit and remediation-plan PR only**. It intentionally makes no production database changes. Production DDL, privilege changes, bucket-policy changes and data cleanup are withheld until migration drift is reconciled and the proposed access changes can be tested against a non-production environment and real role-scoped API sessions.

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
| Application tables in `public` | 168 |
| Foreign-key constraints in `public` | 630 |
| Indexes in `public` | 671 |
| Public RLS policies | 782 |
| Public triggers | 50 |
| Public functions | 104 |
| SECURITY DEFINER public functions | 65 |
| Public views | 0 |
| Public materialized views | 0 |
| Public tables with RLS disabled | 0 |
| RLS-enabled public tables without a policy | 1 |

The RLS-enabled table without a policy is `public.platform_setup_control`. Its present no-policy state denies client access; do not add a permissive policy without inspecting its bootstrap-control purpose.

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

A read-only aggregate inspection found:
- 4 student rows, with no missing admission numbers.
- 0 duplicate institution-scoped admission-number groups.
- 0 duplicate student/guardian links in the inspected guardian-link table.
- 3 invoices and 1 fee-payment row.
- 0 duplicate receipt-number groups in the inspected payment records.
- 4 attendance rows and 0 duplicate student/date/period/register groups in the inspected records.
- 1 examination-result row and 0 duplicate exam/student/subject groups.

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

The Supabase migration listing reports 100 applied migration versions. The `main` repository tree contains 102 SQL files in `supabase/migrations`.

A filename-prefix comparison found:
- 20 applied migration identifiers with no exact matching 14-character SQL filename prefix.
- 22 repository migration files with no exact matching applied version, including legacy numeric-named migration files.

This comparison can produce false positives where files were renamed, consolidated, archived or applied using a different version identifier. It is not proof that 22 migrations are pending or that 20 database changes are missing from source control. It is a source-of-truth discrepancy that must be reconciled before future production DDL.

**Required resolution:**
1. Export the complete migration ledger and repository migration directory.
2. Map each applied version to its original SQL file or documented consolidation/rename.
3. Identify unapplied migrations separately from historical files that were intentionally superseded.
4. Reconstruct a clean database from the canonical repository migration sequence in an isolated non-production project/branch.
5. Compare resulting schema, constraints, policies, functions and triggers with production.
6. Only then approve a production migration plan with an explicit recovery procedure.

No production migration was run as part of this audit.

## 5. RLS and database security

Observed:
- All 168 public application tables have RLS enabled.
- No public table has RLS disabled.
- Anonymous public policies are limited to active public faculty profiles, public announcements, public website settings and a deny-all Google Classroom OAuth state policy.
- Anonymous table-level SELECT privileges are absent for `students`, `fee_invoices`, `fee_payments` and `announcements`. A direct anonymous query for student records was rejected by PostgreSQL with a table-permission error.
- There are no SECURITY DEFINER public functions executable by `anon`.
- 45 SECURITY DEFINER functions are executable by `authenticated`. A source-body heuristic found authentication, membership, role, permission or equivalent guards in all 45. This is a preliminary screen, not a substitute for function-by-function authorization tests.
- All inspected SECURITY DEFINER public functions have a fixed `search_path`.

Supabase's issue checks reported no critical findings. Warnings include:
- Leaked-password protection is disabled.
- 26 RLS policies have an auth/current-setting initialization-plan warning.
- 39 table/action pairs have multiple permissive policies.
- 307 foreign keys lack a covering index.
- 136 indexes are currently reported unused.
- The `platform_setup_control` table has RLS enabled with no policy.

Do not blindly remove overlapping policies or unused indexes. Some are intentional alternate-role or creator/admin access paths, and a fresh/low-volume database can make useful indexes appear unused. Review actual query plans and policy semantics before optimization. Enable leaked-password protection in the Supabase Auth dashboard after reviewing sign-in impact and notifying administrators.

**Role authorization tests still required:** owner, administrator, teacher, student, parent, accountant and examination officer; SELECT, INSERT, UPDATE and DELETE must be checked separately with actual test identities and direct API requests. Source-level tests alone do not certify the production role matrix.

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

Five buckets exist:

| Bucket | Visibility | Limit | MIME allowlist |
|---|---|---:|---|
| `institution-files` | Private | 10 MB | Present |
| `staff-files` | Private | 10 MB | Present |
| `student-files` | Private | 10 MB | Present |
| `attendance-private` | Private | 10 MB | Present |
| `gidc-public-media` | Public | No configured limit | None configured |

18 policies exist on `storage.objects`. The four private buckets use authenticated, institution/path/user-scoped policies. Student file reads include a guardian/student visibility branch; staff files have self/admin branches; attendance support documents are scoped to linked student/guardian or employee records. The public-media bucket has anonymous read access, while upload/update/delete operations are restricted to active GIDC owner/admin membership and institution-scoped object paths.

**Storage remediation:**
- Set a defensible maximum object size and MIME allowlist for `gidc-public-media`.
- Add server-side file-content validation where supported; client file-extension checks are not a security boundary.
- Keep all student, staff, attendance and financial files private.
- Use signed URLs or authenticated download paths for private records.
- Record uploader, owner, purpose, MIME type, size, original filename and object path in metadata.
- Test replacement and deletion paths, including orphan cleanup and failure recovery.

Current Storage usage at audit time: 19 objects and approximately 7.44 MB of object bytes. This is a small baseline, not a growth trend.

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

Eight Edge Functions were listed as ACTIVE:

| Function | Version | JWT gateway verification |
|---|---:|---|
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

These are deployed-source inspections, not live negative-request penetration tests. Required next tests include missing/invalid/expired credentials, wrong institution/role, replayed OAuth state, invalid/old device signatures, duplicate device events and oversized/malformed payloads. Compare the deployed source hash and behavior with the version-controlled source before each future Edge Function release.

## 10. Backup, recovery and retention

The Supabase organization is on the Free plan. Official Supabase plan documentation states that Free projects do not include automatic daily database backups or Point-in-Time Recovery. Therefore **automatic backups and PITR are not verified as available** for this project.

Observed current database size is approximately 30.8 MB (about 29.3 MiB); storage object bytes are approximately 7.44 MB. Supabase's Free plan includes a 500 MB database size quota and 1 GB file storage quota per project, subject to the currently published plan terms.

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
- Database: ~30.8 MB of a published 500 MB Free-plan database quota.
- Storage: ~7.44 MB across 19 objects against the published 1 GB Free-plan Storage quota.
- Student count: 4.

The institution's planning target of approximately 2,000 additional admissions annually is not an immediate size problem based on these small current totals, but the sample is too small to make a defensible concurrency or long-term storage forecast. Attendance, audit events, finance history, documents and media may grow faster than student profiles.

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
| P0 | Repair public GIDC data access safely | Anonymous public content works; private columns and student/finance data remain denied |
| P0 | Verify backup and restore | Encrypted DB + Storage backup restored successfully off production |
| P1 | Complete 7-role CRUD/API permission matrix | Unauthorized API operations denied for every tested role/action |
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
- Compared migration ledger identifiers with repository migration filenames.
- Inspected the GIDC production release workflow and confirmed both verification and production deployment jobs succeeded.
- Recorded concrete remediation steps and acceptance criteria.

## 15. Explicitly not completed / not claimed

- No database table, row, constraint, policy, grant, function, trigger, bucket or Storage object was modified.
- No production migration was applied.
- No secret or service-role key was read or printed.
- No database/Storage backup was created or restored.
- No authenticated production JWT role matrix was executed.
- No load test was run.
- No claim is made that every API endpoint or every app role is 100% verified.

These are intentionally separate acceptance gates, not completed deliverables.
