alter table public.student_admission_details
  drop constraint if exists student_admission_details_enquiry_fk;

alter table public.student_admission_details
  add constraint student_admission_details_enquiry_fk
  foreign key (admission_enquiry_id, institution_id)
  references public.admission_enquiries(id, institution_id)
  on delete restrict;
