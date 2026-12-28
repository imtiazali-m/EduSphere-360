# GIDC 360 — Live public schema inventory

**Captured:** 4 December 2026
**Supabase project ID:** `osqhgsqrqhollxxtwrgy`
**Scope:** All application tables in the `public` schema. Supabase-managed schemas (`auth`, `storage`, `realtime`, `vault`, `extensions`, `graphql`, `graphql_public`, and `supabase_migrations`) are platform-owned; they are not application migration targets.

**Application tables captured:** 174. Column names, SQL types, nullability, primary keys, foreign keys and declared unique constraints below were extracted from PostgreSQL catalogue metadata. No row-level data is included.

## Inventory

### `public.academic_calendar_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, academic_session_id uuid NULL, campus_id uuid NULL, class_id uuid NULL, title text NOT NULL, event_type text NOT NULL, description text NULL, start_date date NOT NULL, end_date date NOT NULL, all_day boolean NOT NULL, start_time time without time zone NULL, end_time time without time zone NULL, audience text NOT NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: academic_calendar_events_academic_session_id_institution_i_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); academic_calendar_events_campus_id_institution_id_fkey: campus_id, institution_id -> public.campuses(id, institution_id); academic_calendar_events_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); academic_calendar_events_created_by_fkey: created_by -> auth.users(id); academic_calendar_events_institution_id_fkey: institution_id -> public.institutions(id)

### `public.academic_preferences`
- Primary key: `institution_id`
- Columns: institution_id uuid NOT NULL, online_learning_enabled boolean NOT NULL, updated_by uuid NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: academic_preferences_institution_id_fkey: institution_id -> public.institutions(id); academic_preferences_updated_by_fkey: updated_by -> auth.users(id)

### `public.academic_sessions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, session_name text NOT NULL, start_date date NULL, end_date date NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, name text NULL, code text NULL, description text NULL, is_current boolean NOT NULL, is_active boolean NOT NULL, campus_id uuid NULL
- Declared unique constraints: academic_sessions_id_institution_uq(id, institution_id); academic_sessions_institution_id_session_name_key(institution_id, session_name)
- Foreign keys: academic_sessions_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); academic_sessions_created_by_fkey: created_by -> auth.users(id); academic_sessions_institution_id_fkey: institution_id -> public.institutions(id)

### `public.academic_terms`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, academic_session_id uuid NOT NULL, term_name text NOT NULL, term_code text NULL, term_type text NOT NULL, term_order integer NOT NULL, start_date date NOT NULL, end_date date NOT NULL, status text NOT NULL, is_current boolean NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: academic_terms_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); academic_terms_created_by_fkey: created_by -> auth.users(id); academic_terms_institution_id_fkey: institution_id -> public.institutions(id)

### `public.admission_enquiries`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, enquiry_no text NOT NULL, student_name text NOT NULL, date_of_birth date NULL, class_applied_for text NOT NULL, academic_session text NULL, guardian_name text NOT NULL, guardian_relationship text NULL, guardian_phone text NOT NULL, guardian_email text NULL, source text NOT NULL, assigned_to uuid NULL, follow_up_date date NULL, status text NOT NULL, notes text NULL, converted_student_id uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: admission_enquiries_id_institution_uq(id, institution_id); admission_enquiries_institution_enquiry_no_uq(institution_id, enquiry_no)
- Foreign keys: admission_enquiries_assigned_to_fkey: assigned_to -> auth.users(id); admission_enquiries_campus_fk: campus_id, institution_id -> public.campuses(id, institution_id); admission_enquiries_created_by_fkey: created_by -> auth.users(id); admission_enquiries_institution_id_fkey: institution_id -> public.institutions(id); admission_enquiries_student_fk: converted_student_id, institution_id -> public.students(id, institution_id)

### `public.alumni_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, graduation_date date NOT NULL, graduating_class text NULL, qualification_or_award text NULL, final_grade text NULL, contact_email text NULL, contact_phone text NULL, current_organization text NULL, current_occupation text NULL, city text NULL, communication_consent boolean NOT NULL, consent_captured_at timestamp with time zone NULL, status text NOT NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: alumni_records_student_uq(institution_id, student_id)
- Foreign keys: alumni_records_created_by_fkey: created_by -> auth.users(id); alumni_records_institution_id_fkey: institution_id -> public.institutions(id); alumni_records_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.announcement_reads`
- Primary key: `announcement_id, user_id`
- Columns: institution_id uuid NOT NULL, announcement_id uuid NOT NULL, user_id uuid NOT NULL, read_at timestamp with time zone NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: announcement_reads_announcement_id_fkey: announcement_id -> public.announcements(id); announcement_reads_institution_id_fkey: institution_id -> public.institutions(id); announcement_reads_user_id_fkey: user_id -> auth.users(id)

### `public.announcements`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, title text NOT NULL, body text NOT NULL, audience text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL, is_public boolean NOT NULL, published_at timestamp with time zone NULL, image_url text NULL
- Declared unique constraints: none detected
- Foreign keys: announcements_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); announcements_created_by_fkey: created_by -> auth.users(id); announcements_institution_id_fkey: institution_id -> public.institutions(id)

### `public.assessment_paper_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, paper_id uuid NOT NULL, question_id uuid NOT NULL, sequence_no integer NOT NULL, marks_override numeric NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: assessment_paper_items_question_uq(paper_id, question_id); assessment_paper_items_sequence_uq(paper_id, sequence_no)
- Foreign keys: assessment_paper_items_institution_id_fkey: institution_id -> public.institutions(id); assessment_paper_items_paper_fk: paper_id, institution_id -> public.assessment_papers(id, institution_id); assessment_paper_items_question_fk: question_id, institution_id -> public.question_bank_items(id, institution_id)

### `public.assessment_papers`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, paper_code text NOT NULL, title text NOT NULL, subject_id uuid NULL, class_id uuid NULL, academic_session_id uuid NULL, examination_id uuid NULL, duration_minutes integer NOT NULL, maximum_marks numeric NOT NULL, instructions text NULL, status text NOT NULL, created_by uuid NOT NULL, approved_by uuid NULL, approved_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: assessment_papers_code_uq(institution_id, paper_code); assessment_papers_id_institution_uq(id, institution_id)
- Foreign keys: assessment_papers_approved_by_fkey: approved_by -> auth.users(id); assessment_papers_class_fk: class_id, institution_id -> public.classes(id, institution_id); assessment_papers_created_by_fkey: created_by -> auth.users(id); assessment_papers_institution_id_fkey: institution_id -> public.institutions(id); assessment_papers_session_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); assessment_papers_subject_fk: subject_id, institution_id -> public.subjects(id, institution_id)

### `public.assignment_submissions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, assignment_id uuid NOT NULL, student_id uuid NOT NULL, assignment_title text NOT NULL, student_name text NOT NULL, submission_text text NOT NULL, attachment_url text NULL, submitted_at timestamp with time zone NOT NULL, status text NOT NULL, marks_obtained numeric NULL, feedback text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: assignment_submissions_assignment_id_student_id_key(assignment_id, student_id)
- Foreign keys: assignment_submissions_assignment_id_fkey: assignment_id -> public.assignments(id); assignment_submissions_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); assignment_submissions_created_by_fkey: created_by -> auth.users(id); assignment_submissions_institution_id_fkey: institution_id -> public.institutions(id); assignment_submissions_student_id_fkey: student_id -> public.students(id)

### `public.assignments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, title text NOT NULL, class_name text NOT NULL, subject text NULL, description text NULL, due_date date NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, section_name text NULL, academic_session text NULL, points numeric NOT NULL, attachment_url text NULL, published_at timestamp with time zone NULL, campus_id uuid NULL, class_id uuid NULL, subject_id uuid NULL, teacher_id uuid NULL, academic_session_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: assignments_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); assignments_class_rel_fk: class_id, institution_id -> public.classes(id, institution_id); assignments_created_by_fkey: created_by -> auth.users(id); assignments_institution_id_fkey: institution_id -> public.institutions(id); assignments_session_rel_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); assignments_subject_rel_fk: subject_id, institution_id -> public.subjects(id, institution_id); assignments_teacher_rel_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.attendance`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NULL, student_name text NOT NULL, class_name text NOT NULL, attendance_date date NOT NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, period_label text NOT NULL, register_id uuid NULL, campus_id uuid NULL, academic_session_id uuid NULL, source text NOT NULL, recorded_at timestamp with time zone NOT NULL, arrival_time time without time zone NULL, departure_time time without time zone NULL, minutes_late integer NOT NULL, early_departure_minutes integer NOT NULL, correction_reason text NULL, corrected_by uuid NULL, corrected_at timestamp with time zone NULL
- Declared unique constraints: none detected
- Foreign keys: attendance_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); attendance_corrected_by_fkey: corrected_by -> auth.users(id); attendance_created_by_fkey: created_by -> auth.users(id); attendance_institution_id_fkey: institution_id -> public.institutions(id); attendance_register_fk: register_id -> public.attendance_registers(id); attendance_session_institution_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); attendance_student_id_fkey: student_id -> public.students(id)

### `public.attendance_device_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, source_id uuid NOT NULL, external_event_id text NOT NULL, student_id uuid NULL, teacher_id uuid NULL, occurred_at timestamp with time zone NOT NULL, event_kind text NOT NULL, processing_status text NOT NULL, raw_payload jsonb NOT NULL, processed_at timestamp with time zone NULL, error_message text NULL, created_at timestamp with time zone NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_action text NULL, review_note text NULL, correction_reason text NULL, attendance_register_id uuid NULL, attendance_record_id uuid NULL, attendance_record_type text NULL
- Declared unique constraints: attendance_device_event_uq(institution_id, source_id, external_event_id)
- Foreign keys: attendance_device_events_attendance_register_id_fkey: attendance_register_id -> public.attendance_registers(id); attendance_device_events_institution_id_fkey: institution_id -> public.institutions(id); attendance_device_events_reviewed_by_fkey: reviewed_by -> auth.users(id); attendance_device_events_source_id_fkey: source_id -> public.attendance_device_sources(id); attendance_device_student_fk: student_id, institution_id -> public.students(id, institution_id); attendance_device_teacher_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.attendance_device_sources`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, name text NOT NULL, provider_type text NOT NULL, status text NOT NULL, external_device_id text NULL, public_settings jsonb NOT NULL, last_synced_at timestamp with time zone NULL, last_error text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: attendance_device_sources_created_by_fkey: created_by -> auth.users(id); attendance_device_sources_institution_id_fkey: institution_id -> public.institutions(id)

### `public.attendance_registers`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, academic_session_id uuid NULL, population text NOT NULL, class_name text NULL, section_name text NULL, attendance_date date NOT NULL, period_label text NOT NULL, method text NOT NULL, status text NOT NULL, total_count integer NOT NULL, present_count integer NOT NULL, absent_count integer NOT NULL, late_count integer NOT NULL, notes text NULL, created_by uuid NULL, published_by uuid NULL, published_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: attendance_register_campus_fk: campus_id, institution_id -> public.campuses(id, institution_id); attendance_register_session_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); attendance_registers_created_by_fkey: created_by -> auth.users(id); attendance_registers_institution_id_fkey: institution_id -> public.institutions(id); attendance_registers_published_by_fkey: published_by -> auth.users(id)

### `public.cafeteria_daily_availability`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, menu_item_id uuid NOT NULL, availability_date date NOT NULL, quantity_available numeric NOT NULL, quantity_sold numeric NOT NULL, status text NOT NULL, updated_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: cafeteria_daily_availability_unique(institution_id, menu_item_id, availability_date)
- Foreign keys: cafeteria_daily_availability_institution_id_fkey: institution_id -> public.institutions(id); cafeteria_daily_availability_menu_fk: menu_item_id, institution_id -> public.cafeteria_menu_items(id, institution_id); cafeteria_daily_availability_updated_by_fkey: updated_by -> auth.users(id)

### `public.cafeteria_meal_plans`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, plan_code text NOT NULL, name text NOT NULL, description text NULL, audience text NOT NULL, meal_period text NOT NULL, price numeric NOT NULL, starts_on date NULL, ends_on date NULL, max_servings_per_day integer NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: cafeteria_meal_plans_code_uq(institution_id, plan_code); cafeteria_meal_plans_id_institution_uq(id, institution_id)
- Foreign keys: cafeteria_meal_plans_created_by_fkey: created_by -> auth.users(id); cafeteria_meal_plans_institution_id_fkey: institution_id -> public.institutions(id)

### `public.cafeteria_menu_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, menu_code text NOT NULL, name text NOT NULL, category text NULL, meal_period text NOT NULL, unit text NOT NULL, unit_price numeric NOT NULL, stock_item_id uuid NULL, is_active boolean NOT NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: cafeteria_menu_items_code_uq(institution_id, menu_code); cafeteria_menu_items_id_institution_uq(id, institution_id)
- Foreign keys: cafeteria_menu_items_created_by_fkey: created_by -> auth.users(id); cafeteria_menu_items_institution_id_fkey: institution_id -> public.institutions(id); cafeteria_menu_stock_item_fk: stock_item_id, institution_id -> public.institutional_records(id, institution_id)

