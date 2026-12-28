# GIDC 360 — Live public index inventory

**Captured:** 4 December 2026
**Supabase project ID:** `osqhgsqrqhollxxtwrgy`
**Scope:** All indexes on the 174 application tables in the `public` schema. Supabase-managed schemas are excluded.

**Index count:** 686 (the live catalogue count). This file records the PostgreSQL index names and full `pg_indexes.indexdef` definitions. It is an inspection snapshot, not a migration script. Do not copy/replay definitions without comparing to the live catalogue and reviewing write cost/query plans.

## `public.academic_calendar_events`
- `academic_calendar_campus_fk_idx`: `CREATE INDEX academic_calendar_campus_fk_idx ON public.academic_calendar_events USING btree (campus_id, institution_id)`
- `academic_calendar_class_fk_idx`: `CREATE INDEX academic_calendar_class_fk_idx ON public.academic_calendar_events USING btree (class_id, institution_id)`
- `academic_calendar_created_by_idx`: `CREATE INDEX academic_calendar_created_by_idx ON public.academic_calendar_events USING btree (created_by)`
- `academic_calendar_date_idx`: `CREATE INDEX academic_calendar_date_idx ON public.academic_calendar_events USING btree (institution_id, start_date, end_date, status)`
- `academic_calendar_events_pkey`: `CREATE UNIQUE INDEX academic_calendar_events_pkey ON public.academic_calendar_events USING btree (id)`
- `academic_calendar_session_fk_idx`: `CREATE INDEX academic_calendar_session_fk_idx ON public.academic_calendar_events USING btree (academic_session_id, institution_id)`

## `public.academic_preferences`
- `academic_preferences_pkey`: `CREATE UNIQUE INDEX academic_preferences_pkey ON public.academic_preferences USING btree (institution_id)`
- `academic_preferences_updated_by_idx`: `CREATE INDEX academic_preferences_updated_by_idx ON public.academic_preferences USING btree (updated_by)`

## `public.academic_sessions`
- `academic_sessions_campus_scope_idx`: `CREATE INDEX academic_sessions_campus_scope_idx ON public.academic_sessions USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `academic_sessions_id_institution_uq`: `CREATE UNIQUE INDEX academic_sessions_id_institution_uq ON public.academic_sessions USING btree (id, institution_id)`
- `academic_sessions_institution_code_compat_uidx`: `CREATE UNIQUE INDEX academic_sessions_institution_code_compat_uidx ON public.academic_sessions USING btree (institution_id, code) WHERE (code IS NOT NULL)`
- `academic_sessions_institution_id_session_name_key`: `CREATE UNIQUE INDEX academic_sessions_institution_id_session_name_key ON public.academic_sessions USING btree (institution_id, session_name)`
- `academic_sessions_institution_idx`: `CREATE INDEX academic_sessions_institution_idx ON public.academic_sessions USING btree (institution_id, start_date DESC)`
- `academic_sessions_pkey`: `CREATE UNIQUE INDEX academic_sessions_pkey ON public.academic_sessions USING btree (id)`

## `public.academic_terms`
- `academic_terms_created_by_idx`: `CREATE INDEX academic_terms_created_by_idx ON public.academic_terms USING btree (created_by)`
- `academic_terms_one_current_uidx`: `CREATE UNIQUE INDEX academic_terms_one_current_uidx ON public.academic_terms USING btree (institution_id, academic_session_id) WHERE is_current`
- `academic_terms_pkey`: `CREATE UNIQUE INDEX academic_terms_pkey ON public.academic_terms USING btree (id)`
- `academic_terms_session_fk_idx`: `CREATE INDEX academic_terms_session_fk_idx ON public.academic_terms USING btree (academic_session_id, institution_id)`
- `academic_terms_session_order_uidx`: `CREATE UNIQUE INDEX academic_terms_session_order_uidx ON public.academic_terms USING btree (institution_id, academic_session_id, term_order)`

## `public.admission_enquiries`
- `admission_enquiries_follow_up_idx`: `CREATE INDEX admission_enquiries_follow_up_idx ON public.admission_enquiries USING btree (institution_id, follow_up_date) WHERE (status <> ALL (ARRAY['converted'::text, 'not_interested'::text]))`
- `admission_enquiries_id_institution_uq`: `CREATE UNIQUE INDEX admission_enquiries_id_institution_uq ON public.admission_enquiries USING btree (id, institution_id)`
- `admission_enquiries_institution_enquiry_no_uq`: `CREATE UNIQUE INDEX admission_enquiries_institution_enquiry_no_uq ON public.admission_enquiries USING btree (institution_id, enquiry_no)`
- `admission_enquiries_institution_status_idx`: `CREATE INDEX admission_enquiries_institution_status_idx ON public.admission_enquiries USING btree (institution_id, status, created_at DESC)`
- `admission_enquiries_pkey`: `CREATE UNIQUE INDEX admission_enquiries_pkey ON public.admission_enquiries USING btree (id)`

## `public.alumni_records`
- `alumni_records_graduation_idx`: `CREATE INDEX alumni_records_graduation_idx ON public.alumni_records USING btree (institution_id, graduation_date DESC)`
- `alumni_records_pkey`: `CREATE UNIQUE INDEX alumni_records_pkey ON public.alumni_records USING btree (id)`
- `alumni_records_student_uq`: `CREATE UNIQUE INDEX alumni_records_student_uq ON public.alumni_records USING btree (institution_id, student_id)`

## `public.announcement_reads`
- `announcement_reads_announcement_idx`: `CREATE INDEX announcement_reads_announcement_idx ON public.announcement_reads USING btree (announcement_id)`
- `announcement_reads_institution_user_read_idx`: `CREATE INDEX announcement_reads_institution_user_read_idx ON public.announcement_reads USING btree (institution_id, user_id, read_at DESC)`
- `announcement_reads_pkey`: `CREATE UNIQUE INDEX announcement_reads_pkey ON public.announcement_reads USING btree (announcement_id, user_id)`
- `announcement_reads_user_id_idx`: `CREATE INDEX announcement_reads_user_id_idx ON public.announcement_reads USING btree (user_id)`

## `public.announcements`
- `announcements_campus_scope_idx`: `CREATE INDEX announcements_campus_scope_idx ON public.announcements USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `announcements_pkey`: `CREATE UNIQUE INDEX announcements_pkey ON public.announcements USING btree (id)`
- `announcements_public_feed_idx`: `CREATE INDEX announcements_public_feed_idx ON public.announcements USING btree (institution_id, created_at DESC) WHERE (is_public = true)`

## `public.assessment_paper_items`
- `assessment_paper_items_pkey`: `CREATE UNIQUE INDEX assessment_paper_items_pkey ON public.assessment_paper_items USING btree (id)`
- `assessment_paper_items_question_idx`: `CREATE INDEX assessment_paper_items_question_idx ON public.assessment_paper_items USING btree (institution_id, question_id)`
- `assessment_paper_items_question_uq`: `CREATE UNIQUE INDEX assessment_paper_items_question_uq ON public.assessment_paper_items USING btree (paper_id, question_id)`
- `assessment_paper_items_sequence_uq`: `CREATE UNIQUE INDEX assessment_paper_items_sequence_uq ON public.assessment_paper_items USING btree (paper_id, sequence_no)`

## `public.assessment_papers`
- `assessment_papers_code_uq`: `CREATE UNIQUE INDEX assessment_papers_code_uq ON public.assessment_papers USING btree (institution_id, paper_code)`
- `assessment_papers_id_institution_uq`: `CREATE UNIQUE INDEX assessment_papers_id_institution_uq ON public.assessment_papers USING btree (id, institution_id)`
- `assessment_papers_pkey`: `CREATE UNIQUE INDEX assessment_papers_pkey ON public.assessment_papers USING btree (id)`
- `assessment_papers_status_idx`: `CREATE INDEX assessment_papers_status_idx ON public.assessment_papers USING btree (institution_id, status, created_at DESC)`

## `public.assignment_submissions`
- `assignment_submissions_assignment_id_student_id_key`: `CREATE UNIQUE INDEX assignment_submissions_assignment_id_student_id_key ON public.assignment_submissions USING btree (assignment_id, student_id)`
- `assignment_submissions_assignment_idx`: `CREATE INDEX assignment_submissions_assignment_idx ON public.assignment_submissions USING btree (assignment_id, submitted_at DESC)`
- `assignment_submissions_campus_scope_idx`: `CREATE INDEX assignment_submissions_campus_scope_idx ON public.assignment_submissions USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `assignment_submissions_institution_idx`: `CREATE INDEX assignment_submissions_institution_idx ON public.assignment_submissions USING btree (institution_id, submitted_at DESC)`
- `assignment_submissions_pkey`: `CREATE UNIQUE INDEX assignment_submissions_pkey ON public.assignment_submissions USING btree (id)`
- `assignment_submissions_student_idx`: `CREATE INDEX assignment_submissions_student_idx ON public.assignment_submissions USING btree (student_id, submitted_at DESC)`
- `assignment_submissions_student_institution_activity_idx`: `CREATE INDEX assignment_submissions_student_institution_activity_idx ON public.assignment_submissions USING btree (student_id, institution_id, submitted_at DESC)`

## `public.assignments`
- `assignments_campus_scope_idx`: `CREATE INDEX assignments_campus_scope_idx ON public.assignments USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `assignments_class_rel_idx`: `CREATE INDEX assignments_class_rel_idx ON public.assignments USING btree (class_id, institution_id)`
- `assignments_institution_due_idx`: `CREATE INDEX assignments_institution_due_idx ON public.assignments USING btree (institution_id, due_date)`
- `assignments_pkey`: `CREATE UNIQUE INDEX assignments_pkey ON public.assignments USING btree (id)`
- `assignments_session_rel_idx`: `CREATE INDEX assignments_session_rel_idx ON public.assignments USING btree (academic_session_id, institution_id)`
- `assignments_subject_rel_idx`: `CREATE INDEX assignments_subject_rel_idx ON public.assignments USING btree (subject_id, institution_id)`
- `assignments_teacher_rel_idx`: `CREATE INDEX assignments_teacher_rel_idx ON public.assignments USING btree (teacher_id, institution_id)`

## `public.attendance`
- `attendance_campus_fk_idx`: `CREATE INDEX attendance_campus_fk_idx ON public.attendance USING btree (campus_id, institution_id)`
- `attendance_created_by_idx`: `CREATE INDEX attendance_created_by_idx ON public.attendance USING btree (created_by)`
- `attendance_institution_date_class_idx`: `CREATE INDEX attendance_institution_date_class_idx ON public.attendance USING btree (institution_id, attendance_date DESC, class_name)`
- `attendance_institution_date_idx`: `CREATE INDEX attendance_institution_date_idx ON public.attendance USING btree (institution_id, attendance_date DESC)`
- `attendance_pkey`: `CREATE UNIQUE INDEX attendance_pkey ON public.attendance USING btree (id)`
- `attendance_register_idx`: `CREATE INDEX attendance_register_idx ON public.attendance USING btree (institution_id, register_id) WHERE (register_id IS NOT NULL)`
- `attendance_registers_by_id_idx`: `CREATE INDEX attendance_registers_by_id_idx ON public.attendance USING btree (register_id)`
- `attendance_session_fk_idx`: `CREATE INDEX attendance_session_fk_idx ON public.attendance USING btree (academic_session_id, institution_id)`
- `attendance_student_institution_activity_idx`: `CREATE INDEX attendance_student_institution_activity_idx ON public.attendance USING btree (student_id, institution_id, attendance_date DESC)`
- `attendance_unique_student_period_uq`: `CREATE UNIQUE INDEX attendance_unique_student_period_uq ON public.attendance USING btree (institution_id, student_id, attendance_date, period_label) WHERE (student_id IS NOT NULL)`

## `public.attendance_device_events`
- `attendance_device_event_uq`: `CREATE UNIQUE INDEX attendance_device_event_uq ON public.attendance_device_events USING btree (institution_id, source_id, external_event_id)`
- `attendance_device_events_pkey`: `CREATE UNIQUE INDEX attendance_device_events_pkey ON public.attendance_device_events USING btree (id)`
- `attendance_device_events_reviewed_idx`: `CREATE INDEX attendance_device_events_reviewed_idx ON public.attendance_device_events USING btree (institution_id, reviewed_at DESC) WHERE (reviewed_at IS NOT NULL)`
- `attendance_device_events_source_idx`: `CREATE INDEX attendance_device_events_source_idx ON public.attendance_device_events USING btree (source_id)`
- `attendance_device_events_student_fk_idx`: `CREATE INDEX attendance_device_events_student_fk_idx ON public.attendance_device_events USING btree (student_id, institution_id)`
- `attendance_device_events_teacher_fk_idx`: `CREATE INDEX attendance_device_events_teacher_fk_idx ON public.attendance_device_events USING btree (teacher_id, institution_id)`
- `attendance_device_queue_idx`: `CREATE INDEX attendance_device_queue_idx ON public.attendance_device_events USING btree (institution_id, processing_status, occurred_at)`

## `public.attendance_device_sources`
- `attendance_device_sources_created_by_idx`: `CREATE INDEX attendance_device_sources_created_by_idx ON public.attendance_device_sources USING btree (created_by)`
- `attendance_device_sources_pkey`: `CREATE UNIQUE INDEX attendance_device_sources_pkey ON public.attendance_device_sources USING btree (id)`

## `public.attendance_registers`
- `attendance_register_date_idx`: `CREATE INDEX attendance_register_date_idx ON public.attendance_registers USING btree (institution_id, attendance_date DESC, population)`
- `attendance_register_scope_uq`: `CREATE UNIQUE INDEX attendance_register_scope_uq ON public.attendance_registers USING btree (institution_id, population, COALESCE(class_name, ''::text), attendance_date, period_label, COALESCE(academic_session_id, '00000000-0000-0000-0000-000000000000'::uuid))`
- `attendance_registers_campus_fk_idx`: `CREATE INDEX attendance_registers_campus_fk_idx ON public.attendance_registers USING btree (campus_id, institution_id)`
- `attendance_registers_created_by_idx`: `CREATE INDEX attendance_registers_created_by_idx ON public.attendance_registers USING btree (created_by)`
- `attendance_registers_id_institution_uq`: `CREATE INDEX attendance_registers_id_institution_uq ON public.attendance_registers USING btree (id, institution_id)`
- `attendance_registers_pkey`: `CREATE UNIQUE INDEX attendance_registers_pkey ON public.attendance_registers USING btree (id)`
- `attendance_registers_published_by_idx`: `CREATE INDEX attendance_registers_published_by_idx ON public.attendance_registers USING btree (published_by)`
- `attendance_registers_session_fk_idx`: `CREATE INDEX attendance_registers_session_fk_idx ON public.attendance_registers USING btree (academic_session_id, institution_id)`

