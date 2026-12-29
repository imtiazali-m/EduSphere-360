# Workstream 4 — Dashboard, Sidebar, Top Bar and Functional Navigation

**Branch:** redesign/dashboard-shell  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Workstream 4 specialist; the Master Coordinator controls cross-workstream shell integration.

## Mission
Deliver one coherent, role-aware GIDC dashboard shell with the accepted 14 functional parent menus and real operational destinations. Preserve every stable route and original submenu.

## Owned paths
- src/components/Dashboard.tsx
- src/components/RoleDashboard.tsx
- src/lib/navigationCatalog.ts
- src/lib/navigationRoutes.ts
- src/lib/navigationAccess.ts
- src/lib/institutionalCatalog.ts
- Shell-specific styles such as role-dashboard.css, pro-dashboard.css and navigation-refinement.css

## The active menu authority
The parent groups are extracted from navigationSectionDefinitions in navigationCatalog.ts:
1 Administration
2 Students & Admissions
3 People & HR
4 Academic Management
5 Attendance & Student Care
6 Examinations & Assessment
7 Finance & Payments
8 Communication & Engagement
9 Library & Learning Resources
10 Campus Operations
11 Certificates & Documents
12 Reports & Analytics
13 AI Assistant
14 Data Management & Integrations
Dashboard remains a separate role-specific landing destination.

## Preserve these source identities
- Seven roles: owner, admin, teacher, student, parent, accountant, exam_officer.
- 32 original source catalogues and 448 owner-role submenu entries.
- 1,419 role-visible route evaluations across all roles.
- 187 linked workspace route evaluations still require operational acceptance.
Do not create a fresh menu hierarchy or replace stable catalogue keys with new labels/IDs without an explicit migration map.

## Current priority findings
- docs/NAVIGATION_RECONCILIATION.md still describes an older eight-group structure and needs reconciliation with the active source.
- PR #98 and PR #69 both change shared dashboard/navigation files. Coordinate before integrating either; PR #69 is significantly diverged from main.
- The CI verifier prints legacy source-group counts while the functional audit prints new parent-group counts. Label the metrics clearly.
- Do not present a submenu as complete merely because a resolver points to an existing component. Its record loading, role permissions, CRUD and error states must be accepted.

## Required tests
- Every role's visible menu, exact submenu label, selected state, route ID and destination.
- No hidden/unauthorized route by deep-link or manual route manipulation.
- Dashboard KPIs reconcile with scoped records and show honest empty/loading/error states.
- All linked workspace routes have create/read/update/delete/archive checks where applicable.
- Desktop, tablet and mobile sidebar, top bar, drawer, submenu scrolling and touch targets.
- No duplicated menu items, lost original catalogues, dead actions or stale route IDs.

## Constraints
- Do not edit App.tsx or global theme tokens without coordinator approval.
- Do not edit database schemas directly; submit a migration contract to WS1.
- Coordinate component ownership with WS2, WS3 and WS5; do not duplicate their code.
- Keep online-only architecture and do not introduce paid services.

## PR acceptance
Submit a PR to main with a full role-by-role navigation diff, preserved route-key report, all 1,419 evaluation results, operational tests for linked routes and responsive screenshots. Do not deploy this branch directly.


## Shared repository change since branch creation
Main has advanced from the shared branch-start baseline `ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7` to `e10b9080733f7c4b2695be08d68d45ceb117f8c2` by adding a portal-claim migration. This branch has not been synchronized with that commit yet. Before implementation, synchronize against the current reviewed main, preserve the navigation and migration contracts, and rerun the full route inventory after integration.


## Active Prompt-5 implementation overlap — 2026-12-03
[PR #110](https://github.com/imtiazali-m/EduSphere-360/pull/110) now owns active changes to Dashboard.tsx, AttendanceWorkspace.tsx, navigation/module metadata, styles, test scripts, the production workflow and an attendance migration. It adds Pakistan-time display, global search, quick access, F.R./father details, correction reasons, confirmation and section-aware register identity. Do not duplicate these changes on this handoff branch.

**Attendance policy conflict:** previous main QA assertion rejects a new student Late status, while PR #110 deliberately exposes per-student and bulk Late marking and changes the source verifier to require it. Obtain college-owner acceptance before merging this behavior change. Preserve old/device history regardless of the new-register decision. Coordinator also owns the workflow edit; migration approval belongs to WS1.