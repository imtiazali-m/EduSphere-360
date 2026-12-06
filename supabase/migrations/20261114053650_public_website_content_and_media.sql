
alter table public.teachers
  add column if not exists is_public_profile boolean not null default false,
  add column if not exists is_principal boolean not null default false,
  add column if not exists public_designation text,
  add column if not exists public_qualification text,
  add column if not exists public_bio text,
  add column if not exists public_photo_url text,
  add column if not exists public_profile_order integer not null default 100;

create index if not exists teachers_public_directory_idx
  on public.teachers (institution_id, is_public_profile, is_principal, public_profile_order)
  where employment_status = 'active';

drop policy if exists "public can view published GIDC faculty profiles" on public.teachers;
create policy "public can view published GIDC faculty profiles"
  on public.teachers for select to anon
  using (
    institution_id in (
      '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
    )
    and is_public_profile = true
    and employment_status = 'active'
  );

grant select (
  id, institution_id, full_name, department, subject, employee_type,
  is_public_profile, is_principal, public_designation, public_qualification,
  public_bio, public_photo_url, public_profile_order
) on public.teachers to anon;

drop policy if exists "public can view published GIDC website content" on public.institution_settings;
create policy "public can view published GIDC website content"
  on public.institution_settings for select to anon
  using (
    is_public = true
    and category = 'website'
    and setting_key = 'public_site'
    and institution_id in (
      '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
    )
  );

insert into storage.buckets (id, name, public)
values ('gidc-public-media', 'gidc-public-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "public can view GIDC public media" on storage.objects;
create policy "public can view GIDC public media"
  on storage.objects for select to anon
  using (bucket_id = 'gidc-public-media');

drop policy if exists "GIDC owners and admins can upload public media" on storage.objects;
create policy "GIDC owners and admins can upload public media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'gidc-public-media'
    and split_part(name, '/', 1) in (
      '20b0493c-1e73-421f-91f0-6868eeadd838',
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'
    )
    and exists (
      select 1 from public.memberships m
      where m.institution_id::text = split_part(name, '/', 1)
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.role in ('owner','admin')
    )
  );

drop policy if exists "GIDC owners and admins can update public media" on storage.objects;
create policy "GIDC owners and admins can update public media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'gidc-public-media'
    and exists (
      select 1 from public.memberships m
      where m.institution_id::text = split_part(name, '/', 1)
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.role in ('owner','admin')
    )
  )
  with check (
    bucket_id = 'gidc-public-media'
    and exists (
      select 1 from public.memberships m
      where m.institution_id::text = split_part(name, '/', 1)
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.role in ('owner','admin')
    )
  );

drop policy if exists "GIDC owners and admins can delete public media" on storage.objects;
create policy "GIDC owners and admins can delete public media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'gidc-public-media'
    and exists (
      select 1 from public.memberships m
      where m.institution_id::text = split_part(name, '/', 1)
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.role in ('owner','admin')
    )
  );