### `public.cafeteria_sale_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, sale_id uuid NOT NULL, menu_item_id uuid NOT NULL, quantity numeric NOT NULL, unit_price numeric NOT NULL, line_total numeric NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: cafeteria_sale_items_institution_id_fkey: institution_id -> public.institutions(id); cafeteria_sale_items_menu_fk: menu_item_id, institution_id -> public.cafeteria_menu_items(id, institution_id); cafeteria_sale_items_sale_fk: sale_id, institution_id -> public.cafeteria_sales(id, institution_id)

### `public.cafeteria_sales`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, receipt_number text NOT NULL, sale_at timestamp with time zone NOT NULL, buyer_label text NULL, buyer_type text NOT NULL, payment_method text NOT NULL, payment_status text NOT NULL, total_amount numeric NOT NULL, sold_by uuid NOT NULL, notes text NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: cafeteria_sales_id_institution_uq(id, institution_id); cafeteria_sales_receipt_uq(institution_id, receipt_number)
- Foreign keys: cafeteria_sales_institution_id_fkey: institution_id -> public.institutions(id); cafeteria_sales_sold_by_fkey: sold_by -> auth.users(id)

### `public.campuses`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_code text NULL, name text NOT NULL, address text NULL, phone text NULL, email text NULL, is_headquarters boolean NOT NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, branch_head_name text NULL, academic_settings jsonb NOT NULL, operational_settings jsonb NOT NULL
- Declared unique constraints: none detected
- Foreign keys: campuses_created_by_fkey: created_by -> auth.users(id); campuses_institution_id_fkey: institution_id -> public.institutions(id)

### `public.class_coverage_assignments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, leave_request_id uuid NULL, timetable_entry_id uuid NOT NULL, original_teacher_id uuid NOT NULL, substitute_teacher_id uuid NULL, coverage_date date NOT NULL, period_label text NOT NULL, class_name text NOT NULL, subject text NULL, status text NOT NULL, notes text NULL, assigned_by uuid NULL, published_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: class_coverage_assignments_assigned_by_fkey: assigned_by -> auth.users(id); class_coverage_assignments_institution_id_fkey: institution_id -> public.institutions(id); class_coverage_leave_institution_fk: leave_request_id, institution_id -> public.employee_leave_requests(id, institution_id); class_coverage_original_teacher_fk: original_teacher_id, institution_id -> public.teachers(id, institution_id); class_coverage_sub_teacher_fk: substitute_teacher_id, institution_id -> public.teachers(id, institution_id); class_coverage_timetable_fk: timetable_entry_id, institution_id -> public.timetable_entries(id, institution_id)

### `public.class_teacher_assignments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_id uuid NOT NULL, teacher_id uuid NOT NULL, academic_session_id uuid NOT NULL, is_primary boolean NOT NULL, start_date date NULL, end_date date NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: class_teacher_assignments_academic_session_id_institution__fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); class_teacher_assignments_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); class_teacher_assignments_created_by_fkey: created_by -> auth.users(id); class_teacher_assignments_institution_id_fkey: institution_id -> public.institutions(id); class_teacher_assignments_teacher_id_institution_id_fkey: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.classes`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, program_id uuid NULL, academic_session_id uuid NULL, name text NOT NULL, code text NULL, description text NULL, section text NULL, grade_level text NULL, capacity integer NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: classes_id_institution_uq(id, institution_id); classes_institution_id_code_key(institution_id, code)
- Foreign keys: classes_academic_session_id_fkey: academic_session_id -> public.academic_sessions(id); classes_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); classes_created_by_fkey: created_by -> auth.users(id); classes_institution_id_fkey: institution_id -> public.institutions(id); classes_program_id_fkey: program_id -> public.programs(id)

### `public.classroom_activities`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_id uuid NOT NULL, subject_id uuid NULL, academic_session_id uuid NULL, teacher_id uuid NULL, activity_date date NOT NULL, activity_type text NOT NULL, title text NOT NULL, description text NULL, participation_summary text NULL, visibility text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: classroom_activities_id_institution_id_key(id, institution_id)
- Foreign keys: classroom_activities_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); classroom_activities_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); classroom_activities_created_by_fkey: created_by -> auth.users(id); classroom_activities_institution_id_fkey: institution_id -> public.institutions(id); classroom_activities_subject_id_institution_id_fkey: subject_id, institution_id -> public.subjects(id, institution_id); classroom_activities_teacher_id_institution_id_fkey: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.classroom_activity_participants`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, activity_id uuid NOT NULL, student_id uuid NOT NULL, participation_status text NOT NULL, notes text NULL, recorded_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: classroom_activity_participants_activity_id_student_id_key(activity_id, student_id)
- Foreign keys: classroom_activity_participants_activity_id_institution_id_fkey: activity_id, institution_id -> public.classroom_activities(id, institution_id); classroom_activity_participants_institution_id_fkey: institution_id -> public.institutions(id); classroom_activity_participants_recorded_by_fkey: recorded_by -> auth.users(id); classroom_activity_participants_student_id_institution_id_fkey: student_id, institution_id -> public.students(id, institution_id)

### `public.curriculum_units`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, unit_code text NULL, title text NOT NULL, subject_id uuid NOT NULL, class_id uuid NOT NULL, academic_session_id uuid NULL, sequence_no integer NOT NULL, overview text NULL, learning_objectives jsonb NOT NULL, learning_outcomes jsonb NOT NULL, resource_links jsonb NOT NULL, planned_start date NULL, planned_end date NULL, status text NOT NULL, created_by uuid NOT NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: curriculum_units_code_uq(institution_id, unit_code, class_id, academic_session_id); curriculum_units_id_institution_unique(id, institution_id)
- Foreign keys: curriculum_units_class_fk: class_id, institution_id -> public.classes(id, institution_id); curriculum_units_created_by_fkey: created_by -> auth.users(id); curriculum_units_institution_id_fkey: institution_id -> public.institutions(id); curriculum_units_session_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); curriculum_units_subject_fk: subject_id, institution_id -> public.subjects(id, institution_id); curriculum_units_updated_by_fkey: updated_by -> auth.users(id)

### `public.data_transfer_jobs`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, job_type text NOT NULL, module_key text NULL, file_name text NULL, file_format text NULL, status text NOT NULL, total_rows integer NOT NULL, successful_rows integer NOT NULL, rejected_rows integer NOT NULL, storage_path text NULL, error_summary text NULL, details jsonb NOT NULL, requested_by uuid NULL, completed_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: data_transfer_jobs_institution_id_fkey: institution_id -> public.institutions(id); data_transfer_jobs_requested_by_fkey: requested_by -> auth.users(id)

### `public.departments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, department_code text NOT NULL, name text NOT NULL, head_name text NULL, email text NULL, phone text NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, code text NULL, description text NULL, is_active boolean NOT NULL, campus_id uuid NULL
- Declared unique constraints: departments_institution_id_department_code_key(institution_id, department_code)
- Foreign keys: departments_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); departments_created_by_fkey: created_by -> auth.users(id); departments_institution_id_fkey: institution_id -> public.institutions(id)

### `public.designations`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, department_id uuid NULL, name text NOT NULL, code text NULL, description text NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: designations_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); designations_created_by_fkey: created_by -> auth.users(id); designations_department_institution_fk: department_id, institution_id -> public.departments(id, institution_id); designations_institution_id_fkey: institution_id -> public.institutions(id)

### `public.employee_appraisals`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, review_period_start date NOT NULL, review_period_end date NOT NULL, reviewer_id uuid NOT NULL, status text NOT NULL, overall_rating numeric NULL, goals text NULL, strengths text NULL, improvement_areas text NULL, development_plan text NULL, reviewer_summary text NULL, employee_response text NULL, next_review_date date NULL, acknowledged_at timestamp with time zone NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: employee_appraisals_created_by_fkey: created_by -> auth.users(id); employee_appraisals_employee_fk: teacher_id, institution_id -> public.teachers(id, institution_id); employee_appraisals_institution_id_fkey: institution_id -> public.institutions(id); employee_appraisals_reviewer_id_fkey: reviewer_id -> auth.users(id)

### `public.employee_attendance`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, attendance_date date NOT NULL, check_in_time time without time zone NULL, check_out_time time without time zone NULL, status text NOT NULL, notes text NULL, recorded_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, register_id uuid NULL, source text NOT NULL, campus_id uuid NULL, shift_id uuid NULL, minutes_late integer NOT NULL, early_departure_minutes integer NOT NULL, correction_reason text NULL, corrected_by uuid NULL, corrected_at timestamp with time zone NULL
- Declared unique constraints: employee_attendance_unique_day(institution_id, teacher_id, attendance_date)
- Foreign keys: employee_attendance_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); employee_attendance_corrected_by_fkey: corrected_by -> auth.users(id); employee_attendance_institution_id_fkey: institution_id -> public.institutions(id); employee_attendance_recorded_by_fkey: recorded_by -> auth.users(id); employee_attendance_register_fk: register_id -> public.attendance_registers(id); employee_attendance_shift_id_fkey: shift_id -> public.employee_shifts(id); employee_attendance_teacher_institution_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.employee_contracts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, contract_no text NOT NULL, contract_type text NOT NULL, start_date date NOT NULL, end_date date NULL, probation_end_date date NULL, notice_period_days integer NULL, status text NOT NULL, staff_document_id uuid NULL, issued_at date NULL, signed_at date NULL, terminated_at date NULL, termination_reason text NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: employee_contracts_id_institution_uq(id, institution_id); employee_contracts_institution_number_uq(institution_id, contract_no)
- Foreign keys: employee_contracts_created_by_fkey: created_by -> auth.users(id); employee_contracts_document_fk: staff_document_id, institution_id -> public.staff_documents(id, institution_id); employee_contracts_employee_fk: teacher_id, institution_id -> public.teachers(id, institution_id); employee_contracts_institution_id_fkey: institution_id -> public.institutions(id)

### `public.employee_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, event_type text NOT NULL, effective_date date NOT NULL, old_values jsonb NULL, new_values jsonb NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: employee_history_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); employee_history_created_by_fkey: created_by -> auth.users(id); employee_history_institution_id_fkey: institution_id -> public.institutions(id)

### `public.employee_leave_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, leave_type text NOT NULL, start_date date NOT NULL, end_date date NOT NULL, day_count numeric NOT NULL, reason text NOT NULL, status text NOT NULL, review_notes text NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL, supporting_document_path text NULL
- Declared unique constraints: none detected
- Foreign keys: employee_leave_requests_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); employee_leave_requests_created_by_fkey: created_by -> auth.users(id); employee_leave_requests_institution_id_fkey: institution_id -> public.institutions(id); employee_leave_requests_reviewed_by_fkey: reviewed_by -> auth.users(id); employee_leave_teacher_institution_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.employee_qualifications`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, qualification_name text NOT NULL, field_of_study text NULL, awarding_institution text NOT NULL, date_awarded date NULL, expiry_date date NULL, grade_or_result text NULL, verification_status text NOT NULL, verified_by uuid NULL, verified_at timestamp with time zone NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: employee_qualifications_created_by_fkey: created_by -> auth.users(id); employee_qualifications_employee_fk: teacher_id, institution_id -> public.teachers(id, institution_id); employee_qualifications_institution_id_fkey: institution_id -> public.institutions(id); employee_qualifications_verified_by_fkey: verified_by -> auth.users(id)

### `public.employee_salary_components`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, salary_profile_id uuid NOT NULL, code text NOT NULL, label text NOT NULL, component_type text NOT NULL, amount numeric NOT NULL, is_taxable boolean NOT NULL, effective_from date NOT NULL, effective_to date NULL, status text NOT NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: employee_salary_components_created_by_fkey: created_by -> auth.users(id); employee_salary_components_institution_id_fkey: institution_id -> public.institutions(id); employee_salary_components_profile_fk: salary_profile_id, institution_id -> public.employee_salary_profiles(id, institution_id)

### `public.employee_salary_profiles`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, base_salary numeric NOT NULL, monthly_allowances numeric NOT NULL, monthly_deductions numeric NOT NULL, currency text NOT NULL, pay_frequency text NOT NULL, effective_from date NOT NULL, effective_to date NULL, status text NOT NULL, notes text NULL, created_by uuid NOT NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: employee_salary_profiles_created_by_fkey: created_by -> auth.users(id); employee_salary_profiles_institution_id_fkey: institution_id -> public.institutions(id); employee_salary_profiles_teacher_fk: teacher_id, institution_id -> public.teachers(id, institution_id); employee_salary_profiles_updated_by_fkey: updated_by -> auth.users(id)

### `public.employee_shifts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, name text NOT NULL, start_time time without time zone NOT NULL, end_time time without time zone NOT NULL, grace_minutes integer NOT NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: employee_shifts_name_unique(institution_id, name)
- Foreign keys: employee_shifts_campus_id_fkey: campus_id -> public.campuses(id); employee_shifts_created_by_fkey: created_by -> auth.users(id); employee_shifts_institution_id_fkey: institution_id -> public.institutions(id)

