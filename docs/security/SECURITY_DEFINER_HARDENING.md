# GIDC SECURITY DEFINER hardening

## Production audit

The production Supabase project was inspected read-only. Supabase's security advisor reports 47 authenticated-executable SECURITY DEFINER findings. The findings are not automatically proof of an exploit: many are intentional authenticated RPCs that enforce role, institution, ownership, or workflow checks. Blanket revocation would break application workflows.

The live catalog showed these search_path settings across SECURITY DEFINER functions in the application schemas:

- `search_path=""`: 30
- `search_path=pg_catalog`: 8
- `search_path=pg_catalog, public`: 17
- `search_path=public`: 27
- `search_path=public, pg_temp`: 7
- `search_path=public, private`: 7

The public schema denies CREATE to ordinary authenticated users. Nevertheless, putting `pg_catalog` first and explicitly placing `pg_temp` last is the safer consistent configuration for functions that need application schemas.

## Changes proposed

1. For SECURITY DEFINER functions in `public` and `private` whose current search_path contains `public`, set:
   - `pg_catalog, public, pg_temp`, or
   - `pg_catalog, public, private, pg_temp` when the function previously included `private`.
2. Revoke authenticated direct EXECUTE on `public.guard_exam_result_mark_correction()`, which is attached as a trigger handler and is not intended as a client RPC.
3. Preserve other authenticated RPC grants. They require individual authorization review; do not revoke them wholesale.
4. Preserve function bodies and application data.

## Not changed

- No function bodies were replaced.
- No application RPC grants were blanket-revoked.
- No PUBLIC/anon grants were found on the audited public SECURITY DEFINER functions.
- No production DDL has been applied by this change.

## Release gate

Do not apply this migration until the known production/repository migration-history drift is reconciled and a recoverable backup/export is verified. After application, run `scripts/test-security-definer-hardening.sql`, then run role-based tests for owner, admin, teacher, student, parent, accountant, and exam_officer against representative workflows. Recheck Supabase security advisor and compare the retained RPC inventory with the app's RPC call sites.