## `public.cafeteria_daily_availability`
- `cafeteria_daily_availability_date_idx`: `CREATE INDEX cafeteria_daily_availability_date_idx ON public.cafeteria_daily_availability USING btree (institution_id, availability_date, status)`
- `cafeteria_daily_availability_pkey`: `CREATE UNIQUE INDEX cafeteria_daily_availability_pkey ON public.cafeteria_daily_availability USING btree (id)`
- `cafeteria_daily_availability_unique`: `CREATE UNIQUE INDEX cafeteria_daily_availability_unique ON public.cafeteria_daily_availability USING btree (institution_id, menu_item_id, availability_date)`

## `public.cafeteria_meal_plans`
- `cafeteria_meal_plans_code_uq`: `CREATE UNIQUE INDEX cafeteria_meal_plans_code_uq ON public.cafeteria_meal_plans USING btree (institution_id, plan_code)`
- `cafeteria_meal_plans_id_institution_uq`: `CREATE UNIQUE INDEX cafeteria_meal_plans_id_institution_uq ON public.cafeteria_meal_plans USING btree (id, institution_id)`
- `cafeteria_meal_plans_pkey`: `CREATE UNIQUE INDEX cafeteria_meal_plans_pkey ON public.cafeteria_meal_plans USING btree (id)`

## `public.cafeteria_menu_items`
- `cafeteria_menu_items_code_uq`: `CREATE UNIQUE INDEX cafeteria_menu_items_code_uq ON public.cafeteria_menu_items USING btree (institution_id, menu_code)`
- `cafeteria_menu_items_id_institution_uq`: `CREATE UNIQUE INDEX cafeteria_menu_items_id_institution_uq ON public.cafeteria_menu_items USING btree (id, institution_id)`
- `cafeteria_menu_items_pkey`: `CREATE UNIQUE INDEX cafeteria_menu_items_pkey ON public.cafeteria_menu_items USING btree (id)`

## `public.cafeteria_sale_items`
- `cafeteria_sale_items_pkey`: `CREATE UNIQUE INDEX cafeteria_sale_items_pkey ON public.cafeteria_sale_items USING btree (id)`
- `cafeteria_sale_items_sale_idx`: `CREATE INDEX cafeteria_sale_items_sale_idx ON public.cafeteria_sale_items USING btree (institution_id, sale_id)`

## `public.cafeteria_sales`
- `cafeteria_sales_date_idx`: `CREATE INDEX cafeteria_sales_date_idx ON public.cafeteria_sales USING btree (institution_id, sale_at DESC)`
- `cafeteria_sales_id_institution_uq`: `CREATE UNIQUE INDEX cafeteria_sales_id_institution_uq ON public.cafeteria_sales USING btree (id, institution_id)`
- `cafeteria_sales_pkey`: `CREATE UNIQUE INDEX cafeteria_sales_pkey ON public.cafeteria_sales USING btree (id)`
- `cafeteria_sales_receipt_uq`: `CREATE UNIQUE INDEX cafeteria_sales_receipt_uq ON public.cafeteria_sales USING btree (institution_id, receipt_number)`

## `public.campuses`
- `campuses_code_institution_uq`: `CREATE UNIQUE INDEX campuses_code_institution_uq ON public.campuses USING btree (institution_id, lower(btrim(campus_code))) WHERE ((campus_code IS NOT NULL) AND (btrim(campus_code) <> ''::text))`
- `campuses_created_by_idx`: `CREATE INDEX campuses_created_by_idx ON public.campuses USING btree (created_by)`
- `campuses_id_institution_uq`: `CREATE UNIQUE INDEX campuses_id_institution_uq ON public.campuses USING btree (id, institution_id)`
- `campuses_name_institution_uq`: `CREATE UNIQUE INDEX campuses_name_institution_uq ON public.campuses USING btree (institution_id, lower(btrim(name)))`
- `campuses_pkey`: `CREATE UNIQUE INDEX campuses_pkey ON public.campuses USING btree (id)`

## `public.class_coverage_assignments`
- `class_coverage_assigned_by_idx`: `CREATE INDEX class_coverage_assigned_by_idx ON public.class_coverage_assignments USING btree (assigned_by)`
- `class_coverage_assignments_pkey`: `CREATE UNIQUE INDEX class_coverage_assignments_pkey ON public.class_coverage_assignments USING btree (id)`
- `class_coverage_leave_fk_idx`: `CREATE INDEX class_coverage_leave_fk_idx ON public.class_coverage_assignments USING btree (leave_request_id, institution_id)`
- `class_coverage_original_teacher_fk_idx`: `CREATE INDEX class_coverage_original_teacher_fk_idx ON public.class_coverage_assignments USING btree (original_teacher_id, institution_id)`
- `class_coverage_period_uq`: `CREATE UNIQUE INDEX class_coverage_period_uq ON public.class_coverage_assignments USING btree (institution_id, timetable_entry_id, coverage_date, period_label)`
- `class_coverage_sub_teacher_fk_idx`: `CREATE INDEX class_coverage_sub_teacher_fk_idx ON public.class_coverage_assignments USING btree (substitute_teacher_id, institution_id)`
- `class_coverage_substitute_idx`: `CREATE INDEX class_coverage_substitute_idx ON public.class_coverage_assignments USING btree (institution_id, substitute_teacher_id, coverage_date)`
- `class_coverage_timetable_fk_idx`: `CREATE INDEX class_coverage_timetable_fk_idx ON public.class_coverage_assignments USING btree (timetable_entry_id, institution_id)`

## `public.class_teacher_assignments`
- `class_teacher_assignments_pkey`: `CREATE UNIQUE INDEX class_teacher_assignments_pkey ON public.class_teacher_assignments USING btree (id)`
- `class_teacher_class_fk_idx`: `CREATE INDEX class_teacher_class_fk_idx ON public.class_teacher_assignments USING btree (class_id, institution_id)`
- `class_teacher_created_by_idx`: `CREATE INDEX class_teacher_created_by_idx ON public.class_teacher_assignments USING btree (created_by)`
- `class_teacher_primary_uidx`: `CREATE UNIQUE INDEX class_teacher_primary_uidx ON public.class_teacher_assignments USING btree (institution_id, class_id, academic_session_id) WHERE (is_primary AND (status = 'active'::text))`
- `class_teacher_session_fk_idx`: `CREATE INDEX class_teacher_session_fk_idx ON public.class_teacher_assignments USING btree (academic_session_id, institution_id)`
- `class_teacher_teacher_fk_idx`: `CREATE INDEX class_teacher_teacher_fk_idx ON public.class_teacher_assignments USING btree (teacher_id, institution_id)`
- `class_teacher_teacher_idx`: `CREATE INDEX class_teacher_teacher_idx ON public.class_teacher_assignments USING btree (institution_id, teacher_id, status)`

## `public.classes`
- `classes_campus_scope_idx`: `CREATE INDEX classes_campus_scope_idx ON public.classes USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `classes_id_institution_uq`: `CREATE UNIQUE INDEX classes_id_institution_uq ON public.classes USING btree (id, institution_id)`
- `classes_institution_id_code_key`: `CREATE UNIQUE INDEX classes_institution_id_code_key ON public.classes USING btree (institution_id, code)`
- `classes_institution_idx`: `CREATE INDEX classes_institution_idx ON public.classes USING btree (institution_id)`
- `classes_pkey`: `CREATE UNIQUE INDEX classes_pkey ON public.classes USING btree (id)`

## `public.classroom_activities`
- `classroom_activities_class_date_idx`: `CREATE INDEX classroom_activities_class_date_idx ON public.classroom_activities USING btree (institution_id, class_id, activity_date DESC)`
- `classroom_activities_class_fk_idx`: `CREATE INDEX classroom_activities_class_fk_idx ON public.classroom_activities USING btree (class_id, institution_id)`
- `classroom_activities_created_by_idx`: `CREATE INDEX classroom_activities_created_by_idx ON public.classroom_activities USING btree (created_by)`
- `classroom_activities_id_institution_id_key`: `CREATE UNIQUE INDEX classroom_activities_id_institution_id_key ON public.classroom_activities USING btree (id, institution_id)`
- `classroom_activities_pkey`: `CREATE UNIQUE INDEX classroom_activities_pkey ON public.classroom_activities USING btree (id)`
- `classroom_activities_session_fk_idx`: `CREATE INDEX classroom_activities_session_fk_idx ON public.classroom_activities USING btree (academic_session_id, institution_id)`
- `classroom_activities_subject_fk_idx`: `CREATE INDEX classroom_activities_subject_fk_idx ON public.classroom_activities USING btree (subject_id, institution_id)`
- `classroom_activities_teacher_fk_idx`: `CREATE INDEX classroom_activities_teacher_fk_idx ON public.classroom_activities USING btree (teacher_id, institution_id)`

## `public.classroom_activity_participants`
- `classroom_activity_participants_activity_id_student_id_key`: `CREATE UNIQUE INDEX classroom_activity_participants_activity_id_student_id_key ON public.classroom_activity_participants USING btree (activity_id, student_id)`
- `classroom_activity_participants_pkey`: `CREATE UNIQUE INDEX classroom_activity_participants_pkey ON public.classroom_activity_participants USING btree (id)`
- `classroom_participant_student_idx`: `CREATE INDEX classroom_participant_student_idx ON public.classroom_activity_participants USING btree (institution_id, student_id)`
- `classroom_participants_activity_fk_idx`: `CREATE INDEX classroom_participants_activity_fk_idx ON public.classroom_activity_participants USING btree (activity_id, institution_id)`
- `classroom_participants_recorded_by_idx`: `CREATE INDEX classroom_participants_recorded_by_idx ON public.classroom_activity_participants USING btree (recorded_by)`
- `classroom_participants_student_fk_idx`: `CREATE INDEX classroom_participants_student_fk_idx ON public.classroom_activity_participants USING btree (student_id, institution_id)`

## `public.curriculum_units`
- `curriculum_units_class_idx`: `CREATE INDEX curriculum_units_class_idx ON public.curriculum_units USING btree (institution_id, class_id, academic_session_id, sequence_no)`
- `curriculum_units_code_uq`: `CREATE UNIQUE INDEX curriculum_units_code_uq ON public.curriculum_units USING btree (institution_id, unit_code, class_id, academic_session_id)`
- `curriculum_units_id_institution_unique`: `CREATE UNIQUE INDEX curriculum_units_id_institution_unique ON public.curriculum_units USING btree (id, institution_id)`
- `curriculum_units_pkey`: `CREATE UNIQUE INDEX curriculum_units_pkey ON public.curriculum_units USING btree (id)`
- `curriculum_units_subject_idx`: `CREATE INDEX curriculum_units_subject_idx ON public.curriculum_units USING btree (institution_id, subject_id, status)`

## `public.data_transfer_jobs`
- `data_transfer_history_idx`: `CREATE INDEX data_transfer_history_idx ON public.data_transfer_jobs USING btree (institution_id, job_type, created_at DESC)`
- `data_transfer_jobs_pkey`: `CREATE UNIQUE INDEX data_transfer_jobs_pkey ON public.data_transfer_jobs USING btree (id)`
- `data_transfer_jobs_requested_by_idx`: `CREATE INDEX data_transfer_jobs_requested_by_idx ON public.data_transfer_jobs USING btree (requested_by)`

## `public.departments`
- `departments_campus_scope_idx`: `CREATE INDEX departments_campus_scope_idx ON public.departments USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `departments_id_institution_uq`: `CREATE UNIQUE INDEX departments_id_institution_uq ON public.departments USING btree (id, institution_id)`
- `departments_institution_code_compat_uidx`: `CREATE UNIQUE INDEX departments_institution_code_compat_uidx ON public.departments USING btree (institution_id, code) WHERE (code IS NOT NULL)`
- `departments_institution_id_department_code_key`: `CREATE UNIQUE INDEX departments_institution_id_department_code_key ON public.departments USING btree (institution_id, department_code)`
- `departments_institution_idx`: `CREATE INDEX departments_institution_idx ON public.departments USING btree (institution_id)`
- `departments_pkey`: `CREATE UNIQUE INDEX departments_pkey ON public.departments USING btree (id)`

## `public.designations`
- `designations_campus_scope_idx`: `CREATE INDEX designations_campus_scope_idx ON public.designations USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `designations_code_institution_uq`: `CREATE UNIQUE INDEX designations_code_institution_uq ON public.designations USING btree (institution_id, lower(btrim(code))) WHERE ((code IS NOT NULL) AND (btrim(code) <> ''::text))`
- `designations_id_institution_uq`: `CREATE UNIQUE INDEX designations_id_institution_uq ON public.designations USING btree (id, institution_id)`
- `designations_name_institution_uq`: `CREATE UNIQUE INDEX designations_name_institution_uq ON public.designations USING btree (institution_id, lower(btrim(name)))`
- `designations_pkey`: `CREATE UNIQUE INDEX designations_pkey ON public.designations USING btree (id)`

## `public.employee_appraisals`
- `employee_appraisals_employee_period_idx`: `CREATE INDEX employee_appraisals_employee_period_idx ON public.employee_appraisals USING btree (institution_id, teacher_id, review_period_end DESC)`
- `employee_appraisals_pkey`: `CREATE UNIQUE INDEX employee_appraisals_pkey ON public.employee_appraisals USING btree (id)`

## `public.employee_attendance`
- `employee_attendance_campus_scope_idx`: `CREATE INDEX employee_attendance_campus_scope_idx ON public.employee_attendance USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `employee_attendance_date_idx`: `CREATE INDEX employee_attendance_date_idx ON public.employee_attendance USING btree (institution_id, attendance_date DESC)`
- `employee_attendance_institution_date_idx`: `CREATE INDEX employee_attendance_institution_date_idx ON public.employee_attendance USING btree (institution_id, attendance_date DESC, teacher_id)`
- `employee_attendance_pkey`: `CREATE UNIQUE INDEX employee_attendance_pkey ON public.employee_attendance USING btree (id)`
- `employee_attendance_register_idx`: `CREATE INDEX employee_attendance_register_idx ON public.employee_attendance USING btree (register_id)`
- `employee_attendance_unique_day`: `CREATE UNIQUE INDEX employee_attendance_unique_day ON public.employee_attendance USING btree (institution_id, teacher_id, attendance_date)`

## `public.employee_contracts`
- `employee_contracts_employee_dates_idx`: `CREATE INDEX employee_contracts_employee_dates_idx ON public.employee_contracts USING btree (institution_id, teacher_id, start_date DESC)`
- `employee_contracts_id_institution_uq`: `CREATE UNIQUE INDEX employee_contracts_id_institution_uq ON public.employee_contracts USING btree (id, institution_id)`
- `employee_contracts_institution_number_uq`: `CREATE UNIQUE INDEX employee_contracts_institution_number_uq ON public.employee_contracts USING btree (institution_id, contract_no)`
- `employee_contracts_one_active_idx`: `CREATE UNIQUE INDEX employee_contracts_one_active_idx ON public.employee_contracts USING btree (institution_id, teacher_id) WHERE (status = 'active'::text)`
- `employee_contracts_pkey`: `CREATE UNIQUE INDEX employee_contracts_pkey ON public.employee_contracts USING btree (id)`

