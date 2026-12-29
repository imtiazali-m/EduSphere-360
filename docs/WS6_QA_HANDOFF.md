# Workstream 6 — Independent QA, Security and Release Acceptance

**Branch:** qa/production-acceptance  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Independent QA lead; final release authority remains with the Master Project Coordinator.

## Mission
Independently verify work from WS1–WS5 against the real GIDC application and production deployment. QA must report reproducible outcomes, not repeat developer claims.

## Owned paths
- scripts/**
- docs/*AUDIT*, docs/*QA*, docs/*ACCEPTANCE* and evidence registers
- QA-only GitHub workflow additions after coordinator review
- docs/MASTER_COORDINATION_REGISTER.md

## Shared-file restrictions
Do not edit application components, shared auth/navigation/theme files, migration files or provider function source to make a test pass. Report defects to the owning workstream and verify their fixes independently.

## Current evidence baseline
- Latest main build and deployment run: https://github.com/imtiazali-m/EduSphere-360/actions/runs/47171636222
- Production Cloudflare project: gidcbadin; deployment job succeeded.
- Source navigation: Dashboard plus 14 groups, 32 catalogues / 448 submenu entries preserved.
- Route matrix: 1,419 role-visible evaluations; 187 linked workspace routes still acceptance pending.
- Public Playwright checks passed at 1440x1000, 1024x900, 768x1024, 390x844 and 360x800 for 13 public sections.
- Supabase project: osqhgsqrqhollxxtwrgy, display name edusphere360-dev; confirm production environment binding.
- Detailed route audit artifacts from the run expire after a limited retention window; preserve a versioned copy.

## Required QA matrix
- All public pages, login, password recovery, owner/setup policy, each role landing screen and guardian access.
- Every submenu by role, stable route key and destination.
- CRUD and archive workflows against seeded test tenants/records.
- RLS/tenant-isolation tests for direct table reads, views, RPCs, Storage and Edge Functions.
- Finance/payment receipt integrity, attendance register and device event approval.
- Mobile/desktop layout, keyboard, accessibility, loading/empty/error states.
- Google/OAuth/integration handshakes and notification delivery only where authorized.
- Migration upgrade, backward compatibility, restore/rollback.
- Production smoke after release using the exact final deployment URL.

## Finding format
Every defect must contain ID, severity, environment/build, role, exact route/key, preconditions, reproduction steps, expected/actual result, evidence reference, owner and retest status. Do not put tokens, passwords, signing keys or personal student information into logs, screenshots or the register.

## Release gate
Do not approve main or production merely because CI is green. Require all required checks, migration approvals, security review, role-level operational acceptance, verified rollback and a live production smoke. Mark tests VERIFIED, or BLOCKED with exact reason and responsible owner.

## Constraints
- Use isolated test data; do not modify actual student or financial records.
- Do not use paid browser services or external QA subscriptions without approval.
- No branch deploy to production and no release approval by the QA specialist.

## PR acceptance
Submit evidence and register updates in a PR to main. The coordinator resolves conflicts, reconciles all workstream statuses and alone gives final production approval.



## Additional live evidence — 2026-12-03
- Supabase latest ledger count: 105; current main SQL migration files: 103. Reconcile version identity, not just counts.
- Supabase reports nine ACTIVE Edge Functions; `portal-access` v2 is deployed but absent from current main function source tree.
- The `portal_claim_access_request` RPC has SECURITY DEFINER, fixed search_path and service_role-only EXECUTE grant; no anon/authenticated EXECUTE.
- `portal-registration-private` bucket is private with 8 MiB and PDF/JPEG/PNG restrictions; applicant/admin read and applicant-only upload policies inspected.
- `gidc-public-media` bucket currently has no size/MIME restrictions. PR #102 reports zero public faculty profiles among six active GIDC staff.
- See PR #102 for the detailed backend audit; validate its SQL role simulations with actual production API/browser tests before accepting.


## Newly tracked active implementation PRs — 2026-12-03
- PR #108 is the public website/CMS implementation; its push build and 3 PR checks were successful. Its acceptance document lists required owner-supplied public content and remaining CMS work; do not treat as complete.
- PR #109 is the guardian portal implementation; latest prior workflow attempts failed on older branch commits. Latest branch head and rerun status must be checked before acceptance.
- PR #110 is Prompt-5 dashboard and attendance hardening; it adds an attendance migration and intentionally changes the verifier to permit Late marking. Resolve the conflict with the prior no-Late acceptance rule before approval.
- PR #111 finance analytics push and PR checks passed at the inspected SHA. Revalidate latest head before merge.
- QA updated the source verifier on this branch to check workspace search semantics and both the baseline and GIDC identity-first authentication models. Latest run is still in progress; only green required checks close this work.