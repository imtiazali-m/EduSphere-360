# GIDC Master Coordination and Production Acceptance Register

**Register status:** Initial baseline recorded; active delivery not yet accepted  
**Repository:** imtiazali-m/EduSphere-360  
**Production site:** https://gidcbadin.pages.dev  
**Cloudflare Pages project:** gidcbadin  
**Initial audit baseline:** main @ ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Current main at latest inspection:** e10b9080733f7c4b2695be08d68d45ceb117f8c2  
**Baseline date:** 2026-12-03 (PKT)  
**Register owner:** Master Project Coordinator / Release Controller

## 1. Executive status

| Area | Current evidence | Status |
|---|---|---|
| GitHub repository access | Connected account has admin, maintain, pull and push permission | VERIFIED |
| Common source baseline | main commit ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| Six workstream branches | Created from the exact same main SHA | VERIFIED — branch creation only |
| Public GIDC production deployment | GitHub Actions run 47171636222 completed successfully; Cloudflare Wrangler reports Deployment complete | VERIFIED — provider deployment result |
| Live production HTTP/browser smoke | Direct origin and deployment URL were inaccessible from this inspection environment | UNVERIFIED / ACCESS BLOCKED |
| Functional parent menus | Dashboard plus 14 groups from active navigationSectionDefinitions | SOURCE VERIFIED |
| Original menu catalogue | 32 source catalogues / 448 submenu items preserved by navigation regression test | SOURCE TEST VERIFIED |
| Role-visible destinations | 1,419 role/menu route evaluations; 0 unavailable, 0 unmapped in generated audit | SOURCE AUDIT VERIFIED |
| Operational workspace acceptance | 187 linked role/workspace route evaluations are explicitly marked acceptance pending in the generated report | PENDING |
| Database | edusphere360-dev Supabase project is ACTIVE_HEALTHY; 168 public tables, all with RLS enabled; 105 applied migration versions; 9 active Edge Functions | INFRASTRUCTURE VERIFIED; source/deployment drift is a release blocker |
| Edge Functions | 8 functions reported ACTIVE | DEPLOYMENT STATUS VERIFIED; workflows require live integration tests |
| Security review | Security and performance advisors return outstanding findings | ACTION REQUIRED |
| Production release acceptance | Not approved by this register | NOT ACCEPTED |

A successful GitHub workflow is evidence that the build and Cloudflare deployment command completed. It is not evidence that every live screen, account role, database operation, integration or notification works end to end.

## 2. Current navigation authority

The active application source is authoritative:
- src/lib/navigationCatalog.ts
- src/lib/institutionalCatalog.ts
- src/lib/navigationRoutes.ts
- src/lib/navigationAccess.ts

The active 14 functional parent groups are:
1. Administration
2. Students & Admissions
3. People & HR
4. Academic Management
5. Attendance & Student Care
6. Examinations & Assessment
7. Finance & Payments
8. Communication & Engagement
9. Library & Learning Resources
10. Campus Operations
11. Certificates & Documents
12. Reports & Analytics
13. AI Assistant
14. Data Management & Integrations

Dashboard is the separate landing destination. The seven role identifiers are owner, admin, teacher, student, parent, accountant and exam_officer.

The previous docs/NAVIGATION_RECONCILIATION.md describes an eight-group arrangement and conflicts with the accepted 14-group source. It is classified as stale documentation and must be reconciled; it must not be used to remove or rename active routes.

### 2.1 Route acceptance evidence

Latest successful production build generated:
- 32 source catalogues / 448 submenu items preserved.
- 1,419 role-visible submenu links across seven roles.
- 0 explicit unavailable routes.
- 0 unmapped dispatchers and 0 unexpected route families in the route audit.
- 187 linked workspace route evaluations marked for operational acceptance.

This is source-level route mapping, not proof of authenticated CRUD, storage, RLS, role isolation or external provider delivery. Every one of the 187 linked workspace route evaluations remains in the acceptance queue until tested against the intended live role and data.

### 2.1A Menu-level inventory counts

The owner role has 448 source submenu entries. The following counts are from the exact generated route matrix; the final column counts role-visible route evaluations across all seven roles (the same submenu may be evaluated for more than one role).

| Functional parent menu | Owner source submenus | Role-visible evaluations across seven roles | Operational acceptance |
|---|---:|---:|---|
| Administration | 60 | 120 | PENDING |
| Students & Admissions | 3 | 10 | PENDING |
| People & HR | 7 | 19 | PENDING |
| Academic Management | 54 | 231 | PENDING |
| Attendance & Student Care | 34 | 94 | PENDING |
| Examinations & Assessment | 37 | 161 | PENDING |
| Finance & Payments | 75 | 239 | PENDING |
| Communication & Engagement | 29 | 121 | PENDING |
| Library & Learning Resources | 13 | 51 | PENDING |
| Campus Operations | 74 | 173 | PENDING |
| Certificates & Documents | 18 | 71 | PENDING |
| Reports & Analytics | 16 | 54 | PENDING |
| AI Assistant | 13 | 47 | PENDING |
| Data Management & Integrations | 15 | 28 | PENDING |
| **Total** | **448** | **1,419** | **PENDING** |

Dashboard is a separate landing destination and has no counted submenu links in this table. These counts establish an inventory baseline, not successful operation.

### 2.2 Required route inventory record

The generated detailed inventories are attached to GitHub Actions run 47171636222:
- gidcbadin-functional-role-menu-audit (artifact ID 15757772686)
- gidcbadin-exact-route-audit (artifact ID 15757668024)
- gidcbadin-route-view-audit (artifact ID 15756954393)
- gidcbadin-responsive-source-audit (artifact ID 15757757709)
- gidcbadin-responsive-qa (artifact ID 15757887586)

Artifacts are temporary and currently have a 14-day retention window. Preserve reviewed report copies in this repository before expiry. Re-run the source audit after every navigation/route change.

## 3. Seven workstreams and file ownership

All workstream branches start from the exact same baseline SHA. Each specialist must submit a pull request to main, update this register, provide test evidence and list any migration dependencies. No specialist branch may deploy directly to production.

