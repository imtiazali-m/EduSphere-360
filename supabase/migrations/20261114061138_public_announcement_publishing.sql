
alter table public.announcements
  add column if not exists is_public boolean not null default false,
  add column if not exists published_at timestamptz;

create index if not exists announcements_public_feed_idx
  on public.announcements (institution_id, created_at desc)
  where is_public = true;

drop policy if exists "public can view published GIDC announcements" on public.announcements;
create policy "public can view published GIDC announcements"
  on public.announcements
  for select
  to anon
  using (
    is_public = true
    and institution_id in (
      '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
    )
  );

grant select (id, institution_id, title, body, created_at, is_public, published_at)
  on public.announcements to anon;
