# Proposed migrations — NOT applied, NOT in the migration history

Files here are for review. They are deliberately outside `supabase/migrations/` so no tool replays them.
Before applying any file: take a Supabase backup, read the SQL, and run it in the Supabase SQL editor
on a copy/branch first. The frontend has no screen for these features until the tables exist and the
screens are added in a later release.


## GIDC public-media limits proposal (P003)

`P003_gidc_public_media_limits.sql` proposes a 30 MiB bucket-level cap and an allowlist of JPEG, PNG, WebP and PDF for `gidc-public-media`. The website frontend separately caps each image at 20 MiB and each magazine PDF at 30 MiB. The PDF allowance is required because the existing e-magazine uploader stores PDF issues in this same public bucket. The migration preserves public read visibility and existing owner/admin Storage policies, and checks current object metadata before applying.

**Not applied.** Before use, align every public-site uploader to the same MIME allowlist, run it in a non-production project, verify allowed/blocked upload, replacement, read and delete behavior, and retain a rollback record. Existing public media remains untouched until that test and a backup/restore gate have passed.