## `public.employee_history`
- `employee_history_campus_scope_idx`: `CREATE INDEX employee_history_campus_scope_idx ON public.employee_history USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `employee_history_pkey`: `CREATE UNIQUE INDEX employee_history_pkey ON public.employee_history USING btree (id)`
- `employee_history_teacher_idx`: `CREATE INDEX employee_history_teacher_idx ON public.employee_history USING btree (institution_id, teacher_id, created_at DESC)`

## `public.employee_leave_requests`
- `employee_leave_institution_dates_idx`: `CREATE INDEX employee_leave_institution_dates_idx ON public.employee_leave_requests USING btree (institution_id, start_date DESC, status)`
- `employee_leave_requests_campus_scope_idx`: `CREATE INDEX employee_leave_requests_campus_scope_idx ON public.employee_leave_requests USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `employee_leave_requests_id_institution_uq`: `CREATE UNIQUE INDEX employee_leave_requests_id_institution_uq ON public.employee_leave_requests USING btree (id, institution_id)`
- `employee_leave_requests_pkey`: `CREATE UNIQUE INDEX employee_leave_requests_pkey ON public.employee_leave_requests USING btree (id)`
- `employee_leave_teacher_status_idx`: `CREATE INDEX employee_leave_teacher_status_idx ON public.employee_leave_requests USING btree (institution_id, teacher_id, status, start_date)`

## `public.employee_qualifications`
- `employee_qualifications_employee_idx`: `CREATE INDEX employee_qualifications_employee_idx ON public.employee_qualifications USING btree (institution_id, teacher_id, date_awarded DESC)`
- `employee_qualifications_pkey`: `CREATE UNIQUE INDEX employee_qualifications_pkey ON public.employee_qualifications USING btree (id)`

## `public.employee_salary_components`
- `employee_salary_components_pkey`: `CREATE UNIQUE INDEX employee_salary_components_pkey ON public.employee_salary_components USING btree (id)`
- `employee_salary_components_profile_idx`: `CREATE INDEX employee_salary_components_profile_idx ON public.employee_salary_components USING btree (institution_id, salary_profile_id, status)`

## `public.employee_salary_profiles`
- `employee_salary_profiles_effective_idx`: `CREATE INDEX employee_salary_profiles_effective_idx ON public.employee_salary_profiles USING btree (institution_id, effective_from, effective_to, status)`
- `employee_salary_profiles_id_institution_uq`: `CREATE UNIQUE INDEX employee_salary_profiles_id_institution_uq ON public.employee_salary_profiles USING btree (id, institution_id)`
- `employee_salary_profiles_one_active_uq`: `CREATE UNIQUE INDEX employee_salary_profiles_one_active_uq ON public.employee_salary_profiles USING btree (institution_id, teacher_id) WHERE (status = 'active'::text)`
- `employee_salary_profiles_pkey`: `CREATE UNIQUE INDEX employee_salary_profiles_pkey ON public.employee_salary_profiles USING btree (id)`

## `public.employee_shifts`
- `employee_shifts_name_unique`: `CREATE UNIQUE INDEX employee_shifts_name_unique ON public.employee_shifts USING btree (institution_id, name)`
- `employee_shifts_pkey`: `CREATE UNIQUE INDEX employee_shifts_pkey ON public.employee_shifts USING btree (id)`

## `public.exam_results`
- `exam_results_campus_scope_idx`: `CREATE INDEX exam_results_campus_scope_idx ON public.exam_results USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `exam_results_exam_student_idx`: `CREATE INDEX exam_results_exam_student_idx ON public.exam_results USING btree (exam_id, student_id)`
- `exam_results_institution_approval_idx`: `CREATE INDEX exam_results_institution_approval_idx ON public.exam_results USING btree (institution_id, approval_status, exam_id)`
- `exam_results_institution_exam_student_idx`: `CREATE INDEX exam_results_institution_exam_student_idx ON public.exam_results USING btree (institution_id, exam_id, student_id)`
- `exam_results_one_student_per_exam_compat_uidx`: `CREATE UNIQUE INDEX exam_results_one_student_per_exam_compat_uidx ON public.exam_results USING btree (institution_id, exam_id, student_id) WHERE (exam_id IS NOT NULL)`
- `exam_results_pkey`: `CREATE UNIQUE INDEX exam_results_pkey ON public.exam_results USING btree (id)`
- `exam_results_student_institution_activity_idx`: `CREATE INDEX exam_results_student_institution_activity_idx ON public.exam_results USING btree (student_id, institution_id, created_at DESC)`
- `exam_results_student_visibility_idx`: `CREATE INDEX exam_results_student_visibility_idx ON public.exam_results USING btree (institution_id, student_id, result_status)`

## `public.examination_assessment_rubrics`
- `examination_assessment_rubrics_class_idx`: `CREATE INDEX examination_assessment_rubrics_class_idx ON public.examination_assessment_rubrics USING btree (class_id)`
- `examination_assessment_rubrics_institution_idx`: `CREATE INDEX examination_assessment_rubrics_institution_idx ON public.examination_assessment_rubrics USING btree (institution_id, created_at DESC)`
- `examination_assessment_rubrics_pkey`: `CREATE UNIQUE INDEX examination_assessment_rubrics_pkey ON public.examination_assessment_rubrics USING btree (id)`
- `examination_assessment_rubrics_subject_idx`: `CREATE INDEX examination_assessment_rubrics_subject_idx ON public.examination_assessment_rubrics USING btree (subject_id)`

## `public.examination_assessment_weights`
- `examination_assessment_weights_class_fk_idx`: `CREATE INDEX examination_assessment_weights_class_fk_idx ON public.examination_assessment_weights USING btree (class_id)`
- `examination_assessment_weights_created_by_fk_idx`: `CREATE INDEX examination_assessment_weights_created_by_fk_idx ON public.examination_assessment_weights USING btree (created_by)`
- `examination_assessment_weights_pkey`: `CREATE UNIQUE INDEX examination_assessment_weights_pkey ON public.examination_assessment_weights USING btree (id)`
- `examination_assessment_weights_session_fk_idx`: `CREATE INDEX examination_assessment_weights_session_fk_idx ON public.examination_assessment_weights USING btree (academic_session_id)`
- `examination_assessment_weights_subject_fk_idx`: `CREATE INDEX examination_assessment_weights_subject_fk_idx ON public.examination_assessment_weights USING btree (subject_id)`

## `public.examination_grade_bands`
- `examination_grade_bands_created_by_fk_idx`: `CREATE INDEX examination_grade_bands_created_by_fk_idx ON public.examination_grade_bands USING btree (created_by)`
- `examination_grade_bands_pkey`: `CREATE UNIQUE INDEX examination_grade_bands_pkey ON public.examination_grade_bands USING btree (id)`
- `examination_grade_bands_unique`: `CREATE UNIQUE INDEX examination_grade_bands_unique ON public.examination_grade_bands USING btree (institution_id, grade_label)`

## `public.examination_mark_history`
- `examination_mark_history_actor_fk_idx`: `CREATE INDEX examination_mark_history_actor_fk_idx ON public.examination_mark_history USING btree (actor_id)`
- `examination_mark_history_pkey`: `CREATE UNIQUE INDEX examination_mark_history_pkey ON public.examination_mark_history USING btree (id)`
- `examination_mark_history_result_idx`: `CREATE INDEX examination_mark_history_result_idx ON public.examination_mark_history USING btree (institution_id, exam_result_id, created_at DESC)`

## `public.examination_recheck_requests`
- `examination_recheck_requests_institution_status_idx`: `CREATE INDEX examination_recheck_requests_institution_status_idx ON public.examination_recheck_requests USING btree (institution_id, status, created_at DESC)`
- `examination_recheck_requests_pkey`: `CREATE UNIQUE INDEX examination_recheck_requests_pkey ON public.examination_recheck_requests USING btree (id)`
- `examination_recheck_requests_requested_by_fk_idx`: `CREATE INDEX examination_recheck_requests_requested_by_fk_idx ON public.examination_recheck_requests USING btree (requested_by)`
- `examination_recheck_requests_result_fk_idx`: `CREATE INDEX examination_recheck_requests_result_fk_idx ON public.examination_recheck_requests USING btree (exam_result_id)`
- `examination_recheck_requests_reviewed_by_fk_idx`: `CREATE INDEX examination_recheck_requests_reviewed_by_fk_idx ON public.examination_recheck_requests USING btree (reviewed_by)`
- `examination_recheck_requests_student_fk_idx`: `CREATE INDEX examination_recheck_requests_student_fk_idx ON public.examination_recheck_requests USING btree (student_id)`

## `public.exams`
- `exams_campus_scope_idx`: `CREATE INDEX exams_campus_scope_idx ON public.exams USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `exams_institution_class_date_idx`: `CREATE INDEX exams_institution_class_date_idx ON public.exams USING btree (institution_id, class_name, exam_date)`
- `exams_institution_date_idx`: `CREATE INDEX exams_institution_date_idx ON public.exams USING btree (institution_id, exam_date)`
- `exams_institution_program_date_idx`: `CREATE INDEX exams_institution_program_date_idx ON public.exams USING btree (institution_id, title, exam_date)`
- `exams_pkey`: `CREATE UNIQUE INDEX exams_pkey ON public.exams USING btree (id)`

## `public.facility_asset_lifecycle_events`
- `facility_asset_lifecycle_events_idx`: `CREATE INDEX facility_asset_lifecycle_events_idx ON public.facility_asset_lifecycle_events USING btree (institution_id, asset_id, event_date DESC)`
- `facility_asset_lifecycle_events_pkey`: `CREATE UNIQUE INDEX facility_asset_lifecycle_events_pkey ON public.facility_asset_lifecycle_events USING btree (id)`

## `public.facility_assets`
- `facility_assets_category_idx`: `CREATE INDEX facility_assets_category_idx ON public.facility_assets USING btree (institution_id, category, status)`
- `facility_assets_code_uq`: `CREATE UNIQUE INDEX facility_assets_code_uq ON public.facility_assets USING btree (institution_id, asset_code)`
- `facility_assets_id_institution_uq`: `CREATE UNIQUE INDEX facility_assets_id_institution_uq ON public.facility_assets USING btree (id, institution_id)`
- `facility_assets_pkey`: `CREATE UNIQUE INDEX facility_assets_pkey ON public.facility_assets USING btree (id)`

## `public.facility_maintenance_requests`
- `facility_maintenance_requester_idx`: `CREATE INDEX facility_maintenance_requester_idx ON public.facility_maintenance_requests USING btree (institution_id, requested_by, requested_at DESC)`
- `facility_maintenance_requests_pkey`: `CREATE UNIQUE INDEX facility_maintenance_requests_pkey ON public.facility_maintenance_requests USING btree (id)`
- `facility_maintenance_status_idx`: `CREATE INDEX facility_maintenance_status_idx ON public.facility_maintenance_requests USING btree (institution_id, status, priority, requested_at DESC)`

## `public.facility_room_reservations`
- `facility_room_reservations_pkey`: `CREATE UNIQUE INDEX facility_room_reservations_pkey ON public.facility_room_reservations USING btree (id)`
- `facility_room_reservations_requester_idx`: `CREATE INDEX facility_room_reservations_requester_idx ON public.facility_room_reservations USING btree (institution_id, requested_by, created_at DESC)`
- `facility_room_reservations_room_time_idx`: `CREATE INDEX facility_room_reservations_room_time_idx ON public.facility_room_reservations USING btree (institution_id, room_id, start_at, end_at)`

## `public.fee_audit_logs`
- `fee_audit_logs_campus_scope_idx`: `CREATE INDEX fee_audit_logs_campus_scope_idx ON public.fee_audit_logs USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_audit_logs_pkey`: `CREATE UNIQUE INDEX fee_audit_logs_pkey ON public.fee_audit_logs USING btree (id)`

## `public.fee_discount_applications`
- `fee_discount_applications_campus_scope_idx`: `CREATE INDEX fee_discount_applications_campus_scope_idx ON public.fee_discount_applications USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_discount_applications_pkey`: `CREATE UNIQUE INDEX fee_discount_applications_pkey ON public.fee_discount_applications USING btree (id)`

## `public.fee_discounts`
- `fee_discounts_campus_scope_idx`: `CREATE INDEX fee_discounts_campus_scope_idx ON public.fee_discounts USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_discounts_pkey`: `CREATE UNIQUE INDEX fee_discounts_pkey ON public.fee_discounts USING btree (id)`

## `public.fee_invoice_items`
- `fee_invoice_items_pkey`: `CREATE UNIQUE INDEX fee_invoice_items_pkey ON public.fee_invoice_items USING btree (id)`

## `public.fee_invoices`
- `fee_invoices_campus_scope_idx`: `CREATE INDEX fee_invoices_campus_scope_idx ON public.fee_invoices USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_invoices_due_date_idx`: `CREATE INDEX fee_invoices_due_date_idx ON public.fee_invoices USING btree (due_date)`
- `fee_invoices_institution_due_idx`: `CREATE INDEX fee_invoices_institution_due_idx ON public.fee_invoices USING btree (institution_id, due_date)`
- `fee_invoices_institution_idx`: `CREATE INDEX fee_invoices_institution_idx ON public.fee_invoices USING btree (institution_id)`
- `fee_invoices_institution_invoice_no_compat_uidx`: `CREATE UNIQUE INDEX fee_invoices_institution_invoice_no_compat_uidx ON public.fee_invoices USING btree (institution_id, invoice_no) WHERE (invoice_no IS NOT NULL)`
- `fee_invoices_pkey`: `CREATE UNIQUE INDEX fee_invoices_pkey ON public.fee_invoices USING btree (id)`

## `public.fee_late_fees`
- `fee_late_fees_campus_scope_idx`: `CREATE INDEX fee_late_fees_campus_scope_idx ON public.fee_late_fees USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_late_fees_pkey`: `CREATE UNIQUE INDEX fee_late_fees_pkey ON public.fee_late_fees USING btree (id)`

## `public.fee_payment_allocations`
- `fee_payment_allocations_pkey`: `CREATE UNIQUE INDEX fee_payment_allocations_pkey ON public.fee_payment_allocations USING btree (id)`

## `public.fee_payments`
- `fee_payments_campus_scope_idx`: `CREATE INDEX fee_payments_campus_scope_idx ON public.fee_payments USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_payments_date_idx`: `CREATE INDEX fee_payments_date_idx ON public.fee_payments USING btree (payment_date)`
- `fee_payments_institution_receipt_no_compat_uidx`: `CREATE UNIQUE INDEX fee_payments_institution_receipt_no_compat_uidx ON public.fee_payments USING btree (institution_id, receipt_no) WHERE (receipt_no IS NOT NULL)`
- `fee_payments_invoice_date_compat_idx`: `CREATE INDEX fee_payments_invoice_date_compat_idx ON public.fee_payments USING btree (invoice_id, payment_date DESC)`
- `fee_payments_invoice_idx`: `CREATE INDEX fee_payments_invoice_idx ON public.fee_payments USING btree (invoice_id)`
- `fee_payments_pkey`: `CREATE UNIQUE INDEX fee_payments_pkey ON public.fee_payments USING btree (id)`