| Workstream | Branch | Primary ownership | Dependencies and restrictions | Initial status |
|---|---|---|---|---|
| WS1 Backend, database, architecture, infrastructure | redesign/platform-backend | supabase/migrations/**, supabase/config.toml, supabase/proposed/**, backend schema and migration documentation | Owns database migration review. Must inspect current schema, migration ledger, RLS, views, triggers, functions, storage, backups and backward compatibility before changes. No frontend secret exposure. | BASELINE CREATED; AUDIT PENDING |
| WS2 Public website, Welcome page, Website Updater | redesign/public-experience | Public-only components: NewLandingPage.tsx, CollegeHomePage.tsx, PublicPages.tsx, CollegeWebsiteManager.tsx; corresponding public CSS and public assets | Do not edit App.tsx, AuthScreens.tsx, shared route catalogues or global theme tokens without coordinator approval. Preserve all public routes and actual approved college assets. | BASELINE CREATED; AUDIT PENDING |
| WS3 Authentication, registration, guardian portal | redesign/auth-registration | AuthScreens.tsx, AuthContext.tsx, auth.ts, auth-experience.css, bootstrap-admin and create-user Edge Function source | Must preserve role model and invitation/account-linking contracts. Do not alter database schema directly; submit migration request to WS1. Do not expose bootstrap or service-role secrets. | BASELINE CREATED; AUDIT PENDING |
| WS4 Dashboard, sidebar, top bar, 14 menu groups | redesign/dashboard-shell | Dashboard.tsx, RoleDashboard.tsx, navigationCatalog.ts, navigationAccess.ts, navigationRoutes.ts, institutionalCatalog.ts and shell-specific CSS | Must preserve stable item IDs and all existing route destinations. Shared navigation files have one owner only. Reconcile PR #98 and PR #69 before integration. | BASELINE CREATED; AUDIT PENDING |
| WS5 Automation, Media Studio, analytics and integrations | redesign/automation-integrations | IntegrationManagementWorkspace.tsx, AI/calling/notification workspaces, provider Edge Functions and shared device-signature implementation | Database changes go through WS1. Provider status must reflect real tests, not configured keys or UI labels. Verify OAuth callback, token vault, notification delivery, AI quotas and device webhook security. | BASELINE CREATED; AUDIT PENDING |
| WS6 Independent QA and security verification | qa/production-acceptance | scripts/**, test fixtures, acceptance evidence, docs/*AUDIT*, docs/*QA* and QA-only workflows | Independent verification only. Do not silently change application logic or migrations. Report reproducible steps, expected/actual result, role, route, environment and evidence. | BASELINE CREATED; INITIAL EVIDENCE CAPTURED |

### Coordinator-controlled shared interfaces

The coordinator controls integration changes to:
- src/App.tsx and src/main.tsx
- src/lib/supabase.ts and shared client/bootstrap composition
- src/styles.css and global theme/design tokens
- root package scripts and dependency/lockfile coordination
- shared navigation/auth/theme/route/integration contracts
- .github/workflows/cloudflare-pages-release.yml and production release settings

A specialist may request a change to a coordinator-controlled file through a PR or written interface proposal. Do not let multiple workstreams edit the same shared files independently.

## 4. Branch and pull request coordination

### 4.1 Created workstream branches

| Branch | Base commit | Branch creation |
|---|---|---|
| redesign/platform-backend | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| redesign/public-experience | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| redesign/auth-registration | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| redesign/dashboard-shell | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| redesign/automation-integrations | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |
| qa/production-acceptance | ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7 | VERIFIED |

Branch creation is complete; no specialist implementation, PR or acceptance is implied.

### 4.2 Coordinator register PR

The initial register is submitted for review as draft PR #101: https://github.com/imtiazali-m/EduSphere-360/pull/101. It is documentation-only and targets main. Keep it draft until owners review the scope and evidence.

### 4.3 Existing open PRs requiring coordination

The repository already has open GIDC/platform PRs. They must be reviewed before duplicating their work:
- PR #98: 14 functional menu reorganization. It changes navigationCatalog.ts and navigationRoutes.ts, Dashboard.tsx and multiple workspaces.
- PR #69: public GIDC website/portal redesign. It changes App.tsx, AuthScreens.tsx, Dashboard.tsx, institutionalCatalog.ts, navigationCatalog.ts and navigationRoutes.ts.
- PR #100: Google Classroom OAuth response caching/security. It changes the Google OAuth Edge Function and its tests/workflow.
- PRs #95, #96, #84, #85, #82, #79, #72, #65, #62 and #61 also remain open and require dependency/target-branch review.

Conflict rule: PR #69 and PR #98 both change the dashboard/navigation shell. Do not merge them independently in an arbitrary order. Rebase/integrate against the same reviewed baseline, resolve shared-file conflicts in one coordinator-owned integration sequence and rerun all tests. PR #72 targets a non-main redesign branch and requires explicit base-branch reconciliation.

### 4.4 Concurrent specialist branches discovered and registered

These branches were active in the repository while this coordinator setup was in progress. They contain implementation work from parallel conversations and must be treated as the current specialist source of work, rather than duplicated in the newly created handoff-only branches.

| Active implementation branch | Current draft PR | Scope observed | Comparison with current main | Workstream coordination |
|---|---|---|---|---|
| `feat/gidc-public-website-portal` | [#108](https://github.com/imtiazali-m/EduSphere-360/pull/108) | CollegeHomePage (18 public routes), CollegeWebsiteManager draft/publish/unpublish and 30-version restore, public fetch timeout/retry, public route tests, and three exact versioned website-content migrations; also adds a Cloudflare release-workflow test step | PR reports mergeable; push build and all three PR checks successful; still draft | WS2 + WS1 + Coordinator; coordinator must review its release-workflow edit and DB migrations |
| `auth-family-portal` | [#109](https://github.com/imtiazali-m/EduSphere-360/pull/109) | App route wiring, AuthScreens, PortalRegistrationScreen, PortalAccessWorkspace, AccountsModule, AuthContext, auth/Supabase/type services, auth/portal styles, portal-access Edge Function and student/guardian portal migration | 20 commits ahead, 1 behind; PR reports mergeable. Deployed Edge Function source matched this branch file exactly at inspection. | WS3 + WS5; WS1 migration sign-off; WS6 lifecycle and privacy acceptance |
| `feature/gidc-prompt5-hardening-20261204` | [#110](https://github.com/imtiazali-m/EduSphere-360/pull/110) | Dashboard time/search/Quick Access plus AttendanceWorkspace student F.R./father details, Pakistan time, correction reasons and new attendance hardening migration | Latest PR head changes multiple shared files; latest checks still running/failing on earlier head; PR reported mergeable=false at last fetch | WS4 + WS6; reconcile dashboard/attendance policy and test migration before merge |
| `feat/gidc-prompt6-analytics-v1` | [#111](https://github.com/imtiazali-m/EduSphere-360/pull/111) | FinanceWorkspace, financeAnalytics, finance CSS and finance regression test | 7 commits ahead, 0 behind | WS4 + WS5; coordinate finance data contract and analytics verification |

All four PRs listed above are draft coordinator tracking PRs and must remain unmerged until their owners supply test evidence and shared-file/migration conflicts are resolved. The handoff-only branches `redesign/auth-registration`, `redesign/dashboard-shell`, `redesign/public-experience` and `redesign/automation-integrations` must coordinate with these active implementation PRs instead of duplicating their code.

## 5. Backend and infrastructure baseline

Connected Supabase account reports:
- Project name: edusphere360-dev
- Project ref: osqhgsqrqhollxxtwrgy
- Status: ACTIVE_HEALTHY
- Region: ap-northeast-1
- Postgres: 17.11.0.011
- 217 tables reported across all inspected schemas, including Supabase-managed schemas.
- 168 application tables in public; all 168 currently report RLS enabled.
- 100 migration records were returned by the listing interface, with the latest observed entries including:
  - 20261129101222_gidc_google_classroom_oauth_connections
  - 20261203170923_restrict_public_qr_attendance_scan_execution
  - 20261203171353_guard_timetable_publication_status_by_role
- Nine Edge Functions reported ACTIVE: ai-assistant, openai-live-session, bootstrap-admin, google-classroom-oauth, attendance-device-webhook, attendance-device-admin, online-session-control, create-user and portal-access. The currently inspected main branch tree contains only eight function directories; portal-access must be brought under version control with its deployed source and build/deploy evidence.

**Environment identity warning:** The connected Supabase project is named edusphere360-dev, while the production release workflow deploys GIDC to Cloudflare Pages project gidcbadin. PR #102's backend audit reports that this database contains six institution rows, including the GIDC row and Aspire/other institution records; do not reset, rename, merge or delete those records without an approved mapping. Verify the production Cloudflare variables intentionally point to this project. Never change the live binding without a verified data migration and rollback plan.

**Concurrent change warning:** Another connected session advanced main after the initial audit from ea5b618f to e10b9080 with a direct commit adding `20261203211000_claim_verified_portal_access.sql`. The connected live Supabase project has since advanced to 105 applied migration versions and nine ACTIVE Edge Functions. Its ledger includes five newer GIDC/portal migrations (website content version history, atomic save, student/guardian portal access, claim verified portal access and website unpublish); the current main source tree contains only the single new `claim_verified_portal_access` migration file and does not contain the deployed `portal-access` Edge Function directory. The applied ledger labels the claim migration version `20261203190845`, while the committed SQL file is timestamped `20261203211000`. Treat this as a source/deployment reconciliation blocker. Do not apply, roll back, edit or redeploy any of these live changes until the source owner provides the matching migration/function source and an approved migration mapping.

### 5.1 Applied migration and function source reconciliation

Latest live Supabase migration listing: **105 applied versions**. Current main repository tree: **103 SQL migration files**. A prefix/version comparison shows **25 applied versions without an exact matching 14-character SQL filename prefix** and **23 repository SQL files whose prefix is not an exact applied version**. These are discrepancy counts, not a conclusion that every unmatched file is missing or pending; numeric legacy files, renamed/consolidated migrations and manual applications can create expected mismatches. The five latest GIDC/portal entries are:

| Applied version | Applied migration name | Present as exact version file in current main? |
|---|---|---|
| 20261203190304 | gidc_website_content_version_history | No |
| 20261203190705 | gidc_website_content_atomic_save | No |
| 20261203190743 | student_guardian_portal_access | No |
| 20261203190845 | claim_verified_portal_access | No — main contains a same-topic SQL file named 20261203211000_claim_verified_portal_access.sql |
| 20261203191205 | gidc_website_content_unpublish_action | No |

The live `portal-access` Edge Function is **ACTIVE v2, verify_jwt=true**. Its source is absent from current main, but it is present on the active `auth-family-portal` branch. The branch source `supabase/functions/portal-access/index.ts` matches the deployed function byte-for-byte (28,496 characters / 469 lines) at the inspection timestamp. This is strong source identity evidence, but the branch is not merged. Reconcile and review that branch before release; do not redeploy another source version.

The current backend audit PR is [#102](https://github.com/imtiazali-m/EduSphere-360/pull/102), a documentation-only draft containing deeper catalog/RLS/Storage/backup inspection. GitHub currently reports it mergeable, but it remains draft and needs coordinator review. Reconcile its findings with this register; do not duplicate or blindly merge.

### 5.2 Outstanding Supabase advisory findings

Security advisors:
- 45 SECURITY DEFINER functions are callable by authenticated users. Review each function's caller checks, institution scoping, execution grants and search_path. The warning is not by itself proof of an exploit, but must be resolved or explicitly risk-accepted per function.
- Leaked Password Protection is disabled.
- public.platform_setup_control has RLS enabled but no policy (INFO); confirm intended access, including whether privileged backend-only access is correct.

Performance advisors:
- 307 foreign keys without covering indexes (INFO).
- 26 RLS policies flagged for auth/current_setting init-plan inefficiency (WARN).
- 136 indexes reported unused (INFO; do not drop without workload evidence).
- 39 multiple permissive policy findings (WARN; review consolidation and semantics, not a blanket deletion).

No public application table was reported with RLS disabled. This does not prove that the policies are correctly scoped or that views/functions cannot leak cross-institution data. Independent tenant-isolation testing remains required.

### 5.4 Portal-access backend controls inspected

The live `portal-access` Edge Function is ACTIVE v2 with Supabase gateway JWT verification enabled. Its inspected handler verifies the caller with `auth.getUser`, and management actions require active owner/admin membership for the submitted institution. The live `portal_claim_access_request(uuid,uuid,text)` function is `SECURITY DEFINER`, sets `search_path=pg_catalog, public`, and has EXECUTE permission only for `service_role`; `anon` and `authenticated` EXECUTE are both false. The `portal-registration-private` Storage bucket is private, has an 8 MiB upload limit and allows only PDF/JPEG/PNG. Storage policies permit the applicant or institution owner/admin to read request documents; applicant upload is restricted to a matching request owned by that authenticated user in eligible workflow statuses. These are permission/configuration checks, not a live end-to-end guardian registration test.

## 6. Authentication and integration baseline

The following function deployment metadata is confirmed, not end-to-end acceptance:
- Google Classroom OAuth Edge Function is ACTIVE, verify_jwt=false at gateway, with its code implementing bearer-token user validation and owner/admin membership checks internally, hashed one-time OAuth state, nonce and PKCE. Required Google secrets and callback must still be tested in the actual production account flow.
- Attendance device webhook is ACTIVE and uses device-specific Vault signing keys, HMAC-SHA256 and a five-minute timestamp window. Replay and identity-mapping tests remain required.
- Attendance device admin is ACTIVE with gateway JWT verification and owner/admin authorization checks.
- create-user is ACTIVE with gateway JWT verification and owner/admin membership checks.
- bootstrap-admin is ACTIVE with gateway JWT verification disabled and an application-level one-time bootstrap secret/claim flow. Verify the live secret, claim race behavior and owner setup; never expose the secret.
- AI Assistant, OpenAI live session and online session control are ACTIVE; conduct live provider/role/quota/authorization tests before marking connected.

Integration status must be calculated from successful provider handshakes and an actual test action. A saved key, installed Edge Function or visible Connect button is not proof of a working integration.

### 5.3 Additional backend findings from audit PR #102

PR #102 reports: six institution rows in the shared database; two GIDC institution IDs that may be separate records or a duplicate; six active GIDC staff rows but zero public faculty profiles; 168 public tables, 630 foreign keys, 671 indexes, 782 public RLS policies, 50 triggers and 104 public functions; a public media bucket with no configured object size limit or MIME allowlist; 19 Storage objects (~7.44 MB); and no verified database+Storage backup or restore. It also reports anonymous SQL-role queries can read one published site-settings row and one published announcement, but no public faculty profile, while student, guardian and fee records are denied. These SQL-role checks are useful audit evidence but still require production PostgREST/browser smoke tests. Full report: `docs/GIDC_BACKEND_INFRASTRUCTURE_AUDIT_2026-12-03.md` on PR #102.

The Supabase Free plan does not include automatic daily database backups or PITR; plan for encrypted CLI database exports plus a separate Storage object backup and restore verification before claiming recovery readiness. See the [Supabase backup guide](https://supabase.com/docs/guides/platform/backups) and [pricing page](https://supabase.com/pricing).

## 7. Production release evidence

Latest verified release:
- Workflow run: https://github.com/imtiazali-m/EduSphere-360/actions/runs/47171636222
- Event: workflow_dispatch
- Branch: main
- Commit: ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7
- Build job: success
- Deployment job: success
- Target: Cloudflare Pages project gidcbadin, production branch main
- Wrangler log reported: Deployment complete; deployment URL https://7f9cda86.gidcbadin.pages.dev

The build job ran and passed the source navigation audits, route-to-view audit, responsive source audit, modal audit, project verification, unit/regression suites, typecheck/build and public-browser responsive checks. The Playwright checks passed at 1440x1000, 1024x900, 768x1024, 390x844 and 360x800, covering 13 public pages, Events imagery, mobile navigation, role-based login and responsive overflow.

**Verification boundary:** These Playwright results are generated in CI against the built app/test browser environment; they are not an independent live production smoke test against the deployed Cloudflare hostname. Direct access to the production and deployment URLs was unavailable to the inspection browser. Obtain production browser verification before final acceptance.

## 8. Initial defects, risks and blockers

| ID | Finding | Severity / type | Reproduction or evidence | Owner | Status |
|---|---|---|---|---|---|
| GIDC-001 | 187 linked workspace route evaluations have not passed operational acceptance | RELEASE BLOCKER | Generated functional route audit in run 47171636222 marks linked workspace routes acceptance pending; test with every applicable live role and real test record | WS4 + WS6 | OPEN |
| GIDC-002 | Production hostname not independently reachable from inspection environment | Verification blocker, not confirmed site outage | Browser open attempts for gidcbadin.pages.dev and 7f9cda86.gidcbadin.pages.dev failed in inspection environment; GitHub deployment itself succeeded | WS6 / Coordinator | OPEN |
| GIDC-003 | GIDC production workflow references Supabase variables but connected project is named edusphere360-dev | Environment/configuration risk | Repo OAuth docs reference project osqhgsqrqhollxxtwrgy; verify Cloudflare production variable target without exposing values | WS1 + Coordinator | OPEN |
| GIDC-004 | 45 authenticated-executable SECURITY DEFINER function findings | Security review blocker | Supabase security advisor output; review every function for caller authorization, tenant scoping and grant scope | WS1 + WS6 | OPEN |
| GIDC-005 | Leaked Password Protection disabled | Authentication security finding | Supabase Auth security advisor | WS3 + WS1 | OPEN |
| GIDC-006 | platform_setup_control table has no RLS policy | Security configuration review | Supabase security advisor INFO finding; determine intended service-only access | WS1 | OPEN |
| GIDC-007 | 307 unindexed foreign keys and 26 RLS init-plan warnings | Performance | Supabase performance advisor output; prioritize high-traffic tables | WS1 | OPEN |
| GIDC-008 | 39 multiple permissive policy warnings | Performance/maintainability | Supabase performance advisor output; check policy semantics before consolidation | WS1 | OPEN |
| GIDC-009 | Navigation reconciliation document still describes eight parent groups | Documentation defect | docs/NAVIGATION_RECONCILIATION.md conflicts with active 14-group navigation source and generated audit | WS4 + WS6 | OPEN |
| GIDC-010 | Existing redesign/navigation PRs overlap shared Dashboard and navigation files | Integration risk | PR #69 and PR #98 changed-file lists overlap on Dashboard.tsx, navigationCatalog.ts and navigationRoutes.ts | Coordinator | OPEN |
| GIDC-011 | Google Classroom external authorization and actual course-list test not proven | Integration acceptance | OAuth code/function deployed, but docs require live connection and courses.list test; PR #100 remains open | WS5 + WS6 | OPEN |
| GIDC-012 | CI role-count summaries use different grouping/counting methods | Evidence consistency issue | verify:project prints legacy source menu counts while the functional audit prints 15 parent groups including Dashboard; label and reconcile these measures so they are not mistaken for one another | WS4 + WS6 | OPEN |
| GIDC-013 | Existing high-impact PRs are not ready for direct merge | Integration/release blocker | GitHub reports mergeable=false for PR #69, #98 and #100. PR #69 branch is diverged from main (50 commits ahead, 132 behind at comparison); resolve base and shared-file ownership before integrating | Coordinator | OPEN |
| GIDC-014 | Source migration files and Supabase migration listing counts are not fully reconciled | Database release blocker | Repository tree contains 102 SQL migration files; Supabase migration listing returned 100 records. Confirm full applied/pending history and migration order before any schema changes | WS1 + WS6 | OPEN |
| GIDC-015 | Login screen does not match the requested centered, single-card design | UX acceptance gap | AuthScreens.tsx mounts AuthVisualPanel alongside the login form; auth-experience.css retains a desktop two-column grid and stacks the panel above the form on mobile. Remove the panel and verify centered layout in WS3 after design acceptance | WS3 + WS6 | OPEN |
| GIDC-016 | The active public entry point mounts CollegeHomePage, not NewLandingPage | Public experience / routing gap | App.tsx imports CollegeHomePage; AuthScreens.tsx WelcomeScreen returns CollegeHomePage. NewLandingPage.tsx is present in the repository but is not mounted by the active entry route. Decide the production Welcome page source before redesigning it | WS2 + Coordinator | OPEN |
| GIDC-017 | Owner registration/setup screen is not wired into the active route dispatcher | Authentication route gap; product-policy decision required | App.tsx maps #/setup to the login route and renders LoginScreen; SetupScreen is exported by AuthScreens.tsx but not imported/rendered by App.tsx. Confirm whether public registration is intentionally disabled for the single-college GIDC deployment; do not expose generic multi-institution signup without approval | WS3 + Coordinator | OPEN |
| GIDC-018 | Public site and Website Manager duplicate two hard-coded GIDC institution IDs | Data-source integrity risk | CollegeHomePage.tsx uses PUBLIC_INSTITUTION_IDS; CollegeWebsiteManager.tsx repeats them as GIDC_IDS. Confirm both IDs identify approved GIDC records and that public content cannot select stale/foreign tenant data; consolidate to one verified identity source | WS1 + WS2 + WS6 | OPEN |
| GIDC-019 | Approved-photo ZIP import has no dedicated automated regression test in the current scripts inventory | Unverified upload workflow | CollegeWebsiteManager.tsx contains a custom ZIP central-directory parser and photo import flow; add fixtures for stored/deflated images, nested paths, hidden files, invalid/password ZIPs and file limits, then test actual storage upload and publish | WS2 + WS6 | OPEN |
| GIDC-020 | Repository merge protection and production environment approval rules are not fully verifiable | Release governance blocker | Repository rulesets endpoint returned an empty list; classic main branch protection lookup returned 403 Resource not accessible by integration. Confirm required PR reviews, checks and production environment reviewers in GitHub settings | Coordinator | OPEN |
| GIDC-021 | Detailed generated route inventories are stored only as temporary Actions artifacts | Evidence-retention gap | Run 47171636222 artifacts currently show a 14-day expiration window. Persist the complete generated role/submenu and exact route matrix into versioned docs or regenerate and attach them to each acceptance PR | WS6 | OPEN |
| GIDC-022 | Live Supabase schema/function state has advanced beyond current main source | CRITICAL RELEASE BLOCKER | Live ledger now has 105 migrations; main has 103 SQL files. Five new GIDC/portal migrations are applied, but only a differently timestamped claim migration exists in main; portal-access v2 is ACTIVE in Supabase but its source directory is absent from main | WS1 + WS5 + Coordinator | OPEN |
| GIDC-023 | New portal access workflow has not completed independent authorization and lifecycle acceptance | HIGH | portal-access v2 validates user tokens and owner/admin membership in inspected source; test rate-limit bypass, invitation expiry/reuse, student/guardian matching, duplicate requests, review approval/rejection, document upload MIME/size checks, storage isolation, membership activation/suspension and audit trail | WS3 + WS5 + WS6 | OPEN |
| GIDC-024 | Public faculty section has no public profiles currently published | PUBLIC CONTENT BLOCKER | PR #102 backend audit reports 6 active GIDC staff and 0 profiles with is_public_profile=true for the official GIDC ID; verify approved faculty data and publish only after college authorization | WS2 + College Owner | OPEN |
| GIDC-025 | Public media bucket lacks configured maximum size and MIME allowlist | SECURITY / STORAGE FINDING | Direct read-only query confirms gidc-public-media has file_size_limit=NULL and allowed_mime_types=NULL. Define image/PDF policy and verify server-side validation before accepting uploads | WS1 + WS2 | OPEN |
| GIDC-026 | Database and Storage backup/restore process is not verified | RECOVERY RELEASE BLOCKER | PR #102 reports no verified backup or restore. Free plan has no automatic daily backup/PITR; arrange encrypted manual DB export, separate Storage-object backup, off-site retention and a successful isolated restore test | WS1 + Coordinator | OPEN |
| GIDC-027 | Workstream branches were initially created from ea5 before main advanced to e10b | COORDINATION BLOCKER | Rebase or otherwise synchronize all six branches to reviewed current main before implementation. Do not build on stale migration state | Coordinator + all WS | OPEN |
| GIDC-028 | Concurrent backend audit PR #102 has not been integrated | EVIDENCE RECONCILIATION | PR #102 is a draft, `mergeable=false`, audit-only; review its findings and reconcile evidence into this register without merging unreviewed changes | WS1 + WS6 + Coordinator | OPEN |
| GIDC-029 | Current main has a direct schema migration commit outside a reviewed specialist PR | RELEASE GOVERNANCE | Commit e10b9080 adds claim_verified_portal_access migration directly to main; live ledger records a same-topic claim migration under a different version. Preserve evidence and require future DDL via reviewed migration PR/approval sequence | Coordinator + WS1 | OPEN |
| GIDC-030 | GIDC's second institution ID may be duplicate or distinct | DATA INTEGRITY RISK | PR #102 maps 20b0493c... to GOVERNMENT ISLAMIA DEGREE COLLEGE and 1df694ac... to Islamia degree college. Do not consolidate; map memberships, students, finance, historical records and content first | WS1 + WS2 + College Owner | OPEN |
| GIDC-031 | Live guardian portal flow is deployed but has not passed end-to-end lifecycle testing | AUTH / STUDENT PRIVACY RELEASE BLOCKER | `portal-access` v2 and service-role-only claim RPC are deployed; test verified email, invitation expiry/reuse, exact student/admission match, guardian relationship, duplicate requests, approval/rejection, document upload/download, role activation and no cross-student/cross-tenant access | WS3 + WS5 + WS6 | OPEN |
| GIDC-032 | Website-content migrations are sourced in draft PR #108 but not yet merged to main | DATABASE/CONTENT SOURCE DRIFT | PR #108 contains exact versioned files for live applied versions 20261203190304 (version history), 20261203190705 (atomic save) and 20261203191205 (unpublish). Its build and 3 PR checks pass; keep source drift open until reviewed and merged, then do not replay already-applied DDL | WS1 + WS2 + Coordinator | OPEN |
| GIDC-033 | Active guardian portal implementation is not yet merged into main | INTEGRATION RELEASE BLOCKER | Branch auth-family-portal is 20 commits ahead/1 behind main with PR #109 draft; contains PortalRegistrationScreen, PortalAccessWorkspace, AccountsModule, auth wiring, deployed portal-access source and migration. The deployed Edge Function source matches this branch exactly. Review and merge only after migration mapping, route/auth tests and WS6 approval | WS3 + WS5 + WS1 + WS6 | OPEN |
| GIDC-034 | Prompt-5 dashboard hardening overlaps WS4 shared Dashboard.tsx ownership | INTEGRATION CONFLICT RISK | Branch feature/gidc-prompt5-hardening-20261204 with PR #110 changes Dashboard.tsx and is 1 commit ahead of main. Reconcile with redesign/dashboard-shell and PR #98/#69 before merging | WS4 + Coordinator | OPEN |
| GIDC-035 | Prompt-6 finance analytics overlaps FinanceWorkspace and finance test ownership | INTEGRATION CONFLICT RISK | Branch feat/gidc-prompt6-analytics-v1 with PR #111 is 7 commits ahead of main and changes FinanceWorkspace.tsx, financeAnalytics.ts, finance-workspace.css and test-finance.mjs. Review data correctness, tenant scoping and role access before merge | WS4 + WS5 + WS6 | OPEN |
| GIDC-036 | Attendance Late-marking acceptance rule conflicts across main and Prompt-5 | PRODUCT REQUIREMENT CONFLICT | Main `verify-project.mjs` previously asserted no new student Late-marking; main `AttendanceWorkspace.tsx` still contains Late actions despite a note saying new registers should not offer them. Prompt-5 PR #110 now intentionally keeps All late/per-row Late actions and changes the verifier to expect Late. Do not merge this behavior change until the college owner approves the intended student Late policy; preserve historical/device late-arrival data either way | WS4 + WS6 + College Owner | OPEN |
| GIDC-037 | CI static verifier had brittle assumptions that did not match updated accessible search copy and GIDC single-college authentication | QA TEST MAINTENANCE | Failures showed exact placeholder check and legacy multi-institution owner signup/role-selector checks. WS6 updated `scripts/verify-project.mjs` on qa branch to test search semantics and support both legacy and GIDC membership-derived auth. Earlier CI on commit 89e2bc26 passed two checks, while latest all-check run is pending on commit 0a030141; do not call this fixed until all required checks pass | WS6 | IN PROGRESS |
| GIDC-038 | Parallel development is producing overlapping pushes and CI runs on shared branches | COORDINATION RISK | During this audit, auth-family-portal and Prompt-5 branches advanced repeatedly while PR checks were running; multiple duplicate push/PR workflow runs were created. Require one owner per branch, atomic PR updates, no force-push while a run is active, and a shared integration sequence before merging | Coordinator + all WS | OPEN |
| GIDC-039 | Prompt-5 attendance migration requires non-production index and correction-trigger verification | MIGRATION REVIEW | Read-only preflight found no duplicate attendance-register scope keys for the proposed institution/class/section/date/period/session unique index. Current live `students.fr_number` column is absent (the migration adds it), so duplicate-FR preflight is not applicable before adding the column. Review existing trigger/device correction paths and test migration/rollback in a non-production clone before applying | WS1 + WS4 + WS6 | OPEN |
| GIDC-040 | Guardian portal branch currently fails TypeScript due to an unused Mail import | BUILD BLOCKER | PR #109 latest observed CI on commit c010aa23816fffe04f4fac602db82371f62584bd reports TS6133 at src/components/PortalRegistrationScreen.tsx:4:16; remove the unused import or use it, then rerun all checks | WS3 | OPEN |
| GIDC-041 | Prompt-5 hardening CI fails on brittle source-string checks and role navigation invariants | TEST / ACCEPTANCE BLOCKER | PR #110 test expects supabase.from('students') but implementation uses searchClient.from('students'); verify-project checks old roleNavigationGroups(user!.role) and modulesForRole(user!.role) strings while new Dashboard uses roleNavigationGroups(user!.role,careAreas), roleNavigationSections and sourceItems. Replace exact source checks with semantic tests, but retain real role visibility and institution scoping tests | WS4 + WS6 | OPEN |
| GIDC-042 | Public CMS and Prompt-5 PRs both modify the production Cloudflare release workflow | INTEGRATION CONFLICT | PR #108 adds public/CMS test coverage and PR #110 adds Prompt-5 test coverage in .github/workflows/cloudflare-pages-release.yml. These coordinator-controlled changes must be reconciled into one final workflow and tested before either PR merges | Coordinator + WS2 + WS4 | OPEN |

All issues remain open until evidence supports VERIFIED, or BLOCKED with a precise reason and owner. A source-level PASS cannot close an operational finding.

## 9. Acceptance requirements

Each submenu/workspace test must record:
- Parent menu, exact submenu label, stable source key and route identifier.
- Applicable role and institution.
- Environment and build/commit.
- Preconditions and test record.
- Reproduction steps.
- Expected result and actual result.
- Read/list/create/edit/delete/archive behavior as applicable.
- Database tables/RPCs/Edge Functions/Storage buckets used.
- Permission and cross-institution isolation result.
- Screenshots/log references without passwords, tokens or personal secrets.
- Tester, date and VERIFIED / BLOCKED decision.

Minimum gates:
1. All 1,419 role-visible navigation evaluations remain valid after integration.
2. Each of the 187 linked workspace route evaluations has role-appropriate operational acceptance, or a documented exclusion with approval.
3. All seven roles are tested using separate test accounts and institution-scoped data.
4. Create/edit/delete/archive actions are verified where applicable; no deletion may bypass financial, academic, audit or retention constraints.
5. RLS, views, RPCs, Edge Functions, Storage and signed URL access are independently checked for tenant isolation.
6. Public website, login, registration, guardian portal, mobile and desktop layouts are tested against the live production URL.
7. All integration statuses match actual provider checks.
8. All database migrations have precheck, review, non-production test, applied migration evidence, post-check and rollback/forward-fix plan.
9. CI build, typecheck, regression, security and responsive tests pass.
10. Coordinator confirms rollback readiness and approves production release.

## 10. Release authority

Only the Master Project Coordinator may approve a production release. Specialist branches are never deployed directly. Production changes must merge through reviewed PRs into main, pass required CI, use reviewed migration sequencing and have a recoverable previous deployment.

**Current release decision: NOT ACCEPTED FOR FINAL PROJECT COMPLETION.** The latest main deployment succeeded, but the operational route acceptance, live production smoke, environment binding confirmation and outstanding security review remain open.

---

## 11. Update protocol

Every workstream must update this file in its branch PR with:
- Work completed and exact commit SHA.
- PR number and target branch.
- Files changed and migration identifiers.
- Tests executed and results.
- Evidence references.
- Outstanding blockers and risk.
- Rollback notes.
- Acceptance requested.

The coordinator reconciles all register updates into the QA branch and then into main only through an approved integration PR. Do not mark an item complete based solely on a specialist's narrative.


## 12. Current coordination refresh — 2026-12-06

**Latest inspected main:** `6f5169ab57d1f27105a693cb6110c69274cd6dee`  
**Main commit message:** `fix(test): harden attendance RPC grant assertion`  
**Main CI:** successful for the inspected main SHA; latest run observed: [47643767900](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47643767900).

### 12.1 Active branch freshness

The six handoff branches and active implementation branches were compared with the current main SHA. All inspected specialist branches are behind current main and must be synchronized/reviewed before merge. Current comparison at this refresh:

| Branch | Ahead of main | Behind main | Latest branch SHA observed | Current CI status on that exact SHA |
|---|---:|---:|---|---|
| qa/production-acceptance | 21 | 3 | f92f7fc4e3a5cf834ad3221a0868c33095e8d148 | Push + all 3 PR checks passed; base still stale |
| redesign/platform-backend | 35 | 3 | ef05c146aa4ccb0e4043607f63e79dea678b5230 | Push + PR checks in progress |
| redesign/public-experience | 5 | 3 | e0d76d132f8d402fe4eea6e0fe90ab7b4cf54bbf | No run for this latest docs-only SHA observed |
| redesign/auth-registration | 4 | 3 | 53f35d09625d4f50883f924790b197d0c43a5649 | No run for this latest docs-only SHA observed |
| redesign/dashboard-shell | 5 | 3 | 416b2a90e7e0c014780a6475c050f2bbd3823036 | No run for this latest docs-only SHA observed |
| redesign/automation-integrations | 4 | 3 | 71c20ca6e700269281315ba0462ea11b980dc230 | No run for this latest docs-only SHA observed |
| feat/gidc-public-website-portal | 25 | 3 | c6591b84d2d27b07323f478e24356dc7884ced00 | Push and all 3 PR checks passed on this SHA |
| auth-family-portal | 59 | 2 | a3b09802a0b06a29b47520cb1f7a8c19cfd72e53 | Push and 3 PR checks in progress |
| feature/gidc-prompt5-hardening-20261204 | 53 | 2 | ed4a351f0a6a51046d35f5f1e3d7da7da7257d6f | Push and 3 PR checks in progress |
| feat/gidc-prompt6-analytics-v1 | 7 | 2 | 600dcfaa0d9ce339d20257099b26b651789aa4c0 | Earlier push and PR checks passed; no newer SHA observed |

Ahead/behind numbers come from GitHub compare against current main at this refresh. Where a run is absent, CI is not claimed green. A passing older commit does not make a newer branch head accepted.

### 12.2 Current implementation PR state

- [PR #103](https://github.com/imtiazali-m/EduSphere-360/pull/103), WS1: current branch head is newer than the last completed successful CI snapshot; new push and PR checks are running.
- [PR #108](https://github.com/imtiazali-m/EduSphere-360/pull/108), public CMS: all 4 observed checks passed on its branch SHA, but it is 3 commits behind current main and still draft.
- [PR #109](https://github.com/imtiazali-m/EduSphere-360/pull/109), guardian portal: the latest observed commit has new CI runs in progress. Earlier CI on a previous head passed, but this is not final acceptance. It is 2 commits behind current main.
- [PR #110](https://github.com/imtiazali-m/EduSphere-360/pull/110), Prompt-5: all observed checks passed on commit `c539bea7`, but the current branch has advanced to `ed4a351f` and its new push/PR checks are in progress. It is 2 commits behind current main.
- [PR #111](https://github.com/imtiazali-m/EduSphere-360/pull/111), Prompt-6 finance: earlier push and PR checks passed on its current observed SHA, but it is 2 commits behind current main and still draft.
- [PR #101](https://github.com/imtiazali-m/EduSphere-360/pull/101), master register: checks passed on its documentation commit, but its base SHA still points to the older `ea5b618f` baseline and is 3 commits behind main.

### 12.3 Immediate coordinator sequence

1. Stop merging stale branches. Synchronize each active branch against current main using reviewed merge/rebase commits; do not force-push while checks or another owner's work are active.
2. Re-run all required CI on the new synchronized branch head.
3. Reconcile the shared Cloudflare release workflow changes from PR #108 and PR #110 in one coordinator-controlled commit.
4. Reconcile migrations without replaying the live applied website/portal changes. Require WS1 non-production rebuild and rollback evidence before applying the attendance hardening migration.
5. Resolve the student Late-marking product rule with the college owner before accepting PR #110.
6. Complete end-to-end guardian lifecycle, public CMS workflows, role permissions, finance reconciliation and all 187 outstanding linked workspace acceptance tests.
7. Perform a browser smoke test against the exact deployed production URL after an approved release. CI build success alone does not close production acceptance.

**Release status remains NOT ACCEPTED.** No merge or deployment is authorized by this refresh. The production release gate remains closed until all mandatory evidence is present.


## 13. Family portal reconciliation checkpoint — 2026-12-06 (latest exact-head refresh)

**Current main remains** `6f5169ab57d1f27105a693cb6110c69274cd6dee`. This section supersedes earlier portal branch/head and CI notes in Sections 12.1–12.2 where they refer to PR #109's older `auth-family-portal` branch.

### 13.1 Current reconciled candidate — PR #113

- [PR #113](https://github.com/imtiazali-m/EduSphere-360/pull/113) uses branch `feat/gidc-family-portal-ui-mainline-20261206`.
- Latest inspected head: `916833165c25498437bc86670e64cadd03e0276b`; base SHA is current main `6f5169ab57d1f27105a693cb6110c69274cd6dee`.
- GitHub compare: **8 commits ahead, 0 behind**; GitHub reports mergeable. The PR changes 26 files (1,488 additions / 23 deletions).
- Exact-head CI is **not yet green**: PR run 47644495150 queued; family privacy run 47644495193 in progress; dashboard preference run 47644495195 queued; push run 47644490756 queued. Earlier successful runs on head `6bc9ce...` are stale evidence and cannot be substituted for these runs.
- No submitted review or inline review threads were present at the latest inspection. The PR remains draft.

### 13.2 Fresh linked Supabase snapshot and source drift

- Connected project `osqhgsqrqhollxxtwrgy` is named `edusphere360-dev`, state `ACTIVE_HEALTHY`, Postgres 17.11. The Cloudflare production environment's exact Supabase project binding has not been independently re-confirmed in this checkpoint.
- Live Edge Function `portal-access` is **ACTIVE version 10**, with JWT verification enabled. PR #113's description still says deployed version 9; update the description and source provenance before review.
- The Edge Function source committed on PR #113 is not byte-identical to the currently deployed v10 source (deployed source: 32,490 characters; PR source: 33,583 characters in the inspected snapshots). The difference is in the `unlink_relationship` handler. Decide and document whether the branch is a future replacement or an exact mirror; run the handler's API and authorization tests before any replacement deployment.
- Live RPC `public.portal_unlink_guardian_relationship(uuid,uuid,text)` was observed as SECURITY DEFINER with pinned `search_path=pg_catalog, public`; EXECUTE is false for `anon` and `authenticated`, true for `service_role`. This is a catalog/grant snapshot, not a runtime authorization proof.
- The live migration ledger already records `20261206113057` (`atomic_guardian_relationship_correction`) and `20261206113336` (`revalidate_admission_before_portal_approval`). The first migration source is included in PR #113. Reconcile the exact source/provenance for the second against the repository and live DDL. **Do not replay either already-applied migration.**

### 13.3 Public acceptance and release gate

- Public fetch attempts for `https://gidcbadin.pages.dev/` and its `#/login` route returned empty content in the available inspection tools; this is **not** sufficient evidence to call the site down or to mark the site tested. An authenticated/live browser smoke remains unverified.
- The family portal still needs controlled, genuine Owner/Admin/Student/Parent lifecycle and tenant-isolation tests, including invitation expiry/reuse, email verification, student/admission matching, guardian relationship linking/unlinking, membership changes, private document upload/download and denial cases.
- Accessibility, performance/Core Web Vitals, backup plus restore, fee reconciliation, attendance/exam end-to-end acceptance and all 187 linked workspace operations remain open release gates.
- PRs #109, #112 and #113 are concurrent family-portal candidates. Select one reviewed source of truth; do not merge multiple overlapping portal branches.
- No merge, Cloudflare deployment, Supabase migration replay or Edge Function replacement was performed during this checkpoint.

**Release status remains NOT ACCEPTED.** PR #113 is the best current main-aligned family-portal candidate, but exact-head CI is still running and the live/source version mismatch plus real authenticated acceptance gates remain unresolved.


### 13.4 Exact-head supersession — 2026-12-06 latest refresh

PR #113 advanced again during review. The current inspected head is now `70529817cad9ba62070f1306ab27bda061d7bb77`, **10 commits ahead / 0 behind** current main, with 27 changed files. The prior `916833...` snapshot in §13.1 is superseded. Current exact-head Actions runs are still queued: PR runs 47644605017 (family privacy), 47644605066 (dashboard preferences), 47644605113 (project build/release), plus push run 47644601084. The PR remains draft and mergeable.

The deployed `portal-access` remains v10, JWT on. The latest PR #113 branch source remains different from the deployed v10 source in the `unlink_relationship` handler (live 32,490 chars; branch 33,583 chars in the inspected snapshot). This remains an explicit source/release blocker, not an assumed successful deployment. No production actions were taken.


## 14. Coordinator implementation checkpoint — 2026-12-06 (fee retry fix and current CI)

This section records the coordinator's latest implementation and CI inspection. It supersedes prior statements only where the specific PR SHA is newer.

### 14.1 Generic fee-payment dialog correction on backend review branch

- PR [#103](https://github.com/imtiazali-m/EduSphere-360/pull/103), branch `redesign/platform-backend`, current inspected head at this checkpoint: `f6d1d8511ec06f0396b7884959fa67276bfa537d`.
- Fixed the earlier exact-head TypeScript failure in `src/components/RecordModule.tsx`: the legacy student-record fee dialog had called `recordFeePayment` without the now-required idempotency key.
- The dialog now stores an institution/invoice-scoped UUID before submission, persists the exact request payload, reuses that same key on retry, restores/locks the original payload after an uncertain outcome, and fails closed when retry state cannot be verified.
- After the payment RPC confirms the canonical `payment_id`, the dialog calls `issueFeeReceipt` for that canonical payment. A receipt error does not ask the user to record payment again; it tells the user to retry from the Receipt Register.
- `scripts/test-finance.mjs` now asserts both payment entry points, persisted key/payload behavior, the generic dialog retry and formal receipt issuance.
- On this exact PR #103 head, Dashboard display preferences [47645633529](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645633529), Workspace family privacy [47645633540](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645633540), PR source/build [47645633536](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645633536), and push build [47645631665](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645631665) all completed successfully. In the PR workflow, the Cloudflare deployment job was skipped; this is not a live production deploy.
- The backend branch remains on an old base and compares as diverged from current main (67 ahead, 3 behind at the exact comparison); keep draft and synchronize after the branch owner freezes it.

### 14.2 Portal verifier migration-source correction

- PR [#113](https://github.com/imtiazali-m/EduSphere-360/pull/113), current inspected head: `9879d9d94303dd2fa082f0ee6e3ae7dd9f885287`, based on current main `6f5169ab57d1f27105a693cb6110c69274cd6dee`, 7 ahead / 0 behind, draft and reported mergeable.
- The previous candidate failed project verifier assertions because the checks expected obsolete online-session migration filenames (`20261115070000_...` / `20261115080000_...`) while the branch source and live history contain `20261115075239_native_online_sessions_calling.sql` and `20261115080217_native_online_sessions_realtime_and_link_guards.sql`. Updated `scripts/verify-project.mjs` to assert the actual source paths; no migration was renamed or replayed.
- Latest exact-head supporting checks passed: PR #113 family privacy [47645672677](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645672677) and display preferences [47645672679](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645672679); push family privacy [47645668542](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645668542) and display [47645668488](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645668488); push build [47645668486](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645668486) also completed successfully. PR main source/build [47645672748](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645672748) remained in progress at the latest inspection; its Cloudflare deployment job must be skipped for a PR build.
- This fixes a stale verifier path only. It does not prove online-call runtime behavior, role isolation, guardian portal lifecycle or production acceptance.

### 14.3 Release constraints unchanged

- The new fee idempotency migration `20261206120000_fee_payment_idempotency.sql` is review-branch code only. Live legacy payment RPCs still lack that request key; no production RPC or financial record was changed.
- Live `portal-access` remains version 10 with JWT verification enabled; PR #113 source still requires source-diff review and must not be deployed as an assumed exact mirror.
- The live migration ledger includes the guardian-correction migrations; never replay those versions.
- No seven-role controlled API suite, backup/restore drill, complete live-domain signed-in browser smoke, public-CMS acceptance, attendance/exam/finance E2E, WCAG review, Core Web Vitals validation, or end-to-end provider delivery proof has been completed.
- No merge, Cloudflare production deploy, Supabase migration, bucket setting change, or Edge Function replacement was performed in this checkpoint.

**Release status remains NOT ACCEPTED.** Keep PRs draft until the latest exact-head CI turns green, branches are reconciled with current main, live/data acceptance is proven, and the recovery/release gates are signed off.


### 14.4 Exact-head CI completion refresh

- PR #103 exact head `f6d1d8511ec06f0396b7884959fa67276bfa537d`: all three PR checks and push build are now green. The PR build job completed successfully and its Cloudflare deployment job was **skipped**; no live deployment occurred.
- PR #113 exact head `9879d9d94303dd2fa082f0ee6e3ae7dd9f885287`: supporting family privacy and dashboard display checks are green on both push and PR events; push build is green. Its PR build remains in progress, and no deployment has been authorized.
- Current base relationship is unchanged: #113 is 7 commits ahead / 0 behind current main; #103 remains diverged from current main because it is still based on the earlier `e10b908...` snapshot. Both remain draft.


### 14.5 Superseding exact-head refresh — 6 Dec 2026

- PR #113 remains at `9879d9d94303dd2fa082f0ee6e3ae7dd9f885287`; all three PR checks and all three push checks completed successfully. PR main source/build [47645672748](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645672748) passed and its Cloudflare deploy job was skipped. Branch compare remains 7 ahead / 0 behind current main. This is source/build/browser verification, not authenticated role-lifecycle or production-domain acceptance.
- PR #103 advanced again after its green `f6d1d85...` checkpoint. Current inspected head is now `d019c76dafc1af4aa8607a6d6233681adf98e8b2`; it is 69 ahead / 3 behind current main (diverged). New exact-head workflows are queued: push [47645867071](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645867071), PR [47645868731](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645868731), [47645868736](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645868736), [47645868742](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47645868742). The green `f6d1d85...` checks are not evidence for the new head.
- A coordinator comment asks the backend branch owner to freeze the head until exact-head checks complete. PR remains draft.
- No merge/deploy/migration action was performed. Fee payment idempotency remains un-applied; portal-access v10 remains unchanged.


## 15. Prompt-5 acceptance fix — placement identity typing — 2026-12-06

- [PR #110](https://github.com/imtiazali-m/EduSphere-360/pull/110), branch `feature/gidc-prompt5-hardening-20261204`, head at this checkpoint: `2786f2051b9336c735f77175ec1e7628d5cda5b7`.
- Exact defect found from CI logs: `AssessmentWorkspace.tsx` selected `student_id,class_id,effective_from,effective_to,status` from `student_placements` but its typed `Row[]` state requires an `id`. TypeScript rejected the fallback/union row shape and both dashboard/display and privacy/build checks failed during the production TypeScript build.
- Corrected the database select to include `id` and added an assertion to `scripts/verify-project.mjs` that requires the typed row identity in the placement query. No database schema or data was changed.
- Current exact-head CI is still running/queued: push [47646293954](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646293954), [47646293901](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646293901), [47646293863](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646293863); PR [47646299170](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646299170), [47646299189](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646299189), [47646299169](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646299169).
- PR #110 remains draft and branch comparison is 87 ahead / 2 behind current main (diverged). Synchronization and overlapping Dashboard/navigation/workflow review remain required.
- The college's Late attendance-marking rule remains unconfirmed. Preserve historical attendance/device evidence; do not merge a policy interpretation until the college owner confirms it.

**No production migration, record mutation, merge or deployment occurred.**


## 16. Prompt-5 stale test-contract correction — 2026-12-06

- PR #110 current inspected head: `4efc073d5cb014d8294af3de7ecdfcf8243c7712` (draft).
- The first Prompt-5 CI failure was a real TypeScript type issue: the assessment placement query did not select the `id` required by the `Row` type. Corrected in `AssessmentWorkspace.tsx` by selecting `id,student_id,class_id,effective_from,effective_to,status`.
- The next CI attempt correctly found a stale assertion in `scripts/test-prompt5-hardening.mjs` that still required the previous column projection. Updated it to require the corrected projection with `id`.
- New exact-head CI is queued: push [47646371946](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646371946); PR privacy [47646377469](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646377469), dashboard [47646377500](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646377500), project build [47646377533](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646377533).
- The separate Vercel integration status on this commit is failure due to a reported build-rate-limit/upgrade page. This does not establish failure of the Cloudflare Pages workflow; Cloudflare validation must be judged from its own Actions result.
- PR #110 remains based on older main and diverged. No production schema or data change occurred.

**Open requirement:** the Late attendance-marking business rule still requires confirmation from the college; preserve audit/history and do not infer policy.


## 17. Public media upload hardening — 2026-12-06

- [PR #108](https://github.com/imtiazali-m/EduSphere-360/pull/108) branch `feat/gidc-public-website-portal`, current inspected head: `13b7301ba00c3cb45ccc503b1884f2cd1e86acfa` (draft).
- `CollegeWebsiteManager.tsx` now accepts only JPEG/PNG/WebP for public photos; verifies actual file signatures match claimed MIME types; enforces a 20 MiB per-image limit; applies explicit input accept types; validates PDF signature and a 30 MiB magazine limit.
- ZIP importer now rejects archives over 100 MiB, imports at most 100 supported images and 120 MiB total uncompressed image data, verifies directory/data boundaries and actual image content, and streams deflate data with declared-size and 20 MiB decompression bounds to reduce ZIP-bomb risk.
- `scripts/test-gidc-public-website.mjs` adds assertions for these media rules.
- Backend review branch `redesign/platform-backend` P003 proposal was corrected to allow JPEG/PNG/WebP and PDF with a 30 MiB bucket-level cap; frontend keeps stricter per-type limits (20 MiB image / 30 MiB PDF). **The proposal remains outside `supabase/migrations/` and is NOT applied.** This distinction prevents the bucket policy from inadvertently breaking e-magazine PDFs stored in the same bucket.
- Exact-head CI for PR #108 is queued: push [47646576998](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646576998), PR build [47646581069](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581069), privacy [47646581047](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581047), display [47646581045](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581045).
- The connected live `gidc-public-media` bucket still has no upload type/size restrictions. Read-only inventory showed 16 existing JPEG objects, largest reported object size 95,493 bytes. Do not apply P003 until the backup/restore gate and non-production uploader regression are satisfied.

**No Storage bucket setting, public content, object or website deployment was changed.**


## 18. Portal Edge Function v11 source reconciliation — 2026-12-06

- Connected Supabase function `portal-access` is now ACTIVE **version 11**, `verify_jwt=true`. This supersedes earlier v10 source-drift observations in Sections 13 and 14.
- PR #113 branch `feat/gidc-family-portal-ui-mainline-20261206`, current head at this checkpoint: `aed3295fa73407c41a4460caeadd8b94eba9fd21`, has been updated to contain the exact deployed v11 Edge Function source. Read-back comparison verifies byte-for-byte equality: 34,571 characters on each side. This corrects the earlier stale v9/v10 snapshot.
- The deployed v11 logic has two important guardian lifecycle behaviours: a previously suspended guardian with zero remaining child links can retry registration; a corrected existing portal request can be resubmitted only in `correction_requested` state by the same verified user, reusing the existing request row and preserving previously uploaded private documents. The prior branch source did not include these behaviours.
- `scripts/test-portal-access-integration.mjs` has been updated to assert the two v11 lifecycle behaviours and the actual guardian-unlink security boundary.
- The unlink decision still calls `public.portal_unlink_guardian_relationship(uuid,uuid,text)`. Read-only catalog/source inspection confirms the RPC checks same-institution active owner/admin membership, approved parent request, authenticated actor, minimum correction reason, removes both relationship rows, suspends a parent with no remaining child links, updates the request and appends an audit event. EXECUTE is false for `anon` and `authenticated`, true for `service_role`. This is source/ACL evidence; live authenticated negative/positive tests remain outstanding.
- No Edge Function deployment was performed. Fresh exact-head CI is queued for PR #113 head `aed3295...`: push [47646838219](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646838219); PR [47646842742](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842742), [47646842515](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842515), [47646842577](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842577).

**Release decision:** keep PR #113 draft until exact-head CI, migration reconciliation, seven-role authenticated API isolation, registration/guardian lifecycle tests, private-document access tests, production browser smoke, accessibility, performance and verified restore are complete. Live function v11 remains unchanged.


### 17.1 Exact-head public website CI result — 6 Dec 2026

- PR #108 head `13b7301ba00c3cb45ccc503b1884f2cd1e86acfa`: full source/build/website test job [47646581069](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581069) completed successfully. This included the public website route/content/CMS test, build, Cloudflare output verification, welcome/login/owner-setup responsive Playwright tests, and screenshot/audit artifacts.
- The PR workflow's Cloudflare deployment job was **skipped** because the change remains in a draft PR. This proves the candidate build and responsive checks, not production deployment or a live authenticated CMS release.
- Supporting privacy/display PR checks and push build were still queued/in progress at the latest refresh. The PR branch remains based on the older `e10b908...` main snapshot and must be synchronized/reviewed before merge.


## 19. Latest active branch and CI snapshot — 2026-12-06 (supersedes older exact-head notes)

Current main remains `6f5169ab57d1f27105a693cb6110c69274cd6dee`. No branch in this snapshot has been merged or deployed.

| Workstream | Current head | Base comparison | Exact-head evidence at snapshot | Status |
|---|---|---|---|---|
| Public CMS / media PR #108 | `13b7301ba00c3cb45ccc503b1884f2cd1e86acfa` | 28 ahead / 3 behind; diverged | Push build [47646576998](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646576998) green; PR source/build [47646581069](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581069) green; PR privacy [47646581047](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581047) green; display [47646581045](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646581045) queued | Draft; sync with main and wait for display check |
| Prompt-5 PR #110 | `e2821fbc452a190ea87bef1de9afdbab87b1a2c1` | 94 ahead / 2 behind; diverged | PR display [47646713062](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646713062) green; PR build [47646713033](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646713033) in progress; privacy [47646713135](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646713135) queued; push build [47646707016](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646707016) queued | Draft; source/test fix retained; sync and complete exact-head CI |
| Backend / payment retry PR #103 | `9da46e4d0d1e35bdc0fa5a23941554575a904b48` | 99 ahead / 3 behind; diverged | PR build [47646957070](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646957070), display [47646957108](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646957108), privacy [47646957092](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646957092), push build [47646955274](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646955274) queued | Draft; payment retry implementation and concurrency tests need exact-head green CI and safe integration |
| Family portal PR #113 | `aed3295fa73407c41a4460caeadd8b94eba9fd21` | 9 ahead / 0 behind; ahead | PR privacy [47646842742](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842742) green; display [47646842577](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842577) queued; PR build [47646842515](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646842515) queued; push build [47646838219](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47646838219) in progress | Draft; Supabase portal-access v11 source is now exact-match in repo |

### 19.1 Important integration and acceptance notes

- #108 now includes validated public photo uploads and bounded ZIP extraction; its PR build/Cloudflare output and responsive browser test passed. No production Pages deployment occurred because the PR is draft. Its branch still needs current-main synchronization.
- #110 includes the assessment placement identity fix and the corresponding test-contract update. The latest branch still selects the required placement row ID; the current PR display check passed.
- #103 includes retry-safe fee payment in both finance entry points, canonical receipt issuance, and idempotency/concurrency test coverage. This feature remains in review only; no payment migration or legacy RPC revocation has been applied to production.
- #113 now contains the exact deployed Supabase portal-access v11 source. The API source preserves v11 suspended guardian retry and correction-request reuse logic. The unlink RPC grants remain service_role-only; live role lifecycle E2E testing remains outstanding.
- Mainline synchronization and overlapping workflow/Dashboard edits remain coordinator-controlled. The public CMS and Prompt-5 changes share `.github/workflows/cloudflare-pages-release.yml` and must not be merged independently without one consolidated release-workflow review.
- No production merge, Cloudflare deployment, Supabase migration or live bucket setting mutation was performed in this snapshot.

**Release status remains NOT ACCEPTED.** Continue only on frozen exact-head branches, with production deployment gated on all acceptance evidence.


### 15.1 Prompt-5 pagination verifier correction — 6 Dec 2026

- Latest Prompt-5 CI failure on head `e2821fbc452a190ea87bef1de9afdbab87b1a2c1` was a malformed, over-escaped regex in `scripts/test-prompt5-hardening.mjs` for the placement pagination contract. The application code itself already paginated 1,000-row pages with stable `effective_from` + `id` ordering, a 100,000-row ceiling and a fail-closed path beyond the ceiling.
- Corrected the regex to match the actual implementation; no code or data change was made to the database.
- Current new exact-head commit: `a1e24f653c1b0dfa9f3cdaa4c1a65d62d45f99ec`. Push [47647142525](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647142525), PR privacy [47647147687](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647147687), PR build [47647147674](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647147674), PR display [47647147718](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647147718) are queued.
- PR #110 remains draft and diverged from main. Late-marking attendance policy remains unconfirmed and is not being changed.


### 19.2 Latest verification refresh — 6 Dec 2026

- Public website PR #108 head `13b7301ba00c3cb45ccc503b1884f2cd1e86acfa`: all three PR checks and the push build are now green, including the CMS/public-site test, Cloudflare output verification, and responsive welcome/login/owner-setup Playwright suite. PR deploy remains skipped because the PR is draft. Branch still compares 28 ahead / 3 behind current main.
- Family portal PR #113 head `aed3295fa73407c41a4460caeadd8b94eba9fd21`: push build and all supporting PR checks (family privacy and display preferences) are green. Its full PR source/build/browser job remains in progress at this refresh. It is 9 ahead / 0 behind current main; source now matches live portal-access v11 exactly.
- Prompt-5 PR #110 head `a1e24f653c1b0dfa9f3cdaa4c1a65d62d45f99ec`: fresh push build and display check are in progress; privacy check queued. Branch remains 94 ahead / 2 behind current main. The corrected placement pagination test is included on this head.
- Backend PR #103 head `9da46e4d0d1e35bdc0fa5a23941554575a904b48`: exact-head push and PR checks remain queued. Fee payment idempotency and generic record-dialog retry/receipt source changes are committed but not production-applied.
- All implementation PRs remain drafts; no release deployment, migration or production data edit occurred.


## 20. Fee-payment Phase 2 release-order safeguard — 2026-12-06

- Backend PR #103 current exact implementation head at this checkpoint: `4934b6009c3d615e544cf7c8184d37c2a1deae5a`.
- Confirmed release-order hazard: if the SQL that revokes the two legacy `record_fee_payment` overloads remained under `supabase/migrations/`, a routine Supabase migration push could apply it immediately after Phase 1, before the new frontend was deployed or old clients had expired.
- Corrected by moving the Phase 2 contract SQL to `supabase/proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql` and deleting it from `supabase/migrations/`. Read-back confirmed the old automatic-migration path returns 404 and the proposed file exists.
- Phase 1 remains timestamped under `supabase/migrations/20261206120000_fee_payment_idempotency.sql`; it adds the idempotency key/index/new RPC but deliberately keeps legacy authenticated RPC grants for backwards compatibility.
- Updated `scripts/test-fee-payment-idempotency.sh` to apply Phase 2 explicitly from `supabase/proposed/` on its disposable PostgreSQL 17 test service, then verify legacy RPC retirement and test the rollback grants. It does not modify the live Supabase project.
- Updated `scripts/test-finance.mjs` with a guard that requires the retirement SQL to exist under `supabase/proposed/` and asserts it is absent from `supabase/migrations/`.
- Updated the remediation runbook, migration README, proposed README and PR #103 description to make rollout order explicit: Phase 1 → release/verify both updated frontend payment writers → wait out old sessions and reconcile payment/receipt ledger → separate approved manual Phase 2. Phase 2 must not be copied into migrations or included in a routine `supabase db push`.
- Exact-head CI is queued for backend head `4934b600...`: push [47647490400](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647490400); PR privacy [47647497728](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647497728), display [47647497770](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647497770), full build [47647497724](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647497724).

**No production SQL, grants, RPC definitions, payments, receipts or other financial records were modified.** Phase 1 and Phase 2 remain review-only.


### 20.1 Phase-2 manual-only guard now enforced by project verifier — 6 Dec 2026

- Backend PR #103 latest inspected head: `2bbc1602aa5b8aa8031a3064e7e8bf2d009bbad2`.
- Beyond the earlier `test-finance.mjs` assertion, the project-wide verifier now requires: (a) no Phase-2 retirement file under `supabase/migrations/`, (b) Phase-2 SQL present under `supabase/proposed/`, and (c) the corresponding rollback-grant SQL present. This protects the automatic migration boundary even when other checks run.
- The disposable PostgreSQL 17 shell test deliberately loads Phase 2 from `supabase/proposed/` after Phase 1 and retry/concurrency tests, then tests legacy grant rollback. This is CI-only, not the live Supabase project.
- Read-back on the current branch confirms the auto-migration path is absent and the proposed path exists; source test and disposable test both reference the proposed path.
- Current exact-head CI is pending on this head. PR #103 remains draft and compares 116 ahead / 3 behind current main. No production migration/RPC grant/payment/receipt mutation occurred.


## 21. Latest mainline and exact-head CI snapshot — 2026-12-06

Current main is now `b58e64140691df7faa1cff6bbbeee59483af3d04`. Latest main commit `chore(gidc): remove student recovery migration from production branch until PR acceptance` intentionally removes the student reinvitation migration from the production branch until review acceptance. Do not copy that migration back onto main or deploy it without PR review.

| Workstream | Current head | Current main relationship | Latest CI evidence | Remaining gate |
|---|---|---|---|---|
| Public CMS / media #108 | `4defa6781e8b3446eab7b27d61ccca0fec0d6662` | 30 ahead / 2 behind (diverged), PR base is `71b535c...` | PR source/build [47648012546](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648012546) passed; push build [47648008177](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648008177), family privacy [47648012524](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648012524) and display [47648012525](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648012525) were still running | Sync two newer main commits after reviewing shared test overlap; no live deployment |
| Prompt-5 #110 | `e9ed5ca2e73cf48b29235d2924b6246072850146` | 96 ahead / 2 behind (diverged), PR base is `71b535c...` | Push build [47647948256](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647948256), PR display [47647952772](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647952772) and PR build [47647952704](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647952704) succeeded; PR privacy [47647952697](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47647952697) was still in progress | Sync newer main commits after review; late-marking policy still needs college confirmation |
| Family portal #113 | `092e9bdc1b9704a135183ebff6485ea2ddec7bb8` | 10 ahead / 2 behind (diverged), PR base is `71b535c...` | PR privacy [47648028165](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648028165), display [47648028162](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648028162) and build [47648028197](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648028197) succeeded; push build [47648021803](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648021803) was still in progress | Sync newer main commits after review; maintain exact deployed portal-access v11 source |
| Backend/payment #103 | `b69851d8c2b3a7846361f6524c7c7298232a9133` | 129 ahead / 6 behind (diverged), PR base is `e10b908...` | Push display [47648244369](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648244369), family privacy [47648244322](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648244322) and build [47648244384](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648244384) queued; no PR-event runs had been registered | Requires mainline reconciliation and full exact-head CI before review |

### 21.1 Branch synchronization completed / withheld

- Prompt-5 branch #110 is synchronized to main `71b535c...` with a normal two-parent merge commit `e9ed5ca2e73cf48b29235d2924b6246072850146`, 0 behind that main commit. It now needs review/sync for the newer commits that advanced main to `b58e641...`.
- CMS #108 and portal #113 were also synchronized to main `71b535c...` using merge commits `4defa6781e8b3446eab7b27d61ccca0fec0d6662` and `092e9bdc1b9704a135183ebff6485ea2ddec7bb8`. Both now sit 2 commits behind current main `b58e...`.
- Backend #103 synchronization was withheld. The mainline payment rollback file overlaps its branch-specific rollback file; the SQL grant statements match, but the branch is still moving and main advanced again during guarded attempts. Do not force-update it; resolve the shared rollback file and migration inventory with one stable owner.
- Mainline updates were guarded by expected-head checks. A stale branch push or main movement caused the update to abort rather than overwrite work.

### 21.2 Production safety status unchanged

- Portal Edge Function `portal-access` remains active v11, JWT verification on, and PR #113 source remains exact to the deployed v11 implementation at the prior byte comparison.
- Phase 1 payment idempotency SQL and Phase 2 manual legacy-RPC retirement remain review-only. Phase 2 is outside `supabase/migrations/` and protected by source assertions.
- Public-media P003 remains in `supabase/proposed/` and is not applied.
- No merge, production Cloudflare deployment, Supabase SQL change, bucket change, Edge Function redeployment or financial/student record mutation occurred.

**Release status remains NOT ACCEPTED.** Synchronize the two newer mainline commits after reviewing changed files and complete role/data/backup/restore production acceptance before any deployment.


### 21.1 Backend head supersession — 6 Dec 2026

- PR #103 advanced after the previous Section 21 snapshot. Latest inspected head is now `a5d653cda5d1cda3e0735d9ee56d16ea432e7a63` (commit: mirror generated invoice balance column in the disposable PostgreSQL payment fixture); its parent is `b69851d...`.
- Current comparison against main `b58e64140691df7faa1cff6bbbeee59483af3d04`: 130 commits ahead / 6 behind, diverged. GitHub reports mergeable=false.
- Exact-head Actions runs were not yet returned at this inspection; prior queued runs on `b69851d...` are stale and do not validate this new head.
- Read-back confirms Phase 2 remains at `supabase/proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql`; the same filename remains absent from `supabase/migrations/`; `scripts/test-finance.mjs` still asserts this boundary.
- No PR merge or production changes were performed. Continue to withhold automatic mainline sync because the backend branch owns the legacy-payment rollback path and workflow/backup changes that require a controlled conflict review.


## 22. Current synchronized workstreams and live portal v16 — 2026-12-06

Current `main` remains `b58e64140691df7faa1cff6bbbeee59483af3d04`. The pending student reinvitation migration remains absent from production main pending PR acceptance.

### 22.1 Synchronized application branches

| Workstream | Current head | Relationship to main | Current exact-head CI |
|---|---|---|---|
| Public CMS/media PR #108 | `c5d994e8fa5b62ece8e720bbbc633b74e961c5ed` | 31 ahead / 0 behind; mergeable | Push [47648453993](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648453993), PR privacy [47648459613](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648459613), display [47648459653](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648459653) and build [47648459667](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648459667) all passed |
| Prompt-5 PR #110 | `552ac3f1bd51b3a636f9f518771146ad35bdafaa` | 97 ahead / 0 behind; mergeable | Push [47648471128](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648471128), PR privacy [47648477823](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648477823), display [47648477907](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648477907) and build [47648477833](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648477833) all passed |
| Family portal PR #113 | `37fa5c73ae2947bf508f2d000e973042d6a5106a` | 13 ahead / 0 behind; mergeable | New exact-head push [47648721136](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648721136), privacy [47648727117](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648727117), display [47648727048](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648727048), and build [47648727128](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648727128) are queued |
| Backend/payment PR #103 | `91db414364cba636ad4e3b2c76f563fc8e4d0c05` | 138 ahead / 0 behind; mergeable | New exact-head push [47648778977](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648778977), privacy [47648784400](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648784400), display [47648784509](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648784509), build [47648784426](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47648784426) are queued |

All four PRs remain drafts. Branch synchronization was performed with explicit two-parent merge commits and expected-head checks; production pull requests were not merged.

### 22.2 Deployed portal-access v16 exact source

- The connected Supabase project now reports `portal-access` ACTIVE version **16**, `verify_jwt=true`.
- PR #113 source at `supabase/functions/portal-access/index.ts` is byte-identical to the active deployed source at the latest read-back: **40,179 characters** in each file.
- The v16 source includes: controlled suspended-student account restoration only when the official admission/student row remains eligible and unlinked; same-user/single-student identity binding; institution-scoped invitation listing and revocation with audit; explicit reviewable request states; and membership restoration/suspension checks for role, state, student identity and approved guardian links.
- The PR integration test now asserts these v16 rules in addition to invitation-backed registration, guardian retry/correction resubmission and the atomic guardian-unlink RPC boundary.
- No Edge Function redeployment was performed. The live v16 function remains unchanged.

### 22.3 Payment release safety still intact

- PR #103 source keeps Phase 1 compatible with existing clients and Phase 2 manual-only. Read-back on current head `91db414...` confirms the retirement SQL exists in `supabase/proposed/`, does not exist in `supabase/migrations/`, and the finance source-test plus disposable PostgreSQL test reference the proposed path.
- The new payment RPC and frontend retry changes are still review code. No production migration, legacy grant change, financial record or receipt was made.

### 22.4 Acceptance and deployment gates

- Source/build and automated regression checks on #108 and #110 are green on their synchronized heads. This is not a live production signed-in test or release authorization.
- #113 and #103 new exact-head CI runs have just been queued after their latest source changes; prior version-specific green runs cannot be substituted.
- Seven-role live API isolation, guardian/student lifecycle tests, private file access denial cases, full CMS publish lifecycle, attendance/exam/finance operational E2E, accessibility, Core Web Vitals, and verified database plus Storage restore remain open.
- Provider connections must not show Connected until real credentials and end-to-end provider delivery tests pass. No zero-cost external provider setup is invented.

**Release status remains NOT ACCEPTED.** All PRs stay draft pending their latest exact-head checks and the listed production acceptance evidence.


### 22.5 Backend/payment exact-head supersession — 6 Dec 2026

- PR #103 current head is now `d13fe74463449e8f83bec4bb20992013c8352e9d`, 153 commits ahead / 0 behind current main `b58e64140691df7faa1cff6bbbeee59483af3d04`, GitHub reports mergeable. This supersedes prior PR #103 heads `91db414...` / `d0cb9ca...` and their CI references.
- New exact-head push build [47649284183](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649284183), PR build [47649290043](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649290043), family privacy [47649290049](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649290049), and display preferences [47649290073](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649290073) are in progress.
- The backend workflow's isolated PostgreSQL 17 phase is currently exercising the proposed fee-payment migration and retry/concurrency cases; build, role privacy and display jobs are still in progress with no failure reported at the latest step inspection.
- Read-only live Supabase query confirms the production `fee_payments.idempotency_key` column is **absent**, both legacy `record_fee_payment` overloads still permit EXECUTE for `authenticated`, and the live migration ledger currently has 118 entries. This is the intended protected pre-release state: Phase 1 and Phase 2 have not been applied.
- Phase 2 is still present only under `supabase/proposed/`; absent under `supabase/migrations/`. The source guard and disposable test reference the proposed path. No production finance schema, grant, payment or receipt has changed.

**PR #103 remains draft despite passing its mergeability/base comparison; exact-head CI and the outstanding backup/restore and live payment acceptance gates remain required.**


### 22.6 Latest exact-head verification refresh — 6 Dec 2026

This subsection supersedes the backend head/run references in Sections 22.1, 22.5 and any older PR #103 snapshots.

- PR #103 current head is `abff74c4194ab7bcac894543154e748c8d507d95`, 155 commits ahead / 0 behind current main `b58e64140691df7faa1cff6bbbeee59483af3d04`; GitHub reports mergeable. New exact-head runs: push [47649386043](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649386043), PR display [47649390393](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390393), privacy [47649390336](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390336), build [47649390319](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390319). All were in progress on the last exact-head inspection.
- Backend branch read-back still confirms Phase 2 retirement SQL exists only under `supabase/proposed/`, is absent from `supabase/migrations/`, and `scripts/test-finance.mjs` retains the migration-path guard.
- CMS #108 remains at `c5d994e...`, 31 ahead / 0 behind; all four push/PR checks are green.
- Prompt-5 #110 remains at `552ac3f...`, 97 ahead / 0 behind; all four push/PR checks are green.
- Portal #113 remains at `37fa5c...`, 13 ahead / 0 behind; all four push/PR checks are green. Deployed Supabase `portal-access` is v16 with JWT verification enabled; source remains byte-identical to the branch file at the latest source comparison.
- All implementation PRs remain draft; no PR was merged or deployment/production migration performed. Live payment idempotency column remains absent and legacy payment RPC grants remain unchanged pending staged release.

**Production acceptance is still open** for live seven-role tests, real portal registration/guardian lifecycle, private document permissions, fee payment HTTP retry against a controlled invoice, verified DB+Storage backup/restore, signed-in production browser smoke, accessibility and performance.


### 22.7 Backend CI progress — exact head `abff74c4194ab7bcac894543154e748c8d507d95` — 6 Dec 2026

- PR privacy run [47649390336](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390336) completed successfully.
- PR display/preference run [47649390393](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390393) completed successfully.
- PR source/build run [47649390319](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649390319) remained in progress at the latest step inspection (`Build production website`).
- Push run [47649386043](https://github.com/imtiazali-m/EduSphere-360/actions/runs/47649386043) remained in progress at the responsive welcome/login/owner-setup browser test.
- No failing step was reported in either in-progress job at the last inspection. Do not mark these jobs successful until the workflow concludes.