### `public.exam_results`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, student_name text NOT NULL, exam_title text NOT NULL, subject text NOT NULL, marks_obtained numeric NOT NULL, total_marks numeric NOT NULL, grade text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, exam_id uuid NULL, remarks text NULL, result_status text NOT NULL, campus_id uuid NULL, is_absent boolean NOT NULL, approval_status text NOT NULL, submitted_by uuid NULL, submitted_at timestamp with time zone NULL, checked_by uuid NULL, checked_at timestamp with time zone NULL, approved_by uuid NULL, approved_at timestamp with time zone NULL, published_by uuid NULL, published_at timestamp with time zone NULL, correction_reason text NULL
- Declared unique constraints: none detected
- Foreign keys: exam_results_approved_by_fkey: approved_by -> auth.users(id); exam_results_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); exam_results_checked_by_fkey: checked_by -> auth.users(id); exam_results_created_by_fkey: created_by -> auth.users(id); exam_results_exam_id_fkey: exam_id -> public.exams(id); exam_results_institution_id_fkey: institution_id -> public.institutions(id); exam_results_published_by_fkey: published_by -> auth.users(id); exam_results_student_id_fkey: student_id -> public.students(id); exam_results_submitted_by_fkey: submitted_by -> auth.users(id)

### `public.examination_assessment_rubrics`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, rubric_name text NOT NULL, description text NULL, criteria jsonb NOT NULL, maximum_marks numeric NOT NULL, subject_id uuid NULL, class_id uuid NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: examination_assessment_rubrics_class_id_fkey: class_id -> public.classes(id); examination_assessment_rubrics_created_by_fkey: created_by -> auth.users(id); examination_assessment_rubrics_institution_id_fkey: institution_id -> public.institutions(id); examination_assessment_rubrics_subject_id_fkey: subject_id -> public.subjects(id)

### `public.examination_assessment_weights`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, academic_session_id uuid NULL, class_id uuid NULL, subject_id uuid NULL, component_name text NOT NULL, weight_percent numeric NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: examination_assessment_weights_academic_session_id_fkey: academic_session_id -> public.academic_sessions(id); examination_assessment_weights_class_id_fkey: class_id -> public.classes(id); examination_assessment_weights_created_by_fkey: created_by -> auth.users(id); examination_assessment_weights_institution_id_fkey: institution_id -> public.institutions(id); examination_assessment_weights_subject_id_fkey: subject_id -> public.subjects(id)

### `public.examination_grade_bands`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, grade_label text NOT NULL, min_percentage numeric NOT NULL, max_percentage numeric NOT NULL, grade_point numeric NULL, is_pass boolean NOT NULL, sort_order integer NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: examination_grade_bands_unique(institution_id, grade_label)
- Foreign keys: examination_grade_bands_created_by_fkey: created_by -> auth.users(id); examination_grade_bands_institution_id_fkey: institution_id -> public.institutions(id)

### `public.examination_mark_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, exam_result_id uuid NOT NULL, actor_id uuid NULL, change_reason text NULL, before_record jsonb NOT NULL, after_record jsonb NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: examination_mark_history_actor_id_fkey: actor_id -> auth.users(id); examination_mark_history_exam_result_id_fkey: exam_result_id -> public.exam_results(id); examination_mark_history_institution_id_fkey: institution_id -> public.institutions(id)

### `public.examination_recheck_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, exam_result_id uuid NOT NULL, student_id uuid NOT NULL, reason text NOT NULL, status text NOT NULL, resolution_note text NULL, requested_by uuid NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: examination_recheck_requests_exam_result_id_fkey: exam_result_id -> public.exam_results(id); examination_recheck_requests_institution_id_fkey: institution_id -> public.institutions(id); examination_recheck_requests_requested_by_fkey: requested_by -> auth.users(id); examination_recheck_requests_reviewed_by_fkey: reviewed_by -> auth.users(id); examination_recheck_requests_student_id_fkey: student_id -> public.students(id)

### `public.exams`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, title text NOT NULL, class_name text NOT NULL, subject text NOT NULL, exam_date date NOT NULL, total_marks numeric NOT NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, exam_type text NOT NULL, academic_session text NULL, term text NULL, start_time time without time zone NULL, duration_minutes integer NULL, room text NULL, invigilator text NULL, instructions text NULL, campus_id uuid NULL, program_code text NULL, class_id uuid NULL, subject_id uuid NULL, academic_session_id uuid NULL, pass_marks numeric NULL, marks_distribution jsonb NOT NULL, responsible_staff_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: exams_academic_session_id_fkey: academic_session_id -> public.academic_sessions(id); exams_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); exams_class_id_fkey: class_id -> public.classes(id); exams_created_by_fkey: created_by -> auth.users(id); exams_institution_id_fkey: institution_id -> public.institutions(id); exams_responsible_staff_id_fkey: responsible_staff_id -> public.teachers(id); exams_subject_id_fkey: subject_id -> public.subjects(id)

### `public.facility_asset_lifecycle_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, asset_id uuid NOT NULL, event_type text NOT NULL, event_date date NOT NULL, event_payload jsonb NOT NULL, performed_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: facility_asset_lifecycle_events_asset_id_fkey: asset_id -> public.facility_assets(id); facility_asset_lifecycle_events_institution_id_fkey: institution_id -> public.institutions(id); facility_asset_lifecycle_events_performed_by_fkey: performed_by -> auth.users(id)

### `public.facility_assets`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, asset_code text NOT NULL, asset_name text NOT NULL, category text NOT NULL, room_id uuid NULL, building text NULL, condition text NOT NULL, status text NOT NULL, acquired_on date NULL, replacement_due date NULL, purchase_cost numeric NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, assigned_to_name text NULL, assigned_to_department text NULL, current_location text NULL, warranty_provider text NULL, warranty_start date NULL, warranty_expiry date NULL, disposal_date date NULL, disposal_method text NULL, disposal_value numeric NULL, asset_lifecycle_status text NOT NULL
- Declared unique constraints: facility_assets_code_uq(institution_id, asset_code); facility_assets_id_institution_uq(id, institution_id)
- Foreign keys: facility_assets_created_by_fkey: created_by -> auth.users(id); facility_assets_institution_id_fkey: institution_id -> public.institutions(id); facility_assets_room_fk: room_id, institution_id -> public.institution_rooms(id, institution_id)

### `public.facility_maintenance_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, asset_id uuid NULL, room_id uuid NULL, title text NOT NULL, description text NOT NULL, priority text NOT NULL, status text NOT NULL, requested_by uuid NOT NULL, assigned_to uuid NULL, requested_at timestamp with time zone NOT NULL, scheduled_for date NULL, resolved_at timestamp with time zone NULL, resolution_notes text NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: facility_maintenance_asset_fk: asset_id, institution_id -> public.facility_assets(id, institution_id); facility_maintenance_assignee_fk: assigned_to, institution_id -> public.teachers(id, institution_id); facility_maintenance_requests_institution_id_fkey: institution_id -> public.institutions(id); facility_maintenance_requests_requested_by_fkey: requested_by -> auth.users(id); facility_maintenance_requests_updated_by_fkey: updated_by -> auth.users(id); facility_maintenance_room_fk: room_id, institution_id -> public.institution_rooms(id, institution_id)

### `public.facility_room_reservations`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, room_id uuid NOT NULL, title text NOT NULL, purpose text NOT NULL, start_at timestamp with time zone NOT NULL, end_at timestamp with time zone NOT NULL, status text NOT NULL, requested_by uuid NOT NULL, approved_by uuid NULL, approved_at timestamp with time zone NULL, notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: facility_room_reservations_approved_by_fkey: approved_by -> auth.users(id); facility_room_reservations_institution_id_fkey: institution_id -> public.institutions(id); facility_room_reservations_requested_by_fkey: requested_by -> auth.users(id); facility_room_reservations_room_fk: room_id, institution_id -> public.rooms(id, institution_id)

### `public.fee_audit_logs`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, record_type text NOT NULL, record_id uuid NULL, action text NOT NULL, details jsonb NULL, performed_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_audit_logs_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_audit_logs_institution_id_fkey: institution_id -> public.institutions(id); fee_audit_logs_performed_by_fkey: performed_by -> auth.users(id)

### `public.fee_discount_applications`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, discount_id uuid NOT NULL, invoice_id uuid NOT NULL, student_id uuid NULL, amount numeric NOT NULL, approval_status text NOT NULL, approved_by uuid NULL, remarks text NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_discount_applications_approved_by_fkey: approved_by -> auth.users(id); fee_discount_applications_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_discount_applications_discount_id_fkey: discount_id -> public.fee_discounts(id); fee_discount_applications_institution_id_fkey: institution_id -> public.institutions(id); fee_discount_applications_invoice_id_fkey: invoice_id -> public.fee_invoices(id)

### `public.fee_discounts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, name text NOT NULL, discount_type text NOT NULL, discount_value numeric NOT NULL, fee_category text NULL, start_date date NULL, end_date date NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_discounts_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_discounts_created_by_fkey: created_by -> auth.users(id); fee_discounts_institution_id_fkey: institution_id -> public.institutions(id)

### `public.fee_invoice_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, invoice_id uuid NOT NULL, category text NOT NULL, description text NULL, amount numeric NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: fee_invoice_items_institution_id_fkey: institution_id -> public.institutions(id); fee_invoice_items_invoice_id_fkey: invoice_id -> public.fee_invoices(id)

### `public.fee_invoices`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NULL, student_name text NOT NULL, fee_title text NOT NULL, amount numeric NOT NULL, paid_amount numeric NOT NULL, due_date date NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, invoice_number text NULL, admission_no text NULL, class_name text NULL, academic_session text NULL, fee_category text NULL, invoice_date date NULL, discount_amount numeric NULL, fine_amount numeric NULL, notes text NULL, invoice_no text NULL, balance numeric NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_invoices_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_invoices_created_by_fkey: created_by -> auth.users(id); fee_invoices_institution_id_fkey: institution_id -> public.institutions(id); fee_invoices_student_id_fkey: student_id -> public.students(id)

### `public.fee_late_fees`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, invoice_id uuid NOT NULL, amount numeric NOT NULL, reason text NULL, waived boolean NOT NULL, waived_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_late_fees_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_late_fees_institution_id_fkey: institution_id -> public.institutions(id); fee_late_fees_invoice_id_fkey: invoice_id -> public.fee_invoices(id); fee_late_fees_waived_by_fkey: waived_by -> auth.users(id)

### `public.fee_payment_allocations`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, payment_id uuid NOT NULL, invoice_id uuid NOT NULL, amount numeric NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: fee_payment_allocations_institution_id_fkey: institution_id -> public.institutions(id); fee_payment_allocations_invoice_id_fkey: invoice_id -> public.fee_invoices(id); fee_payment_allocations_payment_id_fkey: payment_id -> public.fee_payments(id)

### `public.fee_payments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, invoice_id uuid NOT NULL, receipt_number text NOT NULL, payment_date timestamp with time zone NOT NULL, amount numeric NOT NULL, payment_method text NOT NULL, transaction_reference text NULL, bank_name text NULL, cheque_number text NULL, status text NOT NULL, remarks text NULL, received_by uuid NULL, created_at timestamp with time zone NOT NULL, receipt_no text NULL, payment_reference text NULL, notes text NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_payments_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_payments_institution_id_fkey: institution_id -> public.institutions(id); fee_payments_invoice_id_fkey: invoice_id -> public.fee_invoices(id); fee_payments_received_by_fkey: received_by -> auth.users(id)

### `public.fee_receipt_ledger`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, payment_id uuid NOT NULL, receipt_number text NOT NULL, template_key text NOT NULL, payment_snapshot jsonb NOT NULL, issued_by uuid NOT NULL, issued_at timestamp with time zone NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: fee_receipt_ledger_number_uq(institution_id, receipt_number); fee_receipt_ledger_payment_uq(institution_id, payment_id)
- Foreign keys: fee_receipt_ledger_institution_id_fkey: institution_id -> public.institutions(id); fee_receipt_ledger_issued_by_fkey: issued_by -> auth.users(id)

### `public.fee_receipt_sequences`
- Primary key: `institution_id`
- Columns: institution_id uuid NOT NULL, prefix text NOT NULL, next_number bigint NOT NULL, updated_by uuid NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: fee_receipt_sequences_institution_id_fkey: institution_id -> public.institutions(id); fee_receipt_sequences_updated_by_fkey: updated_by -> auth.users(id)

### `public.fee_refunds`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, payment_id uuid NOT NULL, invoice_id uuid NOT NULL, amount numeric NOT NULL, refund_date timestamp with time zone NOT NULL, reason text NULL, status text NOT NULL, processed_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_refunds_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_refunds_institution_id_fkey: institution_id -> public.institutions(id); fee_refunds_invoice_id_fkey: invoice_id -> public.fee_invoices(id); fee_refunds_payment_id_fkey: payment_id -> public.fee_payments(id); fee_refunds_processed_by_fkey: processed_by -> auth.users(id)

### `public.fee_structure_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, structure_id uuid NOT NULL, category text NOT NULL, description text NULL, amount numeric NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: fee_structure_items_institution_id_fkey: institution_id -> public.institutions(id); fee_structure_items_structure_id_fkey: structure_id -> public.fee_structures(id)

### `public.fee_structures`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, name text NOT NULL, class_name text NULL, academic_session text NULL, frequency text NOT NULL, effective_date date NULL, expiry_date date NULL, late_fee numeric NOT NULL, late_fee_type text NOT NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: fee_structures_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); fee_structures_created_by_fkey: created_by -> auth.users(id); fee_structures_institution_id_fkey: institution_id -> public.institutions(id)