## `public.fee_receipt_ledger`
- `fee_receipt_ledger_number_uq`: `CREATE UNIQUE INDEX fee_receipt_ledger_number_uq ON public.fee_receipt_ledger USING btree (institution_id, receipt_number)`
- `fee_receipt_ledger_payment_uq`: `CREATE UNIQUE INDEX fee_receipt_ledger_payment_uq ON public.fee_receipt_ledger USING btree (institution_id, payment_id)`
- `fee_receipt_ledger_pkey`: `CREATE UNIQUE INDEX fee_receipt_ledger_pkey ON public.fee_receipt_ledger USING btree (id)`

## `public.fee_receipt_sequences`
- `fee_receipt_sequences_pkey`: `CREATE UNIQUE INDEX fee_receipt_sequences_pkey ON public.fee_receipt_sequences USING btree (institution_id)`

## `public.fee_refunds`
- `fee_refunds_campus_scope_idx`: `CREATE INDEX fee_refunds_campus_scope_idx ON public.fee_refunds USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_refunds_pkey`: `CREATE UNIQUE INDEX fee_refunds_pkey ON public.fee_refunds USING btree (id)`

## `public.fee_structure_items`
- `fee_structure_items_pkey`: `CREATE UNIQUE INDEX fee_structure_items_pkey ON public.fee_structure_items USING btree (id)`

## `public.fee_structures`
- `fee_structures_campus_scope_idx`: `CREATE INDEX fee_structures_campus_scope_idx ON public.fee_structures USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `fee_structures_institution_idx`: `CREATE INDEX fee_structures_institution_idx ON public.fee_structures USING btree (institution_id)`
- `fee_structures_pkey`: `CREATE UNIQUE INDEX fee_structures_pkey ON public.fee_structures USING btree (id)`

## `public.finance_accounts`
- `finance_accounts_code_uq`: `CREATE UNIQUE INDEX finance_accounts_code_uq ON public.finance_accounts USING btree (institution_id, lower(btrim(account_code)))`
- `finance_accounts_id_institution_uq`: `CREATE UNIQUE INDEX finance_accounts_id_institution_uq ON public.finance_accounts USING btree (id, institution_id)`
- `finance_accounts_parent_idx`: `CREATE INDEX finance_accounts_parent_idx ON public.finance_accounts USING btree (institution_id, parent_account_id) WHERE (parent_account_id IS NOT NULL)`
- `finance_accounts_pkey`: `CREATE UNIQUE INDEX finance_accounts_pkey ON public.finance_accounts USING btree (id)`

## `public.finance_journal_lines`
- `finance_journal_lines_account_idx`: `CREATE INDEX finance_journal_lines_account_idx ON public.finance_journal_lines USING btree (institution_id, account_id)`
- `finance_journal_lines_journal_idx`: `CREATE INDEX finance_journal_lines_journal_idx ON public.finance_journal_lines USING btree (institution_id, journal_id)`
- `finance_journal_lines_pkey`: `CREATE UNIQUE INDEX finance_journal_lines_pkey ON public.finance_journal_lines USING btree (id)`

## `public.finance_journals`
- `finance_journals_date_idx`: `CREATE INDEX finance_journals_date_idx ON public.finance_journals USING btree (institution_id, journal_date DESC, status)`
- `finance_journals_id_institution_uq`: `CREATE UNIQUE INDEX finance_journals_id_institution_uq ON public.finance_journals USING btree (id, institution_id)`
- `finance_journals_number_uq`: `CREATE UNIQUE INDEX finance_journals_number_uq ON public.finance_journals USING btree (institution_id, lower(btrim(journal_no)))`
- `finance_journals_pkey`: `CREATE UNIQUE INDEX finance_journals_pkey ON public.finance_journals USING btree (id)`

## `public.goods_receipt_items`
- `goods_receipt_items_item_uq`: `CREATE UNIQUE INDEX goods_receipt_items_item_uq ON public.goods_receipt_items USING btree (receipt_id, purchase_order_item_id)`
- `goods_receipt_items_pkey`: `CREATE UNIQUE INDEX goods_receipt_items_pkey ON public.goods_receipt_items USING btree (id)`

## `public.goods_receipts`
- `goods_receipts_id_institution_uq`: `CREATE UNIQUE INDEX goods_receipts_id_institution_uq ON public.goods_receipts USING btree (id, institution_id)`
- `goods_receipts_number_uq`: `CREATE UNIQUE INDEX goods_receipts_number_uq ON public.goods_receipts USING btree (institution_id, receipt_number)`
- `goods_receipts_order_idx`: `CREATE INDEX goods_receipts_order_idx ON public.goods_receipts USING btree (institution_id, purchase_order_id, received_at DESC)`
- `goods_receipts_pkey`: `CREATE UNIQUE INDEX goods_receipts_pkey ON public.goods_receipts USING btree (id)`

## `public.google_classroom_connections`
- `google_classroom_connections_institution_id_key`: `CREATE UNIQUE INDEX google_classroom_connections_institution_id_key ON public.google_classroom_connections USING btree (institution_id)`
- `google_classroom_connections_institution_idx`: `CREATE INDEX google_classroom_connections_institution_idx ON public.google_classroom_connections USING btree (institution_id)`
- `google_classroom_connections_pkey`: `CREATE UNIQUE INDEX google_classroom_connections_pkey ON public.google_classroom_connections USING btree (id)`
- `google_classroom_connections_token_secret_id_key`: `CREATE UNIQUE INDEX google_classroom_connections_token_secret_id_key ON public.google_classroom_connections USING btree (token_secret_id)`

## `public.google_classroom_oauth_states`
- `google_classroom_oauth_states_expiry_idx`: `CREATE INDEX google_classroom_oauth_states_expiry_idx ON public.google_classroom_oauth_states USING btree (expires_at)`
- `google_classroom_oauth_states_pkey`: `CREATE UNIQUE INDEX google_classroom_oauth_states_pkey ON public.google_classroom_oauth_states USING btree (state_hash)`

## `public.guardian_students`
- `guardian_students_guardian_id_student_id_key`: `CREATE UNIQUE INDEX guardian_students_guardian_id_student_id_key ON public.guardian_students USING btree (guardian_id, student_id)`
- `guardian_students_guardian_institution_idx`: `CREATE INDEX guardian_students_guardian_institution_idx ON public.guardian_students USING btree (guardian_id, institution_id)`
- `guardian_students_institution_idx`: `CREATE INDEX guardian_students_institution_idx ON public.guardian_students USING btree (institution_id)`
- `guardian_students_pkey`: `CREATE UNIQUE INDEX guardian_students_pkey ON public.guardian_students USING btree (id)`
- `guardian_students_student_institution_idx`: `CREATE INDEX guardian_students_student_institution_idx ON public.guardian_students USING btree (student_id, institution_id)`
- `idx_guardian_students_guardian`: `CREATE INDEX idx_guardian_students_guardian ON public.guardian_students USING btree (guardian_id)`
- `idx_guardian_students_student`: `CREATE INDEX idx_guardian_students_student ON public.guardian_students USING btree (student_id)`

## `public.hostel_beds`
- `hostel_beds_code_uq`: `CREATE UNIQUE INDEX hostel_beds_code_uq ON public.hostel_beds USING btree (institution_id, room_id, bed_code)`
- `hostel_beds_id_institution_uq`: `CREATE UNIQUE INDEX hostel_beds_id_institution_uq ON public.hostel_beds USING btree (id, institution_id)`
- `hostel_beds_pkey`: `CREATE UNIQUE INDEX hostel_beds_pkey ON public.hostel_beds USING btree (id)`

## `public.hostel_buildings`
- `hostel_buildings_code_uq`: `CREATE UNIQUE INDEX hostel_buildings_code_uq ON public.hostel_buildings USING btree (institution_id, building_code)`
- `hostel_buildings_id_institution_uq`: `CREATE UNIQUE INDEX hostel_buildings_id_institution_uq ON public.hostel_buildings USING btree (id, institution_id)`
- `hostel_buildings_pkey`: `CREATE UNIQUE INDEX hostel_buildings_pkey ON public.hostel_buildings USING btree (id)`

## `public.hostel_fee_charges`
- `hostel_fee_charges_id_institution_uq`: `CREATE UNIQUE INDEX hostel_fee_charges_id_institution_uq ON public.hostel_fee_charges USING btree (id, institution_id)`
- `hostel_fee_charges_pkey`: `CREATE UNIQUE INDEX hostel_fee_charges_pkey ON public.hostel_fee_charges USING btree (id)`
- `hostel_fee_due_idx`: `CREATE INDEX hostel_fee_due_idx ON public.hostel_fee_charges USING btree (institution_id, due_date, status)`

## `public.hostel_fee_payments`
- `hostel_fee_payments_charge_idx`: `CREATE INDEX hostel_fee_payments_charge_idx ON public.hostel_fee_payments USING btree (institution_id, charge_id, received_at DESC)`
- `hostel_fee_payments_pkey`: `CREATE UNIQUE INDEX hostel_fee_payments_pkey ON public.hostel_fee_payments USING btree (id)`

## `public.hostel_guest_visits`
- `hostel_guest_badge_uq`: `CREATE UNIQUE INDEX hostel_guest_badge_uq ON public.hostel_guest_visits USING btree (institution_id, badge_number)`
- `hostel_guest_visits_pkey`: `CREATE UNIQUE INDEX hostel_guest_visits_pkey ON public.hostel_guest_visits USING btree (id)`

## `public.hostel_maintenance_requests`
- `hostel_maintenance_requests_pkey`: `CREATE UNIQUE INDEX hostel_maintenance_requests_pkey ON public.hostel_maintenance_requests USING btree (id)`
- `hostel_maintenance_status_idx`: `CREATE INDEX hostel_maintenance_status_idx ON public.hostel_maintenance_requests USING btree (institution_id, status, priority, created_at DESC)`

## `public.hostel_movements`
- `hostel_movements_pkey`: `CREATE UNIQUE INDEX hostel_movements_pkey ON public.hostel_movements USING btree (id)`
- `hostel_movements_timeline_idx`: `CREATE INDEX hostel_movements_timeline_idx ON public.hostel_movements USING btree (institution_id, resident_id, occurred_at DESC)`

## `public.hostel_residents`
- `hostel_one_active_residence_per_student`: `CREATE UNIQUE INDEX hostel_one_active_residence_per_student ON public.hostel_residents USING btree (institution_id, student_id) WHERE (status = 'active'::text)`
- `hostel_residents_bed_idx`: `CREATE INDEX hostel_residents_bed_idx ON public.hostel_residents USING btree (institution_id, bed_id, status)`
- `hostel_residents_id_institution_uq`: `CREATE UNIQUE INDEX hostel_residents_id_institution_uq ON public.hostel_residents USING btree (id, institution_id)`
- `hostel_residents_pkey`: `CREATE UNIQUE INDEX hostel_residents_pkey ON public.hostel_residents USING btree (id)`

## `public.hostel_rooms`
- `hostel_rooms_id_institution_uq`: `CREATE UNIQUE INDEX hostel_rooms_id_institution_uq ON public.hostel_rooms USING btree (id, institution_id)`
- `hostel_rooms_number_uq`: `CREATE UNIQUE INDEX hostel_rooms_number_uq ON public.hostel_rooms USING btree (institution_id, building_id, room_number)`
- `hostel_rooms_pkey`: `CREATE UNIQUE INDEX hostel_rooms_pkey ON public.hostel_rooms USING btree (id)`

## `public.hr_candidates`
- `hr_candidates_email_idx`: `CREATE INDEX hr_candidates_email_idx ON public.hr_candidates USING btree (institution_id, lower(email))`
- `hr_candidates_id_institution_uq`: `CREATE UNIQUE INDEX hr_candidates_id_institution_uq ON public.hr_candidates USING btree (id, institution_id)`
- `hr_candidates_institution_stage_idx`: `CREATE INDEX hr_candidates_institution_stage_idx ON public.hr_candidates USING btree (institution_id, stage, application_date DESC)`
- `hr_candidates_pkey`: `CREATE UNIQUE INDEX hr_candidates_pkey ON public.hr_candidates USING btree (id)`

## `public.hr_interviews`
- `hr_interviews_candidate_date_idx`: `CREATE INDEX hr_interviews_candidate_date_idx ON public.hr_interviews USING btree (institution_id, candidate_id, scheduled_at DESC)`
- `hr_interviews_pkey`: `CREATE UNIQUE INDEX hr_interviews_pkey ON public.hr_interviews USING btree (id)`

## `public.hr_job_postings`
- `hr_job_postings_id_institution_uq`: `CREATE UNIQUE INDEX hr_job_postings_id_institution_uq ON public.hr_job_postings USING btree (id, institution_id)`
- `hr_job_postings_institution_code_uq`: `CREATE UNIQUE INDEX hr_job_postings_institution_code_uq ON public.hr_job_postings USING btree (institution_id, job_code)`
- `hr_job_postings_pkey`: `CREATE UNIQUE INDEX hr_job_postings_pkey ON public.hr_job_postings USING btree (id)`
- `hr_job_postings_status_idx`: `CREATE INDEX hr_job_postings_status_idx ON public.hr_job_postings USING btree (institution_id, status, closing_date)`

## `public.institution_classes`
- `institution_classes_institution_id_class_name_section_key`: `CREATE UNIQUE INDEX institution_classes_institution_id_class_name_section_key ON public.institution_classes USING btree (institution_id, class_name, section)`
- `institution_classes_institution_idx`: `CREATE INDEX institution_classes_institution_idx ON public.institution_classes USING btree (institution_id)`
- `institution_classes_pkey`: `CREATE UNIQUE INDEX institution_classes_pkey ON public.institution_classes USING btree (id)`

## `public.institution_duplicate_review_decisions`
- `institution_duplicate_review_decisions_pkey`: `CREATE UNIQUE INDEX institution_duplicate_review_decisions_pkey ON public.institution_duplicate_review_decisions USING btree (id)`
- `institution_duplicate_review_entity_idx`: `CREATE INDEX institution_duplicate_review_entity_idx ON public.institution_duplicate_review_decisions USING btree (institution_id, entity_type, reviewed_at DESC)`
- `institution_duplicate_review_pair_uq`: `CREATE UNIQUE INDEX institution_duplicate_review_pair_uq ON public.institution_duplicate_review_decisions USING btree (institution_id, entity_type, record_a_id, record_b_id, matched_on)`

## `public.institution_form_definitions`
- `institution_form_definitions_code_uq`: `CREATE UNIQUE INDEX institution_form_definitions_code_uq ON public.institution_form_definitions USING btree (institution_id, form_code)`
- `institution_form_definitions_id_institution_uq`: `CREATE UNIQUE INDEX institution_form_definitions_id_institution_uq ON public.institution_form_definitions USING btree (id, institution_id)`
- `institution_form_definitions_pkey`: `CREATE UNIQUE INDEX institution_form_definitions_pkey ON public.institution_form_definitions USING btree (id)`
- `institution_form_definitions_status_idx`: `CREATE INDEX institution_form_definitions_status_idx ON public.institution_form_definitions USING btree (institution_id, status, form_type, title)`

## `public.institution_form_submissions`
- `institution_form_submissions_form_idx`: `CREATE INDEX institution_form_submissions_form_idx ON public.institution_form_submissions USING btree (institution_id, form_id, submitted_at DESC)`
- `institution_form_submissions_number_uq`: `CREATE UNIQUE INDEX institution_form_submissions_number_uq ON public.institution_form_submissions USING btree (institution_id, submission_number)`
- `institution_form_submissions_pkey`: `CREATE UNIQUE INDEX institution_form_submissions_pkey ON public.institution_form_submissions USING btree (id)`
- `institution_form_submissions_queue_idx`: `CREATE INDEX institution_form_submissions_queue_idx ON public.institution_form_submissions USING btree (institution_id, status, submitted_at DESC)`

## `public.institution_helpdesk_comments`
- `institution_helpdesk_comments_pkey`: `CREATE UNIQUE INDEX institution_helpdesk_comments_pkey ON public.institution_helpdesk_comments USING btree (id)`
- `institution_helpdesk_comments_ticket_idx`: `CREATE INDEX institution_helpdesk_comments_ticket_idx ON public.institution_helpdesk_comments USING btree (institution_id, ticket_id, created_at)`

## `public.institution_helpdesk_tickets`
- `institution_helpdesk_ticket_id_institution_uq`: `CREATE UNIQUE INDEX institution_helpdesk_ticket_id_institution_uq ON public.institution_helpdesk_tickets USING btree (id, institution_id)`
- `institution_helpdesk_ticket_number_uq`: `CREATE UNIQUE INDEX institution_helpdesk_ticket_number_uq ON public.institution_helpdesk_tickets USING btree (institution_id, ticket_number)`
- `institution_helpdesk_ticket_queue_idx`: `CREATE INDEX institution_helpdesk_ticket_queue_idx ON public.institution_helpdesk_tickets USING btree (institution_id, status, priority, created_at DESC)`
- `institution_helpdesk_ticket_requester_idx`: `CREATE INDEX institution_helpdesk_ticket_requester_idx ON public.institution_helpdesk_tickets USING btree (institution_id, created_by, created_at DESC)`
- `institution_helpdesk_tickets_pkey`: `CREATE UNIQUE INDEX institution_helpdesk_tickets_pkey ON public.institution_helpdesk_tickets USING btree (id)`

## `public.institution_messages`
- `institution_messages_batch_idx`: `CREATE INDEX institution_messages_batch_idx ON public.institution_messages USING btree (institution_id, batch_id)`
- `institution_messages_inbox_idx`: `CREATE INDEX institution_messages_inbox_idx ON public.institution_messages USING btree (institution_id, recipient_user_id, sent_at DESC)`
- `institution_messages_pkey`: `CREATE UNIQUE INDEX institution_messages_pkey ON public.institution_messages USING btree (id)`
- `institution_messages_sender_idx`: `CREATE INDEX institution_messages_sender_idx ON public.institution_messages USING btree (institution_id, sender_user_id, sent_at DESC)`

## `public.institution_report_definitions`
- `institution_report_definitions_pkey`: `CREATE UNIQUE INDEX institution_report_definitions_pkey ON public.institution_report_definitions USING btree (id)`
- `institution_report_definitions_tenant_updated_idx`: `CREATE INDEX institution_report_definitions_tenant_updated_idx ON public.institution_report_definitions USING btree (institution_id, updated_at DESC)`

## `public.institution_report_run_history`
- `institution_report_run_history_pkey`: `CREATE UNIQUE INDEX institution_report_run_history_pkey ON public.institution_report_run_history USING btree (id)`
- `institution_report_run_history_recent_idx`: `CREATE INDEX institution_report_run_history_recent_idx ON public.institution_report_run_history USING btree (institution_id, executed_at DESC)`

## `public.institution_report_schedules`
- `institution_report_schedules_pkey`: `CREATE UNIQUE INDEX institution_report_schedules_pkey ON public.institution_report_schedules USING btree (id)`
- `institution_report_schedules_tenant_next_idx`: `CREATE INDEX institution_report_schedules_tenant_next_idx ON public.institution_report_schedules USING btree (institution_id, is_enabled, next_run_at)`

## `public.institution_role_profiles`
- `idx_role_profiles_institution_active`: `CREATE INDEX idx_role_profiles_institution_active ON public.institution_role_profiles USING btree (institution_id, is_active, base_role)`
- `institution_role_profiles_id_institution_key`: `CREATE UNIQUE INDEX institution_role_profiles_id_institution_key ON public.institution_role_profiles USING btree (id, institution_id)`
- `institution_role_profiles_institution_role_key`: `CREATE UNIQUE INDEX institution_role_profiles_institution_role_key ON public.institution_role_profiles USING btree (institution_id, role_key)`
- `institution_role_profiles_pkey`: `CREATE UNIQUE INDEX institution_role_profiles_pkey ON public.institution_role_profiles USING btree (id)`

## `public.institution_rooms`
- `institution_rooms_campus_scope_idx`: `CREATE INDEX institution_rooms_campus_scope_idx ON public.institution_rooms USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `institution_rooms_id_institution_uq`: `CREATE UNIQUE INDEX institution_rooms_id_institution_uq ON public.institution_rooms USING btree (id, institution_id)`
- `institution_rooms_institution_id_room_code_key`: `CREATE UNIQUE INDEX institution_rooms_institution_id_room_code_key ON public.institution_rooms USING btree (institution_id, room_code)`
- `institution_rooms_institution_idx`: `CREATE INDEX institution_rooms_institution_idx ON public.institution_rooms USING btree (institution_id)`
- `institution_rooms_pkey`: `CREATE UNIQUE INDEX institution_rooms_pkey ON public.institution_rooms USING btree (id)`

