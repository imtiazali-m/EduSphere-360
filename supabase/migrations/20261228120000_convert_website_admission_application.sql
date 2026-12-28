-- Convert a reviewed website admission enquiry into the existing student,
-- guardian and student-document records in one controlled database transaction.

create or replace function public.convert_website_admission_application(
  p_institution_id uuid,
  p_enquiry_id uuid,
  p_student_id uuid,
  p_admission_no text,
  p_actor_id uuid,
  p_documents jsonb default '[]'::jsonb
)
returns table(student_id uuid, created boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_enquiry public.admission_enquiries%rowtype;
  v_details jsonb;
  v_student_id uuid;
  v_guardian_id uuid;
  v_guardian_name text;
  v_guardian_relationship text;
  v_guardian_phone text;
  v_guardian_email text;
  v_guardian_address text;
  v_guardian_occupation text;
  v_photo_path text;
  v_doc record;
begin
  if p_institution_id is null or p_enquiry_id is null or p_student_id is null or p_actor_id is null then
    raise exception using errcode = '22023', message = 'Required conversion identifiers are missing.';
  end if;

  if not exists (
    select 1
    from public.memberships m
    where m.institution_id = p_institution_id
      and m.user_id = p_actor_id
      and m.role in ('owner', 'admin')
      and m.status = 'active'
  ) then
    raise exception using errcode = '42501', message = 'Only an active college owner or administrator can convert an application.';
  end if;

  select *
    into v_enquiry
  from public.admission_enquiries
  where id = p_enquiry_id
    and institution_id = p_institution_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'Admission application was not found.';
  end if;

  if v_enquiry.status = 'converted' and v_enquiry.converted_student_id is not null then
    return query select v_enquiry.converted_student_id, false;
    return;
  end if;

  if v_enquiry.status = 'not_interested' then
    raise exception using errcode = '22023', message = 'A closed enquiry cannot be converted.';
  end if;

  if coalesce(v_enquiry.source, '') <> 'website' then
    raise exception using errcode = '22023', message = 'This conversion endpoint only accepts website applications.';
  end if;

  if nullif(btrim(coalesce(p_admission_no, '')), '') is null then
    raise exception using errcode = '22023', message = 'An admission number is required.';
  end if;

  if jsonb_typeof(coalesce(p_documents, '[]'::jsonb)) <> 'array' then
    raise exception using errcode = '22023', message = 'Invalid application document list.';
  end if;

  v_details := coalesce(v_enquiry.application_details, '{}'::jsonb);
  v_guardian_name := coalesce(
    nullif(btrim(v_enquiry.guardian_name), ''),
    nullif(btrim(v_details->>'father_name'), ''),
    'Parent / guardian'
  );
  v_guardian_relationship := nullif(btrim(coalesce(v_enquiry.guardian_relationship, '')), '');
  v_guardian_phone := nullif(btrim(coalesce(v_enquiry.guardian_phone, '')), '');
  v_guardian_email := nullif(lower(btrim(coalesce(v_enquiry.guardian_email, ''))), '');
  v_guardian_address := nullif(btrim(coalesce(v_details->>'address', '')), '');
  v_guardian_occupation := nullif(btrim(coalesce(v_details->>'guardian_occupation', '')), '');

  select x.storage_path
    into v_photo_path
  from jsonb_to_recordset(coalesce(p_documents, '[]'::jsonb))
       as x(document_type text, storage_path text)
  where x.document_type = 'photo'
  limit 1;

  insert into public.students (
    id,
    institution_id,
    campus_id,
    admission_no,
    full_name,
    email,
    class_name,
    guardian_name,
    guardian_email,
    date_of_birth,
    status,
    application_status,
    application_submitted_at,
    created_by,
    photo_path,
    father_name
  ) values (
    p_student_id,
    p_institution_id,
    v_enquiry.campus_id,
    btrim(p_admission_no),
    btrim(v_enquiry.student_name),
    nullif(lower(btrim(coalesce(v_details->>'student_email', v_enquiry.submitted_by_email, ''))), ''),
    btrim(v_enquiry.class_applied_for),
    v_guardian_name,
    v_guardian_email,
    v_enquiry.date_of_birth,
    'pending',
    'submitted',
    coalesce(v_enquiry.created_at, now()),
    p_actor_id,
    v_photo_path,
    nullif(btrim(coalesce(v_details->>'father_name', '')), '')
  );

  if v_guardian_name <> 'Parent / guardian' then
    select pg.id
      into v_guardian_id
    from public.parent_guardians pg
    where pg.institution_id = p_institution_id
      and lower(btrim(pg.full_name)) = lower(v_guardian_name)
      and (
        v_guardian_phone is null
        or regexp_replace(coalesce(pg.phone, ''), '[^0-9]', '', 'g')
           = regexp_replace(v_guardian_phone, '[^0-9]', '', 'g')
      )
    order by pg.created_at desc
    limit 1;

    if v_guardian_id is null then
      insert into public.parent_guardians (
        institution_id,
        full_name,
        relationship,
        phone,
        email,
        address,
        occupation
      ) values (
        p_institution_id,
        v_guardian_name,
        v_guardian_relationship,
        v_guardian_phone,
        v_guardian_email,
        v_guardian_address,
        v_guardian_occupation
      )
      returning id into v_guardian_id;
    end if;

    insert into public.guardian_students (
      guardian_id,
      student_id,
      institution_id,
      relationship
    ) values (
      v_guardian_id,
      p_student_id,
      p_institution_id,
      coalesce(v_guardian_relationship, 'guardian')
    )
    on conflict (guardian_id, student_id) do nothing;
  end if;

  for v_doc in
    select *
    from jsonb_to_recordset(coalesce(p_documents, '[]'::jsonb))
      as x(
        document_type text,
        title text,
        file_name text,
        storage_path text,
        mime_type text,
        file_size bigint
      )
  loop
    if nullif(btrim(coalesce(v_doc.storage_path, '')), '') is null
       or nullif(btrim(coalesce(v_doc.file_name, '')), '') is null
       or nullif(btrim(coalesce(v_doc.mime_type, '')), '') is null
       or coalesce(v_doc.file_size, 0) <= 0
       or coalesce(v_doc.file_size, 0) > 10485760 then
      raise exception using errcode = '22023', message = 'An application document has invalid metadata.';
    end if;

    if split_part(v_doc.storage_path, '/', 1) <> p_institution_id::text
       or split_part(v_doc.storage_path, '/', 2) <> p_student_id::text
       or array_length(string_to_array(v_doc.storage_path, '/'), 1) <> 3 then
      raise exception using errcode = '22023', message = 'An application document path is outside the student file folder.';
    end if;

    insert into public.student_documents (
      institution_id,
      student_id,
      campus_id,
      document_type,
      title,
      file_name,
      storage_path,
      mime_type,
      file_size,
      verification_status,
      visibility,
      uploaded_by
    ) values (
      p_institution_id,
      p_student_id,
      v_enquiry.campus_id,
      case
        when v_doc.document_type in ('birth_certificate','identity','previous_school','medical','residence','photo','consent','transfer','other')
          then v_doc.document_type
        else 'other'
      end,
      coalesce(nullif(btrim(v_doc.title), ''), 'Admission supporting document'),
      btrim(v_doc.file_name),
      btrim(v_doc.storage_path),
      btrim(v_doc.mime_type),
      v_doc.file_size,
      'pending',
      'staff_only',
      p_actor_id
    );
  end loop;

  update public.admission_enquiries
  set status = 'converted',
      converted_student_id = p_student_id,
      updated_at = now()
  where id = p_enquiry_id
    and institution_id = p_institution_id;

  return query select p_student_id, true;
end;
$$;

revoke all on function public.convert_website_admission_application(
  uuid, uuid, uuid, text, uuid, jsonb
) from public, anon, authenticated;
grant execute on function public.convert_website_admission_application(
  uuid, uuid, uuid, text, uuid, jsonb
) to service_role;
