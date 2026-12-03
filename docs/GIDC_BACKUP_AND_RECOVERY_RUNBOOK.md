# GIDC 360 — Database and Storage Backup / Recovery Runbook

**Status:** Procedure only. No backup or restore has been executed or verified by this runbook.  
**Live project:** `osqhgsqrqhollxxtwrgy`  
**Last inspected baseline:** 4 December 2026

## 1. Current state

The Supabase organization is on the Free plan. The current project does not have verified automatic daily database backups or Point-in-Time Recovery available. The live baseline at the time of inspection was:

- Database: 31,184,563 bytes (about 29.7 MiB).
- Storage: 19 objects and 7,436,725 bytes (about 7.1 MiB).
- Buckets: six, including four academic/institution private buckets, the private portal-registration bucket, and public GIDC media.

Database backups do **not** include the binary object contents managed by Supabase Storage. Database metadata and Storage objects must be protected separately. See the [Supabase backup guide](https://supabase.com/docs/guides/platform/backups) and [Storage object migration guide](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore#storage).

## 2. Backup policy to approve

The institution should approve an accountable backup owner, a private off-site destination, encryption-key custody, retention duration and acceptable recovery objectives before scheduling jobs.

A proposed starting policy (not yet configured) is:

- Database logical export: daily.
- Storage object export: daily, with a manifest and per-object SHA-256 digest.
- Retention: 7 daily, 4 weekly and 12 monthly encrypted generations, subject to the destination's capacity and cost.
- Keep at least one copy outside the production Supabase project and outside the GitHub repository.
- Alert on missed export, failed upload, checksum mismatch, low free space or failed restore verification.
- Test restoration at least quarterly and after material schema/migration changes.

**Do not upload plaintext SQL dumps, object files, student records, staff records, fee records or signing keys to this public GitHub repository or ordinary CI artifacts.**

The actual RPO/RTO must be agreed by the institution and measured in restore tests. A daily export alone can lose changes made after the last successful export; do not advertise a recovery guarantee until measured.

## 3. Database export

Use the current supported Supabase CLI `db dump` command from a secured administrative environment. This is a maintainer operation, not a browser/client action. The connection string and Supabase access token must be obtained through the authorised Supabase dashboard and injected as masked environment secrets; never commit them or print them in logs.

The documented logical export separates roles, schema and data:

```bash
supabase db dump --db-url "$SUPABASE_DB_URL" -f roles.sql --role-only
supabase db dump --db-url "$SUPABASE_DB_URL" -f schema.sql
supabase db dump --db-url "$SUPABASE_DB_URL" -f data.sql --use-copy --data-only
```

Before accepting the export:

1. Confirm all three files exist and are non-empty.
2. Capture file size, timestamp, CLI version and SHA-256 digests in the backup manifest.
3. Confirm schema dump includes the institution's application schemas, policies, functions and triggers expected by the restore plan.
4. Encrypt the files before they leave the secured runner.
5. Upload only encrypted content to the approved off-site destination.
6. Confirm the uploaded object size and checksum match the local encrypted export.
7. Record success/failure, backup generation ID and retention expiry without writing credentials or sensitive row values to logs.

Use the official Supabase CLI dump process rather than an unfiltered server-side filesystem export. The CLI applies Supabase-specific filtering to the managed database.

## 4. Storage object export

A database dump contains Storage metadata but not the actual file contents. Export all six bucket object sets separately using the Supabase Storage API and an authorised server-side credential stored only in the secured runner.

For each bucket:

1. Fetch the bucket configuration (public/private, MIME allowlist, size limit).
2. Recursively list every prefix; paginate until all objects are enumerated.
3. Download each object by its exact path. Do not use a public URL as the source for private objects.
4. Preserve the bucket ID, object path, MIME type, byte size, cache-control and relevant metadata in a manifest.
5. Calculate SHA-256 for every downloaded object.
6. Encrypt the object bundle and manifest before off-site upload.
7. Verify object count, total bytes and each checksum against the uploaded copy.

Keep the academic, employee, attendance and portal-registration buckets private. Do not change their visibility to simplify backup. The public-media bucket is publicly readable by design, but uploads/deletes remain owner/admin controlled.

## 5. Restore procedure (non-production only)

A restore is not approved until the institution has an isolated target and the export is checksum-verified.

1. Create or nominate a non-production Supabase target; do not overwrite the live GIDC project.
2. Record target project ID, region, PostgreSQL version, extensions and available capacity.
3. Decrypt the backup in a secured environment with access logging.
4. Restore roles/schema/data in the sequence supported by Supabase CLI and the chosen target. Review custom roles, Auth settings, OAuth provider settings and JWT settings separately.
5. Recreate bucket metadata with the original public/private settings, MIME allowlists and size limits.
6. Reapply Storage object policies and application migrations from the reconciled source repository. Do not replay migrations already recorded as applied.
7. Upload each stored object to its original bucket/path and compare SHA-256.
8. Run schema, row-count, referential-integrity, RLS, Storage download/upload and representative frontend smoke tests.
9. Test sign-in, role membership, guardian link access, student documents, receipts and public media.
10. Record restore duration, any warnings, checksum result, failed objects and the exact source backup generation.

Do not restore directly over production as a test. A production restore is an incident-recovery action requiring an authorised institution decision, an agreed downtime window and a separate pre-restore protection of the current project.

## 6. Minimum verification checklist

- [ ] Database roles, schema and data exports complete.
- [ ] Six bucket configurations recorded.
- [ ] Every object path has a manifest entry.
- [ ] Every exported object has a SHA-256 checksum.
- [ ] Encrypted copies are in the approved off-site destination.
- [ ] The encryption key is held separately from the backup files.
- [ ] A fresh non-production restore completed.
- [ ] Key table counts and constraints match the source.
- [ ] RLS negative tests pass for unauthorised roles.
- [ ] Private Storage downloads are blocked without authorisation.
- [ ] Representative private objects can be downloaded by their authorised users.
- [ ] Public media remains readable after restore.
- [ ] Restore duration and recovery point are measured and documented.

## 7. Current blockers

- No off-site backup destination was supplied or configured.
- No encrypted database or Storage backup was created during the audit.
- No non-production target is available through the connected account at zero cost. Supabase quoted a development branch at $0.01344/hour; no paid branch was created.
- No restore test has been performed.
- No RPO/RTO has been approved by the institution.

Until those items are complete, the institution should treat production data as **not covered by a verified recovery test**.
