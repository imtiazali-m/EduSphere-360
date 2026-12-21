# EduSphere 360 — Third-AI Engineering Assurance Checkpoint

**Original snapshot:** 14 December 2026, 10:19 PKT  
**Repository:** imtiazali-m/EduSphere-360  
**Main SHA:** `01550435305e72fffb39860aade46ca47554777d`  
**Supabase:** edusphere360-dev (`osqhgsqrqhollxxtwrgy`)  
**Status:** source assurance improved; production acceptance remains open.

## Work in this checkpoint

- Opened [PR 118 — Payroll adjustment review authorization regression](https://github.com/imtiazali-m/EduSphere-360) from an isolated branch based on the inspected main SHA.
- Added a focused regression suite for the existing `review_payroll_adjustment` SECURITY DEFINER RPC and a dedicated Actions workflow.
- The test contract covers authenticated owner/admin approval only, rejects the other five application roles by design, enforces institution-scoped row lookup/update, row locking, pending-only transitions, approved/rejected decisions, payroll-period guard, audit identity/time and PUBLIC/anon EXECUTE revocation.
- This is static migration-source verification. It is not authenticated E2E and does not prove live role behavior.

## Live Supabase snapshot (read-only)

- Applied migration count: **118**.
- Latest applied version: **20261206121739**.
- Public table inventory returned by Supabase: **174 tables**, all reported with RLS enabled.
- Security Advisor reports **70 SECURITY DEFINER functions** (47 authenticated-executable in the current inventory) and leaked-password protection disabled.
- The inspected `review_payroll_adjustment` live definition is SECURITY DEFINER with empty search_path and explicitly checks `auth.uid()` plus active owner/admin membership for the supplied institution. It locks the institution-scoped adjustment, requires pending status, blocks changes after a non-cancelled payroll run, and stamps reviewer identity/time.
- The current grant is authenticated EXECUTE (plus owner/service role), with no anon grant in the function ACL.
- **Critical separate issue remains:** anonymous and authenticated column privileges on `institutional_records` still include SELECT/INSERT/UPDATE for `approval_status`, `reviewed_by`, `reviewed_at`, and `review_notes`. RLS row filtering does not provide column confidentiality. PR #61 is stale against the current main/database baseline and needs a fresh migration reconciliation before it can be safely advanced.

No live DDL, migration, grants, RLS policies, Auth users, records, Storage objects, Edge Functions or Cloudflare production were changed.

## Coordination and dependencies

- Current main is `01550435305e72fffb39860aade46ca47554777d`; main branch protection is reported disabled.
- 28 open PRs were returned by GitHub at this snapshot.
- PR #116 depends on #115; keep its responsive-login assertion fix stacked until the parent is accepted.
- PR #61 is the critical review-metadata confidentiality workstream; #62 depends on #61. Both need a fresh migration-version and base reconciliation; do not apply their historic proposed versions.
- PR #95 attendance ACL proposal is obsolete for live application: remote migration `20261203195944` already restricts anonymous attendance-register RPC execution. Do not replay the staged older migration.
- PRs #103–#115 cover GIDC backend, portal, UI and operations work; shared dashboard/auth/navigation changes require diff-level coordination before integration.
- This PR is based directly on current main and is independent of the stacked GIDC login PRs.

## CI evidence

- Main push runs observed: GIDC build/release [48716549072](https://github.com/imtiazali-m/EduSphere-360/actions/runs/48716549072) success; GIDC Cloudflare Pages [48601225609](https://github.com/imtiazali-m/EduSphere-360/actions/runs/48601225609) success; Dashboard display preferences [48601223500](https://github.com/imtiazali-m/EduSphere-360/actions/runs/48601223500) success.
- The new PR's exact-head Actions result is pending at checkpoint creation. Its dedicated workflow runs the focused test; repository-wide CI is also expected to run through the existing PR workflow.
- GIDC deployment workflow success is not evidence of EduSphere authenticated acceptance or a production smoke test.

## Seven-role release test plan

| Role | Payroll adjustment review | Required negative/positive test |
|---|---|---|
| owner | Allow | Own institution allow; other institution deny |
| admin | Allow | Own institution allow; other institution deny |
| teacher | Deny | RPC review denied |
| student | Deny | RPC review denied |
| parent | Deny | RPC review denied |
| accountant | Deny | May submit/generate where separately authorized; review must deny |
| exam_officer | Deny | RPC review denied |

Authenticated tests require approved disposable identities in two institutions. None were created or assumed during this run.

## Release gates still open

1. Seven-role authenticated acceptance and cross-institution read/write denial.
2. Student admission save/photo/guardian relationship/refresh persistence.
3. Teacher employee-account linking and deployed Edge Function acceptance.
4. Fee partial/full payment, receipt, overpayment, dates and non-finance denial.
5. Attendance, assessment, result publication and recheck journeys.
6. **Institutional review-metadata API confidentiality migration** (critical).
7. Leaked-password protection setting.
8. Function-by-function SECURITY DEFINER authorization review (70 inventoried).
9. Provider-backed messaging, online payments, device attendance and real backup/restore.
10. Responsive/accessibility/keyboard acceptance.
11. EduSphere production Cloudflare smoke test and rollback record.

Selected product baseline remains **online-only**; offline synchronization is not implemented.

## Safety boundary

No main commits, PR merges, force-pushes, live database mutations, Auth/data/Storage writes, Edge Function deployments or Cloudflare production releases were performed.


## Superseding checkpoint — 21 December 2026, 10:49 PKT

**Current main SHA:** `01550435305e72fffb39860aade46ca47554777d`  
**PR #118 latest corrective commit:** `ebed0fa21b19582bc6aa897fd2f27e7bf3a3ad07`  
**Branch comparison:** 5 commits ahead, 0 behind main at the inspected comparison before the corrective commits; the branch is directly based on the current main SHA.

### Exact-head CI failure and correction

The first exact PR head `b6164d04226930ac7352064092863717f92bd8fa` ran:
- Payroll authorization workflow [49218758865](https://github.com/imtiazali-m/EduSphere-360/actions/runs/49218758865): **failed**, 10/12 tests passed. Two failures were test-harness scope errors: ACL REVOKE/GRANT statements occur outside the function definition, but the assertions searched only the extracted function body.
- Workspace family privacy/build [49218758748](https://github.com/imtiazali-m/EduSphere-360/actions/runs/49218758748): passed.
- Dashboard display preferences/build [49218758858](https://github.com/imtiazali-m/EduSphere-360/actions/runs/49218758858): passed.
- GIDC build/release [49218758935](https://github.com/imtiazali-m/EduSphere-360/actions/runs/49218758935): passed.

Corrected the regression suite to inspect the complete canonical migration for ACL statements while retaining function-body-only assertions for PL/pgSQL behavior. This is a test-only correction; no SQL or live permission was changed. Exact-head Actions for the new commit must complete before the PR is considered green.

### Fresh remote migration and security inventory

Read-only Supabase inspection on 21 December returned **118 applied migration versions**, latest `20261206121739`. The live security function inventory remains **70 SECURITY DEFINER functions**, **0 anon-executable**, and **47 authenticated-executable**. The prior snapshot's 174 public tables/RLS counts were not revalidated by this run's compact catalog query and should be treated as historical, not refreshed evidence.

The four internal review columns on `public.institutional_records` remain granted to both `anon` and `authenticated` for SELECT, INSERT, UPDATE and REFERENCES: `approval_status`, `review_notes`, `reviewed_at`, `reviewed_by`. This remains a critical API confidentiality issue. PR #61 changes files including its proposed migration `20261112000100_institutional_record_review_isolation.sql`, but that version is not in the remote 118-version ledger and must not be applied/replayed. Its branch requires fresh base/migration reconciliation and a disposable database validation plan.

### PR inventory and coordination

GitHub search returned **29 open PRs** on this snapshot. Relevant security sequence:
- #61 review metadata isolation — critical, stale proposed migration; no review submissions/inline threads returned by the review-list endpoint.
- #62 depends on #61; do not integrate independently.
- #95 attendance RPC ACL — remote ledger already includes `20261203195944_restrict_anonymous_attendance_register_rpc_execution`; do not replay older staged ACL migration.
- #118 payroll review regression — independent of #61/#62 and based on current main; exact-head workflow is pending after the test correction.
- #115 → #116 remains the centered-login dependency sequence.
- GIDC implementation PRs #103–#116 overlap in portal, navigation, dashboard and workspace surfaces; preserve their existing branch ownership and coordinate changed-file diffs before integration.

### Release gates unchanged

All seven roles (owner, admin, teacher, student, parent, accountant, exam_officer) remain in the authenticated test plan. Disposable identities and two-institution fixtures are unavailable, so authenticated positive/negative authorization tests remain blocked. Admission/photo/guardian persistence, teacher linking, fee/receipt scenarios, attendance/exam/result journeys, leaked-password protection, per-function SECURITY DEFINER review, provider integrations, real backup/restore, accessibility, production smoke and rollback evidence remain open.

**Live Supabase changes this run: NONE.** No DDL, migration, grants, RLS, Auth, data, Storage, Edge Function or Cloudflare production changes were made. No main commits, merges or force-pushes. Product baseline remains online-only; offline sync is not implemented.