## `public.institution_settings`
- `institution_settings_campus_fk_idx`: `CREATE INDEX institution_settings_campus_fk_idx ON public.institution_settings USING btree (campus_id, institution_id)`
- `institution_settings_campus_uq`: `CREATE UNIQUE INDEX institution_settings_campus_uq ON public.institution_settings USING btree (institution_id, campus_id, category, setting_key) WHERE (campus_id IS NOT NULL)`
- `institution_settings_global_uq`: `CREATE UNIQUE INDEX institution_settings_global_uq ON public.institution_settings USING btree (institution_id, category, setting_key) WHERE (campus_id IS NULL)`
- `institution_settings_pkey`: `CREATE UNIQUE INDEX institution_settings_pkey ON public.institution_settings USING btree (id)`
- `institution_settings_updated_by_idx`: `CREATE INDEX institution_settings_updated_by_idx ON public.institution_settings USING btree (updated_by)`

## `public.institution_user_role_assignments`
- `idx_user_role_assignments_profile`: `CREATE INDEX idx_user_role_assignments_profile ON public.institution_user_role_assignments USING btree (institution_id, role_profile_id, status)`
- `idx_user_role_assignments_user`: `CREATE INDEX idx_user_role_assignments_user ON public.institution_user_role_assignments USING btree (institution_id, user_id, status)`
- `institution_user_role_assignments_pkey`: `CREATE UNIQUE INDEX institution_user_role_assignments_pkey ON public.institution_user_role_assignments USING btree (id)`

## `public.institutional_audit_events`
- `institutional_audit_actor_idx`: `CREATE INDEX institutional_audit_actor_idx ON public.institutional_audit_events USING btree (actor_id)`
- `institutional_audit_events_pkey`: `CREATE UNIQUE INDEX institutional_audit_events_pkey ON public.institutional_audit_events USING btree (id)`
- `institutional_audit_module_idx`: `CREATE INDEX institutional_audit_module_idx ON public.institutional_audit_events USING btree (institution_id, module_key, occurred_at DESC)`
- `institutional_audit_record_idx`: `CREATE INDEX institutional_audit_record_idx ON public.institutional_audit_events USING btree (institution_id, record_id, occurred_at DESC)`

## `public.institutional_records`
- `institutional_records_campus_fk_idx`: `CREATE INDEX institutional_records_campus_fk_idx ON public.institutional_records USING btree (campus_id, institution_id)`
- `institutional_records_created_by_idx`: `CREATE INDEX institutional_records_created_by_idx ON public.institutional_records USING btree (created_by)`
- `institutional_records_id_institution_uq`: `CREATE UNIQUE INDEX institutional_records_id_institution_uq ON public.institutional_records USING btree (id, institution_id)`
- `institutional_records_module_activity_idx`: `CREATE INDEX institutional_records_module_activity_idx ON public.institutional_records USING btree (institution_id, module_key, record_type, created_at DESC)`
- `institutional_records_parent_fk_idx`: `CREATE INDEX institutional_records_parent_fk_idx ON public.institutional_records USING btree (parent_record_id, institution_id)`
- `institutional_records_pkey`: `CREATE UNIQUE INDEX institutional_records_pkey ON public.institutional_records USING btree (id)`
- `institutional_records_reference_uq`: `CREATE UNIQUE INDEX institutional_records_reference_uq ON public.institutional_records USING btree (institution_id, module_key, record_type, lower(btrim(reference_code))) WHERE ((reference_code IS NOT NULL) AND (btrim(reference_code) <> ''::text))`
- `institutional_records_reviewed_by_idx`: `CREATE INDEX institutional_records_reviewed_by_idx ON public.institutional_records USING btree (reviewed_by)`
- `institutional_records_session_fk_idx`: `CREATE INDEX institutional_records_session_fk_idx ON public.institutional_records USING btree (academic_session_id, institution_id)`
- `institutional_records_status_due_idx`: `CREATE INDEX institutional_records_status_due_idx ON public.institutional_records USING btree (institution_id, module_key, status, due_date)`
- `institutional_records_student_idx`: `CREATE INDEX institutional_records_student_idx ON public.institutional_records USING btree (institution_id, student_id, created_at DESC) WHERE (student_id IS NOT NULL)`
- `institutional_records_teacher_idx`: `CREATE INDEX institutional_records_teacher_idx ON public.institutional_records USING btree (institution_id, teacher_id, created_at DESC) WHERE (teacher_id IS NOT NULL)`
- `institutional_records_updated_by_idx`: `CREATE INDEX institutional_records_updated_by_idx ON public.institutional_records USING btree (updated_by)`

## `public.institutions`
- `institutions_pkey`: `CREATE UNIQUE INDEX institutions_pkey ON public.institutions USING btree (id)`

## `public.inventory_movements`
- `inventory_movements_item_date_idx`: `CREATE INDEX inventory_movements_item_date_idx ON public.inventory_movements USING btree (institution_id, item_record_id, movement_date DESC)`
- `inventory_movements_item_fk_idx`: `CREATE INDEX inventory_movements_item_fk_idx ON public.inventory_movements USING btree (item_record_id, institution_id)`
- `inventory_movements_pkey`: `CREATE UNIQUE INDEX inventory_movements_pkey ON public.inventory_movements USING btree (id)`
- `inventory_movements_recorded_by_idx`: `CREATE INDEX inventory_movements_recorded_by_idx ON public.inventory_movements USING btree (recorded_by)`

## `public.learning_course_progress`
- `learning_course_progress_course_fk_idx`: `CREATE INDEX learning_course_progress_course_fk_idx ON public.learning_course_progress USING btree (course_id, institution_id)`
- `learning_course_progress_institution_id_course_id_unit_id_s_key`: `CREATE UNIQUE INDEX learning_course_progress_institution_id_course_id_unit_id_s_key ON public.learning_course_progress USING btree (institution_id, course_id, unit_id, student_id)`
- `learning_course_progress_pkey`: `CREATE UNIQUE INDEX learning_course_progress_pkey ON public.learning_course_progress USING btree (id)`
- `learning_course_progress_student_fk_idx`: `CREATE INDEX learning_course_progress_student_fk_idx ON public.learning_course_progress USING btree (student_id, institution_id)`
- `learning_course_progress_student_idx`: `CREATE INDEX learning_course_progress_student_idx ON public.learning_course_progress USING btree (institution_id, student_id, status)`
- `learning_course_progress_unit_fk_idx`: `CREATE INDEX learning_course_progress_unit_fk_idx ON public.learning_course_progress USING btree (unit_id, institution_id)`
- `learning_course_progress_updated_by_idx`: `CREATE INDEX learning_course_progress_updated_by_idx ON public.learning_course_progress USING btree (updated_by)`

## `public.learning_course_units`
- `learning_course_units_course_fk_idx`: `CREATE INDEX learning_course_units_course_fk_idx ON public.learning_course_units USING btree (course_id, institution_id)`
- `learning_course_units_course_id_unit_order_key`: `CREATE UNIQUE INDEX learning_course_units_course_id_unit_order_key ON public.learning_course_units USING btree (course_id, unit_order)`
- `learning_course_units_created_by_idx`: `CREATE INDEX learning_course_units_created_by_idx ON public.learning_course_units USING btree (created_by)`
- `learning_course_units_id_institution_id_key`: `CREATE UNIQUE INDEX learning_course_units_id_institution_id_key ON public.learning_course_units USING btree (id, institution_id)`
- `learning_course_units_order_idx`: `CREATE INDEX learning_course_units_order_idx ON public.learning_course_units USING btree (institution_id, course_id, unit_order)`
- `learning_course_units_pkey`: `CREATE UNIQUE INDEX learning_course_units_pkey ON public.learning_course_units USING btree (id)`

## `public.learning_courses`
- `learning_courses_class_fk_idx`: `CREATE INDEX learning_courses_class_fk_idx ON public.learning_courses USING btree (class_id, institution_id)`
- `learning_courses_class_idx`: `CREATE INDEX learning_courses_class_idx ON public.learning_courses USING btree (institution_id, class_id, status)`
- `learning_courses_created_by_idx`: `CREATE INDEX learning_courses_created_by_idx ON public.learning_courses USING btree (created_by)`
- `learning_courses_id_institution_id_key`: `CREATE UNIQUE INDEX learning_courses_id_institution_id_key ON public.learning_courses USING btree (id, institution_id)`
- `learning_courses_pkey`: `CREATE UNIQUE INDEX learning_courses_pkey ON public.learning_courses USING btree (id)`
- `learning_courses_session_fk_idx`: `CREATE INDEX learning_courses_session_fk_idx ON public.learning_courses USING btree (academic_session_id, institution_id)`
- `learning_courses_subject_fk_idx`: `CREATE INDEX learning_courses_subject_fk_idx ON public.learning_courses USING btree (subject_id, institution_id)`

