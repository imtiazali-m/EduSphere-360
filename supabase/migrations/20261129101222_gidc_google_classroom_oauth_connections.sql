-- GIDC Google Classroom OAuth connection storage.
-- OAuth tokens are stored in Supabase Vault and accessed only by the service-role Edge Function.

create table if not exists public.google_classroom_connections (
  id uuid not null default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  connected_by uuid references auth.users(id) on delete set null,
  google_subject text not null,
  connected_email text not null,
  connected_name text,
  scopes text[] not null default '{}'::text[],
  token_secret_id uuid not null,
  access_token_expires_at timestamptz,
  connected_at timestamptz not null default now(),
  last_tested_at timestamptz,
  last_test_success boolean,
  last_test_message text,
  updated_at timestamptz not null default now(),
  constraint google_classroom_connections_pkey primary key (id),
  constraint google_classroom_connections_institution_id_key unique (institution_id),
  constraint google_classroom_connections_token_secret_id_key unique (token_secret_id)
);
create index if not exists google_classroom_connections_institution_idx on public.google_classroom_connections (institution_id);

create table if not exists public.google_classroom_oauth_states (
  state_hash text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  nonce text not null,
  code_verifier text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  constraint google_classroom_oauth_states_pkey primary key (state_hash),
  constraint google_classroom_oauth_states_state_hash_check check (length(state_hash) = 64)
);
create index if not exists google_classroom_oauth_states_expiry_idx on public.google_classroom_oauth_states (expires_at);

alter table public.google_classroom_connections enable row level security;
alter table public.google_classroom_oauth_states enable row level security;
revoke all on table public.google_classroom_connections from anon, authenticated;
revoke all on table public.google_classroom_oauth_states from anon, authenticated;
grant all on table public.google_classroom_connections to service_role;
grant all on table public.google_classroom_oauth_states to service_role;

drop policy if exists "active institution owners and admins can read Google Classroom " on public.google_classroom_connections;
create policy "active institution owners and admins can read Google Classroom "
on public.google_classroom_connections for select to authenticated
using (exists (
  select 1 from public.memberships m
  where m.institution_id = google_classroom_connections.institution_id
    and m.user_id = (select auth.uid()) and m.status = 'active' and m.role in ('owner','admin')
));

drop policy if exists "deny browser access to Google OAuth state" on public.google_classroom_oauth_states;
create policy "deny browser access to Google OAuth state"
on public.google_classroom_oauth_states for all to anon, authenticated using (false) with check (false);