### `public.finance_accounts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, account_code text NOT NULL, name text NOT NULL, account_type text NOT NULL, normal_balance text NOT NULL, parent_account_id uuid NULL, is_system boolean NOT NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: finance_accounts_id_institution_uq(id, institution_id)
- Foreign keys: finance_accounts_created_by_fkey: created_by -> auth.users(id); finance_accounts_institution_id_fkey: institution_id -> public.institutions(id); finance_accounts_parent_fk: parent_account_id, institution_id -> public.finance_accounts(id, institution_id)

### `public.finance_journal_lines`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, journal_id uuid NOT NULL, account_id uuid NOT NULL, description text NULL, debit numeric NOT NULL, credit numeric NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: finance_journal_lines_account_fk: account_id, institution_id -> public.finance_accounts(id, institution_id); finance_journal_lines_institution_id_fkey: institution_id -> public.institutions(id); finance_journal_lines_journal_fk: journal_id, institution_id -> public.finance_journals(id, institution_id)

### `public.finance_journals`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, journal_no text NOT NULL, journal_date date NOT NULL, description text NOT NULL, reference text NULL, status text NOT NULL, created_by uuid NOT NULL, posted_by uuid NULL, posted_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: finance_journals_id_institution_uq(id, institution_id)
- Foreign keys: finance_journals_created_by_fkey: created_by -> auth.users(id); finance_journals_institution_id_fkey: institution_id -> public.institutions(id); finance_journals_posted_by_fkey: posted_by -> auth.users(id)

### `public.goods_receipt_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, receipt_id uuid NOT NULL, purchase_order_item_id uuid NOT NULL, received_quantity numeric NOT NULL, condition_notes text NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: goods_receipt_items_item_uq(receipt_id, purchase_order_item_id)
- Foreign keys: goods_receipt_items_institution_id_fkey: institution_id -> public.institutions(id); goods_receipt_items_po_item_fk: purchase_order_item_id, institution_id -> public.purchase_order_items(id, institution_id); goods_receipt_items_receipt_fk: receipt_id, institution_id -> public.goods_receipts(id, institution_id)

### `public.goods_receipts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, receipt_number text NOT NULL, purchase_order_id uuid NOT NULL, received_at timestamp with time zone NOT NULL, status text NOT NULL, received_by uuid NOT NULL, posted_at timestamp with time zone NULL, notes text NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: goods_receipts_id_institution_uq(id, institution_id); goods_receipts_number_uq(institution_id, receipt_number)
- Foreign keys: goods_receipts_institution_id_fkey: institution_id -> public.institutions(id); goods_receipts_order_fk: purchase_order_id, institution_id -> public.purchase_orders(id, institution_id); goods_receipts_received_by_fkey: received_by -> auth.users(id)

### `public.google_classroom_connections`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, connected_by uuid NULL, google_subject text NOT NULL, connected_email text NOT NULL, connected_name text NULL, scopes ARRAY NOT NULL, token_secret_id uuid NOT NULL, access_token_expires_at timestamp with time zone NULL, connected_at timestamp with time zone NOT NULL, last_tested_at timestamp with time zone NULL, last_test_success boolean NULL, last_test_message text NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: google_classroom_connections_institution_id_key(institution_id); google_classroom_connections_token_secret_id_key(token_secret_id)
- Foreign keys: google_classroom_connections_connected_by_fkey: connected_by -> auth.users(id); google_classroom_connections_institution_id_fkey: institution_id -> public.institutions(id)

### `public.google_classroom_oauth_states`
- Primary key: `state_hash`
- Columns: state_hash text NOT NULL, user_id uuid NOT NULL, institution_id uuid NOT NULL, nonce text NOT NULL, code_verifier text NOT NULL, created_at timestamp with time zone NOT NULL, expires_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: google_classroom_oauth_states_institution_id_fkey: institution_id -> public.institutions(id); google_classroom_oauth_states_user_id_fkey: user_id -> auth.users(id)

### `public.guardian_students`
- Primary key: `id`
- Columns: id uuid NOT NULL, guardian_id uuid NOT NULL, student_id uuid NOT NULL, institution_id uuid NOT NULL, created_at timestamp with time zone NOT NULL, relationship text NOT NULL
- Declared unique constraints: guardian_students_guardian_id_student_id_key(guardian_id, student_id)
- Foreign keys: guardian_students_guardian_institution_fk: guardian_id, institution_id -> public.parent_guardians(id, institution_id); guardian_students_institution_id_fkey: institution_id -> public.institutions(id); guardian_students_student_institution_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.hostel_beds`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, room_id uuid NOT NULL, bed_code text NOT NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_beds_code_uq(institution_id, room_id, bed_code); hostel_beds_id_institution_uq(id, institution_id)
- Foreign keys: hostel_beds_created_by_fkey: created_by -> auth.users(id); hostel_beds_institution_id_fkey: institution_id -> public.institutions(id); hostel_beds_room_fk: room_id, institution_id -> public.hostel_rooms(id, institution_id)

### `public.hostel_buildings`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, building_code text NOT NULL, name text NOT NULL, address text NULL, floors integer NOT NULL, warden_teacher_id uuid NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_buildings_code_uq(institution_id, building_code); hostel_buildings_id_institution_uq(id, institution_id)
- Foreign keys: hostel_buildings_created_by_fkey: created_by -> auth.users(id); hostel_buildings_institution_id_fkey: institution_id -> public.institutions(id); hostel_buildings_warden_fk: warden_teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.hostel_fee_charges`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, resident_id uuid NOT NULL, billing_period text NOT NULL, amount numeric NOT NULL, paid_amount numeric NOT NULL, due_date date NOT NULL, payment_reference text NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_fee_charges_id_institution_uq(id, institution_id)
- Foreign keys: hostel_fee_charges_created_by_fkey: created_by -> auth.users(id); hostel_fee_charges_institution_id_fkey: institution_id -> public.institutions(id); hostel_fee_resident_fk: resident_id, institution_id -> public.hostel_residents(id, institution_id)

### `public.hostel_fee_payments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, charge_id uuid NOT NULL, amount numeric NOT NULL, payment_method text NOT NULL, payment_reference text NULL, received_at timestamp with time zone NOT NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: hostel_fee_payments_charge_fk: charge_id, institution_id -> public.hostel_fee_charges(id, institution_id); hostel_fee_payments_institution_id_fkey: institution_id -> public.institutions(id); hostel_fee_payments_recorded_by_fkey: recorded_by -> auth.users(id)

### `public.hostel_guest_visits`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, resident_id uuid NOT NULL, guest_name text NOT NULL, relationship text NULL, purpose text NOT NULL, check_in_at timestamp with time zone NOT NULL, check_out_at timestamp with time zone NULL, badge_number text NULL, notes text NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_guest_badge_uq(institution_id, badge_number)
- Foreign keys: hostel_guest_resident_fk: resident_id, institution_id -> public.hostel_residents(id, institution_id); hostel_guest_visits_institution_id_fkey: institution_id -> public.institutions(id); hostel_guest_visits_recorded_by_fkey: recorded_by -> auth.users(id)

### `public.hostel_maintenance_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, room_id uuid NOT NULL, title text NOT NULL, description text NULL, priority text NOT NULL, status text NOT NULL, assigned_to uuid NULL, reported_by uuid NOT NULL, resolved_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: hostel_maintenance_assignee_fk: assigned_to, institution_id -> public.teachers(id, institution_id); hostel_maintenance_requests_institution_id_fkey: institution_id -> public.institutions(id); hostel_maintenance_requests_reported_by_fkey: reported_by -> auth.users(id); hostel_maintenance_room_fk: room_id, institution_id -> public.hostel_rooms(id, institution_id)

### `public.hostel_movements`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, resident_id uuid NOT NULL, movement_type text NOT NULL, from_bed_id uuid NULL, to_bed_id uuid NULL, occurred_at timestamp with time zone NOT NULL, notes text NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: hostel_movements_from_bed_fk: from_bed_id, institution_id -> public.hostel_beds(id, institution_id); hostel_movements_institution_id_fkey: institution_id -> public.institutions(id); hostel_movements_recorded_by_fkey: recorded_by -> auth.users(id); hostel_movements_resident_fk: resident_id, institution_id -> public.hostel_residents(id, institution_id); hostel_movements_to_bed_fk: to_bed_id, institution_id -> public.hostel_beds(id, institution_id)

### `public.hostel_residents`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, bed_id uuid NOT NULL, check_in_date date NOT NULL, expected_checkout_date date NULL, actual_checkout_date date NULL, status text NOT NULL, notes text NULL, approved_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_residents_id_institution_uq(id, institution_id)
- Foreign keys: hostel_residents_approved_by_fkey: approved_by -> auth.users(id); hostel_residents_bed_fk: bed_id, institution_id -> public.hostel_beds(id, institution_id); hostel_residents_institution_id_fkey: institution_id -> public.institutions(id); hostel_residents_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.hostel_rooms`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, building_id uuid NOT NULL, room_number text NOT NULL, floor integer NOT NULL, room_type text NOT NULL, capacity integer NOT NULL, status text NOT NULL, notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hostel_rooms_id_institution_uq(id, institution_id); hostel_rooms_number_uq(institution_id, building_id, room_number)
- Foreign keys: hostel_rooms_building_fk: building_id, institution_id -> public.hostel_buildings(id, institution_id); hostel_rooms_created_by_fkey: created_by -> auth.users(id); hostel_rooms_institution_id_fkey: institution_id -> public.institutions(id)

### `public.hr_candidates`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, job_posting_id uuid NULL, full_name text NOT NULL, email text NOT NULL, phone text NULL, source text NOT NULL, years_experience numeric NULL, current_employer text NULL, expected_salary numeric NULL, notice_period_days integer NULL, available_from date NULL, resume_storage_path text NULL, stage text NOT NULL, application_date date NOT NULL, notes text NULL, hired_employee_id uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hr_candidates_id_institution_uq(id, institution_id)
- Foreign keys: hr_candidates_created_by_fkey: created_by -> auth.users(id); hr_candidates_hired_employee_fk: hired_employee_id, institution_id -> public.teachers(id, institution_id); hr_candidates_institution_id_fkey: institution_id -> public.institutions(id); hr_candidates_job_fk: job_posting_id, institution_id -> public.hr_job_postings(id, institution_id)

### `public.hr_interviews`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, candidate_id uuid NOT NULL, scheduled_at timestamp with time zone NOT NULL, interview_type text NOT NULL, mode text NOT NULL, location_or_link text NULL, interviewer_id uuid NULL, interviewer_name text NULL, status text NOT NULL, score numeric NULL, feedback text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: hr_interviews_candidate_fk: candidate_id, institution_id -> public.hr_candidates(id, institution_id); hr_interviews_created_by_fkey: created_by -> auth.users(id); hr_interviews_institution_id_fkey: institution_id -> public.institutions(id); hr_interviews_interviewer_id_fkey: interviewer_id -> auth.users(id)

### `public.hr_job_postings`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, job_code text NOT NULL, title text NOT NULL, department text NULL, department_id uuid NULL, designation_id uuid NULL, employee_type text NOT NULL, employment_type text NOT NULL, openings integer NOT NULL, work_location text NULL, job_description text NOT NULL, qualifications text NULL, experience_required text NULL, salary_range_min numeric NULL, salary_range_max numeric NULL, closing_date date NULL, status text NOT NULL, hiring_manager_id uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: hr_job_postings_id_institution_uq(id, institution_id); hr_job_postings_institution_code_uq(institution_id, job_code)
- Foreign keys: hr_job_postings_campus_fk: campus_id, institution_id -> public.campuses(id, institution_id); hr_job_postings_created_by_fkey: created_by -> auth.users(id); hr_job_postings_department_fk: department_id, institution_id -> public.departments(id, institution_id); hr_job_postings_designation_fk: designation_id, institution_id -> public.designations(id, institution_id); hr_job_postings_hiring_manager_id_fkey: hiring_manager_id -> auth.users(id); hr_job_postings_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_classes`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_name text NOT NULL, section text NOT NULL, class_teacher text NULL, room text NULL, capacity integer NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_classes_institution_id_class_name_section_key(institution_id, class_name, section)
- Foreign keys: institution_classes_created_by_fkey: created_by -> auth.users(id); institution_classes_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_duplicate_review_decisions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, entity_type text NOT NULL, record_a_id uuid NOT NULL, record_b_id uuid NOT NULL, matched_on text NOT NULL, decision text NOT NULL, review_note text NULL, reviewed_by uuid NOT NULL, reviewed_at timestamp with time zone NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_duplicate_review_pair_uq(institution_id, entity_type, record_a_id, record_b_id, matched_on)
- Foreign keys: institution_duplicate_review_decisions_institution_id_fkey: institution_id -> public.institutions(id); institution_duplicate_review_decisions_reviewed_by_fkey: reviewed_by -> auth.users(id)

### `public.institution_form_definitions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, form_code text NOT NULL, title text NOT NULL, form_type text NOT NULL, description text NULL, field_schema jsonb NOT NULL, audience_roles ARRAY NOT NULL, status text NOT NULL, allow_multiple_submissions boolean NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_form_definitions_code_uq(institution_id, form_code); institution_form_definitions_id_institution_uq(id, institution_id)
- Foreign keys: institution_form_definitions_created_by_fkey: created_by -> auth.users(id); institution_form_definitions_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_form_submissions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, form_id uuid NOT NULL, submission_number text NOT NULL, submitted_by uuid NOT NULL, submitted_at timestamp with time zone NOT NULL, answers jsonb NOT NULL, status text NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_note text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_form_submissions_number_uq(institution_id, submission_number)
- Foreign keys: institution_form_submissions_form_fk: form_id, institution_id -> public.institution_form_definitions(id, institution_id); institution_form_submissions_institution_id_fkey: institution_id -> public.institutions(id); institution_form_submissions_reviewed_by_fkey: reviewed_by -> auth.users(id); institution_form_submissions_submitted_by_fkey: submitted_by -> auth.users(id)

