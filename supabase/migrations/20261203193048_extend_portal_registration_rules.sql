-- Add configurable class/session eligibility and field requirements for GIDC portal registration.
alter table public.portal_registration_settings
  add column if not exists eligible_academic_sessions text[] not null default array[]::text[],
  add column if not exists eligible_classes text[] not null default array[]::text[],
  add column if not exists verification_method text not null default 'email';

alter table public.portal_registration_settings
  drop constraint if exists portal_registration_settings_verification_method_chk;

alter table public.portal_registration_settings
  add constraint portal_registration_settings_verification_method_chk
  check (verification_method in ('email'));

-- Email confirmation is the currently configured no-SMS-cost verification method.
-- Management approval and one-use college invitations remain mandatory server rules.
update public.portal_registration_settings
set require_invitation_code = true,
    require_management_approval = true,
    verification_method = 'email',
    updated_at = now();

