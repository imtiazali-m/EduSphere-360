CREATE OR REPLACE FUNCTION public.portal_unlink_guardian_relationship(
  p_request_id uuid,
  p_actor_id uuid,
  p_notes text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_request public.portal_access_requests%rowtype;
  v_role text;
  v_deleted integer;
  v_remaining integer;
BEGIN
  IF p_request_id IS NULL OR p_actor_id IS NULL OR length(btrim(coalesce(p_notes, ''))) < 3 THEN
    RAISE EXCEPTION 'A valid request, reviewer and correction reason are required'
      USING errcode = '22023';
  END IF;

  SELECT m.role INTO v_role
  FROM public.memberships m
  WHERE m.user_id = p_actor_id
    AND m.status = 'active'
    AND m.role IN ('owner', 'admin')
    AND EXISTS (
      SELECT 1
      FROM public.portal_access_requests r
      WHERE r.id = p_request_id
        AND r.institution_id = m.institution_id
    )
  ORDER BY CASE WHEN m.role = 'owner' THEN 0 ELSE 1 END
  LIMIT 1;

  IF v_role IS NULL THEN
    RAISE EXCEPTION 'Only an active owner or administrator for this institution can correct guardian links'
      USING errcode = '42501';
  END IF;

  SELECT * INTO v_request
  FROM public.portal_access_requests r
  WHERE r.id = p_request_id
  FOR UPDATE;

  IF NOT FOUND
     OR v_request.request_type <> 'parent'
     OR v_request.request_status <> 'approved'
     OR v_request.auth_user_id IS NULL THEN
    RAISE EXCEPTION 'Only an approved guardian-to-student relationship can be corrected'
      USING errcode = '55000';
  END IF;

  DELETE FROM public.student_guardians
  WHERE institution_id = v_request.institution_id
    AND student_id = v_request.student_id
    AND parent_user_id = v_request.auth_user_id;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF v_deleted = 0 THEN
    RAISE EXCEPTION 'The approved guardian-to-student relationship no longer exists'
      USING errcode = 'P0002';
  END IF;

  IF v_request.guardian_id IS NOT NULL THEN
    DELETE FROM public.guardian_students
    WHERE institution_id = v_request.institution_id
      AND student_id = v_request.student_id
      AND guardian_id = v_request.guardian_id;
  END IF;

  SELECT count(*) INTO v_remaining
  FROM public.student_guardians sg
  WHERE sg.institution_id = v_request.institution_id
    AND sg.parent_user_id = v_request.auth_user_id;

  IF v_remaining = 0 THEN
    UPDATE public.memberships
    SET status = 'suspended'
    WHERE institution_id = v_request.institution_id
      AND user_id = v_request.auth_user_id
      AND role = 'parent'
      AND status IN ('active', 'invited');
  END IF;

  UPDATE public.portal_access_requests
  SET request_status = 'correction_requested',
      review_notes = btrim(p_notes),
      reviewed_by = p_actor_id,
      reviewed_at = now(),
      updated_at = now()
  WHERE id = v_request.id;

  INSERT INTO public.portal_access_audit_events
    (institution_id, actor_user_id, target_user_id, request_id, event_key, entity_type, entity_id, event_metadata)
  VALUES
    (v_request.institution_id, p_actor_id, v_request.auth_user_id, v_request.id,
     'portal_access.relationship_unlinked', 'portal_access_request', v_request.id,
     jsonb_build_object(
       'student_id', v_request.student_id,
       'guardian_id', v_request.guardian_id,
       'remaining_child_links', v_remaining,
       'notes', btrim(p_notes)
     ));

  RETURN jsonb_build_object(
    'success', true,
    'request_id', v_request.id,
    'request_status', 'correction_requested',
    'remaining_child_links', v_remaining,
    'membership_suspended', (v_remaining = 0)
  );
END;
$function$;

-- This elevated operation is callable only by the trusted Edge Function service role.
REVOKE ALL ON FUNCTION public.portal_unlink_guardian_relationship(uuid, uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.portal_unlink_guardian_relationship(uuid, uuid, text)
  TO service_role;