### `public.institution_helpdesk_comments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, ticket_id uuid NOT NULL, author_id uuid NOT NULL, comment_body text NOT NULL, is_internal boolean NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_helpdesk_comment_ticket_fk: ticket_id, institution_id -> public.institution_helpdesk_tickets(id, institution_id); institution_helpdesk_comments_author_id_fkey: author_id -> auth.users(id); institution_helpdesk_comments_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_helpdesk_tickets`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, ticket_number text NOT NULL, title text NOT NULL, description text NOT NULL, category text NOT NULL, priority text NOT NULL, status text NOT NULL, created_by uuid NOT NULL, assigned_to uuid NULL, assigned_at timestamp with time zone NULL, resolved_by uuid NULL, resolved_at timestamp with time zone NULL, resolution_note text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_helpdesk_ticket_id_institution_uq(id, institution_id); institution_helpdesk_ticket_number_uq(institution_id, ticket_number)
- Foreign keys: institution_helpdesk_tickets_assigned_to_fkey: assigned_to -> auth.users(id); institution_helpdesk_tickets_created_by_fkey: created_by -> auth.users(id); institution_helpdesk_tickets_institution_id_fkey: institution_id -> public.institutions(id); institution_helpdesk_tickets_resolved_by_fkey: resolved_by -> auth.users(id)

### `public.institution_messages`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, batch_id uuid NOT NULL, sender_user_id uuid NOT NULL, recipient_user_id uuid NOT NULL, message_type text NOT NULL, subject text NOT NULL, body text NOT NULL, status text NOT NULL, sent_at timestamp with time zone NOT NULL, read_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_messages_institution_id_fkey: institution_id -> public.institutions(id); institution_messages_recipient_user_id_fkey: recipient_user_id -> auth.users(id); institution_messages_sender_user_id_fkey: sender_user_id -> auth.users(id)

### `public.institution_report_definitions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, name text NOT NULL, source_module text NOT NULL, template_key text NULL, selected_fields jsonb NOT NULL, filters jsonb NOT NULL, export_format text NOT NULL, created_by uuid NOT NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_report_definitions_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_report_run_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, report_definition_id uuid NULL, report_name text NOT NULL, source_modules ARRAY NOT NULL, output_format text NOT NULL, row_count integer NOT NULL, output_filename text NOT NULL, run_status text NOT NULL, filter_snapshot jsonb NOT NULL, executed_by uuid NOT NULL, executed_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_report_run_history_executed_by_fkey: executed_by -> auth.users(id); institution_report_run_history_institution_id_fkey: institution_id -> public.institutions(id); institution_report_run_history_report_definition_id_fkey: report_definition_id -> public.institution_report_definitions(id)

### `public.institution_report_schedules`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, report_definition_id uuid NULL, name text NOT NULL, report_name text NOT NULL, source_module text NOT NULL, cadence text NOT NULL, delivery_channel text NOT NULL, timezone text NOT NULL, next_run_at timestamp with time zone NOT NULL, is_enabled boolean NOT NULL, paused_reason text NULL, created_by uuid NOT NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_report_schedules_institution_id_fkey: institution_id -> public.institutions(id); institution_report_schedules_report_definition_id_fkey: report_definition_id -> public.institution_report_definitions(id)

### `public.institution_role_profiles`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, role_key text NOT NULL, name text NOT NULL, base_role text NOT NULL, description text NOT NULL, module_permissions jsonb NOT NULL, is_active boolean NOT NULL, created_by uuid NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: institution_role_profiles_id_institution_key(id, institution_id); institution_role_profiles_institution_role_key(institution_id, role_key)
- Foreign keys: institution_role_profiles_created_by_fkey: created_by -> auth.users(id); institution_role_profiles_institution_id_fkey: institution_id -> public.institutions(id); institution_role_profiles_updated_by_fkey: updated_by -> auth.users(id)

### `public.institution_rooms`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, room_code text NOT NULL, name text NOT NULL, room_type text NOT NULL, capacity integer NULL, location text NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: institution_rooms_id_institution_uq(id, institution_id); institution_rooms_institution_id_room_code_key(institution_id, room_code)
- Foreign keys: institution_rooms_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); institution_rooms_created_by_fkey: created_by -> auth.users(id); institution_rooms_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institution_settings`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, category text NOT NULL, setting_key text NOT NULL, setting_value jsonb NOT NULL, is_public boolean NOT NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_setting_campus_fk: campus_id, institution_id -> public.campuses(id, institution_id); institution_settings_institution_id_fkey: institution_id -> public.institutions(id); institution_settings_updated_by_fkey: updated_by -> auth.users(id)

### `public.institution_user_role_assignments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, user_id uuid NOT NULL, role_profile_id uuid NOT NULL, campus_id uuid NULL, department_id uuid NULL, status text NOT NULL, starts_at timestamp with time zone NOT NULL, ends_at timestamp with time zone NULL, assigned_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institution_user_role_assignments_assigned_by_fkey: assigned_by -> auth.users(id); institution_user_role_assignments_institution_id_fkey: institution_id -> public.institutions(id); institution_user_role_assignments_user_id_fkey: user_id -> auth.users(id); institution_user_role_profile_institution_fk: role_profile_id, institution_id -> public.institution_role_profiles(id, institution_id)

### `public.institutional_audit_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, record_id uuid NOT NULL, module_key text NOT NULL, record_type text NOT NULL, action text NOT NULL, old_values jsonb NULL, new_values jsonb NULL, actor_id uuid NULL, occurred_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institutional_audit_events_actor_id_fkey: actor_id -> auth.users(id); institutional_audit_events_institution_id_fkey: institution_id -> public.institutions(id)

### `public.institutional_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, campus_id uuid NULL, academic_session_id uuid NULL, student_id uuid NULL, teacher_id uuid NULL, parent_record_id uuid NULL, module_key text NOT NULL, record_type text NOT NULL, title text NOT NULL, reference_code text NULL, description text NULL, status text NOT NULL, approval_status text NOT NULL, visibility text NOT NULL, class_name text NULL, record_date date NULL, effective_date date NULL, due_date date NULL, completed_at timestamp with time zone NULL, amount numeric NULL, quantity numeric NULL, payload jsonb NOT NULL, created_by uuid NULL, updated_by uuid NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: institutional_record_campus_fk: campus_id, institution_id -> public.campuses(id, institution_id); institutional_record_session_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); institutional_record_student_fk: student_id, institution_id -> public.students(id, institution_id); institutional_record_teacher_fk: teacher_id, institution_id -> public.teachers(id, institution_id); institutional_records_created_by_fkey: created_by -> auth.users(id); institutional_records_institution_id_fkey: institution_id -> public.institutions(id); institutional_records_parent_institution_fk: parent_record_id, institution_id -> public.institutional_records(id, institution_id); institutional_records_reviewed_by_fkey: reviewed_by -> auth.users(id); institutional_records_updated_by_fkey: updated_by -> auth.users(id)

### `public.institutions`
- Primary key: `id`
- Columns: id uuid NOT NULL, name text NOT NULL, institution_type text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, tagline text NULL, phone text NULL, email text NULL, website text NULL, address text NULL, country text NULL, logo_path text NULL
- Declared unique constraints: none detected
- Foreign keys: institutions_created_by_fkey: created_by -> auth.users(id)

### `public.inventory_movements`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, item_record_id uuid NOT NULL, movement_type text NOT NULL, quantity numeric NOT NULL, unit_cost numeric NULL, movement_date date NOT NULL, reference_code text NULL, notes text NULL, recorded_by uuid NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: inventory_item_fk: item_record_id, institution_id -> public.institutional_records(id, institution_id); inventory_movements_institution_id_fkey: institution_id -> public.institutions(id); inventory_movements_recorded_by_fkey: recorded_by -> auth.users(id)

### `public.learning_course_progress`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, course_id uuid NOT NULL, unit_id uuid NOT NULL, student_id uuid NOT NULL, status text NOT NULL, completion_percent numeric NOT NULL, completed_at timestamp with time zone NULL, last_accessed_at timestamp with time zone NOT NULL, teacher_feedback text NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: learning_course_progress_institution_id_course_id_unit_id_s_key(institution_id, course_id, unit_id, student_id)
- Foreign keys: learning_course_progress_course_id_institution_id_fkey: course_id, institution_id -> public.learning_courses(id, institution_id); learning_course_progress_institution_id_fkey: institution_id -> public.institutions(id); learning_course_progress_student_id_institution_id_fkey: student_id, institution_id -> public.students(id, institution_id); learning_course_progress_unit_id_institution_id_fkey: unit_id, institution_id -> public.learning_course_units(id, institution_id); learning_course_progress_updated_by_fkey: updated_by -> auth.users(id)

### `public.learning_course_units`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, course_id uuid NOT NULL, unit_order integer NOT NULL, title text NOT NULL, content text NULL, resource_url text NULL, estimated_minutes integer NULL, is_required boolean NOT NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: learning_course_units_course_id_unit_order_key(course_id, unit_order); learning_course_units_id_institution_id_key(id, institution_id)
- Foreign keys: learning_course_units_course_id_institution_id_fkey: course_id, institution_id -> public.learning_courses(id, institution_id); learning_course_units_created_by_fkey: created_by -> auth.users(id); learning_course_units_institution_id_fkey: institution_id -> public.institutions(id)

### `public.learning_courses`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_id uuid NOT NULL, subject_id uuid NULL, academic_session_id uuid NULL, title text NOT NULL, course_code text NULL, description text NULL, learning_outcomes text NULL, is_optional boolean NOT NULL, status text NOT NULL, start_date date NULL, end_date date NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, meeting_provider text NOT NULL, meeting_url text NULL, youtube_url text NULL, resource_links jsonb NOT NULL
- Declared unique constraints: learning_courses_id_institution_id_key(id, institution_id)
- Foreign keys: learning_courses_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); learning_courses_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); learning_courses_created_by_fkey: created_by -> auth.users(id); learning_courses_institution_id_fkey: institution_id -> public.institutions(id); learning_courses_subject_id_institution_id_fkey: subject_id, institution_id -> public.subjects(id, institution_id)

### `public.learning_progress`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, class_id uuid NOT NULL, subject_id uuid NOT NULL, curriculum_unit_id uuid NULL, academic_session_id uuid NULL, progress_status text NOT NULL, completion_percent numeric NOT NULL, assessment_score numeric NULL, teacher_notes text NULL, intervention_required boolean NOT NULL, intervention_notes text NULL, assessed_on date NOT NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: learning_progress_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); learning_progress_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); learning_progress_curriculum_unit_id_institution_id_fkey: curriculum_unit_id, institution_id -> public.curriculum_units(id, institution_id); learning_progress_institution_id_fkey: institution_id -> public.institutions(id); learning_progress_recorded_by_fkey: recorded_by -> auth.users(id); learning_progress_student_id_institution_id_fkey: student_id, institution_id -> public.students(id, institution_id); learning_progress_subject_id_institution_id_fkey: subject_id, institution_id -> public.subjects(id, institution_id)

### `public.leave_balances`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, person_type text NOT NULL, person_id uuid NOT NULL, leave_type text NOT NULL, leave_year integer NOT NULL, entitled_days numeric NOT NULL, carried_forward_days numeric NOT NULL, notes text NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: leave_balance_scope_unique(institution_id, person_type, person_id, leave_type, leave_year)
- Foreign keys: leave_balances_institution_id_fkey: institution_id -> public.institutions(id); leave_balances_updated_by_fkey: updated_by -> auth.users(id)

### `public.lesson_plans`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_id uuid NOT NULL, subject_id uuid NOT NULL, academic_session_id uuid NULL, teacher_id uuid NULL, title text NOT NULL, topic text NOT NULL, learning_objectives text NULL, teaching_method text NULL, resources text NULL, planned_date date NULL, duration_minutes integer NULL, status text NOT NULL, completion_notes text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: lesson_plans_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); lesson_plans_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); lesson_plans_created_by_fkey: created_by -> auth.users(id); lesson_plans_institution_id_fkey: institution_id -> public.institutions(id); lesson_plans_subject_id_institution_id_fkey: subject_id, institution_id -> public.subjects(id, institution_id); lesson_plans_teacher_id_institution_id_fkey: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.library_loans`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, book_record_id uuid NOT NULL, student_id uuid NULL, issued_at date NOT NULL, due_at date NOT NULL, returned_at date NULL, status text NOT NULL, fine_amount numeric NOT NULL, notes text NULL, issued_by uuid NULL, received_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: library_loan_book_fk: book_record_id, institution_id -> public.institutional_records(id, institution_id); library_loan_student_fk: student_id, institution_id -> public.students(id, institution_id); library_loans_institution_id_fkey: institution_id -> public.institutions(id); library_loans_issued_by_fkey: issued_by -> auth.users(id); library_loans_received_by_fkey: received_by -> auth.users(id)

