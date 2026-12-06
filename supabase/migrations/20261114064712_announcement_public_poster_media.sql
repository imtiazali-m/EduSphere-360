
alter table public.announcements
  add column if not exists image_url text;

grant select (id, institution_id, title, body, created_at, is_public, published_at, image_url)
  on public.announcements to anon;
