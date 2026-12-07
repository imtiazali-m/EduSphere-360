# Third-AI integration assurance checkpoint — 7 December 2026

## Snapshot
- Canonical repository: https://github.com/imtiazali-m/EduSphere-360
- Production branch: `main`
- Main SHA at inspection: `b58e64140691df7faa1cff6bbbeee59483af3d04`
- Supabase project: `edusphere360-dev` (`osqhgsqrqhollxxtwrgy`)
- Remote applied migration versions: **118**
- Latest remote migration version: `20261206121739` (`20261206124000_one_student_record_per_auth_identity`)
- Live Supabase changes by this run: **NONE**.

## Work completed in this branch
- PR #115's centered GIDC login removes the old visual-panel brand from the login composition and instead renders the official crest inside `.gidc-login-avatar`.
- The public responsive browser test still required the removed selector `.gidc-login-page .es-auth-brand-crest img`, causing the exact-head build/browser job to fail after the Vite build passed.
- Removed the obsolete selector assertion. The test continues to assert the official crest at `.gidc-login-page .gidc-login-avatar img`.
- Added a source regression assertion so the responsive test cannot reintroduce the obsolete visual-panel selector.
- This is a test-only correction; no authentication logic, role permissions, database schema, or records changed.

## Dependency sequence
1. PR #115 — centered GIDC login implementation.
2. This branch/PR — responsive test correction, based on PR #115 head `c54acaa65ac1d5e6ad76eff67c00ce48e255d1fb`.
3. Merge/release decisions remain with the repository owner. Neither PR is merged or deployed by this run.

## CI evidence
- Parent PR #115 exact head: `c54acaa65ac1d5e6ad76eff67c00ce48e255d1fb`.
- Failed run: https://github.com/imtiazali-m/EduSphere-360/actions/runs/47651129041
- Failure: `scripts/test-responsive-public.mjs:136` timed out waiting for obsolete `.gidc-login-page .es-auth-brand-crest img`.
- TypeScript and Vite production build passed before the browser assertion failed.
- This dependent PR's exact-head CI must be used for acceptance; no result is claimed yet.

## Current release blockers
- Seven-role authenticated acceptance and cross-institution denials (owner, admin, teacher, student, parent, accountant, exam_officer).
- Student admission save/photo/guardian/refresh persistence.
- Teacher employee-account linking and live Edge Function acceptance.
- Fee partial/full/receipt/overpayment/date and non-finance scenarios.
- Attendance, assessment and result-publication journeys.
- Review-metadata confidentiality API migration.
- Leaked-password protection and function-by-function SECURITY DEFINER review.
- Provider-backed messaging, online payments, physical attendance devices, real backup/restore.
- Authenticated responsive/accessibility/keyboard acceptance.
- Production Cloudflare smoke test and rollback record.

## Security observations
- Supabase Security Advisor reports 47 authenticated-executable SECURITY DEFINER functions.
- Two RLS-enabled tables have no policies: `platform_setup_control` and `portal_access_rate_limits`; read-only privilege inspection showed no anon/authenticated SELECT grants on either.
- `institutional_records` still has anon/authenticated SELECT grants and eight RLS policies; internal approval/reviewer metadata remains a database/API confidentiality concern tracked by PR #61. RLS row filtering does not provide column confidentiality.
- Performance Advisor currently reports 321 unindexed foreign keys and 39 multiple-permissive-policy findings. Review individually; do not mass-change policies or indexes.

## Test evidence boundaries
- The failing parent check was a public browser test, not authenticated E2E.
- This correction only makes the public browser test agree with the centered login DOM.
- No test credentials were invented and no production data was written.

## Product baseline
The selected product baseline remains online-only. Offline synchronisation is not implemented and must not be claimed.
