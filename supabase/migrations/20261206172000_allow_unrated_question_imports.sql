-- Imported QTI items may not carry a difficulty classification.
-- Preserve that absence explicitly instead of inventing "medium".
alter table public.question_bank_items
  drop constraint if exists question_bank_items_difficulty_check;

alter table public.question_bank_items
  add constraint question_bank_items_difficulty_check
  check (difficulty = any (array['easy'::text,'medium'::text,'hard'::text,'unrated'::text]));

