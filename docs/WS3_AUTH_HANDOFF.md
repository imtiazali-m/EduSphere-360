# Workstream 3 — Authentication, Registration and Guardian Account Access

**Branch:** redesign/auth-registration  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Workstream 3 specialist; role/route contracts and production release are coordinator-controlled.

## Mission
Make the real GIDC authentication experience reliable and secure for Owner, Administrator, Teacher, Student, Parent/Guardian, Accountant and Examination Officer.

## Owned paths
- src/components/AuthScreens.tsx
- src/context/AuthContext.tsx
- src/lib/auth.ts
- src/styles/auth-experience.css
- supabase/functions/bootstrap-admin/**
- supabase/functions/create-user/**

## Shared-file restrictions
Do not independently edit src/App.tsx, src/main.tsx, src/lib/supabase.ts, navigation files, Dashboard.tsx or global theme tokens. Request route wiring and shared auth client changes through the coordinator. Guardian portal data/workspace implementation is coordinated with WS4 and WS1; this workstream owns identity verification, account provisioning and parent/student relationship security.

## Current priority findings
- Login currently mounts AuthVisualPanel beside the form; CSS uses a two-column desktop layout and stacks the visual panel above the form on mobile. The requested acceptance target is a centered single-card login without the extra panel.
- SetupScreen is exported but not wired into App.tsx. The App route maps #/setup to LoginScreen with owner role. Confirm the intended GIDC policy before changing it.
- The generic SetupScreen creates a new institution workspace, which may conflict with the current single-institute GIDC deployment. Do not enable multi-institution public signup without explicit coordinator approval.
- Parent/guardian account creation must be linked to a verified student record and remain scoped to the correct institution.
- Bootstrap must be single-use, race-safe and protected by a secret that is never exposed or logged.

## Required tests
- Valid/invalid login for all seven roles; wrong-role selection; disabled/invited/inactive membership; sign out and session restoration.
- Owner/admin account provisioning, student-parent linking, employee linking, email verification, password reset and recovery.
- No account enumeration, privilege escalation or cross-institution access.
- Registration route behavior must match the approved GIDC single-institute policy.
- Verify all Edge Function caller authentication, role checks, service-role usage and failure cleanup.

## Constraints
- Preserve the seven role identifiers and existing identity contracts unless a reviewed migration changes them.
- Never expose service-role keys, bootstrap secrets, passwords, access/refresh tokens or personal data.
- Do not create fake user accounts or change real memberships for testing.
- No local/offline auth fallback and no paid auth provider without approval.

## PR acceptance
Submit a PR to main with exact route behavior, role matrix, safe test evidence, function changes, migration dependencies and rollback notes. Coordinate shared routing edits centrally. Do not deploy this branch directly.



## Live guardian portal findings added 2026-12-03
- Supabase has an ACTIVE `portal-access` Edge Function v2 with verify_jwt=true. It calls auth.getUser, uses a service-role server client and checks active owner/admin membership for management operations.
- The `portal_claim_access_request` SECURITY DEFINER RPC has a fixed search_path and is executable only by service_role; authenticated and anon EXECUTE grants are false.
- The `portal-registration-private` bucket is private, limited to 8 MiB and PDF/JPEG/PNG; policies allow an applicant to upload into their own eligible registration-request folder and the applicant or institution owner/admin to read it.
- The deployed `portal-access` function source and four associated applied migration scripts are not all present in the current main repository tree. Do not treat a live function as source-controlled; coordinate exact source import with WS1/WS5 before edits or redeploy.
- End-to-end tests remain mandatory: invitation issue/expiry/reuse, email confirmation, student/admission/DOB/guardian matching, duplicate request, review and account activation, file upload and download, audit trail and cross-tenant isolation.
