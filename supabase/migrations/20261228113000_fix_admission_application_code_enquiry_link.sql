alter table public.admission_application_codes
  drop constraint if exists admission_application_codes_used_enquiry_fk;

alter table public.admission_application_codes
  add constraint admission_application_codes_used_enquiry_fk
  foreign key (used_enquiry_id)
  references public.admission_enquiries(id)
  on delete set null;
