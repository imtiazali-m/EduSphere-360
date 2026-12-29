-- Create an online assessment and attach all selected questions in one transaction.
-- Caller RLS stays active through SECURITY INVOKER; tenant and teacher-class rules are rechecked here.
create or replace function public.create_online_assessment_with_questions(
  p_institution_id uuid,
  p_title text,
  p_instructions text,
  p_class_id uuid,
  p_subject_id uuid,
  p_academic_session_id uuid,
  p_rubric_id uuid,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_duration_minutes integer,
  p_pass_marks numeric,
  p_randomize_questions boolean,
  p_allow_review boolean,
  p_attempts_allowed integer,
  p_question_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_assessment_id uuid;
  v_class_name text;
  v_class_session_id uuid;
  v_subject_name text;
  v_rubric_class_id uuid;
  v_rubric_subject_id uuid;
  v_question_count integer;
  v_maximum_marks numeric;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required to create an online assessment.';
  end if;

  if not public.has_institution_role(
    p_institution_id,
    array['owner','admin','teacher','exam_officer']::text[]
  ) then
    raise exception 'Your institution role cannot create online assessments.';
  end if;

  if nullif(pg_catalog.btrim(p_title),'') is null
     or p_class_id is null
     or p_subject_id is null
     or p_starts_at is null
     or p_ends_at is null
     or p_duration_minutes is null
     or p_pass_marks is null
     or p_randomize_questions is null
     or p_allow_review is null
     or p_attempts_allowed is null then
    raise exception 'Complete the required assessment details before saving.';
  end if;

  if p_ends_at <= p_starts_at
     or p_starts_at < pg_catalog.now()
     or p_duration_minutes <= 0
     or p_ends_at < p_starts_at + (p_duration_minutes * interval '1 minute')
     or p_attempts_allowed < 1
     or p_attempts_allowed > 10 then
    raise exception 'The assessment window, duration or attempt limit is invalid.';
  end if;

  if p_question_ids is null
     or pg_catalog.cardinality(p_question_ids) < 1
     or pg_catalog.cardinality(p_question_ids) > 500
     or exists (select 1 from pg_catalog.unnest(p_question_ids) as ids(question_id) where question_id is null)
     or (
       select pg_catalog.count(distinct question_id)
         from pg_catalog.unnest(p_question_ids) as ids(question_id)
     ) <> pg_catalog.cardinality(p_question_ids) then
    raise exception 'Select between 1 and 500 unique published questions.';
  end if;

  select c.name, c.academic_session_id
    into v_class_name, v_class_session_id
    from public.classes as c
   where c.id = p_class_id
     and c.institution_id = p_institution_id
     and c.is_active
   for share;

  if not found then
    raise exception 'The selected class is not active in this institution.';
  end if;

  if v_class_session_id is not null
     and p_academic_session_id is distinct from v_class_session_id then
    raise exception 'The selected academic session does not match the class academic session.';
  end if;

  if public.has_institution_role(p_institution_id, 'teacher')
     and not public.has_institution_role(
       p_institution_id,
       array['owner','admin','exam_officer']::text[]
     )
     and not public.can_teach_class(p_institution_id,p_class_id) then
    raise exception 'Teachers can schedule online assessments only for classes assigned to them.';
  end if;

  select s.name
    into v_subject_name
    from public.subjects as s
   where s.id = p_subject_id
     and s.institution_id = p_institution_id
     and s.is_active
   for share;

  if not found then
    raise exception 'The selected subject is not active in this institution.';
  end if;

  if p_academic_session_id is not null
     and not exists (
       select 1
         from public.academic_sessions as s
        where s.id = p_academic_session_id
          and s.institution_id = p_institution_id
     ) then
    raise exception 'The selected academic session does not belong to this institution.';
  end if;

  if p_rubric_id is not null then
    select r.class_id, r.subject_id
      into v_rubric_class_id, v_rubric_subject_id
      from public.examination_assessment_rubrics as r
     where r.id = p_rubric_id
       and r.institution_id = p_institution_id;

    if not found then
      raise exception 'The selected rubric does not belong to this institution.';
    end if;

    if (v_rubric_class_id is not null and v_rubric_class_id <> p_class_id)
       or (v_rubric_subject_id is not null and v_rubric_subject_id <> p_subject_id) then
      raise exception 'The selected rubric is scoped to a different class or subject.';
    end if;
  end if;

  select pg_catalog.count(*)::integer, coalesce(pg_catalog.sum(q.marks),0)
    into v_question_count, v_maximum_marks
    from public.question_bank_items as q
   where q.id = any(p_question_ids)
     and q.institution_id = p_institution_id
     and q.status = 'published'
     and (q.class_id is null or q.class_id = p_class_id)
     and (q.subject_id is null or q.subject_id = p_subject_id);

  if v_question_count <> pg_catalog.cardinality(p_question_ids) then
    raise exception 'One or more selected questions are unavailable, unpublished, outside this institution, or assigned to another class or subject.';
  end if;

  if v_maximum_marks <= 0
     or p_pass_marks < 0
     or p_pass_marks > v_maximum_marks then
    raise exception 'The pass mark must be between zero and the selected question total (%).',
      v_maximum_marks;
  end if;

  insert into public.online_assessments (
    institution_id,
    title,
    instructions,
    class_id,
    class_name,
    subject_id,
    subject_name,
    academic_session_id,
    rubric_id,
    starts_at,
    ends_at,
    duration_minutes,
    maximum_marks,
    pass_marks,
    randomize_questions,
    allow_review,
    attempts_allowed,
    status,
    created_by
  ) values (
    p_institution_id,
    pg_catalog.btrim(p_title),
    nullif(pg_catalog.btrim(coalesce(p_instructions,'')),''),
    p_class_id,
    v_class_name,
    p_subject_id,
    v_subject_name,
    p_academic_session_id,
    p_rubric_id,
    p_starts_at,
    p_ends_at,
    p_duration_minutes,
    v_maximum_marks,
    p_pass_marks,
    p_randomize_questions,
    p_allow_review,
    p_attempts_allowed,
    'scheduled',
    auth.uid()
  )
  returning id into v_assessment_id;

  insert into public.online_assessment_questions (
    institution_id,
    assessment_id,
    question_id,
    sequence_no
  )
  select
    p_institution_id,
    v_assessment_id,
    selected.question_id,
    selected.sequence_no::integer
  from pg_catalog.unnest(p_question_ids) with ordinality
       as selected(question_id,sequence_no);

  return v_assessment_id;
end;
$function$;

revoke all on function public.create_online_assessment_with_questions(uuid,text,text,uuid,uuid,uuid,uuid,timestamptz,timestamptz,integer,numeric,boolean,boolean,integer,uuid[]) from public, anon;
grant execute on function public.create_online_assessment_with_questions(uuid,text,text,uuid,uuid,uuid,uuid,timestamptz,timestamptz,integer,numeric,boolean,boolean,integer,uuid[]) to authenticated;
comment on function public.create_online_assessment_with_questions(uuid,text,text,uuid,uuid,uuid,uuid,timestamptz,timestamptz,integer,numeric,boolean,boolean,integer,uuid[]) is
  'Atomically creates an online assessment and ordered question links after institution, class, subject, schedule, rubric, publication and teacher-assignment validation. SECURITY INVOKER preserves caller RLS.';

-- Foreign keys on the join table do not guarantee that the selected question belongs
-- to the same institution as its assessment. Enforce that boundary for every write,
-- including direct authenticated table writes outside the RPC.
create or replace function public.guard_online_assessment_question_scope()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_assessment public.online_assessments%rowtype;
  v_question public.question_bank_items%rowtype;
  v_manager boolean;
begin
  if auth.uid() is null then
    raise exception 'Authenticated user context is required to attach assessment questions.';
  end if;

  select a.*
    into v_assessment
    from public.online_assessments as a
   where a.id = new.assessment_id
   for share;

  if not found
     or v_assessment.institution_id is distinct from new.institution_id then
    raise exception 'The assessment and question link must belong to the same institution.';
  end if;

  v_manager := public.has_institution_role(
    new.institution_id,
    array['owner','admin','exam_officer']::text[]
  );

  if not v_manager then
    if not public.has_institution_role(new.institution_id,'teacher')
       or v_assessment.created_by is distinct from auth.uid()
       or not public.can_teach_class(new.institution_id,v_assessment.class_id) then
      raise exception 'Teachers may attach questions only to their own assessment for an assigned class.';
    end if;
  end if;

  select q.*
    into v_question
    from public.question_bank_items as q
   where q.id = new.question_id
   for share;

  if not found
     or v_question.institution_id is distinct from new.institution_id then
    raise exception 'The question and assessment must belong to the same institution.';
  end if;

  if v_question.status <> 'published' then
    raise exception 'Only published questions may be attached to an online assessment.';
  end if;

  if (v_question.class_id is not null and v_question.class_id <> v_assessment.class_id)
     or (v_question.subject_id is not null and v_question.subject_id <> v_assessment.subject_id) then
    raise exception 'The selected question is scoped to a different class or subject.';
  end if;

  if new.marks_override is not null and new.marks_override > v_question.marks then
    raise exception 'An assessment question mark override cannot exceed the question bank maximum.';
  end if;

  return new;
end;
$function$;

revoke all on function public.guard_online_assessment_question_scope() from public, anon;

drop trigger if exists guard_online_assessment_question_scope on public.online_assessment_questions;
create trigger guard_online_assessment_question_scope
before insert or update of institution_id, assessment_id, question_id
on public.online_assessment_questions
for each row execute function public.guard_online_assessment_question_scope();