### `public.library_reading_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, library_loan_id uuid NULL, book_title text NOT NULL, reading_date date NOT NULL, pages_read integer NOT NULL, reading_minutes integer NOT NULL, progress_percent numeric NULL, rating integer NULL, status text NOT NULL, notes text NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: library_reading_loan_fk: library_loan_id -> public.library_loans(id); library_reading_records_institution_id_fkey: institution_id -> public.institutions(id); library_reading_records_recorded_by_fkey: recorded_by -> auth.users(id); library_reading_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.memberships`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, user_id uuid NOT NULL, role text NOT NULL, status text NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: memberships_institution_id_user_id_key(institution_id, user_id)
- Foreign keys: memberships_institution_id_fkey: institution_id -> public.institutions(id); memberships_user_id_fkey: user_id -> auth.users(id)

### `public.online_assessment_attempts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, assessment_id uuid NOT NULL, student_id uuid NOT NULL, attempt_no integer NOT NULL, question_order ARRAY NOT NULL, response_data jsonb NOT NULL, marks_obtained numeric NULL, status text NOT NULL, started_at timestamp with time zone NOT NULL, submitted_at timestamp with time zone NULL, graded_by uuid NULL, graded_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, needs_manual_review boolean NOT NULL, manual_marks numeric NULL, review_notes text NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL
- Declared unique constraints: online_assessment_attempt_number_unique(assessment_id, student_id, attempt_no)
- Foreign keys: online_assessment_attempts_assessment_id_fkey: assessment_id -> public.online_assessments(id); online_assessment_attempts_graded_by_fkey: graded_by -> auth.users(id); online_assessment_attempts_institution_id_fkey: institution_id -> public.institutions(id); online_assessment_attempts_reviewed_by_fkey: reviewed_by -> auth.users(id); online_assessment_attempts_student_id_fkey: student_id -> public.students(id)

### `public.online_assessment_questions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, assessment_id uuid NOT NULL, question_id uuid NOT NULL, sequence_no integer NOT NULL, marks_override numeric NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: online_assessment_questions_order_unique(assessment_id, sequence_no); online_assessment_questions_unique(assessment_id, question_id)
- Foreign keys: online_assessment_questions_assessment_id_fkey: assessment_id -> public.online_assessments(id); online_assessment_questions_institution_id_fkey: institution_id -> public.institutions(id); online_assessment_questions_question_id_fkey: question_id -> public.question_bank_items(id)

### `public.online_assessments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, exam_id uuid NULL, title text NOT NULL, instructions text NULL, class_id uuid NULL, class_name text NOT NULL, subject_id uuid NULL, subject_name text NOT NULL, academic_session_id uuid NULL, starts_at timestamp with time zone NULL, ends_at timestamp with time zone NULL, duration_minutes integer NOT NULL, maximum_marks numeric NOT NULL, pass_marks numeric NOT NULL, randomize_questions boolean NOT NULL, allow_review boolean NOT NULL, attempts_allowed integer NOT NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, rubric_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: online_assessments_academic_session_id_fkey: academic_session_id -> public.academic_sessions(id); online_assessments_class_id_fkey: class_id -> public.classes(id); online_assessments_created_by_fkey: created_by -> auth.users(id); online_assessments_exam_id_fkey: exam_id -> public.exams(id); online_assessments_institution_id_fkey: institution_id -> public.institutions(id); online_assessments_rubric_id_fkey: rubric_id -> public.examination_assessment_rubrics(id); online_assessments_subject_id_fkey: subject_id -> public.subjects(id)

### `public.online_session_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, session_id uuid NOT NULL, actor_user_id uuid NULL, event_type text NOT NULL, detail jsonb NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: online_session_events_actor_user_id_fkey: actor_user_id -> auth.users(id); online_session_events_session_id_fkey: session_id -> public.online_sessions(id)

### `public.online_session_participants`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, session_id uuid NOT NULL, user_id uuid NOT NULL, participant_role text NOT NULL, status text NOT NULL, invited_by uuid NULL, joined_at timestamp with time zone NULL, left_at timestamp with time zone NULL, attendance_minutes integer NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: online_session_participants_id_session_id_key(id, session_id); online_session_participants_session_id_user_id_key(session_id, user_id)
- Foreign keys: online_session_participants_invited_by_fkey: invited_by -> auth.users(id); online_session_participants_session_id_fkey: session_id -> public.online_sessions(id); online_session_participants_user_id_fkey: user_id -> auth.users(id)

### `public.online_sessions`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, session_type text NOT NULL, title text NOT NULL, class_id uuid NULL, subject_id uuid NULL, academic_session_id uuid NULL, created_by uuid NOT NULL, room_name text NOT NULL, media_mode text NOT NULL, starts_at timestamp with time zone NULL, ends_at timestamp with time zone NULL, status text NOT NULL, recording_enabled boolean NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: online_sessions_room_name_key(room_name)
- Foreign keys: online_sessions_academic_session_id_fkey: academic_session_id -> public.academic_sessions(id); online_sessions_class_id_fkey: class_id -> public.classes(id); online_sessions_created_by_fkey: created_by -> auth.users(id); online_sessions_subject_id_fkey: subject_id -> public.subjects(id)

### `public.parent_guardians`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, full_name text NOT NULL, relationship text NULL, phone text NULL, email text NULL, address text NULL, occupation text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: parent_guardians_institution_id_fkey: institution_id -> public.institutions(id)

### `public.payment_gateway_reviews`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, payment_id uuid NOT NULL, provider_name text NOT NULL, transaction_reference text NULL, provider_status text NOT NULL, evidence_note text NOT NULL, reviewed_by uuid NOT NULL, reviewed_at timestamp with time zone NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: payment_gateway_reviews_payment_uq(institution_id, payment_id)
- Foreign keys: payment_gateway_reviews_institution_id_fkey: institution_id -> public.institutions(id); payment_gateway_reviews_payment_id_fkey: payment_id -> public.fee_payments(id); payment_gateway_reviews_reviewed_by_fkey: reviewed_by -> auth.users(id)

### `public.payroll_adjustments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, period_start date NOT NULL, period_end date NOT NULL, adjustment_type text NOT NULL, amount numeric NOT NULL, description text NOT NULL, status text NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_notes text NULL, payroll_run_id uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: payroll_adjustments_created_by_fkey: created_by -> auth.users(id); payroll_adjustments_employee_fk: teacher_id, institution_id -> public.teachers(id, institution_id); payroll_adjustments_institution_id_fkey: institution_id -> public.institutions(id); payroll_adjustments_reviewed_by_fkey: reviewed_by -> auth.users(id); payroll_adjustments_run_fk: payroll_run_id, institution_id -> public.payroll_runs(id, institution_id)

### `public.payroll_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, payroll_run_id uuid NOT NULL, teacher_id uuid NOT NULL, base_salary numeric NOT NULL, allowances numeric NOT NULL, deductions numeric NOT NULL, advance_recovery numeric NOT NULL, gross_pay numeric NOT NULL, net_pay numeric NOT NULL, payment_status text NOT NULL, payslip_reference text NULL, notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: payroll_item_employee_uq(institution_id, payroll_run_id, teacher_id)
- Foreign keys: payroll_item_employee_fk: teacher_id, institution_id -> public.teachers(id, institution_id); payroll_item_run_fk: payroll_run_id, institution_id -> public.payroll_runs(id, institution_id); payroll_items_institution_id_fkey: institution_id -> public.institutions(id)

### `public.payroll_runs`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, period_start date NOT NULL, period_end date NOT NULL, pay_date date NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, approved_by uuid NULL, approved_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: payroll_run_period_unique(institution_id, period_start, period_end)
- Foreign keys: payroll_runs_approved_by_fkey: approved_by -> auth.users(id); payroll_runs_created_by_fkey: created_by -> auth.users(id); payroll_runs_institution_id_fkey: institution_id -> public.institutions(id)

### `public.platform_setup_control`
- Primary key: `singleton`
- Columns: singleton boolean NOT NULL, status text NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: none

### `public.portal_access_audit_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, actor_user_id uuid NULL, target_user_id uuid NULL, request_id uuid NULL, event_key text NOT NULL, entity_type text NOT NULL, entity_id uuid NULL, event_metadata jsonb NOT NULL, occurred_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: portal_access_audit_events_actor_user_id_fkey: actor_user_id -> auth.users(id); portal_access_audit_events_institution_id_fkey: institution_id -> public.institutions(id); portal_access_audit_events_request_id_fkey: request_id -> public.portal_access_requests(id); portal_access_audit_events_target_user_id_fkey: target_user_id -> auth.users(id)

### `public.portal_access_invitations`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, request_type text NOT NULL, invited_email text NULL, token_hash text NOT NULL, expires_at timestamp with time zone NOT NULL, consumed_at timestamp with time zone NULL, consumed_by uuid NULL, revoked_at timestamp with time zone NULL, revoked_by uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: portal_access_invitations_token_hash_key(token_hash)
- Foreign keys: portal_access_invitations_consumed_by_fkey: consumed_by -> auth.users(id); portal_access_invitations_created_by_fkey: created_by -> auth.users(id); portal_access_invitations_institution_id_fkey: institution_id -> public.institutions(id); portal_access_invitations_revoked_by_fkey: revoked_by -> auth.users(id); portal_access_invitations_student_id_fkey: student_id -> public.students(id)

### `public.portal_access_rate_limits`
- Primary key: `key_hash, window_start`
- Columns: key_hash text NOT NULL, window_start timestamp with time zone NOT NULL, attempt_count integer NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: none

### `public.portal_access_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, invitation_id uuid NOT NULL, request_type text NOT NULL, applicant_full_name text NOT NULL, applicant_email text NOT NULL, applicant_phone text NULL, relationship text NULL, guardian_id uuid NULL, auth_user_id uuid NULL, claim_token_hash text NULL, request_status text NOT NULL, request_details jsonb NOT NULL, document_paths ARRAY NOT NULL, contact_verified_at timestamp with time zone NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: portal_access_requests_auth_user_id_fkey: auth_user_id -> auth.users(id); portal_access_requests_guardian_fk: guardian_id, institution_id -> public.parent_guardians(id, institution_id); portal_access_requests_institution_id_fkey: institution_id -> public.institutions(id); portal_access_requests_invitation_id_fkey: invitation_id -> public.portal_access_invitations(id); portal_access_requests_reviewed_by_fkey: reviewed_by -> auth.users(id); portal_access_requests_student_id_fkey: student_id -> public.students(id)

### `public.portal_registration_settings`
- Primary key: `institution_id`
- Columns: institution_id uuid NOT NULL, registration_enabled boolean NOT NULL, student_registration_enabled boolean NOT NULL, guardian_registration_enabled boolean NOT NULL, require_invitation_code boolean NOT NULL, require_management_approval boolean NOT NULL, allow_graduated_student_accounts boolean NOT NULL, opening_at timestamp with time zone NULL, closing_at timestamp with time zone NULL, required_student_fields ARRAY NOT NULL, required_guardian_fields ARRAY NOT NULL, required_document_types ARRAY NOT NULL, max_document_size_bytes integer NOT NULL, allowed_document_mime_types ARRAY NOT NULL, notification_rules jsonb NOT NULL, created_by uuid NULL, updated_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, eligible_academic_sessions ARRAY NOT NULL, eligible_classes ARRAY NOT NULL, verification_method text NOT NULL
- Declared unique constraints: none detected
- Foreign keys: portal_registration_settings_created_by_fkey: created_by -> auth.users(id); portal_registration_settings_institution_id_fkey: institution_id -> public.institutions(id); portal_registration_settings_updated_by_fkey: updated_by -> auth.users(id)

### `public.procurement_request_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, request_id uuid NOT NULL, inventory_item_id uuid NULL, item_description text NOT NULL, quantity numeric NOT NULL, unit text NOT NULL, estimated_unit_cost numeric NULL, notes text NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: procurement_request_items_id_institution_uq(id, institution_id)
- Foreign keys: procurement_request_items_institution_id_fkey: institution_id -> public.institutions(id); procurement_request_items_inventory_fk: inventory_item_id, institution_id -> public.institutional_records(id, institution_id); procurement_request_items_request_fk: request_id, institution_id -> public.procurement_requests(id, institution_id)

### `public.procurement_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, request_number text NOT NULL, title text NOT NULL, department text NULL, justification text NULL, needed_by date NULL, requested_by uuid NOT NULL, status text NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, review_notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: procurement_requests_id_institution_uq(id, institution_id); procurement_requests_number_uq(institution_id, request_number)
- Foreign keys: procurement_requests_institution_id_fkey: institution_id -> public.institutions(id); procurement_requests_requested_by_fkey: requested_by -> auth.users(id); procurement_requests_reviewed_by_fkey: reviewed_by -> auth.users(id)

### `public.profiles`
- Primary key: `id`
- Columns: id uuid NOT NULL, full_name text NOT NULL, email text NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: profiles_id_fkey: id -> auth.users(id)

### `public.programs`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, department_id uuid NULL, name text NOT NULL, code text NULL, description text NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: programs_institution_id_code_key(institution_id, code)
- Foreign keys: programs_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); programs_created_by_fkey: created_by -> auth.users(id); programs_department_id_fkey: department_id -> public.departments(id); programs_institution_id_fkey: institution_id -> public.institutions(id)

