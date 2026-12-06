-- Prevent direct API/import writes from creating incomplete or internally inconsistent question-bank items.
-- This trigger performs validation only; it does not transform or fabricate source content.
create or replace function public.guard_question_bank_item_content()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_option jsonb;
  v_option_text text;
  v_options text[] := array[]::text[];
  v_answer text;
  v_has_true boolean := false;
  v_has_false boolean := false;
begin
  if nullif(pg_catalog.btrim(new.prompt),'') is null then
    raise exception 'A question must contain its actual prompt text.';
  end if;

  if pg_catalog.jsonb_typeof(new.options) is distinct from 'array' then
    raise exception 'Question options must be a JSON array.';
  end if;

  for v_option in
    select item
      from pg_catalog.jsonb_array_elements(new.options) as options(item)
  loop
    if pg_catalog.jsonb_typeof(v_option) is distinct from 'string' then
      raise exception 'Every answer option must be text.';
    end if;

    v_option_text := pg_catalog.btrim(v_option #>> '{}');
    if v_option_text = '' then
      raise exception 'Answer options cannot be blank.';
    end if;

    if pg_catalog.lower(v_option_text) = any(v_options) then
      raise exception 'Answer options cannot be duplicated.';
    end if;

    v_options := pg_catalog.array_append(v_options, pg_catalog.lower(v_option_text));
    if pg_catalog.lower(v_option_text) = 'true' then
      v_has_true := true;
    elsif pg_catalog.lower(v_option_text) = 'false' then
      v_has_false := true;
    end if;
  end loop;

  if new.question_type in ('multiple_choice','true_false','fill_blank') then
    if pg_catalog.jsonb_typeof(new.answer_key) is distinct from 'string' then
      raise exception 'This question type requires an explicit text answer key.';
    end if;

    v_answer := pg_catalog.lower(pg_catalog.btrim(new.answer_key #>> '{}'));
    if v_answer = '' then
      raise exception 'The answer key cannot be blank.';
    end if;
  else
    v_answer := null;
  end if;

  if new.question_type = 'multiple_choice' then
    if pg_catalog.cardinality(v_options) < 2 then
      raise exception 'A multiple-choice question requires at least two answer options.';
    end if;
    if not (v_answer = any(v_options)) then
      raise exception 'The multiple-choice answer key must match one of its answer options.';
    end if;
  elsif new.question_type = 'true_false' then
    if pg_catalog.cardinality(v_options) <> 2
       or not v_has_true
       or not v_has_false
       or not (v_answer in ('true','false')) then
      raise exception 'A true/false question must contain exactly True and False options and a matching answer key.';
    end if;
  elsif new.question_type = 'fill_blank' then
    if v_answer is null or v_answer = '' then
      raise exception 'A fill-in-the-blank question requires an explicit answer key.';
    end if;
  end if;

  return new;
end;
$function$;

revoke all on function public.guard_question_bank_item_content() from public, anon;

drop trigger if exists guard_question_bank_item_content on public.question_bank_items;
create trigger guard_question_bank_item_content
before insert or update of prompt, question_type, options, answer_key, marks, difficulty
on public.question_bank_items
for each row execute function public.guard_question_bank_item_content();

