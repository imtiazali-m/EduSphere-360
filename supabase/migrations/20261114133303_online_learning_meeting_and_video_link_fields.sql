alter table public.learning_courses
  add column if not exists meeting_provider text not null default 'none',
  add column if not exists meeting_url text,
  add column if not exists youtube_url text,
  add column if not exists resource_links jsonb not null default '[]'::jsonb;

alter table public.learning_courses drop constraint if exists learning_courses_meeting_provider_check;
alter table public.learning_courses add constraint learning_courses_meeting_provider_check
  check (meeting_provider in ('none','google_meet','zoom','other'));

alter table public.learning_courses drop constraint if exists learning_courses_resource_links_array_check;
alter table public.learning_courses add constraint learning_courses_resource_links_array_check
  check (jsonb_typeof(resource_links)='array');

alter table public.learning_courses drop constraint if exists learning_courses_meeting_url_length_check;
alter table public.learning_courses add constraint learning_courses_meeting_url_length_check
  check (meeting_url is null or char_length(meeting_url)<=1000);

alter table public.learning_courses drop constraint if exists learning_courses_youtube_url_length_check;
alter table public.learning_courses add constraint learning_courses_youtube_url_length_check
  check (youtube_url is null or char_length(youtube_url)<=1000);
