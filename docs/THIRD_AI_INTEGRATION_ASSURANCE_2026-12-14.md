# EduSphere 360 — Third-AI Engineering Assurance Checkpoint

**Snapshot:** 14 December 2026, 10:19 PKT  
**Repository:** imtiazali-m/EduSphere-360  
**Main SHA:** `01550435305e72fffb39860aade46ca47554777d`  
**Supabase:** edusphere360-dev (`osqhgsqrqhollxxtwrgy`)  
**Status:** source assurance improved; production acceptance remains open.

## Work in this checkpoint

- Opened [PR #TBD — Payroll adjustment review authorization regression](https://github.com/imtiazali-m/EduSphere-360) from an isolated branch based on the inspected main SHA.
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