## `public.learning_progress`
- `learning_progress_class_fk_idx`: `CREATE INDEX learning_progress_class_fk_idx ON public.learning_progress USING btree (class_id, institution_id)`
- `learning_progress_curriculum_fk_idx`: `CREATE INDEX learning_progress_curriculum_fk_idx ON public.learning_progress USING btree (curriculum_unit_id, institution_id)`
- `learning_progress_intervention_idx`: `CREATE INDEX learning_progress_intervention_idx ON public.learning_progress USING btree (institution_id, intervention_required) WHERE intervention_required`
- `learning_progress_pkey`: `CREATE UNIQUE INDEX learning_progress_pkey ON public.learning_progress USING btree (id)`
- `learning_progress_recorded_by_idx`: `CREATE INDEX learning_progress_recorded_by_idx ON public.learning_progress USING btree (recorded_by)`
- `learning_progress_session_fk_idx`: `CREATE INDEX learning_progress_session_fk_idx ON public.learning_progress USING btree (academic_session_id, institution_id)`
- `learning_progress_student_date_idx`: `CREATE INDEX learning_progress_student_date_idx ON public.learning_progress USING btree (institution_id, student_id, assessed_on DESC)`
- `learning_progress_subject_fk_idx`: `CREATE INDEX learning_progress_subject_fk_idx ON public.learning_progress USING btree (subject_id, institution_id)`

## `public.leave_balances`
- `leave_balance_scope_unique`: `CREATE UNIQUE INDEX leave_balance_scope_unique ON public.leave_balances USING btree (institution_id, person_type, person_id, leave_type, leave_year)`
- `leave_balances_person_idx`: `CREATE INDEX leave_balances_person_idx ON public.leave_balances USING btree (institution_id, person_type, person_id, leave_year)`
- `leave_balances_pkey`: `CREATE UNIQUE INDEX leave_balances_pkey ON public.leave_balances USING btree (id)`

## `public.lesson_plans`
- `lesson_plans_class_date_idx`: `CREATE INDEX lesson_plans_class_date_idx ON public.lesson_plans USING btree (institution_id, class_id, planned_date)`
- `lesson_plans_class_fk_idx`: `CREATE INDEX lesson_plans_class_fk_idx ON public.lesson_plans USING btree (class_id, institution_id)`
- `lesson_plans_created_by_idx`: `CREATE INDEX lesson_plans_created_by_idx ON public.lesson_plans USING btree (created_by)`
- `lesson_plans_pkey`: `CREATE UNIQUE INDEX lesson_plans_pkey ON public.lesson_plans USING btree (id)`
- `lesson_plans_session_fk_idx`: `CREATE INDEX lesson_plans_session_fk_idx ON public.lesson_plans USING btree (academic_session_id, institution_id)`
- `lesson_plans_subject_fk_idx`: `CREATE INDEX lesson_plans_subject_fk_idx ON public.lesson_plans USING btree (subject_id, institution_id)`
- `lesson_plans_teacher_fk_idx`: `CREATE INDEX lesson_plans_teacher_fk_idx ON public.lesson_plans USING btree (teacher_id, institution_id)`

## `public.library_loans`
- `library_loans_book_fk_idx`: `CREATE INDEX library_loans_book_fk_idx ON public.library_loans USING btree (book_record_id, institution_id)`
- `library_loans_issued_by_idx`: `CREATE INDEX library_loans_issued_by_idx ON public.library_loans USING btree (issued_by)`
- `library_loans_pkey`: `CREATE UNIQUE INDEX library_loans_pkey ON public.library_loans USING btree (id)`
- `library_loans_received_by_idx`: `CREATE INDEX library_loans_received_by_idx ON public.library_loans USING btree (received_by)`
- `library_loans_student_fk_idx`: `CREATE INDEX library_loans_student_fk_idx ON public.library_loans USING btree (student_id, institution_id)`
- `library_loans_student_idx`: `CREATE INDEX library_loans_student_idx ON public.library_loans USING btree (institution_id, student_id, status, due_at)`

## `public.library_reading_records`
- `library_reading_date_idx`: `CREATE INDEX library_reading_date_idx ON public.library_reading_records USING btree (institution_id, reading_date DESC)`
- `library_reading_records_pkey`: `CREATE UNIQUE INDEX library_reading_records_pkey ON public.library_reading_records USING btree (id)`
- `library_reading_student_date_idx`: `CREATE INDEX library_reading_student_date_idx ON public.library_reading_records USING btree (institution_id, student_id, reading_date DESC)`

## `public.memberships`
- `memberships_institution_id_user_id_key`: `CREATE UNIQUE INDEX memberships_institution_id_user_id_key ON public.memberships USING btree (institution_id, user_id)`
- `memberships_pkey`: `CREATE UNIQUE INDEX memberships_pkey ON public.memberships USING btree (id)`
- `memberships_user_id_idx`: `CREATE INDEX memberships_user_id_idx ON public.memberships USING btree (user_id)`

## `public.online_assessment_attempts`
- `online_assessment_attempt_number_unique`: `CREATE UNIQUE INDEX online_assessment_attempt_number_unique ON public.online_assessment_attempts USING btree (assessment_id, student_id, attempt_no)`
- `online_assessment_attempts_graded_by_fk_idx`: `CREATE INDEX online_assessment_attempts_graded_by_fk_idx ON public.online_assessment_attempts USING btree (graded_by)`
- `online_assessment_attempts_institution_assessment_idx`: `CREATE INDEX online_assessment_attempts_institution_assessment_idx ON public.online_assessment_attempts USING btree (institution_id, assessment_id, status)`
- `online_assessment_attempts_pkey`: `CREATE UNIQUE INDEX online_assessment_attempts_pkey ON public.online_assessment_attempts USING btree (id)`
- `online_assessment_attempts_student_fk_idx`: `CREATE INDEX online_assessment_attempts_student_fk_idx ON public.online_assessment_attempts USING btree (student_id)`

## `public.online_assessment_questions`
- `online_assessment_questions_institution_fk_idx`: `CREATE INDEX online_assessment_questions_institution_fk_idx ON public.online_assessment_questions USING btree (institution_id)`
- `online_assessment_questions_order_unique`: `CREATE UNIQUE INDEX online_assessment_questions_order_unique ON public.online_assessment_questions USING btree (assessment_id, sequence_no)`
- `online_assessment_questions_pkey`: `CREATE UNIQUE INDEX online_assessment_questions_pkey ON public.online_assessment_questions USING btree (id)`
- `online_assessment_questions_question_fk_idx`: `CREATE INDEX online_assessment_questions_question_fk_idx ON public.online_assessment_questions USING btree (question_id)`
- `online_assessment_questions_unique`: `CREATE UNIQUE INDEX online_assessment_questions_unique ON public.online_assessment_questions USING btree (assessment_id, question_id)`

## `public.online_assessments`
- `online_assessments_class_fk_idx`: `CREATE INDEX online_assessments_class_fk_idx ON public.online_assessments USING btree (class_id)`
- `online_assessments_created_by_fk_idx`: `CREATE INDEX online_assessments_created_by_fk_idx ON public.online_assessments USING btree (created_by)`
- `online_assessments_exam_fk_idx`: `CREATE INDEX online_assessments_exam_fk_idx ON public.online_assessments USING btree (exam_id)`
- `online_assessments_institution_class_status_idx`: `CREATE INDEX online_assessments_institution_class_status_idx ON public.online_assessments USING btree (institution_id, class_id, status)`
- `online_assessments_pkey`: `CREATE UNIQUE INDEX online_assessments_pkey ON public.online_assessments USING btree (id)`
- `online_assessments_session_fk_idx`: `CREATE INDEX online_assessments_session_fk_idx ON public.online_assessments USING btree (academic_session_id)`
- `online_assessments_subject_fk_idx`: `CREATE INDEX online_assessments_subject_fk_idx ON public.online_assessments USING btree (subject_id)`

## `public.online_session_events`
- `online_session_events_pkey`: `CREATE UNIQUE INDEX online_session_events_pkey ON public.online_session_events USING btree (id)`
- `online_session_events_session_idx`: `CREATE INDEX online_session_events_session_idx ON public.online_session_events USING btree (session_id, created_at DESC)`

## `public.online_session_participants`
- `online_session_participants_id_session_id_key`: `CREATE UNIQUE INDEX online_session_participants_id_session_id_key ON public.online_session_participants USING btree (id, session_id)`
- `online_session_participants_pkey`: `CREATE UNIQUE INDEX online_session_participants_pkey ON public.online_session_participants USING btree (id)`
- `online_session_participants_session_id_user_id_key`: `CREATE UNIQUE INDEX online_session_participants_session_id_user_id_key ON public.online_session_participants USING btree (session_id, user_id)`
- `online_session_participants_user_idx`: `CREATE INDEX online_session_participants_user_idx ON public.online_session_participants USING btree (institution_id, user_id, status)`

## `public.online_sessions`
- `online_sessions_class_start_idx`: `CREATE INDEX online_sessions_class_start_idx ON public.online_sessions USING btree (institution_id, class_id, starts_at DESC)`
- `online_sessions_institution_start_idx`: `CREATE INDEX online_sessions_institution_start_idx ON public.online_sessions USING btree (institution_id, starts_at DESC)`
- `online_sessions_pkey`: `CREATE UNIQUE INDEX online_sessions_pkey ON public.online_sessions USING btree (id)`
- `online_sessions_room_name_key`: `CREATE UNIQUE INDEX online_sessions_room_name_key ON public.online_sessions USING btree (room_name)`
- `online_sessions_status_idx`: `CREATE INDEX online_sessions_status_idx ON public.online_sessions USING btree (institution_id, status, starts_at)`

## `public.parent_guardians`
- `idx_parent_guardians_institution`: `CREATE INDEX idx_parent_guardians_institution ON public.parent_guardians USING btree (institution_id)`
- `parent_guardians_id_institution_uq`: `CREATE UNIQUE INDEX parent_guardians_id_institution_uq ON public.parent_guardians USING btree (id, institution_id)`
- `parent_guardians_pkey`: `CREATE UNIQUE INDEX parent_guardians_pkey ON public.parent_guardians USING btree (id)`

## `public.payment_gateway_reviews`
- `payment_gateway_reviews_payment_uq`: `CREATE UNIQUE INDEX payment_gateway_reviews_payment_uq ON public.payment_gateway_reviews USING btree (institution_id, payment_id)`
- `payment_gateway_reviews_pkey`: `CREATE UNIQUE INDEX payment_gateway_reviews_pkey ON public.payment_gateway_reviews USING btree (id)`
- `payment_gateway_reviews_status_idx`: `CREATE INDEX payment_gateway_reviews_status_idx ON public.payment_gateway_reviews USING btree (institution_id, provider_status, reviewed_at DESC)`

## `public.payroll_adjustments`
- `payroll_adjustments_employee_idx`: `CREATE INDEX payroll_adjustments_employee_idx ON public.payroll_adjustments USING btree (institution_id, teacher_id, period_start)`
- `payroll_adjustments_pkey`: `CREATE UNIQUE INDEX payroll_adjustments_pkey ON public.payroll_adjustments USING btree (id)`
- `payroll_adjustments_review_idx`: `CREATE INDEX payroll_adjustments_review_idx ON public.payroll_adjustments USING btree (institution_id, status, period_start, period_end)`

## `public.payroll_items`
- `payroll_item_employee_uq`: `CREATE UNIQUE INDEX payroll_item_employee_uq ON public.payroll_items USING btree (institution_id, payroll_run_id, teacher_id)`
- `payroll_items_employee_idx`: `CREATE INDEX payroll_items_employee_idx ON public.payroll_items USING btree (institution_id, teacher_id, created_at DESC)`
- `payroll_items_pkey`: `CREATE UNIQUE INDEX payroll_items_pkey ON public.payroll_items USING btree (id)`
- `payroll_items_run_fk_idx`: `CREATE INDEX payroll_items_run_fk_idx ON public.payroll_items USING btree (payroll_run_id, institution_id)`
- `payroll_items_teacher_created_idx`: `CREATE INDEX payroll_items_teacher_created_idx ON public.payroll_items USING btree (teacher_id, created_at DESC)`
- `payroll_items_teacher_fk_idx`: `CREATE INDEX payroll_items_teacher_fk_idx ON public.payroll_items USING btree (teacher_id, institution_id)`

## `public.payroll_runs`
- `payroll_run_period_unique`: `CREATE UNIQUE INDEX payroll_run_period_unique ON public.payroll_runs USING btree (institution_id, period_start, period_end)`
- `payroll_runs_approved_by_idx`: `CREATE INDEX payroll_runs_approved_by_idx ON public.payroll_runs USING btree (approved_by)`
- `payroll_runs_created_by_idx`: `CREATE INDEX payroll_runs_created_by_idx ON public.payroll_runs USING btree (created_by)`
- `payroll_runs_id_institution_uq`: `CREATE UNIQUE INDEX payroll_runs_id_institution_uq ON public.payroll_runs USING btree (id, institution_id)`
- `payroll_runs_pkey`: `CREATE UNIQUE INDEX payroll_runs_pkey ON public.payroll_runs USING btree (id)`

## `public.platform_setup_control`
- `platform_setup_control_pkey`: `CREATE UNIQUE INDEX platform_setup_control_pkey ON public.platform_setup_control USING btree (singleton)`

## `public.portal_access_audit_events`
- `portal_access_audit_events_pkey`: `CREATE UNIQUE INDEX portal_access_audit_events_pkey ON public.portal_access_audit_events USING btree (id)`
- `portal_access_audit_timeline_idx`: `CREATE INDEX portal_access_audit_timeline_idx ON public.portal_access_audit_events USING btree (institution_id, occurred_at DESC)`

## `public.portal_access_invitations`
- `portal_access_invitations_lookup_idx`: `CREATE INDEX portal_access_invitations_lookup_idx ON public.portal_access_invitations USING btree (institution_id, student_id, request_type, expires_at) WHERE ((consumed_at IS NULL) AND (revoked_at IS NULL))`
- `portal_access_invitations_pkey`: `CREATE UNIQUE INDEX portal_access_invitations_pkey ON public.portal_access_invitations USING btree (id)`
- `portal_access_invitations_token_hash_key`: `CREATE UNIQUE INDEX portal_access_invitations_token_hash_key ON public.portal_access_invitations USING btree (token_hash)`

## `public.portal_access_rate_limits`
- `portal_access_rate_limits_pkey`: `CREATE UNIQUE INDEX portal_access_rate_limits_pkey ON public.portal_access_rate_limits USING btree (key_hash, window_start)`

## `public.portal_access_requests`
- `portal_access_requests_applicant_idx`: `CREATE INDEX portal_access_requests_applicant_idx ON public.portal_access_requests USING btree (auth_user_id, created_at DESC) WHERE (auth_user_id IS NOT NULL)`
- `portal_access_requests_management_idx`: `CREATE INDEX portal_access_requests_management_idx ON public.portal_access_requests USING btree (institution_id, request_status, created_at DESC)`
- `portal_access_requests_open_duplicate_idx`: `CREATE UNIQUE INDEX portal_access_requests_open_duplicate_idx ON public.portal_access_requests USING btree (institution_id, student_id, request_type, applicant_email) WHERE (request_status = ANY (ARRAY['contact_verification_pending'::text, 'pending_management_review'::text, 'correction_requested'::text, 'documents_required'::text, 'approved'::text]))`
- `portal_access_requests_pkey`: `CREATE UNIQUE INDEX portal_access_requests_pkey ON public.portal_access_requests USING btree (id)`

