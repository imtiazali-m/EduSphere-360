alter table public.website_content_versions
  drop constraint if exists website_content_versions_operation_check;
alter table public.website_content_versions
  add constraint website_content_versions_operation_check
  check (operation in ('save_draft','publish','unpublish','restore'));

create or replace function public.persist_gidc_website_content(
  p_institution_id uuid,
  p_content jsonb,
  p_make_public boolean,
  p_operation text default 'publish'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_setting_id uuid;
  v_version_id uuid;
  v_version_number bigint;
  v_created_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to save college website content.';
  end if;
  if p_institution_id not in (
    '20b0493c-1e73-421f-91f0-6868eeadd838'::uuid,
    '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid
  ) then
    raise exception 'The requested institution is not an authorised GIDC Badin website.';
  end if;
  if not public.has_institution_role(p_institution_id, array['owner','admin']::text[]) then
    raise exception 'Only a GIDC Badin owner or administrator can save public website content.';
  end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' then
    raise exception 'Website content must be a JSON object.';
  end if;
  if p_operation not in ('save_draft','publish','unpublish','restore') then
    raise exception 'Unsupported website content operation.';
  end if;
  if (p_operation = 'publish' and not p_make_public)
     or (p_operation in ('save_draft','unpublish') and p_make_public) then
    raise exception 'The requested website content operation has inconsistent publication settings.';
  end if;

  perform pg_advisory_xact_lock(hashtext('gidc_public_site'), hashtext(p_institution_id::text));

  select id
    into v_setting_id
    from public.institution_settings
   where institution_id = p_institution_id
     and category = 'website'
     and setting_key = 'public_site'
   order by updated_at desc nulls last
   limit 1
   for update;

  if p_operation = 'unpublish' then
    if v_setting_id is null then
      raise exception 'There is no public website record to unpublish.';
    end if;
    update public.institution_settings
       set setting_value = p_content,
           is_public = false,
           updated_by = auth.uid(),
           updated_at = now()
     where id = v_setting_id;
  elsif p_make_public then
    if v_setting_id is null then
      insert into public.institution_settings (
        institution_id, category, setting_key, setting_value, is_public, updated_by
      )
      values (
        p_institution_id, 'website', 'public_site', p_content, true, auth.uid()
      )
      returning id into v_setting_id;
    else
      update public.institution_settings
         set setting_value = p_content,
             is_public = true,
             updated_by = auth.uid(),
             updated_at = now()
       where id = v_setting_id;
    end if;
  end if;

  insert into public.website_content_versions (
    institution_id, website_setting_id, operation, snapshot, is_public, created_by
  )
  values (
    p_institution_id, v_setting_id, p_operation, p_content, p_make_public, auth.uid()
  )
  returning id, version_number, created_at
       into v_version_id, v_version_number, v_created_at;

  return jsonb_build_object(
    'setting_id', v_setting_id,
    'version', jsonb_build_object(
      'id', v_version_id,
      'version_number', v_version_number,
      'website_setting_id', v_setting_id,
      'operation', p_operation,
      'snapshot', p_content,
      'is_public', p_make_public,
      'created_by', auth.uid(),
      'created_at', v_created_at
    )
  );
end;
$function$;

revoke all on function public.persist_gidc_website_content(uuid, jsonb, boolean, text) from public, anon;
grant execute on function public.persist_gidc_website_content(uuid, jsonb, boolean, text) to authenticated;