### `public.purchase_order_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, purchase_order_id uuid NOT NULL, request_item_id uuid NULL, inventory_item_id uuid NOT NULL, item_description text NOT NULL, quantity numeric NOT NULL, received_quantity numeric NOT NULL, unit text NOT NULL, unit_cost numeric NOT NULL, line_total numeric NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: purchase_order_items_id_institution_uq(id, institution_id)
- Foreign keys: purchase_order_items_institution_id_fkey: institution_id -> public.institutions(id); purchase_order_items_inventory_fk: inventory_item_id, institution_id -> public.institutional_records(id, institution_id); purchase_order_items_order_fk: purchase_order_id, institution_id -> public.purchase_orders(id, institution_id); purchase_order_items_request_item_fk: request_item_id, institution_id -> public.procurement_request_items(id, institution_id)

### `public.purchase_orders`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, order_number text NOT NULL, request_id uuid NULL, supplier_id uuid NOT NULL, order_date date NOT NULL, expected_delivery_date date NULL, status text NOT NULL, currency text NOT NULL, subtotal numeric NOT NULL, tax_amount numeric NOT NULL, total_amount numeric NOT NULL, terms text NULL, created_by uuid NOT NULL, approved_by uuid NULL, approved_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: purchase_orders_id_institution_uq(id, institution_id); purchase_orders_number_uq(institution_id, order_number)
- Foreign keys: purchase_orders_approved_by_fkey: approved_by -> auth.users(id); purchase_orders_created_by_fkey: created_by -> auth.users(id); purchase_orders_institution_id_fkey: institution_id -> public.institutions(id); purchase_orders_request_fk: request_id, institution_id -> public.procurement_requests(id, institution_id); purchase_orders_supplier_fk: supplier_id, institution_id -> public.supplier_directory(id, institution_id)

### `public.question_bank_items`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, subject_id uuid NULL, class_id uuid NULL, academic_session_id uuid NULL, question_code text NOT NULL, question_type text NOT NULL, prompt text NOT NULL, options jsonb NOT NULL, answer_key jsonb NOT NULL, explanation text NULL, marks numeric NOT NULL, difficulty text NOT NULL, topic text NULL, tags ARRAY NOT NULL, status text NOT NULL, created_by uuid NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: question_bank_institution_code_uq(institution_id, question_code); question_bank_items_id_institution_uq(id, institution_id)
- Foreign keys: question_bank_class_fk: class_id, institution_id -> public.classes(id, institution_id); question_bank_items_created_by_fkey: created_by -> auth.users(id); question_bank_items_institution_id_fkey: institution_id -> public.institutions(id); question_bank_items_reviewed_by_fkey: reviewed_by -> auth.users(id); question_bank_session_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); question_bank_subject_fk: subject_id, institution_id -> public.subjects(id, institution_id)

### `public.rooms`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, name text NOT NULL, code text NULL, description text NULL, room_type text NULL, capacity integer NULL, is_active boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: rooms_id_institution_unique(id, institution_id); rooms_institution_id_code_key(institution_id, code)
- Foreign keys: rooms_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); rooms_created_by_fkey: created_by -> auth.users(id); rooms_institution_id_fkey: institution_id -> public.institutions(id)

### `public.scheduled_report_execution_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, report_record_id uuid NOT NULL, report_name text NOT NULL, source_module text NOT NULL, output_format text NOT NULL, row_count integer NOT NULL, output_filename text NOT NULL, run_status text NOT NULL, filter_snapshot jsonb NOT NULL, executed_by uuid NOT NULL, executed_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: scheduled_report_execution_history_executed_by_fkey: executed_by -> auth.users(id); scheduled_report_execution_history_institution_id_fkey: institution_id -> public.institutions(id); scheduled_report_execution_history_report_fk: report_record_id -> public.institutional_records(id)

### `public.staff_documents`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, document_type text NOT NULL, title text NOT NULL, file_name text NOT NULL, storage_path text NOT NULL, mime_type text NOT NULL, file_size bigint NOT NULL, issue_date date NULL, expiry_date date NULL, status text NOT NULL, notes text NULL, uploaded_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: staff_documents_path_unique(institution_id, storage_path)
- Foreign keys: staff_documents_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); staff_documents_institution_id_fkey: institution_id -> public.institutions(id); staff_documents_teacher_institution_fk: teacher_id, institution_id -> public.teachers(id, institution_id); staff_documents_uploaded_by_fkey: uploaded_by -> auth.users(id)

### `public.student_behaviour_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, event_type text NOT NULL, category text NOT NULL, severity text NOT NULL, event_date date NOT NULL, summary text NOT NULL, description text NULL, action_taken text NULL, follow_up_required boolean NOT NULL, follow_up_date date NULL, family_visible boolean NOT NULL, status text NOT NULL, created_by uuid NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, location text NULL, responsible_staff_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: student_behaviour_events_created_by_fkey: created_by -> auth.users(id); student_behaviour_events_institution_id_fkey: institution_id -> public.institutions(id); student_behaviour_events_reviewed_by_fkey: reviewed_by -> auth.users(id); student_behaviour_responsible_staff_fk: responsible_staff_id, institution_id -> public.teachers(id, institution_id); student_behaviour_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.student_care_access`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, user_id uuid NOT NULL, area text NOT NULL, can_read boolean NOT NULL, can_write boolean NOT NULL, grant_reason text NOT NULL, granted_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: student_care_access_scope_unique(institution_id, user_id, area)
- Foreign keys: student_care_access_granted_by_fkey: granted_by -> auth.users(id); student_care_access_institution_id_fkey: institution_id -> public.institutions(id); student_care_access_user_id_fkey: user_id -> auth.users(id)

### `public.student_certificates`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, certificate_no text NOT NULL, verification_code text NOT NULL, certificate_type text NOT NULL, title text NOT NULL, achievement text NULL, issue_date date NULL, expiry_date date NULL, signatory_name text NULL, status text NOT NULL, remarks text NULL, issued_by uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: student_certificates_number_uq(institution_id, certificate_no); student_certificates_verification_uq(verification_code)
- Foreign keys: student_certificates_created_by_fkey: created_by -> auth.users(id); student_certificates_institution_id_fkey: institution_id -> public.institutions(id); student_certificates_issued_by_fkey: issued_by -> auth.users(id); student_certificates_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.student_cocurricular_activities`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, activity_name text NOT NULL, activity_category text NOT NULL, participation_role text NULL, achievement text NULL, points numeric NOT NULL, event_date date NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_cocurricular_activities_created_by_fkey: created_by -> auth.users(id); student_cocurricular_activities_institution_id_fkey: institution_id -> public.institutions(id); student_cocurricular_activities_student_id_fkey: student_id -> public.students(id)

### `public.student_competency_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, competency_name text NOT NULL, competency_area text NOT NULL, proficiency_level smallint NOT NULL, assessment_method text NOT NULL, evidence text NULL, notes text NULL, assessed_on date NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_competency_records_created_by_fkey: created_by -> auth.users(id); student_competency_records_institution_id_fkey: institution_id -> public.institutions(id); student_competency_records_student_id_fkey: student_id -> public.students(id)

### `public.student_counselling_appointments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, requested_by uuid NOT NULL, assigned_to uuid NULL, appointment_at timestamp with time zone NULL, appointment_type text NOT NULL, request_notes text NULL, status text NOT NULL, follow_up_date date NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: counselling_appointment_student_fk: student_id, institution_id -> public.students(id, institution_id); student_counselling_appointments_assigned_to_fkey: assigned_to -> auth.users(id); student_counselling_appointments_institution_id_fkey: institution_id -> public.institutions(id); student_counselling_appointments_requested_by_fkey: requested_by -> auth.users(id)

### `public.student_counselling_notes`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, appointment_id uuid NULL, note_date date NOT NULL, concern_summary text NOT NULL, confidential_notes text NOT NULL, support_plan text NULL, follow_up_date date NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: counselling_note_student_fk: student_id, institution_id -> public.students(id, institution_id); student_counselling_notes_appointment_id_fkey: appointment_id -> public.student_counselling_appointments(id); student_counselling_notes_created_by_fkey: created_by -> auth.users(id); student_counselling_notes_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_discipline_communications`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, behaviour_event_id uuid NULL, sent_to_parent_user_id uuid NOT NULL, communication_date date NOT NULL, channel text NOT NULL, message text NOT NULL, parent_visible boolean NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: discipline_communication_student_fk: student_id, institution_id -> public.students(id, institution_id); student_discipline_communications_behaviour_event_id_fkey: behaviour_event_id -> public.student_behaviour_events(id); student_discipline_communications_created_by_fkey: created_by -> auth.users(id); student_discipline_communications_institution_id_fkey: institution_id -> public.institutions(id); student_discipline_communications_sent_to_parent_user_id_fkey: sent_to_parent_user_id -> auth.users(id)

### `public.student_documents`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, document_type text NOT NULL, title text NOT NULL, file_name text NOT NULL, storage_path text NOT NULL, mime_type text NOT NULL, file_size bigint NOT NULL, issue_date date NULL, expiry_date date NULL, verification_status text NOT NULL, visibility text NOT NULL, verified_by uuid NULL, verified_at timestamp with time zone NULL, notes text NULL, uploaded_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: student_documents_path_unique(institution_id, storage_path)
- Foreign keys: student_documents_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); student_documents_institution_id_fkey: institution_id -> public.institutions(id); student_documents_student_institution_fk: student_id, institution_id -> public.students(id, institution_id); student_documents_uploaded_by_fkey: uploaded_by -> auth.users(id); student_documents_verified_by_fkey: verified_by -> auth.users(id)

### `public.student_emergency_contacts`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, contact_name text NOT NULL, relationship text NOT NULL, phone text NOT NULL, alternate_phone text NULL, email text NULL, priority_order integer NOT NULL, is_primary boolean NOT NULL, verified_at timestamp with time zone NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: emergency_contact_student_fk: student_id, institution_id -> public.students(id, institution_id); student_emergency_contacts_created_by_fkey: created_by -> auth.users(id); student_emergency_contacts_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_guardians`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, parent_user_id uuid NOT NULL, relationship text NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: student_guardians_student_id_parent_user_id_key(student_id, parent_user_id)
- Foreign keys: student_guardians_institution_id_fkey: institution_id -> public.institutions(id); student_guardians_parent_user_id_fkey: parent_user_id -> auth.users(id); student_guardians_student_id_fkey: student_id -> public.students(id)

### `public.student_health_emergency`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, blood_group text NULL, allergies text NULL, medical_conditions text NULL, current_medications text NULL, care_instructions text NULL, doctor_name text NULL, doctor_phone text NULL, emergency_contact_name text NULL, emergency_contact_relationship text NULL, emergency_contact_phone text NULL, additional_notes text NULL, updated_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: student_health_emergency_student_uq(institution_id, student_id)
- Foreign keys: student_health_emergency_institution_id_fkey: institution_id -> public.institutions(id); student_health_emergency_student_fk: student_id, institution_id -> public.students(id, institution_id); student_health_emergency_updated_by_fkey: updated_by -> auth.users(id)

### `public.student_health_incidents`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, occurred_at timestamp with time zone NOT NULL, location text NULL, incident_type text NOT NULL, symptoms_or_description text NOT NULL, clinic_visit boolean NOT NULL, clinic_name text NULL, action_taken text NOT NULL, follow_up_required boolean NOT NULL, follow_up_date date NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: health_incident_student_fk: student_id, institution_id -> public.students(id, institution_id); student_health_incidents_created_by_fkey: created_by -> auth.users(id); student_health_incidents_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_health_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, record_date date NOT NULL, record_type text NOT NULL, summary text NOT NULL, details text NULL, clinic_name text NULL, action_taken text NULL, follow_up_date date NULL, attachment_path text NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: health_record_student_fk: student_id, institution_id -> public.students(id, institution_id); student_health_records_created_by_fkey: created_by -> auth.users(id); student_health_records_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, event_type text NOT NULL, summary text NOT NULL, old_values jsonb NULL, new_values jsonb NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: student_history_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); student_history_created_by_fkey: created_by -> auth.users(id); student_history_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_leave_requests`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, campus_id uuid NULL, leave_type text NOT NULL, start_date date NOT NULL, end_date date NOT NULL, day_count numeric NOT NULL, reason text NOT NULL, supporting_document_path text NULL, status text NOT NULL, review_notes text NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_leave_requests_campus_id_fkey: campus_id -> public.campuses(id); student_leave_requests_created_by_fkey: created_by -> auth.users(id); student_leave_requests_institution_id_fkey: institution_id -> public.institutions(id); student_leave_requests_reviewed_by_fkey: reviewed_by -> auth.users(id); student_leave_student_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.student_placements`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, class_id uuid NOT NULL, effective_from date NOT NULL, effective_to date NULL, status text NOT NULL, placement_reason text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: student_placements_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); student_placements_class_institution_fk: class_id, institution_id -> public.classes(id, institution_id); student_placements_created_by_fkey: created_by -> auth.users(id); student_placements_institution_id_fkey: institution_id -> public.institutions(id); student_placements_student_institution_fk: student_id, institution_id -> public.students(id, institution_id)

### `public.student_progress_history`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, progress_type text NOT NULL, title text NOT NULL, details text NULL, observed_on date NOT NULL, related_record_id uuid NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_progress_history_created_by_fkey: created_by -> auth.users(id); student_progress_history_institution_id_fkey: institution_id -> public.institutions(id); student_progress_history_student_id_fkey: student_id -> public.students(id)