## `public.portal_registration_settings`
- `portal_registration_settings_pkey`: `CREATE UNIQUE INDEX portal_registration_settings_pkey ON public.portal_registration_settings USING btree (institution_id)`

## `public.procurement_request_items`
- `procurement_request_items_id_institution_uq`: `CREATE UNIQUE INDEX procurement_request_items_id_institution_uq ON public.procurement_request_items USING btree (id, institution_id)`
- `procurement_request_items_pkey`: `CREATE UNIQUE INDEX procurement_request_items_pkey ON public.procurement_request_items USING btree (id)`

## `public.procurement_requests`
- `procurement_requests_id_institution_uq`: `CREATE UNIQUE INDEX procurement_requests_id_institution_uq ON public.procurement_requests USING btree (id, institution_id)`
- `procurement_requests_number_uq`: `CREATE UNIQUE INDEX procurement_requests_number_uq ON public.procurement_requests USING btree (institution_id, request_number)`
- `procurement_requests_pkey`: `CREATE UNIQUE INDEX procurement_requests_pkey ON public.procurement_requests USING btree (id)`
- `procurement_requests_status_idx`: `CREATE INDEX procurement_requests_status_idx ON public.procurement_requests USING btree (institution_id, status, created_at DESC)`

## `public.profiles`
- `profiles_pkey`: `CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)`

## `public.programs`
- `programs_campus_scope_idx`: `CREATE INDEX programs_campus_scope_idx ON public.programs USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `programs_institution_id_code_key`: `CREATE UNIQUE INDEX programs_institution_id_code_key ON public.programs USING btree (institution_id, code)`
- `programs_institution_idx`: `CREATE INDEX programs_institution_idx ON public.programs USING btree (institution_id)`
- `programs_pkey`: `CREATE UNIQUE INDEX programs_pkey ON public.programs USING btree (id)`

## `public.purchase_order_items`
- `purchase_order_items_id_institution_uq`: `CREATE UNIQUE INDEX purchase_order_items_id_institution_uq ON public.purchase_order_items USING btree (id, institution_id)`
- `purchase_order_items_pkey`: `CREATE UNIQUE INDEX purchase_order_items_pkey ON public.purchase_order_items USING btree (id)`

## `public.purchase_orders`
- `purchase_orders_id_institution_uq`: `CREATE UNIQUE INDEX purchase_orders_id_institution_uq ON public.purchase_orders USING btree (id, institution_id)`
- `purchase_orders_number_uq`: `CREATE UNIQUE INDEX purchase_orders_number_uq ON public.purchase_orders USING btree (institution_id, order_number)`
- `purchase_orders_pkey`: `CREATE UNIQUE INDEX purchase_orders_pkey ON public.purchase_orders USING btree (id)`
- `purchase_orders_status_idx`: `CREATE INDEX purchase_orders_status_idx ON public.purchase_orders USING btree (institution_id, status, order_date DESC)`

## `public.question_bank_items`
- `question_bank_created_idx`: `CREATE INDEX question_bank_created_idx ON public.question_bank_items USING btree (institution_id, created_by, created_at DESC)`
- `question_bank_filter_idx`: `CREATE INDEX question_bank_filter_idx ON public.question_bank_items USING btree (institution_id, status, subject_id, class_id, difficulty)`
- `question_bank_institution_code_uq`: `CREATE UNIQUE INDEX question_bank_institution_code_uq ON public.question_bank_items USING btree (institution_id, question_code)`
- `question_bank_items_id_institution_uq`: `CREATE UNIQUE INDEX question_bank_items_id_institution_uq ON public.question_bank_items USING btree (id, institution_id)`
- `question_bank_items_pkey`: `CREATE UNIQUE INDEX question_bank_items_pkey ON public.question_bank_items USING btree (id)`

## `public.rooms`
- `rooms_campus_scope_idx`: `CREATE INDEX rooms_campus_scope_idx ON public.rooms USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `rooms_id_institution_unique`: `CREATE UNIQUE INDEX rooms_id_institution_unique ON public.rooms USING btree (id, institution_id)`
- `rooms_institution_id_code_key`: `CREATE UNIQUE INDEX rooms_institution_id_code_key ON public.rooms USING btree (institution_id, code)`
- `rooms_institution_idx`: `CREATE INDEX rooms_institution_idx ON public.rooms USING btree (institution_id)`
- `rooms_pkey`: `CREATE UNIQUE INDEX rooms_pkey ON public.rooms USING btree (id)`

## `public.scheduled_report_execution_history`
- `scheduled_report_execution_history_idx`: `CREATE INDEX scheduled_report_execution_history_idx ON public.scheduled_report_execution_history USING btree (institution_id, report_record_id, executed_at DESC)`
- `scheduled_report_execution_history_pkey`: `CREATE UNIQUE INDEX scheduled_report_execution_history_pkey ON public.scheduled_report_execution_history USING btree (id)`

## `public.staff_documents`
- `staff_documents_campus_scope_idx`: `CREATE INDEX staff_documents_campus_scope_idx ON public.staff_documents USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `staff_documents_id_institution_uq`: `CREATE UNIQUE INDEX staff_documents_id_institution_uq ON public.staff_documents USING btree (id, institution_id)`
- `staff_documents_path_unique`: `CREATE UNIQUE INDEX staff_documents_path_unique ON public.staff_documents USING btree (institution_id, storage_path)`
- `staff_documents_pkey`: `CREATE UNIQUE INDEX staff_documents_pkey ON public.staff_documents USING btree (id)`
- `staff_documents_teacher_idx`: `CREATE INDEX staff_documents_teacher_idx ON public.staff_documents USING btree (institution_id, teacher_id, created_at DESC)`

## `public.student_behaviour_events`
- `student_behaviour_events_pkey`: `CREATE UNIQUE INDEX student_behaviour_events_pkey ON public.student_behaviour_events USING btree (id)`
- `student_behaviour_follow_up_idx`: `CREATE INDEX student_behaviour_follow_up_idx ON public.student_behaviour_events USING btree (institution_id, status, follow_up_date) WHERE follow_up_required`
- `student_behaviour_responsible_staff_idx`: `CREATE INDEX student_behaviour_responsible_staff_idx ON public.student_behaviour_events USING btree (institution_id, responsible_staff_id, event_date DESC)`
- `student_behaviour_student_date_idx`: `CREATE INDEX student_behaviour_student_date_idx ON public.student_behaviour_events USING btree (institution_id, student_id, event_date DESC)`

## `public.student_care_access`
- `student_care_access_pkey`: `CREATE UNIQUE INDEX student_care_access_pkey ON public.student_care_access USING btree (id)`
- `student_care_access_scope_unique`: `CREATE UNIQUE INDEX student_care_access_scope_unique ON public.student_care_access USING btree (institution_id, user_id, area)`
- `student_care_access_user_idx`: `CREATE INDEX student_care_access_user_idx ON public.student_care_access USING btree (institution_id, user_id, area)`

## `public.student_certificates`
- `student_certificates_number_uq`: `CREATE UNIQUE INDEX student_certificates_number_uq ON public.student_certificates USING btree (institution_id, certificate_no)`
- `student_certificates_pkey`: `CREATE UNIQUE INDEX student_certificates_pkey ON public.student_certificates USING btree (id)`
- `student_certificates_student_idx`: `CREATE INDEX student_certificates_student_idx ON public.student_certificates USING btree (institution_id, student_id, issue_date DESC, status)`
- `student_certificates_verification_uq`: `CREATE UNIQUE INDEX student_certificates_verification_uq ON public.student_certificates USING btree (verification_code)`

## `public.student_cocurricular_activities`
- `student_cocurricular_activities_institution_student_idx`: `CREATE INDEX student_cocurricular_activities_institution_student_idx ON public.student_cocurricular_activities USING btree (institution_id, student_id, event_date DESC)`
- `student_cocurricular_activities_pkey`: `CREATE UNIQUE INDEX student_cocurricular_activities_pkey ON public.student_cocurricular_activities USING btree (id)`

## `public.student_competency_records`
- `student_competency_records_institution_student_idx`: `CREATE INDEX student_competency_records_institution_student_idx ON public.student_competency_records USING btree (institution_id, student_id, assessed_on DESC)`
- `student_competency_records_pkey`: `CREATE UNIQUE INDEX student_competency_records_pkey ON public.student_competency_records USING btree (id)`

## `public.student_counselling_appointments`
- `counselling_appointments_scope_idx`: `CREATE INDEX counselling_appointments_scope_idx ON public.student_counselling_appointments USING btree (institution_id, appointment_at DESC, status)`
- `student_counselling_appointments_pkey`: `CREATE UNIQUE INDEX student_counselling_appointments_pkey ON public.student_counselling_appointments USING btree (id)`

## `public.student_counselling_notes`
- `counselling_notes_student_idx`: `CREATE INDEX counselling_notes_student_idx ON public.student_counselling_notes USING btree (institution_id, student_id, note_date DESC)`
- `student_counselling_notes_pkey`: `CREATE UNIQUE INDEX student_counselling_notes_pkey ON public.student_counselling_notes USING btree (id)`

## `public.student_discipline_communications`
- `student_discipline_communications_parent_idx`: `CREATE INDEX student_discipline_communications_parent_idx ON public.student_discipline_communications USING btree (institution_id, sent_to_parent_user_id, communication_date DESC)`
- `student_discipline_communications_pkey`: `CREATE UNIQUE INDEX student_discipline_communications_pkey ON public.student_discipline_communications USING btree (id)`

## `public.student_documents`
- `student_documents_campus_scope_idx`: `CREATE INDEX student_documents_campus_scope_idx ON public.student_documents USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `student_documents_path_unique`: `CREATE UNIQUE INDEX student_documents_path_unique ON public.student_documents USING btree (institution_id, storage_path)`
- `student_documents_pkey`: `CREATE UNIQUE INDEX student_documents_pkey ON public.student_documents USING btree (id)`
- `student_documents_student_idx`: `CREATE INDEX student_documents_student_idx ON public.student_documents USING btree (institution_id, student_id, created_at DESC)`
- `student_documents_student_institution_fk_idx`: `CREATE INDEX student_documents_student_institution_fk_idx ON public.student_documents USING btree (student_id, institution_id)`
- `student_documents_uploaded_by_idx`: `CREATE INDEX student_documents_uploaded_by_idx ON public.student_documents USING btree (uploaded_by)`
- `student_documents_verified_by_idx`: `CREATE INDEX student_documents_verified_by_idx ON public.student_documents USING btree (verified_by)`

## `public.student_emergency_contacts`
- `student_emergency_contacts_pkey`: `CREATE UNIQUE INDEX student_emergency_contacts_pkey ON public.student_emergency_contacts USING btree (id)`
- `student_emergency_contacts_student_idx`: `CREATE INDEX student_emergency_contacts_student_idx ON public.student_emergency_contacts USING btree (institution_id, student_id, priority_order)`

## `public.student_guardians`
- `student_guardians_parent_idx`: `CREATE INDEX student_guardians_parent_idx ON public.student_guardians USING btree (parent_user_id)`
- `student_guardians_parent_institution_idx`: `CREATE INDEX student_guardians_parent_institution_idx ON public.student_guardians USING btree (parent_user_id, institution_id, student_id)`
- `student_guardians_pkey`: `CREATE UNIQUE INDEX student_guardians_pkey ON public.student_guardians USING btree (id)`
- `student_guardians_student_id_parent_user_id_key`: `CREATE UNIQUE INDEX student_guardians_student_id_parent_user_id_key ON public.student_guardians USING btree (student_id, parent_user_id)`
- `student_guardians_student_institution_idx`: `CREATE INDEX student_guardians_student_institution_idx ON public.student_guardians USING btree (student_id, institution_id)`

## `public.student_health_emergency`
- `student_health_emergency_pkey`: `CREATE UNIQUE INDEX student_health_emergency_pkey ON public.student_health_emergency USING btree (id)`
- `student_health_emergency_student_idx`: `CREATE INDEX student_health_emergency_student_idx ON public.student_health_emergency USING btree (institution_id, student_id)`
- `student_health_emergency_student_uq`: `CREATE UNIQUE INDEX student_health_emergency_student_uq ON public.student_health_emergency USING btree (institution_id, student_id)`

## `public.student_health_incidents`
- `student_health_incidents_pkey`: `CREATE UNIQUE INDEX student_health_incidents_pkey ON public.student_health_incidents USING btree (id)`
- `student_health_incidents_student_idx`: `CREATE INDEX student_health_incidents_student_idx ON public.student_health_incidents USING btree (institution_id, student_id, occurred_at DESC)`

## `public.student_health_records`
- `student_health_records_pkey`: `CREATE UNIQUE INDEX student_health_records_pkey ON public.student_health_records USING btree (id)`
- `student_health_records_student_idx`: `CREATE INDEX student_health_records_student_idx ON public.student_health_records USING btree (institution_id, student_id, record_date DESC)`

## `public.student_history`
- `student_history_campus_scope_idx`: `CREATE INDEX student_history_campus_scope_idx ON public.student_history USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `student_history_created_by_idx`: `CREATE INDEX student_history_created_by_idx ON public.student_history USING btree (created_by)`
- `student_history_pkey`: `CREATE UNIQUE INDEX student_history_pkey ON public.student_history USING btree (id)`
- `student_history_student_idx`: `CREATE INDEX student_history_student_idx ON public.student_history USING btree (institution_id, student_id, created_at DESC)`
- `student_history_student_institution_fk_idx`: `CREATE INDEX student_history_student_institution_fk_idx ON public.student_history USING btree (student_id, institution_id)`

## `public.student_leave_requests`
- `student_leave_institution_date_idx`: `CREATE INDEX student_leave_institution_date_idx ON public.student_leave_requests USING btree (institution_id, start_date DESC, status)`
- `student_leave_requests_pkey`: `CREATE UNIQUE INDEX student_leave_requests_pkey ON public.student_leave_requests USING btree (id)`
- `student_leave_student_idx`: `CREATE INDEX student_leave_student_idx ON public.student_leave_requests USING btree (student_id, start_date DESC)`

## `public.student_placements`
- `student_placements_campus_scope_idx`: `CREATE INDEX student_placements_campus_scope_idx ON public.student_placements USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `student_placements_class_institution_fk_idx`: `CREATE INDEX student_placements_class_institution_fk_idx ON public.student_placements USING btree (class_id, institution_id)`
- `student_placements_created_by_idx`: `CREATE INDEX student_placements_created_by_idx ON public.student_placements USING btree (created_by)`
- `student_placements_one_active_uq`: `CREATE UNIQUE INDEX student_placements_one_active_uq ON public.student_placements USING btree (institution_id, student_id) WHERE ((status = 'active'::text) AND (effective_to IS NULL))`
- `student_placements_pkey`: `CREATE UNIQUE INDEX student_placements_pkey ON public.student_placements USING btree (id)`
- `student_placements_student_history_idx`: `CREATE INDEX student_placements_student_history_idx ON public.student_placements USING btree (institution_id, student_id, effective_from DESC)`
- `student_placements_student_institution_fk_idx`: `CREATE INDEX student_placements_student_institution_fk_idx ON public.student_placements USING btree (student_id, institution_id)`

