create table if not exists public.website_content_versions (
  id uuid primary key default gen_random_uuid(),
  version_number bigint generated always as identity unique,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  website_setting_id uuid references public.institution_settings(id) on delete set null,
  operation text not null check (operation in ('save_draft','publish','restore')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  is_public boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists website_content_versions_institution_created_idx
  on public.website_content_versions (institution_id, created_at desc);
create index if not exists website_content_versions_setting_created_idx
  on public.website_content_versions (website_setting_id, created_at desc);

alter table public.website_content_versions enable row level security;
revoke all on public.website_content_versions from anon, public;
grant select, insert on public.website_content_versions to authenticated;
grant usage, select on sequence public.website_content_versions_version_number_seq to authenticated;

drop policy if exists "GIDC owners and admins can view website content versions" on public.website_content_versions;
create policy "GIDC owners and admins can view website content versions"
  on public.website_content_versions
  for select to authenticated
  using (
    institution_id in (
      '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
    )
    and has_institution_role(institution_id, array['owner','admin']::text[])
  );

drop policy if exists "GIDC owners and admins can create website content versions" on public.website_content_versions;
create policy "GIDC owners and admins can create website content versions"
  on public.website_content_versions
  for insert to authenticated
  with check (
    institution_id in (
      '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
      '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
    )
    and has_institution_role(institution_id, array['owner','admin']::text[])
    and (created_by is null or created_by = auth.uid())
  );