### `public.student_skill_records`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, skill_name text NOT NULL, skill_category text NOT NULL, proficiency_level smallint NOT NULL, evidence text NULL, assessed_on date NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_skill_records_created_by_fkey: created_by -> auth.users(id); student_skill_records_institution_id_fkey: institution_id -> public.institutions(id); student_skill_records_student_id_fkey: student_id -> public.students(id)

### `public.student_transport_allocations`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, student_id uuid NOT NULL, route_record_id uuid NOT NULL, stop_record_id uuid NULL, vehicle_record_id uuid NULL, effective_from date NOT NULL, effective_to date NULL, transport_fee numeric NOT NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: student_transport_allocations_id_institution_uq(id, institution_id)
- Foreign keys: student_transport_allocations_created_by_fkey: created_by -> auth.users(id); student_transport_allocations_institution_id_fkey: institution_id -> public.institutions(id); transport_route_fk: route_record_id, institution_id -> public.institutional_records(id, institution_id); transport_stop_fk: stop_record_id, institution_id -> public.institutional_records(id, institution_id); transport_student_fk: student_id, institution_id -> public.students(id, institution_id); transport_vehicle_fk: vehicle_record_id, institution_id -> public.institutional_records(id, institution_id)

### `public.student_transport_fee_charges`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, allocation_id uuid NOT NULL, billing_period text NOT NULL, amount numeric NOT NULL, paid_amount numeric NOT NULL, due_date date NOT NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: student_transport_fee_charge_period_uq(institution_id, allocation_id, billing_period); student_transport_fee_charges_id_institution_uq(id, institution_id)
- Foreign keys: student_transport_fee_charge_allocation_fk: allocation_id, institution_id -> public.student_transport_allocations(id, institution_id); student_transport_fee_charges_created_by_fkey: created_by -> auth.users(id); student_transport_fee_charges_institution_id_fkey: institution_id -> public.institutions(id)

### `public.student_transport_fee_payments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, charge_id uuid NOT NULL, amount numeric NOT NULL, payment_method text NOT NULL, payment_reference text NULL, received_at timestamp with time zone NOT NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: student_transport_fee_payment_charge_fk: charge_id, institution_id -> public.student_transport_fee_charges(id, institution_id); student_transport_fee_payments_institution_id_fkey: institution_id -> public.institutions(id); student_transport_fee_payments_recorded_by_fkey: recorded_by -> auth.users(id)

### `public.students`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, user_id uuid NULL, admission_no text NOT NULL, full_name text NOT NULL, email text NULL, class_name text NOT NULL, guardian_name text NULL, guardian_email text NULL, date_of_birth date NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, photo_path text NULL, application_status text NOT NULL, application_submitted_at timestamp with time zone NULL, application_reviewed_by uuid NULL, application_reviewed_at timestamp with time zone NULL, application_review_notes text NULL, admission_date date NULL, campus_id uuid NULL, section_name text NULL
- Declared unique constraints: students_id_institution_uq(id, institution_id); students_institution_id_admission_no_key(institution_id, admission_no); students_user_id_key(user_id)
- Foreign keys: students_application_reviewed_by_fkey: application_reviewed_by -> auth.users(id); students_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); students_created_by_fkey: created_by -> auth.users(id); students_institution_id_fkey: institution_id -> public.institutions(id); students_user_id_fkey: user_id -> auth.users(id)

### `public.study_materials`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_id uuid NULL, subject_id uuid NULL, academic_session_id uuid NULL, title text NOT NULL, description text NULL, material_type text NOT NULL, storage_path text NULL, external_url text NULL, file_name text NULL, mime_type text NULL, file_size_bytes bigint NULL, visibility text NOT NULL, available_from date NULL, available_until date NULL, uploaded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: study_materials_academic_session_id_institution_id_fkey: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); study_materials_class_id_institution_id_fkey: class_id, institution_id -> public.classes(id, institution_id); study_materials_institution_id_fkey: institution_id -> public.institutions(id); study_materials_subject_id_institution_id_fkey: subject_id, institution_id -> public.subjects(id, institution_id); study_materials_uploaded_by_fkey: uploaded_by -> auth.users(id)

### `public.subjects`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, subject_code text NOT NULL, name text NOT NULL, department text NULL, level text NULL, status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, code text NULL, description text NULL, department_id uuid NULL, subject_type text NULL, credit_hours numeric NULL, is_active boolean NOT NULL, campus_id uuid NULL
- Declared unique constraints: subjects_id_institution_uq(id, institution_id); subjects_institution_id_subject_code_key(institution_id, subject_code)
- Foreign keys: subjects_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); subjects_created_by_fkey: created_by -> auth.users(id); subjects_department_id_fkey: department_id -> public.departments(id); subjects_institution_id_fkey: institution_id -> public.institutions(id)

### `public.supplier_directory`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, supplier_code text NOT NULL, name text NOT NULL, contact_name text NULL, email text NULL, phone text NULL, address text NULL, tax_reference text NULL, payment_terms text NULL, status text NOT NULL, created_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: supplier_directory_code_uq(institution_id, supplier_code); supplier_directory_id_institution_uq(id, institution_id)
- Foreign keys: supplier_directory_created_by_fkey: created_by -> auth.users(id); supplier_directory_institution_id_fkey: institution_id -> public.institutions(id)

### `public.supplier_invoices`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, supplier_id uuid NOT NULL, purchase_order_id uuid NULL, invoice_number text NOT NULL, invoice_date date NOT NULL, due_date date NOT NULL, amount numeric NOT NULL, status text NOT NULL, recorded_by uuid NOT NULL, reviewed_by uuid NULL, notes text NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: supplier_invoices_number_uq(institution_id, supplier_id, invoice_number)
- Foreign keys: supplier_invoices_institution_id_fkey: institution_id -> public.institutions(id); supplier_invoices_order_fk: purchase_order_id, institution_id -> public.purchase_orders(id, institution_id); supplier_invoices_recorded_by_fkey: recorded_by -> auth.users(id); supplier_invoices_reviewed_by_fkey: reviewed_by -> auth.users(id); supplier_invoices_supplier_fk: supplier_id, institution_id -> public.supplier_directory(id, institution_id)

### `public.supplier_quotes`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, request_id uuid NOT NULL, supplier_id uuid NOT NULL, quote_number text NOT NULL, quote_date date NOT NULL, valid_until date NULL, total_amount numeric NOT NULL, currency text NOT NULL, terms text NULL, status text NOT NULL, recorded_by uuid NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: supplier_quotes_quote_uq(institution_id, supplier_id, quote_number)
- Foreign keys: supplier_quotes_institution_id_fkey: institution_id -> public.institutions(id); supplier_quotes_recorded_by_fkey: recorded_by -> auth.users(id); supplier_quotes_request_fk: request_id, institution_id -> public.procurement_requests(id, institution_id); supplier_quotes_supplier_fk: supplier_id, institution_id -> public.supplier_directory(id, institution_id)

### `public.teacher_assignments`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, teacher_id uuid NOT NULL, subject_id uuid NOT NULL, class_id uuid NOT NULL, academic_session_id uuid NOT NULL, weekly_periods integer NOT NULL, assignment_type text NOT NULL, start_date date NULL, end_date date NULL, status text NOT NULL, notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: teacher_assignments_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); teacher_assignments_class_institution_fk: class_id, institution_id -> public.classes(id, institution_id); teacher_assignments_created_by_fkey: created_by -> auth.users(id); teacher_assignments_institution_id_fkey: institution_id -> public.institutions(id); teacher_assignments_session_institution_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); teacher_assignments_subject_institution_fk: subject_id, institution_id -> public.subjects(id, institution_id); teacher_assignments_teacher_institution_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.teachers`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, user_id uuid NULL, employee_no text NOT NULL, full_name text NOT NULL, email text NOT NULL, department text NULL, subject text NULL, phone text NULL, employment_status text NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, employee_type text NOT NULL, employment_type text NOT NULL, department_id uuid NULL, designation_id uuid NULL, joining_date date NULL, contract_end_date date NULL, work_location text NULL, emergency_contact text NULL, photo_path text NULL, campus_id uuid NULL, is_public_profile boolean NOT NULL, is_principal boolean NOT NULL, public_designation text NULL, public_qualification text NULL, public_bio text NULL, public_photo_url text NULL, public_profile_order integer NOT NULL
- Declared unique constraints: teachers_id_institution_uq(id, institution_id); teachers_institution_id_employee_no_key(institution_id, employee_no)
- Foreign keys: teachers_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); teachers_created_by_fkey: created_by -> auth.users(id); teachers_department_institution_fk: department_id, institution_id -> public.departments(id, institution_id); teachers_designation_institution_fk: designation_id, institution_id -> public.designations(id, institution_id); teachers_institution_id_fkey: institution_id -> public.institutions(id); teachers_user_id_fkey: user_id -> auth.users(id)

### `public.timetable_entries`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, class_name text NOT NULL, weekday text NOT NULL, start_time time without time zone NULL, end_time time without time zone NULL, subject text NULL, teacher_name text NULL, room text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL, class_id uuid NULL, subject_id uuid NULL, teacher_id uuid NULL, room_id uuid NULL, academic_session_id uuid NULL, period_label text NULL, period_order integer NULL, notes text NULL, status text NOT NULL
- Declared unique constraints: none detected
- Foreign keys: timetable_class_rel_fk: class_id, institution_id -> public.classes(id, institution_id); timetable_entries_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); timetable_entries_created_by_fkey: created_by -> auth.users(id); timetable_entries_institution_id_fkey: institution_id -> public.institutions(id); timetable_room_rel_fk: room_id, institution_id -> public.rooms(id, institution_id); timetable_session_rel_fk: academic_session_id, institution_id -> public.academic_sessions(id, institution_id); timetable_subject_rel_fk: subject_id, institution_id -> public.subjects(id, institution_id); timetable_teacher_rel_fk: teacher_id, institution_id -> public.teachers(id, institution_id)

### `public.transport_attendance_events`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, allocation_id uuid NOT NULL, event_type text NOT NULL, occurred_at timestamp with time zone NOT NULL, recorded_by uuid NOT NULL, notes text NULL, source text NOT NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: transport_attendance_allocation_fk: allocation_id -> public.student_transport_allocations(id); transport_attendance_events_institution_id_fkey: institution_id -> public.institutions(id); transport_attendance_events_recorded_by_fkey: recorded_by -> auth.users(id)

### `public.visitor_entries`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, visitor_name text NOT NULL, phone text NULL, email text NULL, organization text NULL, purpose text NOT NULL, host_teacher_id uuid NULL, visit_date date NOT NULL, checked_in_at timestamp with time zone NULL, checked_out_at timestamp with time zone NULL, badge_number text NULL, status text NOT NULL, notes text NULL, created_by uuid NOT NULL, approved_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: visitor_entries_badge_uq(institution_id, badge_number)
- Foreign keys: visitor_entries_approved_by_fkey: approved_by -> auth.users(id); visitor_entries_created_by_fkey: created_by -> auth.users(id); visitor_entries_host_fk: host_teacher_id, institution_id -> public.teachers(id, institution_id); visitor_entries_institution_id_fkey: institution_id -> public.institutions(id)

### `public.website_content_versions`
- Primary key: `id`
- Columns: id uuid NOT NULL, version_number bigint NOT NULL, institution_id uuid NOT NULL, website_setting_id uuid NULL, operation text NOT NULL, snapshot jsonb NOT NULL, is_public boolean NOT NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL
- Declared unique constraints: website_content_versions_version_number_key(version_number)
- Foreign keys: website_content_versions_created_by_fkey: created_by -> auth.users(id); website_content_versions_institution_id_fkey: institution_id -> public.institutions(id); website_content_versions_website_setting_id_fkey: website_setting_id -> public.institution_settings(id)

### `public.work_tasks`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, title text NOT NULL, task_type text NOT NULL, description text NOT NULL, assigned_to_name text NOT NULL, assigned_to_email text NOT NULL, priority text NOT NULL, due_date date NOT NULL, status text NOT NULL, progress_percent integer NOT NULL, completion_notes text NULL, created_by uuid NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL, campus_id uuid NULL
- Declared unique constraints: none detected
- Foreign keys: work_tasks_campus_institution_fk: campus_id, institution_id -> public.campuses(id, institution_id); work_tasks_created_by_fkey: created_by -> auth.users(id); work_tasks_institution_id_fkey: institution_id -> public.institutions(id)

### `public.workflow_approvals`
- Primary key: `id`
- Columns: id uuid NOT NULL, institution_id uuid NOT NULL, workflow_key text NOT NULL, target_type text NOT NULL, target_id uuid NOT NULL, requested_by uuid NULL, requested_at timestamp with time zone NOT NULL, status text NOT NULL, reviewed_by uuid NULL, reviewed_at timestamp with time zone NULL, decision_notes text NULL, payload jsonb NOT NULL, created_at timestamp with time zone NOT NULL, updated_at timestamp with time zone NOT NULL
- Declared unique constraints: none detected
- Foreign keys: workflow_approvals_institution_id_fkey: institution_id -> public.institutions(id); workflow_approvals_requested_by_fkey: requested_by -> auth.users(id); workflow_approvals_reviewed_by_fkey: reviewed_by -> auth.users(id)