CREATE OR REPLACE FUNCTION public.gidc_disconnect_google_classroom(p_institution_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_secret_id uuid;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;

  select c.token_secret_id
    into v_secret_id
  from public.google_classroom_connections c
  where c.institution_id = p_institution_id
  for update;

  if v_secret_id is null then
    return false;
  end if;

  delete from public.google_classroom_connections
  where institution_id = p_institution_id;
  delete from vault.secrets where id = v_secret_id;
  return true;
end;
$function$


CREATE OR REPLACE FUNCTION public.gidc_read_google_classroom_tokens(p_institution_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_payload text;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;

  select ds.decrypted_secret
    into v_payload
  from public.google_classroom_connections c
  join vault.decrypted_secrets ds on ds.id = c.token_secret_id
  where c.institution_id = p_institution_id;

  if v_payload is null then
    return null;
  end if;
  return v_payload::jsonb;
end;
$function$


CREATE OR REPLACE FUNCTION public.gidc_record_google_classroom_test(p_institution_id uuid, p_success boolean, p_message text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;

  update public.google_classroom_connections
    set last_tested_at = now(),
        last_test_success = p_success,
        last_test_message = pg_catalog.left(coalesce(nullif(p_message, ''), 'Test completed.'), 300),
        updated_at = now()
  where institution_id = p_institution_id;

  if not found then
    raise exception 'Google Classroom connection not found' using errcode = 'P0002';
  end if;
end;
$function$


CREATE OR REPLACE FUNCTION public.gidc_store_google_classroom_connection(p_institution_id uuid, p_user_id uuid, p_google_sub text, p_email text, p_name text, p_scopes text[], p_token_payload jsonb, p_expires_at timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_new_secret uuid;
  v_old_secret uuid;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;
  if p_institution_id is null or p_user_id is null or p_google_sub is null
     or p_email is null or p_token_payload is null
     or p_token_payload ->> 'access_token' is null
     or p_token_payload ->> 'refresh_token' is null then
    raise exception 'incomplete Google OAuth credentials' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_institution_id::text, 0));

  select c.token_secret_id
    into v_old_secret
  from public.google_classroom_connections c
  where c.institution_id = p_institution_id
  for update;

  v_new_secret := vault.create_secret(
    p_token_payload::text,
    'gidc-google-classroom-' || p_institution_id::text,
    'Encrypted Google Classroom OAuth tokens for one GIDC institution. Never expose to browser users.',
    null
  );

  insert into public.google_classroom_connections (
    institution_id, connected_by, google_subject, connected_email, connected_name,
    scopes, token_secret_id, access_token_expires_at, connected_at, updated_at,
    last_tested_at, last_test_success, last_test_message
  )
  values (
    p_institution_id, p_user_id, p_google_sub, p_email, p_name,
    coalesce(p_scopes, '{}'::text[]), v_new_secret, p_expires_at, now(), now(),
    null, null, null
  )
  on conflict (institution_id) do update set
    connected_by = excluded.connected_by,
    google_subject = excluded.google_subject,
    connected_email = excluded.connected_email,
    connected_name = excluded.connected_name,
    scopes = excluded.scopes,
    token_secret_id = excluded.token_secret_id,
    access_token_expires_at = excluded.access_token_expires_at,
    connected_at = now(),
    updated_at = now(),
    last_tested_at = null,
    last_test_success = null,
    last_test_message = null;

  if v_old_secret is not null and v_old_secret <> v_new_secret then
    delete from vault.secrets where id = v_old_secret;
  end if;
end;
$function$


CREATE OR REPLACE FUNCTION public.gidc_update_google_classroom_tokens(p_institution_id uuid, p_token_payload jsonb, p_expires_at timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_secret_id uuid;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;
  if p_token_payload is null or p_token_payload ->> 'access_token' is null then
    raise exception 'access token is required' using errcode = '22023';
  end if;

  select c.token_secret_id
    into v_secret_id
  from public.google_classroom_connections c
  where c.institution_id = p_institution_id
  for update;

  if v_secret_id is null then
    raise exception 'Google Classroom connection not found' using errcode = 'P0002';
  end if;

  perform vault.update_secret(
    v_secret_id,
    p_token_payload::text,
    'gidc-google-classroom-' || p_institution_id::text,
    'Encrypted Google Classroom OAuth tokens for one GIDC institution. Never expose to browser users.',
    null
  );

  update public.google_classroom_connections
    set access_token_expires_at = p_expires_at,
        updated_at = now()
  where institution_id = p_institution_id;
end;
$function$


revoke all on function public.gidc_read_google_classroom_tokens(uuid) from public, anon, authenticated;
revoke all on function public.gidc_store_google_classroom_connection(uuid, uuid, text, text, text, text[], jsonb, timestamptz) from public, anon, authenticated;
revoke all on function public.gidc_update_google_classroom_tokens(uuid, jsonb, timestamptz) from public, anon, authenticated;
revoke all on function public.gidc_record_google_classroom_test(uuid, boolean, text) from public, anon, authenticated;
revoke all on function public.gidc_disconnect_google_classroom(uuid) from public, anon, authenticated;
grant execute on function public.gidc_read_google_classroom_tokens(uuid) to service_role;
grant execute on function public.gidc_store_google_classroom_connection(uuid, uuid, text, text, text, text[], jsonb, timestamptz) to service_role;
grant execute on function public.gidc_update_google_classroom_tokens(uuid, jsonb, timestamptz) to service_role;
grant execute on function public.gidc_record_google_classroom_test(uuid, boolean, text) to service_role;
grant execute on function public.gidc_disconnect_google_classroom(uuid) to service_role;
