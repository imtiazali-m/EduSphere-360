# EduSphere 360 — Third-AI Integration Assurance Checkpoint

**Snapshot:** 28 December 2026, 10:21 PKT  
**Repository:** `imtiazali-m/EduSphere-360`  
**Production branch:** `main`  
**Main SHA:** `5ce387392b68ced72114ad7781933a3d19befe0b`  
**Supabase project:** `edusphere360-dev` (`osqhgsqrqhollxxtwrgy`)  
**Release decision:** NOT ACCEPTED

## Current repository and PR inventory

- GitHub search returned 29 indexed PRs; the REST open-pull collection confirmed **30 open PRs** before this checkpoint PR was created.
- Main SHA advanced from the prior assurance snapshot `01550435305e72fffb39860aade46ca47554777d` to `5ce387392b68ced72114ad7781933a3d19befe0b` on 28 Dec.
- Main's latest inspected push workflows: GIDC build/release run [#52229605212](https://github.com/imtiazali-m/EduSphere-360/actions/runs/52229605212) passed; GIDC Cloudflare Pages run [#52229605225](https://github.com/imtiazali-m/EduSphere-360/actions/runs/52229605225) passed; newer GIDC build/release [#52230854824](https://github.com/imtiazali-m/EduSphere-360/actions/runs/52230854824) was still in progress at inspection. These GIDC runs do not prove authenticated EduSphere acceptance.
- Relevant PR dependency/order:
  - #61 institutional review-metadata confidentiality is critical; #62 remains dependent on #61.
  - #95 attendance ACL proposal must not be replayed: live migration `20261203195944_restrict_anonymous_attendance_register_rpc_execution` is already applied.
  - #115 → #116 remains a stacked centered-login correction.
  - #120 is the current approved GIDC public-site refinement. Its first exact push run failed only at the responsive browser test because the test still clicked the intentionally removed `.gidc-public-login` CTA. Follow-up #122 is stacked on #120 and corrects the test to assert CTA absence and directly exercise the login route.
  - GIDC branches #103–#116 have overlapping public-site, portal, navigation, dashboard, finance and workspace ownership. Preserve branch ownership and reconcile file-level diffs before integration.
  - #118 payroll review authorization regression is independent of #61/#62, but its branch has diverged from current main and requires a non-force merge/retest.

## PR #118 — exact-head verification

PR #118 head: `3f2301b8053fa82f2ca42e7b1315819b29919d37`.

