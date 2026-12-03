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

## Current priority findings
- 168 public application tables were reported, all with RLS enabled.
- Supabase advisors report 45 authenticated-executable SECURITY DEFINER functions, disabled leaked-password protection, 307 unindexed foreign keys, 26 RLS init-plan warnings and 39 multiple-permissive-policy warnings.
- Repository has 102 SQL migration files; the connected migration listing returned 100 records. Reconcile full history before schema changes.
- Verify that Cloudflare production uses the intended Supabase project.

## Constraints
- Keep the project online/cloud-first; do not introduce offline/local database modes.
- Do not add paid infrastructure or paid services without explicit approval.
- Never expose service-role keys, OAuth secrets, signing keys or personal student data.
- Keep long-term academic, financial and audit history intact.

## PR acceptance
Submit a PR to main. Include migration review, exact files, test evidence, affected policies/functions, rollback plan and the coordinator's requested shared-contract changes. Do not deploy this branch directly.



## Live source/deployment drift added 2026-12-03
- Latest Supabase ledger: 105 applied migrations; latest main tree: 103 SQL migration files.
- Five recent applied GIDC/portal migrations are not represented under matching version filenames in main: website content version history, atomic save, student/guardian portal access, verified portal claim and website unpublish. One same-topic file `20261203211000_claim_verified_portal_access.sql` exists in main, while Supabase recorded the applied claim version as `20261203190845`.
- Supabase reports nine ACTIVE Edge Functions, including `portal-access` v2 with verify_jwt=true. The `portal-access` source directory is absent from the current main tree. Obtain the exact deployed source, tests and commit history before changing or redeploying it.
- Live `portal_claim_access_request` is SECURITY DEFINER with `search_path=pg_catalog, public`; EXECUTE is granted only to service_role, not anon/authenticated.
- `portal-registration-private` is private, 8 MiB, PDF/JPEG/PNG only; applicant/admin read and applicant-only upload policies are present.
- `gidc-public-media` remains public and lacks a per-bucket size limit/MIME allowlist.
- PR #102 (`docs/GIDC_BACKEND_INFRASTRUCTURE_AUDIT_2026-12-03.md`) contains a detailed audit of RLS, Storage, Free-plan backups and source/ledger drift. Reconcile it with this workstream rather than duplicating its read-only inspection.
- Do not apply, roll back or recreate migrations that already exist in the live ledger. Complete a migration-to-source map first.
