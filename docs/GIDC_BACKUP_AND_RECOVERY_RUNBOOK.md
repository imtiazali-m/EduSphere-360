# GIDC 360 — Database and Storage Backup / Recovery Runbook

**Status:** Procedure only. No backup or restore has been executed or verified by this runbook.  
**Live project:** `osqhgsqrqhollxxtwrgy`  
**Last inspected baseline:** 4 December 2026

## 1. Current state

The Supabase organization is on the Free plan. Supabase confirms that the Free plan has no automatic daily database backups; manual exports through the Supabase CLI are the supported no-plan-upgrade route. Point-in-Time Recovery is not included. The live baseline at the time of inspection was:

- Database: 31,184,563 bytes (about 29.7 MiB).
- Storage: 19 objects and 7,436,725 bytes (about 7.1 MiB).
- Buckets: six, including four academic/institution private buckets, the private portal-registration bucket, and public GIDC media.

The CLI logical dump applies Supabase-specific filtering and excludes managed `auth` and `storage` schemas (as well as extension-created schemas). Database backups also do **not** include the binary object contents managed by Supabase Storage. Therefore, a valid GIDC recovery set must separately capture: (a) application schema/data/roles; (b) Auth user and identity data from the live Auth schema, with hashes treated as highly sensitive; (c) every Storage object binary and bucket manifest; and (d) extension versions and a secret reconfiguration/re-authentication plan for Vault and Edge Functions. A public-schema SQL dump alone is not a complete backup. See the [Supabase Free-plan backup FAQ](https://supabase.com/kb/faqs/platform/free-plan-backups), [database backup guide](https://supabase.com/docs/guides/platform/backups), [CLI dump reference](https://supabase.com/docs/reference/cli/supabase-db-remote) and [backup/restore CLI guide](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).

## 2. Backup policy to approve

The institution should approve an accountable backup owner, a private off-site destination, encryption-key custody, retention duration and acceptable recovery objectives before scheduling jobs.

A proposed starting policy (not yet configured) is:

- Application database logical export: daily.
- Auth schema data export: daily, separately encrypted and access restricted.
- Storage object export: daily, with a manifest and per-object SHA-256 digest.
- Retention: 7 daily, 4 weekly and 12 monthly encrypted generations, subject to the destination's capacity and cost.
- Keep at least one copy outside the production Supabase project and outside the GitHub repository.
- Alert on missed export, failed upload, checksum mismatch, low free space or failed restore verification.
- Test restoration at least quarterly and after material schema/migration changes.

**Do not upload plaintext SQL dumps, object files, student records, staff records, fee records or signing keys to this public GitHub repository or ordinary CI artifacts.**

The actual RPO/RTO must be agreed by the institution and measured in restore tests. A daily export alone can lose changes made after the last successful export; do not advertise a recovery guarantee until measured.

## 2A. No-cost off-site target option (not configured)

Cloudflare R2 Standard storage currently includes a monthly free allowance of 10 GB-month storage, 1 million Class A operations, 10 million Class B operations and free egress. Usage above included allowances is billable; Infrequent Access storage is not covered by the free allowance and has retrieval charges. See the [official R2 pricing table](https://developers.cloudflare.com/r2/pricing/).

A private R2 bucket is a potential zero-cost off-site destination while the complete encrypted backup set and operations remain within the allowance. This runbook does not assume that an R2 bucket or API keys exist. Before enabling it, verify the account has Standard storage, record the bucket name and region/endpoint, create a dedicated least-privilege S3 API token, configure the storage usage alert/spend controls available in the account, and store the token only as GitHub Actions secrets. Do not upload plaintext backup material.

For encryption, use an age public recipient in a GitHub Actions variable and keep the matching private identity offline with the institution's authorised custodian. The workflow must encrypt before upload; the R2 bucket is not the sole keeper of the decryption key. Retention must prune old generations before the free allowance is exceeded. Do not enable scheduled uploads until the complete backup/restore workflow and retention pruning have passed a non-production test.

## 2B. Automated encrypted backup workflow (implemented, not configured)

The repository now contains:

- `.github/workflows/gidc-encrypted-offsite-backup.yml` — manual-only GitHub Actions workflow.
- `scripts/backup-gidc.mjs` — exports application roles/schema/data, a separate Auth schema data dump, `runtime-inventory.json` records PostgreSQL and extension versions; `managed-schema-customizations.json` records policies and triggers on managed schemas. The bundle also includes PostgreSQL version and extension inventory, all six Storage bucket configurations, recursively enumerated Storage objects including owner/content/user metadata, and a SHA-256 manifest. It also inventories all visible `auth`/`storage` RLS policies and non-internal triggers because the CLI dump omits those managed schemas.
- The workflow packages the exports, encrypts the entire bundle with an age public recipient before upload, uploads only ciphertext to private Cloudflare R2, checks the R2 object size and SHA-256 metadata, downloads the uploaded ciphertext again, and verifies its SHA-256.
- The managed-schema customization inventory is a restore reference, not an automatically replayed SQL script. Review it against the target Supabase Auth/Storage platform version before recreating custom policies or triggers; do not recreate Supabase-owned policies/triggers a second time.
- It applies a configured per-backup-prefix storage budget and stops before upload if the next generation would exceed it. It does not delete old generations.

The backup runner installs PostgreSQL client 17 from the official PostgreSQL APT repository and verifies the published signing-key fingerprint before installation. The Auth dump and managed-schema inventory use the explicitly pinned `/usr/lib/postgresql/17/bin/pg_dump` and `psql` binaries so the client major version matches the live PostgreSQL 17 server.

The workflow is intentionally manual-only and does not run until an institution administrator configures the following under GitHub repository Settings → Secrets and variables → Actions.

**GitHub Actions secrets (never paste these into chat or commit them):**

- `SUPABASE_DB_URL` — the PostgreSQL direct or session-pooler connection URL, with database password
- `SUPABASE_URL` — GIDC Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — server-side key used only by the secured backup runner
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET` — private R2 Standard bucket dedicated to encrypted GIDC backups

**GitHub Actions variables:**

- `AGE_RECIPIENT` — public age recipient generated for the institution; the matching private identity must remain offline with the authorised custodian
- `R2_BACKUP_STORAGE_BUDGET_BYTES` — maximum storage budget assigned to this GIDC backup prefix, set only after checking all existing Cloudflare R2 account usage and the selected retention policy

Create an R2 API token scoped to the one backup bucket with only the necessary object read/write/list permissions. Do not use an account-wide administrator token. The workflow uses an age-encrypted ciphertext object; it does not upload plaintext SQL, Auth data or student files to GitHub Artifacts. A runner failure cleans up its local plaintext/export working directory.

**Current status:** workflow and exporter source are committed to the WS1 branch and are being checked by CI. No GitHub secret, R2 bucket, API token, schedule or backup object has been configured by this workstream. No real backup exists yet. The first manual run must finish successfully; then restore all components into an isolated target and test sign-in, Auth identities, RLS and private/public Storage access before declaring backup coverage.

## 3. Database export

Use the current supported Supabase CLI `db dump` command from a secured administrative runner. The direct/session-pooler database connection URL, which contains the database password, must be stored as a masked GitHub Actions secret named `SUPABASE_DB_URL`; it must never be pasted into a commit, workflow input, command echo or chat. The CLI accepts the direct URL with `--remote=<url>`; a Supabase access token is not a substitute for the PostgreSQL database password.

The documented logical export separates roles, schema and data:

```bash
supabase db dump --remote="$SUPABASE_DB_URL" -f roles.sql --role-only
supabase db dump --remote="$SUPABASE_DB_URL" -f schema.sql
supabase db dump --remote="$SUPABASE_DB_URL" -f data.sql --use-copy --data-only
```

The Supabase CLI export above intentionally does not export the managed Auth schema. A separate, carefully version-matched Auth data export is required:

```bash
pg_dump --data-only --schema=auth --no-owner --no-acl \\
  --file=auth-data.sql "$SUPABASE_DB_URL"
```

Treat `auth-data.sql` as highly sensitive: it contains password hashes and identity material. Encrypt it with the same off-site recipient key and never attach it to GitHub Actions artifacts for this public repository. Restore only into a compatible Supabase Auth schema and verify sign-in, OAuth identities, MFA state and provider settings. If compatible Auth restoration cannot be proven, document that all affected users will require a secure password reset and provider re-link instead of claiming exact account recovery.

The CLI export also excludes managed Storage metadata. Preserve bucket configuration separately and restore object binaries through the Storage API so metadata is recreated by uploads. The Storage object export described in section 4 remains mandatory.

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

- No off-site backup destination has been configured. Cloudflare R2 Standard is a possible free-tier target, but a private bucket, scoped API token, encryption recipient and retention job are not yet configured.
- The official Supabase Free-plan FAQ (updated 30 October 2026) confirms there are no automatic daily backups on Free. A manual CLI dump is supported, but CLI exports exclude managed `auth` and `storage` schemas; Auth data and Storage objects therefore require separate secured exports. R2 Standard currently includes 10 GB-month storage, 1M Class A and 10M Class B operations, with free egress; overages are billable and Infrequent Access is not covered by the free allowance.
- No encrypted application DB/Auth/Storage backup has been created or checksum-verified.
- No non-production target is available through the connected account at zero cost. Supabase quoted a development branch at $0.01344/hour; no paid branch was created.
- No restore test has been performed.
- No RPO/RTO has been approved by the institution.

Until those items are complete, the institution should treat production data as **not covered by a verified recovery test**.