## `public.student_progress_history`
- `student_progress_history_institution_student_idx`: `CREATE INDEX student_progress_history_institution_student_idx ON public.student_progress_history USING btree (institution_id, student_id, observed_on DESC)`
- `student_progress_history_pkey`: `CREATE UNIQUE INDEX student_progress_history_pkey ON public.student_progress_history USING btree (id)`

## `public.student_skill_records`
- `student_skill_records_institution_student_idx`: `CREATE INDEX student_skill_records_institution_student_idx ON public.student_skill_records USING btree (institution_id, student_id, assessed_on DESC)`
- `student_skill_records_pkey`: `CREATE UNIQUE INDEX student_skill_records_pkey ON public.student_skill_records USING btree (id)`

## `public.student_transport_allocations`
- `student_transport_allocations_id_institution_uq`: `CREATE UNIQUE INDEX student_transport_allocations_id_institution_uq ON public.student_transport_allocations USING btree (id, institution_id)`
- `student_transport_allocations_pkey`: `CREATE UNIQUE INDEX student_transport_allocations_pkey ON public.student_transport_allocations USING btree (id)`
- `student_transport_created_by_idx`: `CREATE INDEX student_transport_created_by_idx ON public.student_transport_allocations USING btree (created_by)`
- `student_transport_route_fk_idx`: `CREATE INDEX student_transport_route_fk_idx ON public.student_transport_allocations USING btree (route_record_id, institution_id)`
- `student_transport_stop_fk_idx`: `CREATE INDEX student_transport_stop_fk_idx ON public.student_transport_allocations USING btree (stop_record_id, institution_id)`
- `student_transport_vehicle_fk_idx`: `CREATE INDEX student_transport_vehicle_fk_idx ON public.student_transport_allocations USING btree (vehicle_record_id, institution_id)`
- `transport_student_status_idx`: `CREATE INDEX transport_student_status_idx ON public.student_transport_allocations USING btree (institution_id, student_id, status, effective_from DESC)`

## `public.student_transport_fee_charges`
- `student_transport_fee_charge_period_uq`: `CREATE UNIQUE INDEX student_transport_fee_charge_period_uq ON public.student_transport_fee_charges USING btree (institution_id, allocation_id, billing_period)`
- `student_transport_fee_charges_due_idx`: `CREATE INDEX student_transport_fee_charges_due_idx ON public.student_transport_fee_charges USING btree (institution_id, due_date, status)`
- `student_transport_fee_charges_id_institution_uq`: `CREATE UNIQUE INDEX student_transport_fee_charges_id_institution_uq ON public.student_transport_fee_charges USING btree (id, institution_id)`
- `student_transport_fee_charges_pkey`: `CREATE UNIQUE INDEX student_transport_fee_charges_pkey ON public.student_transport_fee_charges USING btree (id)`

## `public.student_transport_fee_payments`
- `student_transport_fee_payments_charge_idx`: `CREATE INDEX student_transport_fee_payments_charge_idx ON public.student_transport_fee_payments USING btree (institution_id, charge_id, received_at DESC)`
- `student_transport_fee_payments_pkey`: `CREATE UNIQUE INDEX student_transport_fee_payments_pkey ON public.student_transport_fee_payments USING btree (id)`

## `public.students`
- `students_application_queue_idx`: `CREATE INDEX students_application_queue_idx ON public.students USING btree (institution_id, application_status, created_at DESC)`
- `students_application_reviewed_by_idx`: `CREATE INDEX students_application_reviewed_by_idx ON public.students USING btree (application_reviewed_by)`
- `students_campus_scope_idx`: `CREATE INDEX students_campus_scope_idx ON public.students USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `students_id_institution_uq`: `CREATE UNIQUE INDEX students_id_institution_uq ON public.students USING btree (id, institution_id)`
- `students_institution_class_section_idx`: `CREATE INDEX students_institution_class_section_idx ON public.students USING btree (institution_id, class_name, section_name)`
- `students_institution_id_admission_no_key`: `CREATE UNIQUE INDEX students_institution_id_admission_no_key ON public.students USING btree (institution_id, admission_no)`
- `students_institution_id_idx`: `CREATE INDEX students_institution_id_idx ON public.students USING btree (institution_id)`
- `students_pkey`: `CREATE UNIQUE INDEX students_pkey ON public.students USING btree (id)`
- `students_user_id_idx`: `CREATE INDEX students_user_id_idx ON public.students USING btree (user_id)`
- `students_user_id_key`: `CREATE UNIQUE INDEX students_user_id_key ON public.students USING btree (user_id)`

## `public.study_materials`
- `study_materials_class_fk_idx`: `CREATE INDEX study_materials_class_fk_idx ON public.study_materials USING btree (class_id, institution_id)`
- `study_materials_class_idx`: `CREATE INDEX study_materials_class_idx ON public.study_materials USING btree (institution_id, class_id, visibility, created_at DESC)`
- `study_materials_pkey`: `CREATE UNIQUE INDEX study_materials_pkey ON public.study_materials USING btree (id)`
- `study_materials_session_fk_idx`: `CREATE INDEX study_materials_session_fk_idx ON public.study_materials USING btree (academic_session_id, institution_id)`
- `study_materials_subject_fk_idx`: `CREATE INDEX study_materials_subject_fk_idx ON public.study_materials USING btree (subject_id, institution_id)`
- `study_materials_uploaded_by_idx`: `CREATE INDEX study_materials_uploaded_by_idx ON public.study_materials USING btree (uploaded_by)`

## `public.subjects`
- `subjects_campus_scope_idx`: `CREATE INDEX subjects_campus_scope_idx ON public.subjects USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `subjects_id_institution_uq`: `CREATE UNIQUE INDEX subjects_id_institution_uq ON public.subjects USING btree (id, institution_id)`
- `subjects_institution_code_compat_uidx`: `CREATE UNIQUE INDEX subjects_institution_code_compat_uidx ON public.subjects USING btree (institution_id, code) WHERE (code IS NOT NULL)`
- `subjects_institution_id_subject_code_key`: `CREATE UNIQUE INDEX subjects_institution_id_subject_code_key ON public.subjects USING btree (institution_id, subject_code)`
- `subjects_institution_idx`: `CREATE INDEX subjects_institution_idx ON public.subjects USING btree (institution_id)`
- `subjects_pkey`: `CREATE UNIQUE INDEX subjects_pkey ON public.subjects USING btree (id)`

## `public.supplier_directory`
- `supplier_directory_code_uq`: `CREATE UNIQUE INDEX supplier_directory_code_uq ON public.supplier_directory USING btree (institution_id, supplier_code)`
- `supplier_directory_id_institution_uq`: `CREATE UNIQUE INDEX supplier_directory_id_institution_uq ON public.supplier_directory USING btree (id, institution_id)`
- `supplier_directory_pkey`: `CREATE UNIQUE INDEX supplier_directory_pkey ON public.supplier_directory USING btree (id)`

## `public.supplier_invoices`
- `supplier_invoices_due_idx`: `CREATE INDEX supplier_invoices_due_idx ON public.supplier_invoices USING btree (institution_id, due_date, status)`
- `supplier_invoices_number_uq`: `CREATE UNIQUE INDEX supplier_invoices_number_uq ON public.supplier_invoices USING btree (institution_id, supplier_id, invoice_number)`
- `supplier_invoices_pkey`: `CREATE UNIQUE INDEX supplier_invoices_pkey ON public.supplier_invoices USING btree (id)`

## `public.supplier_quotes`
- `procurement_quotes_request_idx`: `CREATE INDEX procurement_quotes_request_idx ON public.supplier_quotes USING btree (institution_id, request_id, status, total_amount)`
- `supplier_quotes_pkey`: `CREATE UNIQUE INDEX supplier_quotes_pkey ON public.supplier_quotes USING btree (id)`
- `supplier_quotes_quote_uq`: `CREATE UNIQUE INDEX supplier_quotes_quote_uq ON public.supplier_quotes USING btree (institution_id, supplier_id, quote_number)`

## `public.teacher_assignments`
- `teacher_assignments_campus_scope_idx`: `CREATE INDEX teacher_assignments_campus_scope_idx ON public.teacher_assignments USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `teacher_assignments_pkey`: `CREATE UNIQUE INDEX teacher_assignments_pkey ON public.teacher_assignments USING btree (id)`
- `teacher_assignments_teacher_status_idx`: `CREATE INDEX teacher_assignments_teacher_status_idx ON public.teacher_assignments USING btree (institution_id, teacher_id, status)`
- `teacher_assignments_unique_scope_uq`: `CREATE UNIQUE INDEX teacher_assignments_unique_scope_uq ON public.teacher_assignments USING btree (institution_id, teacher_id, subject_id, class_id, academic_session_id, COALESCE(start_date, '0001-01-01'::date))`

## `public.teachers`
- `teachers_campus_scope_idx`: `CREATE INDEX teachers_campus_scope_idx ON public.teachers USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `teachers_email_institution_uq`: `CREATE UNIQUE INDEX teachers_email_institution_uq ON public.teachers USING btree (institution_id, lower(btrim(email)))`
- `teachers_employee_no_institution_uq`: `CREATE UNIQUE INDEX teachers_employee_no_institution_uq ON public.teachers USING btree (institution_id, lower(btrim(employee_no)))`
- `teachers_id_institution_uq`: `CREATE UNIQUE INDEX teachers_id_institution_uq ON public.teachers USING btree (id, institution_id)`
- `teachers_institution_id_employee_no_key`: `CREATE UNIQUE INDEX teachers_institution_id_employee_no_key ON public.teachers USING btree (institution_id, employee_no)`
- `teachers_pkey`: `CREATE UNIQUE INDEX teachers_pkey ON public.teachers USING btree (id)`
- `teachers_public_directory_idx`: `CREATE INDEX teachers_public_directory_idx ON public.teachers USING btree (institution_id, is_public_profile, is_principal, public_profile_order) WHERE (employment_status = 'active'::text)`

## `public.timetable_entries`
- `timetable_class_rel_idx`: `CREATE INDEX timetable_class_rel_idx ON public.timetable_entries USING btree (class_id, institution_id)`
- `timetable_entries_campus_scope_idx`: `CREATE INDEX timetable_entries_campus_scope_idx ON public.timetable_entries USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `timetable_entries_id_institution_uq`: `CREATE UNIQUE INDEX timetable_entries_id_institution_uq ON public.timetable_entries USING btree (id, institution_id)`
- `timetable_entries_pkey`: `CREATE UNIQUE INDEX timetable_entries_pkey ON public.timetable_entries USING btree (id)`
- `timetable_room_rel_idx`: `CREATE INDEX timetable_room_rel_idx ON public.timetable_entries USING btree (room_id, institution_id)`
- `timetable_session_rel_idx`: `CREATE INDEX timetable_session_rel_idx ON public.timetable_entries USING btree (academic_session_id, institution_id)`
- `timetable_subject_rel_idx`: `CREATE INDEX timetable_subject_rel_idx ON public.timetable_entries USING btree (subject_id, institution_id)`
- `timetable_teacher_rel_idx`: `CREATE INDEX timetable_teacher_rel_idx ON public.timetable_entries USING btree (teacher_id, institution_id)`

## `public.transport_attendance_events`
- `transport_attendance_events_allocation_idx`: `CREATE INDEX transport_attendance_events_allocation_idx ON public.transport_attendance_events USING btree (institution_id, allocation_id, occurred_at DESC)`
- `transport_attendance_events_institution_time_idx`: `CREATE INDEX transport_attendance_events_institution_time_idx ON public.transport_attendance_events USING btree (institution_id, occurred_at DESC)`
- `transport_attendance_events_pkey`: `CREATE UNIQUE INDEX transport_attendance_events_pkey ON public.transport_attendance_events USING btree (id)`

## `public.visitor_entries`
- `visitor_entries_badge_uq`: `CREATE UNIQUE INDEX visitor_entries_badge_uq ON public.visitor_entries USING btree (institution_id, badge_number)`
- `visitor_entries_date_idx`: `CREATE INDEX visitor_entries_date_idx ON public.visitor_entries USING btree (institution_id, visit_date DESC, status)`
- `visitor_entries_host_idx`: `CREATE INDEX visitor_entries_host_idx ON public.visitor_entries USING btree (institution_id, host_teacher_id, visit_date DESC)`
- `visitor_entries_pkey`: `CREATE UNIQUE INDEX visitor_entries_pkey ON public.visitor_entries USING btree (id)`

## `public.website_content_versions`
- `website_content_versions_institution_created_idx`: `CREATE INDEX website_content_versions_institution_created_idx ON public.website_content_versions USING btree (institution_id, created_at DESC)`
- `website_content_versions_pkey`: `CREATE UNIQUE INDEX website_content_versions_pkey ON public.website_content_versions USING btree (id)`
- `website_content_versions_setting_created_idx`: `CREATE INDEX website_content_versions_setting_created_idx ON public.website_content_versions USING btree (website_setting_id, created_at DESC)`
- `website_content_versions_version_number_key`: `CREATE UNIQUE INDEX website_content_versions_version_number_key ON public.website_content_versions USING btree (version_number)`

## `public.work_tasks`
- `work_tasks_assignee_idx`: `CREATE INDEX work_tasks_assignee_idx ON public.work_tasks USING btree (institution_id, lower(assigned_to_email), status)`
- `work_tasks_campus_scope_idx`: `CREATE INDEX work_tasks_campus_scope_idx ON public.work_tasks USING btree (campus_id, institution_id) WHERE (campus_id IS NOT NULL)`
- `work_tasks_institution_due_idx`: `CREATE INDEX work_tasks_institution_due_idx ON public.work_tasks USING btree (institution_id, due_date)`
- `work_tasks_pkey`: `CREATE UNIQUE INDEX work_tasks_pkey ON public.work_tasks USING btree (id)`

## `public.workflow_approvals`
- `workflow_approval_queue_idx`: `CREATE INDEX workflow_approval_queue_idx ON public.workflow_approvals USING btree (institution_id, status, requested_at DESC)`
- `workflow_approvals_pkey`: `CREATE UNIQUE INDEX workflow_approvals_pkey ON public.workflow_approvals USING btree (id)`
- `workflow_approvals_requested_by_idx`: `CREATE INDEX workflow_approvals_requested_by_idx ON public.workflow_approvals USING btree (requested_by)`
- `workflow_approvals_reviewed_by_idx`: `CREATE INDEX workflow_approvals_reviewed_by_idx ON public.workflow_approvals USING btree (reviewed_by)`
