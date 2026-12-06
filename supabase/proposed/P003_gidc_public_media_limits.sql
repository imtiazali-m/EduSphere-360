-- PROPOSED ONLY — NOT APPLIED to the GIDC production database.
-- Restricts public media uploads to verified website image formats and magazine PDFs.
--
-- Preconditions:
--   1. Coordinate the frontend upload validator with the public-site workstream.
--   2. Run against a non-production Supabase project first.
--   3. Confirm every current object in gidc-public-media is JPEG/PNG/WebP/PDF and <= 30 MiB.
--   4. Take and verify a database + Storage backup before production rollout.
--
-- This is a metadata-only bucket update. It does not alter existing objects,
-- public visibility, or storage.objects RLS policies.
--
-- Expected frontend allowlist: image/jpeg, image/png, image/webp, application/pdf.
-- Frontend caps each image at 20 MiB and each magazine PDF at 30 MiB.
-- Bucket cap is 30 MiB so magazine PDFs continue to upload successfully.
--
-- Rollback (the live baseline on 4 Dec 2026 had NULL limits):
--   UPDATE storage.buckets
--   SET file_size_limit = NULL, allowed_mime_types = NULL
--   WHERE id = 'gidc-public-media';

begin;

do $proposal$
declare
  v_bucket storage.buckets%rowtype;
  v_invalid_count bigint;
begin
  select *
    into v_bucket
  from storage.buckets
  where id = 'gidc-public-media'
  for update;

  if not found then
    raise exception 'Expected gidc-public-media bucket was not found';
  end if;

  if v_bucket.public is distinct from true then
    raise exception 'Bucket visibility changed; review this proposal before continuing';
  end if;

  select count(*)
    into v_invalid_count
  from storage.objects o
  where o.bucket_id = 'gidc-public-media'
    and (
      coalesce(o.metadata->>'mimetype', '') not in ('image/jpeg', 'image/png', 'image/webp')
      or coalesce((o.metadata->>'size')::bigint, 0) > 31457280
    );

  if v_invalid_count > 0 then
    raise exception 'Found % existing public-media objects outside the proposed MIME/size policy; review before applying', v_invalid_count;
  end if;

  update storage.buckets
  set file_size_limit = 31457280,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]
  where id = 'gidc-public-media';

  if not exists (
    select 1
    from storage.buckets b
    where b.id = 'gidc-public-media'
      and b.public is true
      and b.file_size_limit = 31457280
      and b.allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]
  ) then
    raise exception 'Bucket metadata verification failed';
  end if;
end;
$proposal$;

commit;
