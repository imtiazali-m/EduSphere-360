# Recovered source for already-applied GIDC migrations

**Recovery date:** 4 December 2026  
**Source branch:** `integration/college-operations-2026-11-14`  
**Source commit:** `7f4235164b4bbd64497c51595ab594dd57e0d0c2`  
**Target:** Supabase project `osqhgsqrqhollxxtwrgy`

These files were copied from an earlier GIDC integration branch into this documentation archive to preserve their provenance while avoiding accidental execution by the Supabase CLI. **Do not move them into `supabase/migrations`, replay them, or mark them applied.** The live database already reports matching applied migration entries; the purpose here is source recovery and audit evidence only.

| Live applied version | Live migration name | Original source filename | Source blob SHA | Reconciliation |
|---|---|---|---|---|
| `20261114032847` | `college_operations_custom_permission_guards` | `20261114032847_college_operations_custom_permission_guards.sql` | `f80a86e45e833b6b4f96c116739b2b233958e2ac` | Exact version and name |
| `20261114033406` | `college_permission_role_variable_fix` | `20261114033406_college_permission_role_variable_fix.sql` | `e4bdf8a95338b8e9270fd605fbdf0ddca49ca233` | Exact version and name |
| `20261114034316` | `college_self_service_privacy_bounds` | `20261114040000_college_self_service_privacy_bounds.sql` | `3e9adc782b0a64fa90b341df340dd262b04347f3` | Name match; version prefix differs |

The three SQL contents are preserved byte-for-byte from the source files (the GitHub blob SHA values above identify the source blobs). The third file is deliberately kept with its original source filename, not renamed to the live version. The version mismatch needs original commit/ledger provenance review before considering a canonical mapping.

## Remaining source gaps

Seven of the ten earlier 14 November 2026 applied migration records were not found in the main branch or the earlier GIDC integration branches checked during this recovery pass:

- `20261114053650_public_website_content_and_media`
- `20261114061138_public_announcement_publishing`
- `20261114064712_announcement_public_poster_media`
- `20261114130438_modern_institution_report_definitions_and_schedules`
- `20261114131133_student_attendance_section_and_pending_leave`
- `20261114131223_secure_student_qr_attendance_scans`
- `20261114133303_online_learning_meeting_and_video_link_fields`

Recover these from the original pull requests/commits or an authoritative deployed migration archive. Do not reconstruct them from current schema guesses and do not replay them against production.

## Other branch-mapped live migrations

- Website content version history, atomic save, and unpublish migrations are on `feat/gidc-public-website-portal`.
- Student/guardian portal access is on `auth-family-portal` with an original filename version that differs from the live ledger.
- Verified portal-claim migration is present on `main` by name but its local version differs from the live ledger.
- The local-only attendance-device-review SQL must be compared with live RPC/trigger definitions before classification.