Four completed pull-request workflows on this exact head all passed:
- Workspace family privacy/build [#50738286675](https://github.com/imtiazali-m/EduSphere-360/actions/runs/50738286675).
- Dashboard display preferences/build [#50738286973](https://github.com/imtiazali-m/EduSphere-360/actions/runs/50738286973).
- Payroll adjustment review authorization [#50738286984](https://github.com/imtiazali-m/EduSphere-360/actions/runs/50738286984).
- GIDC build/release [#50738286586](https://github.com/imtiazali-m/EduSphere-360/actions/runs/50738286586).

The previous 10/12 payroll test failure on head `b6164d04` is superseded by the corrected exact-head success. The combined Vercel status is success. GitHub compare from current main to PR head reports **9 commits ahead, 1 behind, diverged**. PR metadata currently reports mergeable=true; still merge main into the PR branch without force-push and rerun exact-head checks before readiness. No merge was performed.

PR #118 changed files:
- `.github/workflows/payroll-adjustment-review-security.yml`
- `scripts/test-payroll-adjustment-review-security.mjs`
- `package.json`
- dated assurance documentation.

Its static contract tests cover authenticated owner/admin approval, denial of teacher/student/parent/accountant/exam_officer, institution-scoped row locking, pending-only transitions, payroll-run guard, audit identity/time and PUBLIC/anon EXECUTE revocation. These are source-contract tests, not authenticated E2E.

## Critical PR #61 — review metadata confidentiality

PR #61 head `510e823fe801b4160f243578a75ea04abc0ef8ae`; GitHub reports it **not mergeable**. Its proposed migration `20261112000100_institutional_record_review_isolation` is absent from the current remote ledger and obsolete. Do not apply or replay it.

Latest read-only privilege inspection confirms that all four columns on `public.institutional_records` remain column-privileged for both `anon` and `authenticated`:
- `approval_status`
- `reviewed_by`
- `reviewed_at`
- `review_notes`

Both roles currently have SELECT, INSERT and UPDATE column privileges on each field. This remains a **P1 Data API confidentiality exposure**. RLS row filtering does not hide columns on a row that a portal user is otherwise allowed to read.

I posted a fresh evidence comment on #61 with the current ledger version and privilege results. #61 has no submitted reviews or inline review threads in the current review-list results. Its previous three successful workflow runs are from its stale head and are not current-main acceptance.

## Live Supabase snapshot — read-only

- Project status: `ACTIVE_HEALTHY`.
- Applied migration versions: **123**.
- Latest version: `20261228050938` — `preserve_website_admission_enquiry_audit_link`.
- Five new GIDC admission-intake migrations are present on 28 Dec:
  - `20261228045012_gidc_admission_application_intake`
  - `20261228045131_fix_admission_application_code_enquiry_link`
  - `20261228045716_convert_website_admission_application`
  - `20261228045844_student_admission_details_from_website_applications`
  - `20261228050938_preserve_website_admission_enquiry_audit_link`
- Public base tables: **177**; RLS enabled: **177**.
- SECURITY DEFINER functions: **72**; anonymous-executable: **0**; authenticated-executable: **47**; explicit search_path configuration: **72**.
- Supabase Auth Security Advisor reports leaked-password protection disabled.

The function inventory count is not a manual authorization review. Every SECURITY DEFINER function still needs individual validation of caller identity, role, institution scope, row targeting, search path, grants and data effects.

**Live Supabase changes this run: NONE.** No DDL, migrations, grants, RLS, functions, Auth users, production records, Storage or secrets were mutated.

## Seven-role negative-authorization plan

Authenticated acceptance remains required for all roles:
- owner
- admin
- teacher
- student
- parent
- accountant
- exam_officer

For every institution-scoped workflow, prove both allowed operations and cross-institution denials. For payroll adjustment review, only owner/admin are permitted; teacher/student/parent/accountant/exam_officer must be denied. No disposable identities or two-institution test fixtures were created or assumed.

## Remaining release gates

1. Seven-role authenticated acceptance and cross-institution read/write denials.
2. Student admission save, photo upload, guardian relationship and refresh persistence.
3. Teacher employee-account linking and live Edge Function acceptance.
4. Fee partial/full payment, formal receipt, overpayment, date and non-finance denial journeys.
5. Attendance, assessment, result publication and recheck journeys.
6. **Institutional review-metadata API confidentiality remediation** (P1).
7. Leaked-password protection setting.
8. Function-by-function SECURITY DEFINER review (72 inventoried).
9. Provider-backed messaging, online payments, device attendance and real backup/restore.
10. Responsive, accessibility and keyboard acceptance.
11. EduSphere production Cloudflare smoke test and rollback record.

Public browser checks, source/unit tests, authenticated E2E, previews and production smoke tests remain separate evidence classes. No authenticated E2E was performed in this checkpoint.

The selected product baseline remains **online-only**; offline synchronisation is not implemented.

## Safety boundary

No main-branch commits, PR merges, force-pushes, production releases, live Supabase changes, Auth/data/Storage mutations, Edge Function deployments or Cloudflare production deployments were performed.

## Next best work

1. Reconcile PR #61 against the current 123-version ledger and current main, then prepare a forward-only review-metadata isolation proposal.
2. Validate that proposal on an approved disposable Supabase development database before any production migration.
3. Run authenticated seven-role/two-institution negative and positive tests.
4. Rebase PR #118 with a normal merge commit and rerun all exact-head checks.
5. Continue admission and teacher-account persistence acceptance, then finance/attendance/examination workflows.
