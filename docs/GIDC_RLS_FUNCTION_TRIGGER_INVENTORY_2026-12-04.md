# GIDC 360 — Live RLS, function, trigger and Storage policy inventory

**Captured:** 4 December 2026
**Supabase project ID:** `osqhgsqrqhollxxtwrgy`
**Scope:** Public application policies/functions/triggers plus Storage object policies. No record-level data is included.

- Public RLS policies: 788
- Public functions: 108
- Public triggers: 50
- Storage object policies: 20
- Public views: 0; public materialized views: 0 (verified from PostgreSQL catalogue).

## 1. Public RLS policies
Definitions are shown as catalogued `USING` and `WITH CHECK` expressions. Multiple permissive policies are intentional in some role/creator cases; do not merge or rewrite them without an authorization test.

### `public.academic_calendar_events.academic_calendar_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_calendar_events.academic_calendar_creator_delete_draft`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['teacher'::text]) AND (status = 'draft'::text))`

### `public.academic_calendar_events.academic_calendar_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.academic_calendar_events.academic_calendar_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((status = 'published'::text) AND ((audience = 'all'::text) OR ((audience = 'students'::text) AND has_institution_role(institution_id, ARRAY['student'::text])) OR ((audience = 'parents'::text) AND has_institution_role(institution_id, ARRAY['parent'::text])) OR ((audience = 'students_and_parents'::text) AND has_institution_role(institution_id, ARRAY['student'::text, 'parent'::text])))))`

### `public.academic_calendar_events.academic_calendar_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.academic_preferences.academic_preferences_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_preferences.academic_preferences_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_preferences.academic_preferences_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_preferences.academic_preferences_read_member`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'exam_officer'::text])`

### `public.academic_sessions.academic_sessions_active_members_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `is_institution_member(institution_id)`

### `public.academic_sessions.academic_sessions_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_sessions.academic_sessions_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_sessions.academic_sessions_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_sessions.academic_sessions_stage8_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'exam_officer'::text])`

### `public.academic_terms.academic_terms_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_terms.academic_terms_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_terms.academic_terms_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.academic_terms.academic_terms_read_member`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'exam_officer'::text])`

### `public.admission_enquiries.admission_enquiries_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.alumni_records.alumni_records_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.alumni_records.alumni_records_own_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = alumni_records.student_id) AND (s.institution_id = alumni_records.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid)) AND (s.status = 'graduated'::text))))`

### `public.announcement_reads.users create own announcement receipts`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = announcement_reads.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text)))) AND (EXISTS ( SELECT 1
   FROM announcements a
  WHERE ((a.id = announcement_reads.announcement_id) AND (a.institution_id = announcement_reads.institution_id)))))`

### `public.announcement_reads.users read own announcement receipts`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = announcement_reads.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text)))))`

### `public.announcement_reads.users update own announcement receipts`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = announcement_reads.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text)))))`
- WITH CHECK: `((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = announcement_reads.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text)))) AND (EXISTS ( SELECT 1
   FROM announcements a
  WHERE ((a.id = announcement_reads.announcement_id) AND (a.institution_id = announcement_reads.institution_id)))))`

### `public.announcements.administrators can delete announcements`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.announcements.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(announcements.institution_id, 'announcements'::text, 'delete'::text, announcements.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.announcements.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(announcements.institution_id, 'announcements'::text, 'create'::text, announcements.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.announcements.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(announcements.institution_id, 'announcements'::text, 'view'::text, announcements.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.announcements.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(announcements.institution_id, 'announcements'::text, 'edit'::text, announcements.campus_id, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(announcements.institution_id, 'announcements'::text, 'edit'::text, announcements.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.announcements.creator_can_delete_own_announcements`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id))`

### `public.announcements.members can view announcements for their audience`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]) OR ((audience = 'all'::text) AND is_institution_member(institution_id)) OR ((audience = 'students'::text) AND has_institution_role(institution_id, ARRAY['student'::text])) OR ((audience = 'parents'::text) AND has_institution_role(institution_id, ARRAY['parent'::text])))`

### `public.announcements.public can view published GIDC announcements`
- Command: SELECT; permissive: PERMISSIVE; roles: `anon`
- USING: `((is_public = true) AND (institution_id = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::uuid, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid])))`

### `public.announcements.teachers and administrators can publish announcements`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.announcements.teachers and administrators can update announcements`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.assessment_paper_items.assessment_paper_items_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM assessment_papers p
  WHERE ((p.id = assessment_paper_items.paper_id) AND (p.institution_id = assessment_paper_items.institution_id) AND (p.status = 'draft'::text) AND (has_institution_role(p.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(p.institution_id, ARRAY['teacher'::text]) AND (p.created_by = ( SELECT auth.uid() AS uid)))))))`

### `public.assessment_paper_items.assessment_paper_items_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(EXISTS ( SELECT 1
   FROM assessment_papers p
  WHERE ((p.id = assessment_paper_items.paper_id) AND (p.institution_id = assessment_paper_items.institution_id) AND (p.status = 'draft'::text) AND (has_institution_role(p.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(p.institution_id, ARRAY['teacher'::text]) AND (p.created_by = ( SELECT auth.uid() AS uid)))))))`

### `public.assessment_paper_items.assessment_paper_items_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM assessment_papers p
  WHERE ((p.id = assessment_paper_items.paper_id) AND (p.institution_id = assessment_paper_items.institution_id))))`

### `public.assessment_paper_items.assessment_paper_items_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM assessment_papers p
  WHERE ((p.id = assessment_paper_items.paper_id) AND (p.institution_id = assessment_paper_items.institution_id) AND (p.status = 'draft'::text) AND (has_institution_role(p.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(p.institution_id, ARRAY['teacher'::text]) AND (p.created_by = ( SELECT auth.uid() AS uid)))))))`
- WITH CHECK: `(EXISTS ( SELECT 1
   FROM assessment_papers p
  WHERE ((p.id = assessment_paper_items.paper_id) AND (p.institution_id = assessment_paper_items.institution_id) AND (p.status = 'draft'::text) AND (has_institution_role(p.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(p.institution_id, ARRAY['teacher'::text]) AND (p.created_by = ( SELECT auth.uid() AS uid)))))))`

### `public.assessment_papers.assessment_papers_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = 'draft'::text)))`

### `public.assessment_papers.assessment_papers_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]))`

### `public.assessment_papers.assessment_papers_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.assessment_papers.assessment_papers_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text]))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text]))))`

### `public.assignment_submissions.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignment_submissions.institution_id, 'assignments'::text, 'delete'::text, assignment_submissions.campus_id, private.college_department_for_student(assignment_submissions.student_id)) AS has_institution_permission)`

### `public.assignment_submissions.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(assignment_submissions.institution_id, 'assignments'::text, 'create'::text, assignment_submissions.campus_id, private.college_department_for_student(assignment_submissions.student_id)) AS has_institution_permission)`

### `public.assignment_submissions.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignment_submissions.institution_id, 'assignments'::text, 'view'::text, assignment_submissions.campus_id, private.college_department_for_student(assignment_submissions.student_id)) AS has_institution_permission)`

### `public.assignment_submissions.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignment_submissions.institution_id, 'assignments'::text, 'edit'::text, assignment_submissions.campus_id, private.college_department_for_student(assignment_submissions.student_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(assignment_submissions.institution_id, 'assignments'::text, 'edit'::text, assignment_submissions.campus_id, private.college_department_for_student(assignment_submissions.student_id)) AS has_institution_permission)`

### `public.assignment_submissions.creator_can_delete_own_ungraded_submissions`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (status = ANY (ARRAY['submitted'::text, 'late'::text])) AND (marks_obtained IS NULL))`

### `public.assignment_submissions.edu assignment submissions delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.assignment_submissions.edu assignment submissions insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = assignment_submissions.student_id) AND (s.institution_id = assignment_submissions.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.assignment_submissions.edu assignment submissions select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR can_view_student(student_id))`

### `public.assignment_submissions.edu assignment submissions update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = assignment_submissions.student_id) AND (s.institution_id = assignment_submissions.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = assignment_submissions.student_id) AND (s.institution_id = assignment_submissions.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.assignments.administrators can delete assignments`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.assignments.authorized users can view class assignments`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]) OR can_view_class(institution_id, class_name))`

### `public.assignments.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignments.institution_id, 'assignments'::text, 'delete'::text, assignments.campus_id, private.college_department_for_class(assignments.class_id)) AS has_institution_permission)`

### `public.assignments.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(assignments.institution_id, 'assignments'::text, 'create'::text, assignments.campus_id, private.college_department_for_class(assignments.class_id)) AS has_institution_permission)`

### `public.assignments.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignments.institution_id, 'assignments'::text, 'view'::text, assignments.campus_id, private.college_department_for_class(assignments.class_id)) AS has_institution_permission)`

### `public.assignments.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(assignments.institution_id, 'assignments'::text, 'edit'::text, assignments.campus_id, private.college_department_for_class(assignments.class_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(assignments.institution_id, 'assignments'::text, 'edit'::text, assignments.campus_id, private.college_department_for_class(assignments.class_id)) AS has_institution_permission)`

### `public.assignments.creator_can_delete_own_unsubmitted_assignments`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (NOT (EXISTS ( SELECT 1
   FROM assignment_submissions s
  WHERE ((s.assignment_id = assignments.id) AND (s.institution_id = assignments.institution_id))))))`

### `public.assignments.teachers and administrators can add assignments`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.assignments.teachers and administrators can update assignments`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.attendance.administrators can delete attendance`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.attendance.authorized users can view attendance`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]) OR ((student_id IS NOT NULL) AND can_view_student(student_id)))`

### `public.attendance.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(attendance.institution_id, 'attendance'::text, 'delete'::text, attendance.campus_id, private.college_department_for_student(attendance.student_id)) AS has_institution_permission)`

### `public.attendance.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(attendance.institution_id, 'attendance'::text, 'create'::text, attendance.campus_id, private.college_department_for_student(attendance.student_id)) AS has_institution_permission)`

### `public.attendance.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(attendance.institution_id, 'attendance'::text, 'view'::text, attendance.campus_id, private.college_department_for_student(attendance.student_id)) AS has_institution_permission)`

### `public.attendance.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(attendance.institution_id, 'attendance'::text, 'edit'::text, attendance.campus_id, private.college_department_for_student(attendance.student_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(attendance.institution_id, 'attendance'::text, 'edit'::text, attendance.campus_id, private.college_department_for_student(attendance.student_id)) AS has_institution_permission)`

### `public.attendance.creator_can_delete_own_attendance`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id))`

### `public.attendance.teachers and administrators can add attendance`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.attendance.teachers and administrators can update attendance`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.attendance_device_events.attendance_device_events_authorised_review_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((student_id IS NOT NULL) AND has_institution_role(institution_id, ARRAY['teacher'::text]) AND can_view_student(student_id) AND private.has_institution_permission(institution_id, 'attendance'::text, 'view'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = attendance_device_events.student_id) AND (s.institution_id = s.institution_id))), private.college_department_for_student(student_id))))`

### `public.attendance_device_sources.attendance_device_source_admin`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.attendance_registers.attendance_register_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.attendance_registers.attendance_register_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.attendance_registers.attendance_register_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text])`

### `public.attendance_registers.attendance_register_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.cafeteria_daily_availability.cafeteria_availability_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.cafeteria_daily_availability.cafeteria_availability_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.cafeteria_daily_availability.college_ops_cafeteria_daily_availability_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_daily_availability.college_ops_cafeteria_daily_availability_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_daily_availability.college_ops_cafeteria_daily_availability_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'cafeteria'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.cafeteria_daily_availability.college_ops_cafeteria_daily_availability_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_meal_plans.cafeteria_meal_plans_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.cafeteria_meal_plans.cafeteria_meal_plans_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.cafeteria_meal_plans.college_ops_cafeteria_meal_plans_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_meal_plans.college_ops_cafeteria_meal_plans_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_meal_plans.college_ops_cafeteria_meal_plans_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'cafeteria'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.cafeteria_meal_plans.college_ops_cafeteria_meal_plans_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_menu_items.cafeteria_menu_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.cafeteria_menu_items.cafeteria_menu_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.cafeteria_menu_items.college_ops_cafeteria_menu_items_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_menu_items.college_ops_cafeteria_menu_items_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_menu_items.college_ops_cafeteria_menu_items_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'cafeteria'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.cafeteria_menu_items.college_ops_cafeteria_menu_items_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sale_items.cafeteria_sale_items_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.cafeteria_sale_items.cafeteria_sale_items_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.cafeteria_sale_items.college_ops_cafeteria_sale_items_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sale_items.college_ops_cafeteria_sale_items_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sale_items.college_ops_cafeteria_sale_items_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'cafeteria'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.cafeteria_sale_items.college_ops_cafeteria_sale_items_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sales.cafeteria_sales_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((sold_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.cafeteria_sales.cafeteria_sales_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.cafeteria_sales.college_ops_cafeteria_sales_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sales.college_ops_cafeteria_sales_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.cafeteria_sales.college_ops_cafeteria_sales_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'cafeteria'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.cafeteria_sales.college_ops_cafeteria_sales_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'cafeteria'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.campuses.campuses_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.campuses.campuses_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.campuses.campuses_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.campuses.campuses_member_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text])`

### `public.campuses.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(campuses.institution_id, 'campuses'::text, 'delete'::text, campuses.id, NULL::uuid) AS has_institution_permission)`

### `public.campuses.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(campuses.institution_id, 'campuses'::text, 'create'::text, campuses.id, NULL::uuid) AS has_institution_permission)`

### `public.campuses.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(campuses.institution_id, 'campuses'::text, 'view'::text, campuses.id, NULL::uuid) AS has_institution_permission)`

### `public.campuses.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(campuses.institution_id, 'campuses'::text, 'edit'::text, campuses.id, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(campuses.institution_id, 'campuses'::text, 'edit'::text, campuses.id, NULL::uuid) AS has_institution_permission)`

### `public.class_coverage_assignments.class_coverage_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_coverage_assignments.class_coverage_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_coverage_assignments.class_coverage_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_coverage_assignments.class_coverage_staff_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = class_coverage_assignments.original_teacher_id) AND (t.institution_id = class_coverage_assignments.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = class_coverage_assignments.substitute_teacher_id) AND (t.institution_id = class_coverage_assignments.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.class_teacher_assignments.class_teacher_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_teacher_assignments.class_teacher_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_teacher_assignments.class_teacher_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.class_teacher_assignments.class_teacher_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR (EXISTS ( SELECT 1
   FROM classes c
  WHERE ((c.id = class_teacher_assignments.class_id) AND (c.institution_id = class_teacher_assignments.institution_id) AND can_view_class(class_teacher_assignments.institution_id, c.name)))))`

### `public.classes.classes_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.classes.classes_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.classes.classes_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.classes.classes_stage8_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['student'::text, 'parent'::text]) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.institution_id = classes.institution_id) AND (s.class_name = classes.name) AND can_view_student(s.id))))))`

### `public.classroom_activities.classroom_activities_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.classroom_activities.classroom_activities_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.classroom_activities.classroom_activities_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((visibility = 'published'::text) AND (EXISTS ( SELECT 1
   FROM classes c
  WHERE ((c.id = classroom_activities.class_id) AND (c.institution_id = classroom_activities.institution_id) AND can_view_class(classroom_activities.institution_id, c.name))))))`

### `public.classroom_activities.classroom_activities_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.classroom_activity_participants.classroom_participants_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.classroom_activity_participants.classroom_participants_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM classroom_activities a
  WHERE ((a.id = classroom_activity_participants.activity_id) AND (a.institution_id = classroom_activity_participants.institution_id) AND (a.created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(classroom_activity_participants.institution_id, a.class_id))))))`

### `public.classroom_activity_participants.classroom_participants_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `can_view_student(student_id)`

### `public.classroom_activity_participants.classroom_participants_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM classroom_activities a
  WHERE ((a.id = classroom_activity_participants.activity_id) AND (a.institution_id = classroom_activity_participants.institution_id) AND (a.created_by = ( SELECT auth.uid() AS uid)))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM classroom_activities a
  WHERE ((a.id = classroom_activity_participants.activity_id) AND (a.institution_id = classroom_activity_participants.institution_id) AND (a.created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(classroom_activity_participants.institution_id, a.class_id))))))`

### `public.curriculum_units.curriculum_units_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.curriculum_units.curriculum_units_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.curriculum_units.curriculum_units_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR ((status = 'published'::text) AND (EXISTS ( SELECT 1
   FROM (students s
     JOIN classes c ON (((c.institution_id = s.institution_id) AND (c.name = s.class_name))))
  WHERE ((s.institution_id = curriculum_units.institution_id) AND (c.id = curriculum_units.class_id) AND ((s.user_id = ( SELECT auth.uid() AS uid)) OR can_view_student(s.id)))))))`

### `public.curriculum_units.curriculum_units_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.data_transfer_jobs.transfer_jobs_admin`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.departments.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(departments.institution_id, 'departments'::text, 'delete'::text, departments.campus_id, departments.id) AS has_institution_permission)`

### `public.departments.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(departments.institution_id, 'departments'::text, 'create'::text, departments.campus_id, departments.id) AS has_institution_permission)`

### `public.departments.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(departments.institution_id, 'departments'::text, 'view'::text, departments.campus_id, departments.id) AS has_institution_permission)`

### `public.departments.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(departments.institution_id, 'departments'::text, 'edit'::text, departments.campus_id, departments.id) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(departments.institution_id, 'departments'::text, 'edit'::text, departments.campus_id, departments.id) AS has_institution_permission)`

### `public.departments.departments_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.departments.departments_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.departments.departments_admin_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.departments.departments_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.designations.designations_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.designations.designations_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.designations.designations_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.designations.designations_read_institution`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.employee_appraisals.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_appraisals.institution_id, 'hr'::text, 'delete'::text, NULL::uuid, private.college_department_for_teacher(employee_appraisals.teacher_id)) AS has_institution_permission)`

### `public.employee_appraisals.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_appraisals.institution_id, 'hr'::text, 'create'::text, NULL::uuid, private.college_department_for_teacher(employee_appraisals.teacher_id)) AS has_institution_permission)`

### `public.employee_appraisals.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_appraisals.institution_id, 'hr'::text, 'view'::text, NULL::uuid, private.college_department_for_teacher(employee_appraisals.teacher_id)) AS has_institution_permission)`

### `public.employee_appraisals.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_appraisals.institution_id, 'hr'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(employee_appraisals.teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_appraisals.institution_id, 'hr'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(employee_appraisals.teacher_id)) AS has_institution_permission)`

### `public.employee_appraisals.employee_appraisals_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_appraisals.employee_appraisals_own_acknowledged_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((status = ANY (ARRAY['reviewed'::text, 'acknowledged'::text])) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_appraisals.teacher_id) AND (t.institution_id = employee_appraisals.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_attendance.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_attendance.institution_id, 'employee_attendance'::text, 'delete'::text, employee_attendance.campus_id, private.college_department_for_teacher(employee_attendance.teacher_id)) AS has_institution_permission)`

### `public.employee_attendance.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_attendance.institution_id, 'employee_attendance'::text, 'create'::text, employee_attendance.campus_id, private.college_department_for_teacher(employee_attendance.teacher_id)) AS has_institution_permission)`

### `public.employee_attendance.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_attendance.institution_id, 'employee_attendance'::text, 'view'::text, employee_attendance.campus_id, private.college_department_for_teacher(employee_attendance.teacher_id)) AS has_institution_permission)`

### `public.employee_attendance.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_attendance.institution_id, 'employee_attendance'::text, 'edit'::text, employee_attendance.campus_id, private.college_department_for_teacher(employee_attendance.teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_attendance.institution_id, 'employee_attendance'::text, 'edit'::text, employee_attendance.campus_id, private.college_department_for_teacher(employee_attendance.teacher_id)) AS has_institution_permission)`

### `public.employee_attendance.employee_attendance_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_attendance.employee_attendance_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_attendance.employee_attendance_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_attendance.employee_attendance_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_attendance.teacher_id) AND (t.institution_id = employee_attendance.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_contracts.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_contracts.institution_id, 'hr'::text, 'delete'::text, NULL::uuid, private.college_department_for_teacher(employee_contracts.teacher_id)) AS has_institution_permission)`

### `public.employee_contracts.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_contracts.institution_id, 'hr'::text, 'create'::text, NULL::uuid, private.college_department_for_teacher(employee_contracts.teacher_id)) AS has_institution_permission)`

### `public.employee_contracts.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_contracts.institution_id, 'hr'::text, 'view'::text, NULL::uuid, private.college_department_for_teacher(employee_contracts.teacher_id)) AS has_institution_permission)`

### `public.employee_contracts.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_contracts.institution_id, 'hr'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(employee_contracts.teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_contracts.institution_id, 'hr'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(employee_contracts.teacher_id)) AS has_institution_permission)`

### `public.employee_contracts.employee_contracts_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_contracts.employee_contracts_own_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((status = ANY (ARRAY['active'::text, 'expired'::text, 'terminated'::text, 'superseded'::text])) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_contracts.teacher_id) AND (t.institution_id = employee_contracts.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_history.employee_history_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_history.teacher_id) AND (t.institution_id = employee_history.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_leave_requests.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_leave_requests.institution_id, 'hr'::text, 'delete'::text, employee_leave_requests.campus_id, private.college_department_for_teacher(employee_leave_requests.teacher_id)) AS has_institution_permission)`

### `public.employee_leave_requests.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_leave_requests.institution_id, 'hr'::text, 'create'::text, employee_leave_requests.campus_id, private.college_department_for_teacher(employee_leave_requests.teacher_id)) AS has_institution_permission)`

### `public.employee_leave_requests.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_leave_requests.institution_id, 'hr'::text, 'view'::text, employee_leave_requests.campus_id, private.college_department_for_teacher(employee_leave_requests.teacher_id)) AS has_institution_permission)`

### `public.employee_leave_requests.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(employee_leave_requests.institution_id, 'hr'::text, 'edit'::text, employee_leave_requests.campus_id, private.college_department_for_teacher(employee_leave_requests.teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(employee_leave_requests.institution_id, 'hr'::text, 'edit'::text, employee_leave_requests.campus_id, private.college_department_for_teacher(employee_leave_requests.teacher_id)) AS has_institution_permission)`

### `public.employee_leave_requests.employee_leave_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_leave_requests.employee_leave_insert_self_or_admin`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = 'pending'::text) AND (created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_leave_requests.teacher_id) AND (t.institution_id = employee_leave_requests.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.employee_leave_requests.employee_leave_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_leave_requests.teacher_id) AND (t.institution_id = employee_leave_requests.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_leave_requests.employee_leave_update_self_or_admin`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_leave_requests.teacher_id) AND (t.institution_id = employee_leave_requests.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = ANY (ARRAY['pending'::text, 'cancelled'::text])) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_leave_requests.teacher_id) AND (t.institution_id = employee_leave_requests.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.employee_qualifications.employee_qualifications_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_qualifications.employee_qualifications_own_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_qualifications.teacher_id) AND (t.institution_id = employee_qualifications.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))`

### `public.employee_salary_components.employee_salary_components_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_salary_components.employee_salary_components_finance_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) AND (created_by = ( SELECT auth.uid() AS uid)))`

### `public.employee_salary_components.employee_salary_components_finance_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.employee_salary_components.employee_salary_components_finance_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.employee_salary_components.employee_salary_components_own_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM (employee_salary_profiles p
     JOIN teachers t ON (((t.id = p.teacher_id) AND (t.institution_id = p.institution_id))))
  WHERE ((p.id = employee_salary_components.salary_profile_id) AND (p.institution_id = employee_salary_components.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))`

### `public.employee_salary_profiles.employee_salary_profiles_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_salary_profiles.employee_salary_profiles_finance_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.employee_salary_profiles.employee_salary_profiles_finance_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = employee_salary_profiles.teacher_id) AND (t.institution_id = employee_salary_profiles.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.employee_salary_profiles.employee_salary_profiles_finance_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.employee_shifts.stage7_employee_shifts_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_shifts.stage7_employee_shifts_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_shifts.stage7_employee_shifts_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.employee_shifts.stage7_employee_shifts_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.institution_id = employee_shifts.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.exam_results.administrators and exam officers can delete exam results`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text])`

### `public.exam_results.authorized users can view exam results`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((result_status = 'published'::text) AND can_view_student(student_id)))`

### `public.exam_results.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exam_results.institution_id, 'examinations'::text, 'delete'::text, exam_results.campus_id, private.college_department_for_exam(exam_results.exam_id)) AS has_institution_permission)`

### `public.exam_results.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(exam_results.institution_id, 'examinations'::text, 'create'::text, exam_results.campus_id, private.college_department_for_exam(exam_results.exam_id)) AS has_institution_permission)`

### `public.exam_results.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exam_results.institution_id, 'examinations'::text, 'view'::text, exam_results.campus_id, private.college_department_for_exam(exam_results.exam_id)) AS has_institution_permission)`

### `public.exam_results.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exam_results.institution_id, 'examinations'::text, 'edit'::text, exam_results.campus_id, private.college_department_for_exam(exam_results.exam_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(exam_results.institution_id, 'examinations'::text, 'edit'::text, exam_results.campus_id, private.college_department_for_exam(exam_results.exam_id)) AS has_institution_permission)`

### `public.exam_results.creator_can_delete_own_draft_exam_results`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (COALESCE(result_status, 'draft'::text) = 'draft'::text))`

### `public.exam_results.teachers and exam officers can add exam results`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`

### `public.exam_results.teachers and exam officers can update exam results`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`

### `public.examination_assessment_rubrics.examination_rubrics_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_rubrics.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_rubrics.examination_rubrics_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND ( SELECT has_institution_role(examination_assessment_rubrics.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role))`

### `public.examination_assessment_rubrics.examination_rubrics_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_rubrics.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_rubrics.examination_rubrics_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_rubrics.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`
- WITH CHECK: `( SELECT has_institution_role(examination_assessment_rubrics.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_weights.examination_weights_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_weights.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_weights.examination_weights_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `( SELECT has_institution_role(examination_assessment_weights.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_weights.examination_weights_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_weights.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_assessment_weights.examination_weights_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_assessment_weights.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`
- WITH CHECK: `( SELECT has_institution_role(examination_assessment_weights.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_grade_bands.examination_grade_bands_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_grade_bands.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_grade_bands.examination_grade_bands_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `( SELECT has_institution_role(examination_grade_bands.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_grade_bands.examination_grade_bands_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_grade_bands.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_grade_bands.examination_grade_bands_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_grade_bands.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`
- WITH CHECK: `( SELECT has_institution_role(examination_grade_bands.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_mark_history.examination_mark_history_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_mark_history.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_recheck_requests.examination_recheck_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND ( SELECT has_institution_role(examination_recheck_requests.institution_id, 'student'::text) AS has_institution_role) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = examination_recheck_requests.student_id) AND (s.institution_id = examination_recheck_requests.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.examination_recheck_requests.examination_recheck_manage`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(examination_recheck_requests.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`
- WITH CHECK: `( SELECT has_institution_role(examination_recheck_requests.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.examination_recheck_requests.examination_recheck_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(( SELECT has_institution_role(examination_recheck_requests.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = examination_recheck_requests.student_id) AND (s.institution_id = examination_recheck_requests.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR ( SELECT can_view_student(examination_recheck_requests.student_id) AS can_view_student))`

### `public.exams.administrators and exam officers can delete exams`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text])`

### `public.exams.authorized users can view class examinations`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]) OR can_view_class(institution_id, class_name))`

### `public.exams.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exams.institution_id, 'examinations'::text, 'delete'::text, exams.campus_id, private.college_department_for_class(exams.class_id)) AS has_institution_permission)`

### `public.exams.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(exams.institution_id, 'examinations'::text, 'create'::text, exams.campus_id, private.college_department_for_class(exams.class_id)) AS has_institution_permission)`

### `public.exams.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exams.institution_id, 'examinations'::text, 'view'::text, exams.campus_id, private.college_department_for_class(exams.class_id)) AS has_institution_permission)`

### `public.exams.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(exams.institution_id, 'examinations'::text, 'edit'::text, exams.campus_id, private.college_department_for_class(exams.class_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(exams.institution_id, 'examinations'::text, 'edit'::text, exams.campus_id, private.college_department_for_class(exams.class_id)) AS has_institution_permission)`

### `public.exams.creator_can_delete_own_planned_exams`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (status = 'planned'::text) AND (NOT (EXISTS ( SELECT 1
   FROM exam_results r
  WHERE ((r.exam_id = exams.id) AND (r.institution_id = exams.institution_id))))))`

### `public.exams.teachers and exam officers can add exams`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`

### `public.exams.teachers and exam officers can update exams`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`

### `public.facility_asset_lifecycle_events.college_ops_facility_asset_lifecycle_events_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'facilities'::text, 'delete'::text, ( SELECT r.campus_id
   FROM (facility_assets fa
     LEFT JOIN rooms r ON (((r.id = fa.room_id) AND (r.institution_id = fa.institution_id))))
  WHERE ((fa.id = facility_asset_lifecycle_events.asset_id) AND (fa.institution_id = facility_asset_lifecycle_events.institution_id))), NULL::uuid)`

### `public.facility_asset_lifecycle_events.college_ops_facility_asset_lifecycle_events_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'facilities'::text, 'create'::text, ( SELECT r.campus_id
   FROM (facility_assets fa
     LEFT JOIN rooms r ON (((r.id = fa.room_id) AND (r.institution_id = fa.institution_id))))
  WHERE ((fa.id = facility_asset_lifecycle_events.asset_id) AND (fa.institution_id = facility_asset_lifecycle_events.institution_id))), NULL::uuid)`

### `public.facility_asset_lifecycle_events.college_ops_facility_asset_lifecycle_events_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'facilities'::text, 'view'::text, ( SELECT r.campus_id
   FROM (facility_assets fa
     LEFT JOIN rooms r ON (((r.id = fa.room_id) AND (r.institution_id = fa.institution_id))))
  WHERE ((fa.id = facility_asset_lifecycle_events.asset_id) AND (fa.institution_id = facility_asset_lifecycle_events.institution_id))), NULL::uuid) OR false)`

### `public.facility_asset_lifecycle_events.college_ops_facility_asset_lifecycle_events_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'facilities'::text, 'edit'::text, ( SELECT r.campus_id
   FROM (facility_assets fa
     LEFT JOIN rooms r ON (((r.id = fa.room_id) AND (r.institution_id = fa.institution_id))))
  WHERE ((fa.id = facility_asset_lifecycle_events.asset_id) AND (fa.institution_id = facility_asset_lifecycle_events.institution_id))), NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'facilities'::text, 'edit'::text, ( SELECT r.campus_id
   FROM (facility_assets fa
     LEFT JOIN rooms r ON (((r.id = fa.room_id) AND (r.institution_id = fa.institution_id))))
  WHERE ((fa.id = facility_asset_lifecycle_events.asset_id) AND (fa.institution_id = facility_asset_lifecycle_events.institution_id))), NULL::uuid)`

### `public.facility_asset_lifecycle_events.facility_asset_lifecycle_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text, 'teacher'::text])`

### `public.facility_assets.college_ops_facility_assets_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'facilities'::text, 'delete'::text, ( SELECT r.campus_id
   FROM rooms r
  WHERE ((r.id = facility_assets.room_id) AND (r.institution_id = facility_assets.institution_id))), NULL::uuid)`

### `public.facility_assets.college_ops_facility_assets_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'facilities'::text, 'create'::text, ( SELECT r.campus_id
   FROM rooms r
  WHERE ((r.id = facility_assets.room_id) AND (r.institution_id = facility_assets.institution_id))), NULL::uuid)`

### `public.facility_assets.college_ops_facility_assets_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'facilities'::text, 'view'::text, ( SELECT r.campus_id
   FROM rooms r
  WHERE ((r.id = facility_assets.room_id) AND (r.institution_id = facility_assets.institution_id))), NULL::uuid) OR false)`

### `public.facility_assets.college_ops_facility_assets_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'facilities'::text, 'edit'::text, ( SELECT r.campus_id
   FROM rooms r
  WHERE ((r.id = facility_assets.room_id) AND (r.institution_id = facility_assets.institution_id))), NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'facilities'::text, 'edit'::text, ( SELECT r.campus_id
   FROM rooms r
  WHERE ((r.id = facility_assets.room_id) AND (r.institution_id = facility_assets.institution_id))), NULL::uuid)`

### `public.facility_assets.facility_assets_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.facility_assets.facility_assets_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.facility_assets.facility_assets_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.facility_assets.facility_assets_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.facility_maintenance_requests.facility_maintenance_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.facility_maintenance_requests.facility_maintenance_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.facility_maintenance_requests.facility_maintenance_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.facility_maintenance_requests.facility_maintenance_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (requested_by = ( SELECT auth.uid() AS uid)))`

### `public.facility_room_reservations.facility_room_reservations_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) AND (EXISTS ( SELECT 1
   FROM rooms r
  WHERE ((r.id = facility_room_reservations.room_id) AND (r.institution_id = facility_room_reservations.institution_id) AND r.is_active))))`

### `public.facility_room_reservations.facility_room_reservations_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (requested_by = ( SELECT auth.uid() AS uid)))`

### `public.facility_room_reservations.facility_room_reservations_update_admin`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.facility_room_reservations.facility_room_reservations_update_requester`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'requested'::text))`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'cancelled'::text))`

### `public.fee_audit_logs.fee_audit_logs_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_audit_logs.fee_audit_logs_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_audit_logs.fee_audit_logs_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_audit_logs.fee_audit_logs_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discount_applications.fee_discount_applications_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_discount_applications.fee_discount_applications_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discount_applications.fee_discount_applications_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discount_applications.fee_discount_applications_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discounts.fee_discounts_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_discounts.fee_discounts_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discounts.fee_discounts_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_discounts.fee_discounts_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_invoice_items.fee_invoice_items_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_invoice_items.fee_invoice_items_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_invoice_items.fee_invoice_items_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_invoice_items.fee_invoice_items_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_invoices.administrators can delete fee invoices`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_invoices.authorized users can view fee invoices`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR ((student_id IS NOT NULL) AND can_view_student(student_id)))`

### `public.fee_invoices.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_invoices.institution_id, 'fees'::text, 'delete'::text, fee_invoices.campus_id, private.college_department_for_student(fee_invoices.student_id)) AS has_institution_permission)`

### `public.fee_invoices.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(fee_invoices.institution_id, 'fees'::text, 'create'::text, fee_invoices.campus_id, private.college_department_for_student(fee_invoices.student_id)) AS has_institution_permission)`

### `public.fee_invoices.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_invoices.institution_id, 'fees'::text, 'view'::text, fee_invoices.campus_id, private.college_department_for_student(fee_invoices.student_id)) AS has_institution_permission)`

### `public.fee_invoices.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_invoices.institution_id, 'fees'::text, 'edit'::text, fee_invoices.campus_id, private.college_department_for_student(fee_invoices.student_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(fee_invoices.institution_id, 'fees'::text, 'edit'::text, fee_invoices.campus_id, private.college_department_for_student(fee_invoices.student_id)) AS has_institution_permission)`

### `public.fee_invoices.creator_can_delete_own_unpaid_invoices`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (COALESCE(paid_amount, (0)::numeric) = (0)::numeric) AND (NOT (EXISTS ( SELECT 1
   FROM fee_payments p
  WHERE ((p.invoice_id = fee_invoices.id) AND (p.institution_id = fee_invoices.institution_id))))))`

### `public.fee_invoices.finance staff can add fee invoices`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_invoices.finance staff can update fee invoices`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_late_fees.fee_late_fees_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_late_fees.fee_late_fees_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_late_fees.fee_late_fees_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_late_fees.fee_late_fees_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_payment_allocations.fee_payment_allocations_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_payment_allocations.fee_payment_allocations_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_payment_allocations.fee_payment_allocations_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_payment_allocations.fee_payment_allocations_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_payments.authorized users can view fee payments`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM fee_invoices i
  WHERE ((i.id = fee_payments.invoice_id) AND (i.institution_id = fee_payments.institution_id) AND (i.student_id IS NOT NULL) AND can_view_student(i.student_id)))))`

### `public.fee_payments.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_payments.institution_id, 'fees'::text, 'delete'::text, fee_payments.campus_id, private.college_department_for_invoice(fee_payments.invoice_id)) AS has_institution_permission)`

### `public.fee_payments.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(fee_payments.institution_id, 'fees'::text, 'create'::text, fee_payments.campus_id, private.college_department_for_invoice(fee_payments.invoice_id)) AS has_institution_permission)`

### `public.fee_payments.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_payments.institution_id, 'fees'::text, 'view'::text, fee_payments.campus_id, private.college_department_for_invoice(fee_payments.invoice_id)) AS has_institution_permission)`

### `public.fee_payments.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(fee_payments.institution_id, 'fees'::text, 'edit'::text, fee_payments.campus_id, private.college_department_for_invoice(fee_payments.invoice_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(fee_payments.institution_id, 'fees'::text, 'edit'::text, fee_payments.campus_id, private.college_department_for_invoice(fee_payments.invoice_id)) AS has_institution_permission)`

### `public.fee_payments.fee_payments_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_payments.fee_payments_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_payments.fee_payments_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_receipt_ledger.college_ops_fee_receipt_ledger_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'delete'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))))`

### `public.fee_receipt_ledger.college_ops_fee_receipt_ledger_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'create'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))))`

### `public.fee_receipt_ledger.college_ops_fee_receipt_ledger_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'fees'::text, 'view'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.fee_receipt_ledger.college_ops_fee_receipt_ledger_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = fee_receipt_ledger.payment_id) AND (fp.institution_id = fee_receipt_ledger.institution_id))))`

### `public.fee_receipt_ledger.fee_receipt_ledger_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_receipt_sequences.college_ops_fee_receipt_sequences_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.fee_receipt_sequences.college_ops_fee_receipt_sequences_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.fee_receipt_sequences.college_ops_fee_receipt_sequences_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'fees'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.fee_receipt_sequences.college_ops_fee_receipt_sequences_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.fee_receipt_sequences.fee_receipt_sequences_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_refunds.fee_refunds_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_refunds.fee_refunds_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_refunds.fee_refunds_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_refunds.fee_refunds_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structure_items.fee_structure_items_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_structure_items.fee_structure_items_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structure_items.fee_structure_items_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structure_items.fee_structure_items_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structures.fee_structures_delete_policy`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.fee_structures.fee_structures_insert_policy`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structures.fee_structures_select_policy`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.fee_structures.fee_structures_update_policy`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.finance_accounts.finance_accounts_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.finance_accounts.finance_accounts_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.finance_accounts.finance_accounts_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.finance_accounts.finance_accounts_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.finance_journal_lines.finance_journal_lines_delete_draft`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) AND (EXISTS ( SELECT 1
   FROM finance_journals j
  WHERE ((j.id = finance_journal_lines.journal_id) AND (j.institution_id = j.institution_id) AND (j.status = 'draft'::text)))))`

### `public.finance_journal_lines.finance_journal_lines_insert_draft`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) AND (EXISTS ( SELECT 1
   FROM finance_journals j
  WHERE ((j.id = finance_journal_lines.journal_id) AND (j.institution_id = finance_journal_lines.institution_id) AND (j.status = 'draft'::text)))))`

### `public.finance_journal_lines.finance_journal_lines_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.finance_journal_lines.finance_journal_lines_update_draft`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) AND (EXISTS ( SELECT 1
   FROM finance_journals j
  WHERE ((j.id = finance_journal_lines.journal_id) AND (j.institution_id = j.institution_id) AND (j.status = 'draft'::text)))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) AND (EXISTS ( SELECT 1
   FROM finance_journals j
  WHERE ((j.id = finance_journal_lines.journal_id) AND (j.institution_id = j.institution_id) AND (j.status = 'draft'::text)))))`

### `public.finance_journals.finance_journals_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.finance_journals.finance_journals_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.finance_journals.finance_journals_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.finance_journals.finance_journals_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.goods_receipt_items.college_ops_goods_receipt_items_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipt_items.college_ops_goods_receipt_items_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipt_items.college_ops_goods_receipt_items_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.goods_receipt_items.college_ops_goods_receipt_items_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipt_items.goods_receipt_items_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.goods_receipt_items.goods_receipt_items_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.goods_receipts.college_ops_goods_receipts_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipts.college_ops_goods_receipts_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipts.college_ops_goods_receipts_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.goods_receipts.college_ops_goods_receipts_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.goods_receipts.goods_receipts_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.goods_receipts.goods_receipts_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.google_classroom_connections.active institution owners and admins can read Google Classroom `
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = google_classroom_connections.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text])))))`

### `public.google_classroom_oauth_states.deny browser access to Google OAuth state`
- Command: ALL; permissive: PERMISSIVE; roles: `anon`, `authenticated`
- USING: `false`
- WITH CHECK: `false`

### `public.guardian_students.guardian_students_select_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = guardian_students.student_id) AND (s.institution_id = guardian_students.institution_id) AND ((s.user_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
           FROM student_guardians sg
          WHERE ((sg.student_id = s.id) AND (sg.institution_id = s.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid))))))))))`

### `public.guardian_students.guardian_students_staff_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.guardian_students.guardian_students_staff_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.guardian_students.guardian_students_staff_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_beds.college_ops_hostel_beds_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_beds.college_ops_hostel_beds_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_beds.college_ops_hostel_beds_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.hostel_beds.college_ops_hostel_beds_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_beds.hostel_beds_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_beds.hostel_beds_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_buildings.college_ops_hostel_buildings_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_buildings.college_ops_hostel_buildings_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_buildings.college_ops_hostel_buildings_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.hostel_buildings.college_ops_hostel_buildings_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_buildings.hostel_buildings_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_buildings.hostel_buildings_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_fee_charges.college_ops_hostel_fee_charges_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, ( SELECT s.campus_id
   FROM (hostel_residents hr
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))))`

### `public.hostel_fee_charges.college_ops_hostel_fee_charges_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, ( SELECT s.campus_id
   FROM (hostel_residents hr
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))))`

### `public.hostel_fee_charges.college_ops_hostel_fee_charges_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, ( SELECT s.campus_id
   FROM (hostel_residents hr
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])) OR (EXISTS ( SELECT 1
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id) AND can_view_student(hr.student_id)))))`

### `public.hostel_fee_charges.college_ops_hostel_fee_charges_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (hostel_residents hr
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (hostel_residents hr
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_fee_charges.resident_id) AND (hr.institution_id = hostel_fee_charges.institution_id))))`

### `public.hostel_fee_charges.hostel_fee_charges_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.hostel_fee_charges.hostel_fee_charges_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM (hostel_residents r
     JOIN students s ON (((s.id = r.student_id) AND (s.institution_id = r.institution_id))))
  WHERE ((r.id = hostel_fee_charges.resident_id) AND (r.institution_id = hostel_fee_charges.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM (hostel_residents r
     JOIN student_guardians g ON (((g.student_id = r.student_id) AND (g.institution_id = r.institution_id))))
  WHERE ((r.id = hostel_fee_charges.resident_id) AND (r.institution_id = hostel_fee_charges.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.hostel_fee_payments.college_ops_hostel_fee_payments_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, ( SELECT s.campus_id
   FROM ((hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))))`

### `public.hostel_fee_payments.college_ops_hostel_fee_payments_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, ( SELECT s.campus_id
   FROM ((hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))))`

### `public.hostel_fee_payments.college_ops_hostel_fee_payments_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, ( SELECT s.campus_id
   FROM ((hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])) OR (EXISTS ( SELECT 1
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id) AND can_view_student(hr.student_id)))))`

### `public.hostel_fee_payments.college_ops_hostel_fee_payments_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM ((hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM ((hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
     JOIN students s ON (((s.id = hr.student_id) AND (s.institution_id = hr.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))), ( SELECT private.college_department_for_student(hr.student_id) AS college_department_for_student
   FROM (hostel_fee_charges hc
     JOIN hostel_residents hr ON (((hr.id = hc.resident_id) AND (hr.institution_id = hc.institution_id))))
  WHERE ((hc.id = hostel_fee_payments.charge_id) AND (hc.institution_id = hostel_fee_payments.institution_id))))`

### `public.hostel_fee_payments.hostel_fee_payments_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM ((hostel_fee_charges c
     JOIN hostel_residents r ON (((r.id = c.resident_id) AND (r.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = r.student_id) AND (s.institution_id = r.institution_id))))
  WHERE ((c.id = hostel_fee_payments.charge_id) AND (c.institution_id = hostel_fee_payments.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM ((hostel_fee_charges c
     JOIN hostel_residents r ON (((r.id = c.resident_id) AND (r.institution_id = c.institution_id))))
     JOIN student_guardians g ON (((g.student_id = r.student_id) AND (g.institution_id = r.institution_id))))
  WHERE ((c.id = hostel_fee_payments.charge_id) AND (c.institution_id = hostel_fee_payments.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.hostel_guest_visits.college_ops_hostel_guest_visits_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_guest_visits.college_ops_hostel_guest_visits_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_guest_visits.college_ops_hostel_guest_visits_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.hostel_guest_visits.college_ops_hostel_guest_visits_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_guest_visits.hostel_guest_visits_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_guest_visits.hostel_guest_visits_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_maintenance_requests.college_ops_hostel_maintenance_requests_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_maintenance_requests.college_ops_hostel_maintenance_requests_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_maintenance_requests.college_ops_hostel_maintenance_requests_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.hostel_maintenance_requests.college_ops_hostel_maintenance_requests_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_maintenance_requests.hostel_maintenance_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_maintenance_requests.hostel_maintenance_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hostel_movements.college_ops_hostel_movements_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_movements.college_ops_hostel_movements_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_movements.college_ops_hostel_movements_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])) OR (EXISTS ( SELECT 1
   FROM hostel_residents hr
  WHERE ((hr.id = hostel_movements.resident_id) AND (hr.institution_id = hostel_movements.institution_id) AND can_view_student(hr.student_id)))))`

### `public.hostel_movements.college_ops_hostel_movements_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_movements.hostel_movements_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_movements.hostel_movements_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM (hostel_residents r
     JOIN students s ON (((s.id = r.student_id) AND (s.institution_id = r.institution_id))))
  WHERE ((r.id = hostel_movements.resident_id) AND (r.institution_id = hostel_movements.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM (hostel_residents r
     JOIN student_guardians g ON (((g.student_id = r.student_id) AND (g.institution_id = r.institution_id))))
  WHERE ((r.id = hostel_movements.resident_id) AND (r.institution_id = hostel_movements.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.hostel_residents.college_ops_hostel_residents_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id))), ( SELECT private.college_department_for_student(hostel_residents.student_id) AS college_department_for_student))`

### `public.hostel_residents.college_ops_hostel_residents_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id))), ( SELECT private.college_department_for_student(hostel_residents.student_id) AS college_department_for_student))`

### `public.hostel_residents.college_ops_hostel_residents_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id))), ( SELECT private.college_department_for_student(hostel_residents.student_id) AS college_department_for_student)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])) OR can_view_student(student_id))`

### `public.hostel_residents.college_ops_hostel_residents_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id))), ( SELECT private.college_department_for_student(hostel_residents.student_id) AS college_department_for_student))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id))), ( SELECT private.college_department_for_student(hostel_residents.student_id) AS college_department_for_student))`

### `public.hostel_residents.hostel_residents_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_residents.hostel_residents_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = hostel_residents.student_id) AND (s.institution_id = hostel_residents.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = hostel_residents.student_id) AND (g.institution_id = hostel_residents.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.hostel_rooms.college_ops_hostel_rooms_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_rooms.college_ops_hostel_rooms_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_rooms.college_ops_hostel_rooms_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'hostel'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.hostel_rooms.college_ops_hostel_rooms_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'hostel'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.hostel_rooms.hostel_rooms_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hostel_rooms.hostel_rooms_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.hr_candidates.hr_candidates_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hr_interviews.hr_interviews_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.hr_job_postings.hr_job_postings_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_classes.institution_classes_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_classes.institution_classes_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_classes.institution_classes_admin_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_classes.institution_classes_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_duplicate_review_decisions.college_ops_institution_duplicate_review_decisions_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'data_management'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_duplicate_review_decisions.college_ops_institution_duplicate_review_decisions_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'data_management'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_duplicate_review_decisions.college_ops_institution_duplicate_review_decisions_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'data_management'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.institution_duplicate_review_decisions.college_ops_institution_duplicate_review_decisions_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'data_management'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'data_management'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_duplicate_review_decisions.institution_duplicate_review_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_form_definitions.college_ops_institution_form_definitions_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'forms'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_definitions.college_ops_institution_form_definitions_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'forms'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_definitions.college_ops_institution_form_definitions_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'forms'::text, 'view'::text, NULL::uuid, NULL::uuid) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = 'published'::text) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = institution_form_definitions.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (institution_form_definitions.audience_roles))))))))`

### `public.institution_form_definitions.college_ops_institution_form_definitions_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'forms'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'forms'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_definitions.institution_forms_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_form_definitions.institution_forms_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text])`

### `public.institution_form_submissions.college_ops_institution_form_submissions_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'forms'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_submissions.college_ops_institution_form_submissions_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'forms'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_submissions.college_ops_institution_form_submissions_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'forms'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text])) OR (submitted_by = ( SELECT auth.uid() AS uid)))`

### `public.institution_form_submissions.college_ops_institution_form_submissions_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'forms'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'forms'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_form_submissions.institution_form_submissions_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((submitted_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text]) AND (EXISTS ( SELECT 1
   FROM (institution_form_definitions f
     JOIN memberships m ON (((m.institution_id = f.institution_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text))))
  WHERE ((f.id = institution_form_submissions.form_id) AND (f.institution_id = institution_form_submissions.institution_id) AND (f.status = 'published'::text) AND (m.role = ANY (f.audience_roles))))))`

### `public.institution_form_submissions.institution_form_submissions_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((submitted_by = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.institution_helpdesk_comments.college_ops_institution_helpdesk_comments_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_comments.college_ops_institution_helpdesk_comments_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_comments.college_ops_institution_helpdesk_comments_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'helpdesk'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text])) OR (author_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
   FROM institution_helpdesk_tickets t
  WHERE ((t.id = institution_helpdesk_comments.ticket_id) AND (t.institution_id = institution_helpdesk_comments.institution_id) AND ((t.created_by = ( SELECT auth.uid() AS uid)) OR (t.assigned_to = ( SELECT auth.uid() AS uid)))))))`

### `public.institution_helpdesk_comments.college_ops_institution_helpdesk_comments_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_comments.institution_helpdesk_comments_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((author_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM institution_helpdesk_tickets t
  WHERE ((t.id = institution_helpdesk_comments.ticket_id) AND (t.institution_id = institution_helpdesk_comments.institution_id) AND ((t.created_by = ( SELECT auth.uid() AS uid)) OR (t.assigned_to = ( SELECT auth.uid() AS uid)) OR has_institution_role(t.institution_id, ARRAY['owner'::text, 'admin'::text]))))) AND ((NOT is_internal) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])))`

### `public.institution_helpdesk_comments.institution_helpdesk_comments_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((EXISTS ( SELECT 1
   FROM institution_helpdesk_tickets t
  WHERE ((t.id = institution_helpdesk_comments.ticket_id) AND (t.institution_id = institution_helpdesk_comments.institution_id) AND ((t.created_by = ( SELECT auth.uid() AS uid)) OR (t.assigned_to = ( SELECT auth.uid() AS uid)) OR has_institution_role(t.institution_id, ARRAY['owner'::text, 'admin'::text]))))) AND ((NOT is_internal) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])))`

### `public.institution_helpdesk_tickets.college_ops_institution_helpdesk_tickets_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_tickets.college_ops_institution_helpdesk_tickets_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_tickets.college_ops_institution_helpdesk_tickets_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'helpdesk'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text])) OR (created_by = ( SELECT auth.uid() AS uid)) OR (assigned_to = ( SELECT auth.uid() AS uid)))`

### `public.institution_helpdesk_tickets.college_ops_institution_helpdesk_tickets_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'helpdesk'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_helpdesk_tickets.institution_helpdesk_ticket_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text]))`

### `public.institution_helpdesk_tickets.institution_helpdesk_ticket_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) OR (assigned_to = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.institution_messages.college_ops_institution_messages_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'communications'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_messages.college_ops_institution_messages_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'communications'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.institution_messages.college_ops_institution_messages_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'communications'::text, 'view'::text, NULL::uuid, NULL::uuid) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text])) OR (sender_user_id = ( SELECT auth.uid() AS uid)) OR (recipient_user_id = ( SELECT auth.uid() AS uid)))`

### `public.institution_messages.college_ops_institution_messages_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'communications'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'communications'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.institution_messages.institution_messages_read_participants`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((sender_user_id = ( SELECT auth.uid() AS uid)) OR (recipient_user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.institution_messages.institution_messages_recipient_receipt`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(recipient_user_id = ( SELECT auth.uid() AS uid))`
- WITH CHECK: `((recipient_user_id = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['read'::text, 'archived'::text])))`

### `public.institution_messages.institution_messages_send_active_members`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((sender_user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships sender
  WHERE ((sender.institution_id = institution_messages.institution_id) AND (sender.user_id = ( SELECT auth.uid() AS uid)) AND (sender.status = 'active'::text)))) AND (EXISTS ( SELECT 1
   FROM memberships recipient
  WHERE ((recipient.institution_id = institution_messages.institution_id) AND (recipient.user_id = institution_messages.recipient_user_id) AND (recipient.status = 'active'::text)))) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (has_institution_role(institution_id, ARRAY['student'::text, 'parent'::text]) AND (EXISTS ( SELECT 1
   FROM memberships recipient
  WHERE ((recipient.institution_id = institution_messages.institution_id) AND (recipient.user_id = institution_messages.recipient_user_id) AND (recipient.status = 'active'::text) AND (recipient.role = ANY (ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))))))))`

### `public.institution_report_definitions.institution_report_definitions_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_report_definitions.institution_report_definitions_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND private.has_institution_permission(institution_id, 'reports'::text, 'create'::text, NULL::uuid, NULL::uuid))`

### `public.institution_report_definitions.institution_report_definitions_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'view'::text, NULL::uuid, NULL::uuid)`

### `public.institution_report_definitions.institution_report_definitions_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `((updated_by = ( SELECT auth.uid() AS uid)) AND private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid))`

### `public.institution_report_run_history.institution_report_run_history_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((executed_by = ( SELECT auth.uid() AS uid)) AND private.has_institution_permission(institution_id, 'reports'::text, 'create'::text, NULL::uuid, NULL::uuid))`

### `public.institution_report_run_history.institution_report_run_history_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'view'::text, NULL::uuid, NULL::uuid)`

### `public.institution_report_schedules.institution_report_schedules_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.institution_report_schedules.institution_report_schedules_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND private.has_institution_permission(institution_id, 'reports'::text, 'create'::text, NULL::uuid, NULL::uuid))`

### `public.institution_report_schedules.institution_report_schedules_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'view'::text, NULL::uuid, NULL::uuid)`

### `public.institution_report_schedules.institution_report_schedules_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `((updated_by = ( SELECT auth.uid() AS uid)) AND private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid))`

### `public.institution_role_profiles.college_role_profiles_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_role_profiles.college_role_profiles_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_role_profiles.college_role_profiles_member_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'accountant'::text, 'exam_officer'::text])`

### `public.institution_rooms.institution_rooms_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_rooms.institution_rooms_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_rooms.institution_rooms_admin_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_rooms.institution_rooms_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_settings.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institution_settings.institution_id, 'settings'::text, 'delete'::text, institution_settings.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institution_settings.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(institution_settings.institution_id, 'settings'::text, 'create'::text, institution_settings.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institution_settings.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institution_settings.institution_id, 'settings'::text, 'view'::text, institution_settings.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institution_settings.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institution_settings.institution_id, 'settings'::text, 'edit'::text, institution_settings.campus_id, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(institution_settings.institution_id, 'settings'::text, 'edit'::text, institution_settings.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institution_settings.institution_settings_admin`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institution_settings.public can view published GIDC website content`
- Command: SELECT; permissive: PERMISSIVE; roles: `anon`
- USING: `((is_public = true) AND (category = 'website'::text) AND (setting_key = 'public_site'::text) AND (institution_id = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::uuid, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid])))`

### `public.institution_user_role_assignments.college_user_role_assignments_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND ((campus_id IS NULL) OR (EXISTS ( SELECT 1
   FROM campuses c
  WHERE ((c.id = institution_user_role_assignments.campus_id) AND (c.institution_id = institution_user_role_assignments.institution_id))))) AND ((department_id IS NULL) OR (EXISTS ( SELECT 1
   FROM departments d
  WHERE ((d.id = institution_user_role_assignments.department_id) AND (d.institution_id = institution_user_role_assignments.institution_id))))) AND (EXISTS ( SELECT 1
   FROM (memberships m
     JOIN institution_role_profiles p ON (((p.id = institution_user_role_assignments.role_profile_id) AND (p.institution_id = m.institution_id))))
  WHERE ((m.institution_id = institution_user_role_assignments.institution_id) AND (m.user_id = institution_user_role_assignments.user_id) AND (m.status = 'active'::text) AND (m.role = p.base_role)))))`

### `public.institution_user_role_assignments.college_user_role_assignments_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND ((campus_id IS NULL) OR (EXISTS ( SELECT 1
   FROM campuses c
  WHERE ((c.id = institution_user_role_assignments.campus_id) AND (c.institution_id = institution_user_role_assignments.institution_id))))) AND ((department_id IS NULL) OR (EXISTS ( SELECT 1
   FROM departments d
  WHERE ((d.id = institution_user_role_assignments.department_id) AND (d.institution_id = institution_user_role_assignments.institution_id))))) AND (EXISTS ( SELECT 1
   FROM (memberships m
     JOIN institution_role_profiles p ON (((p.id = institution_user_role_assignments.role_profile_id) AND (p.institution_id = m.institution_id))))
  WHERE ((m.institution_id = institution_user_role_assignments.institution_id) AND (m.user_id = institution_user_role_assignments.user_id) AND (m.status = 'active'::text) AND (m.role = p.base_role)))))`

### `public.institution_user_role_assignments.college_user_role_assignments_scoped_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.institutional_audit_events.institutional_audit_admin_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institutional_records.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institutional_records.institution_id, institutional_records.module_key, 'delete'::text, institutional_records.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institutional_records.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(institutional_records.institution_id, institutional_records.module_key, 'create'::text, institutional_records.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institutional_records.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institutional_records.institution_id, institutional_records.module_key, 'view'::text, institutional_records.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institutional_records.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(institutional_records.institution_id, institutional_records.module_key, 'edit'::text, institutional_records.campus_id, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(institutional_records.institution_id, institutional_records.module_key, 'edit'::text, institutional_records.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.institutional_records.institutional_records_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.institutional_records.institutional_records_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (module_key = ANY (ARRAY['academic_setup'::text, 'attendance'::text, 'timetable'::text, 'teaching'::text, 'behaviour'::text, 'communication'::text, 'question_bank'::text, 'examinations'::text, 'tests'::text, 'curriculum'::text]))) OR (has_institution_role(institution_id, ARRAY['accountant'::text]) AND (module_key = ANY (ARRAY['finance'::text, 'fees'::text, 'receivables'::text, 'payments'::text, 'receipts'::text, 'payroll'::text, 'reconciliation'::text, 'inventory'::text]))) OR (has_institution_role(institution_id, ARRAY['exam_officer'::text]) AND (module_key = ANY (ARRAY['question_bank'::text, 'examinations'::text, 'tests'::text, 'reports'::text])))))`

### `public.institutional_records.institutional_records_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (module_key = ANY (ARRAY['academic_setup'::text, 'employees'::text, 'attendance'::text, 'timetable'::text, 'teaching'::text, 'behaviour'::text, 'communication'::text, 'question_bank'::text, 'examinations'::text, 'tests'::text, 'reports'::text, 'certificates'::text, 'curriculum'::text, 'library'::text, 'transport'::text, 'facilities'::text, 'visitors'::text])) AND ((module_key <> 'employees'::text) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = institutional_records.teacher_id) AND (t.institution_id = institutional_records.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))) OR (has_institution_role(institution_id, ARRAY['accountant'::text]) AND (module_key = ANY (ARRAY['finance'::text, 'fees'::text, 'receivables'::text, 'payments'::text, 'receipts'::text, 'payroll'::text, 'reconciliation'::text, 'reports'::text, 'inventory'::text, 'transport'::text]))) OR (has_institution_role(institution_id, ARRAY['exam_officer'::text]) AND (module_key = ANY (ARRAY['question_bank'::text, 'examinations'::text, 'tests'::text, 'reports'::text, 'communication'::text]))) OR (has_institution_role(institution_id, ARRAY['student'::text]) AND (visibility = ANY (ARRAY['student_portal'::text, 'institution_portal'::text])) AND ((student_id IS NULL) OR can_view_student(student_id)) AND (module_key = ANY (ARRAY['teaching'::text, 'curriculum'::text, 'library'::text, 'certificates'::text, 'communication'::text]))) OR (has_institution_role(institution_id, ARRAY['parent'::text]) AND (visibility = ANY (ARRAY['student_portal'::text, 'parent_portal'::text, 'institution_portal'::text])) AND ((student_id IS NULL) OR can_view_student(student_id)) AND (module_key = ANY (ARRAY['teaching'::text, 'curriculum'::text, 'library'::text, 'transport'::text, 'certificates'::text, 'communication'::text]))))`

### `public.institutional_records.institutional_records_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (module_key = ANY (ARRAY['academic_setup'::text, 'attendance'::text, 'timetable'::text, 'teaching'::text, 'behaviour'::text, 'communication'::text, 'question_bank'::text, 'examinations'::text, 'tests'::text, 'curriculum'::text]))) OR (has_institution_role(institution_id, ARRAY['accountant'::text]) AND (module_key = ANY (ARRAY['finance'::text, 'fees'::text, 'receivables'::text, 'payments'::text, 'receipts'::text, 'payroll'::text, 'reconciliation'::text, 'inventory'::text]))) OR (has_institution_role(institution_id, ARRAY['exam_officer'::text]) AND (module_key = ANY (ARRAY['question_bank'::text, 'examinations'::text, 'tests'::text, 'reports'::text]))))`
- WITH CHECK: `((updated_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (module_key = ANY (ARRAY['academic_setup'::text, 'attendance'::text, 'timetable'::text, 'teaching'::text, 'behaviour'::text, 'communication'::text, 'question_bank'::text, 'examinations'::text, 'tests'::text, 'curriculum'::text]))) OR (has_institution_role(institution_id, ARRAY['accountant'::text]) AND (module_key = ANY (ARRAY['finance'::text, 'fees'::text, 'receivables'::text, 'payments'::text, 'receipts'::text, 'payroll'::text, 'reconciliation'::text, 'inventory'::text]))) OR (has_institution_role(institution_id, ARRAY['exam_officer'::text]) AND (module_key = ANY (ARRAY['question_bank'::text, 'examinations'::text, 'tests'::text, 'reports'::text])))))`

### `public.institutions.institutions_owner_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(id, ARRAY['owner'::text, 'admin'::text])`

### `public.institutions.members can view their institutions`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `is_institution_member(id)`

### `public.inventory_movements.inventory_movements_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.inventory_movements.inventory_movements_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.inventory_movements.inventory_movements_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.inventory_movements.inventory_movements_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.learning_course_progress.learning_course_progress_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.learning_course_progress.learning_course_progress_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `can_view_student(student_id)`

### `public.learning_course_progress.learning_course_progress_student_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = learning_course_progress.student_id) AND (s.institution_id = learning_course_progress.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) AND (EXISTS ( SELECT 1
   FROM (learning_courses c
     JOIN academic_preferences p ON (((p.institution_id = c.institution_id) AND p.online_learning_enabled)))
  WHERE ((c.id = learning_course_progress.course_id) AND (c.institution_id = learning_course_progress.institution_id) AND (c.status = 'published'::text)))))`

### `public.learning_course_progress.learning_course_progress_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = learning_course_progress.student_id) AND (s.institution_id = learning_course_progress.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM learning_courses c
  WHERE ((c.id = learning_course_progress.course_id) AND (c.institution_id = learning_course_progress.institution_id) AND can_teach_class(learning_course_progress.institution_id, c.class_id))))))`
- WITH CHECK: `((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = learning_course_progress.student_id) AND (s.institution_id = learning_course_progress.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM learning_courses c
  WHERE ((c.id = learning_course_progress.course_id) AND (c.institution_id = learning_course_progress.institution_id) AND can_teach_class(learning_course_progress.institution_id, c.class_id))))))`

### `public.learning_course_units.learning_course_units_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.learning_course_units.learning_course_units_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM learning_courses c
  WHERE ((c.id = learning_course_units.course_id) AND (c.institution_id = learning_course_units.institution_id) AND can_teach_class(learning_course_units.institution_id, c.class_id))))))`

### `public.learning_course_units.learning_course_units_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((status = 'published'::text) AND (EXISTS ( SELECT 1
   FROM ((learning_courses c
     JOIN academic_preferences p ON (((p.institution_id = c.institution_id) AND p.online_learning_enabled)))
     JOIN classes cls ON (((cls.id = c.class_id) AND (cls.institution_id = c.institution_id))))
  WHERE ((c.id = learning_course_units.course_id) AND (c.institution_id = learning_course_units.institution_id) AND (c.status = 'published'::text) AND can_view_class(learning_course_units.institution_id, cls.name))))))`

### `public.learning_course_units.learning_course_units_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM learning_courses c
  WHERE ((c.id = learning_course_units.course_id) AND (c.institution_id = learning_course_units.institution_id) AND can_teach_class(learning_course_units.institution_id, c.class_id))))))`

### `public.learning_courses.learning_courses_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.learning_courses.learning_courses_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.learning_courses.learning_courses_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((status = 'published'::text) AND (EXISTS ( SELECT 1
   FROM academic_preferences p
  WHERE ((p.institution_id = learning_courses.institution_id) AND p.online_learning_enabled))) AND (EXISTS ( SELECT 1
   FROM classes c
  WHERE ((c.id = learning_courses.class_id) AND (c.institution_id = learning_courses.institution_id) AND can_view_class(learning_courses.institution_id, c.name))))))`

### `public.learning_courses.learning_courses_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.learning_progress.learning_progress_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.learning_progress.learning_progress_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (recorded_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.learning_progress.learning_progress_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `can_view_student(student_id)`

### `public.learning_progress.learning_progress_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (recorded_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (recorded_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.leave_balances.stage7_leave_balances_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.leave_balances.stage7_leave_balances_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.leave_balances.stage7_leave_balances_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.leave_balances.stage7_leave_balances_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((person_type = 'student'::text) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = leave_balances.person_id) AND (s.institution_id = leave_balances.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = leave_balances.person_id) AND (g.institution_id = leave_balances.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))) OR ((person_type = 'employee'::text) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = leave_balances.person_id) AND (t.institution_id = leave_balances.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.lesson_plans.lesson_plans_delete_staff`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.lesson_plans.lesson_plans_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.lesson_plans.lesson_plans_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((status <> 'draft'::text) AND (EXISTS ( SELECT 1
   FROM classes c
  WHERE ((c.id = lesson_plans.class_id) AND (c.institution_id = lesson_plans.institution_id) AND can_view_class(lesson_plans.institution_id, c.name))))))`

### `public.lesson_plans.lesson_plans_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND can_teach_class(institution_id, class_id)))`

### `public.library_loans.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(library_loans.institution_id, 'library'::text, 'delete'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.library_loans.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(library_loans.institution_id, 'library'::text, 'create'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.library_loans.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(library_loans.institution_id, 'library'::text, 'view'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.library_loans.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(library_loans.institution_id, 'library'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(library_loans.institution_id, 'library'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.library_loans.library_loans_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.library_loans.library_loans_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR ((student_id IS NOT NULL) AND can_view_student(student_id)))`

### `public.library_loans.library_loans_staff_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.library_loans.library_loans_staff_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.library_reading_records.college_ops_library_reading_records_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'library'::text, 'delete'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id))), ( SELECT private.college_department_for_student(library_reading_records.student_id) AS college_department_for_student))`

### `public.library_reading_records.college_ops_library_reading_records_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'library'::text, 'create'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id))), ( SELECT private.college_department_for_student(library_reading_records.student_id) AS college_department_for_student))`

### `public.library_reading_records.college_ops_library_reading_records_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'library'::text, 'view'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id))), ( SELECT private.college_department_for_student(library_reading_records.student_id) AS college_department_for_student)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])) OR can_view_student(student_id))`

### `public.library_reading_records.college_ops_library_reading_records_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'library'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id))), ( SELECT private.college_department_for_student(library_reading_records.student_id) AS college_department_for_student))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'library'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id))), ( SELECT private.college_department_for_student(library_reading_records.student_id) AS college_department_for_student))`

### `public.library_reading_records.library_reading_records_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((recorded_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = library_reading_records.student_id) AND (s.institution_id = library_reading_records.institution_id)))) AND ((library_loan_id IS NULL) OR (EXISTS ( SELECT 1
   FROM library_loans l
  WHERE ((l.id = library_reading_records.library_loan_id) AND (l.institution_id = library_reading_records.institution_id) AND (l.student_id = library_reading_records.student_id))))))`

### `public.library_reading_records.library_reading_records_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR can_view_student(student_id))`

### `public.library_reading_records.library_reading_records_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.memberships.users can view their own memberships or admins can view institu`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.online_assessment_attempts.online_assessment_attempts_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(( SELECT has_institution_role(online_assessment_attempts.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = online_assessment_attempts.student_id) AND (s.institution_id = online_assessment_attempts.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.online_assessment_attempts.online_assessment_attempts_student_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((status = 'in_progress'::text) AND ( SELECT has_institution_role(online_assessment_attempts.institution_id, 'student'::text) AS has_institution_role) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = online_assessment_attempts.student_id) AND (s.institution_id = online_assessment_attempts.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.online_assessment_attempts.online_assessment_attempts_student_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((status = 'in_progress'::text) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = online_assessment_attempts.student_id) AND (s.institution_id = online_assessment_attempts.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`
- WITH CHECK: `((status = ANY (ARRAY['in_progress'::text, 'submitted'::text])) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = online_assessment_attempts.student_id) AND (s.institution_id = online_assessment_attempts.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.online_assessment_questions.online_assessment_questions_staff`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(( SELECT has_institution_role(online_assessment_questions.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role) OR (EXISTS ( SELECT 1
   FROM online_assessments a
  WHERE ((a.id = online_assessment_questions.assessment_id) AND (a.institution_id = online_assessment_questions.institution_id) AND (a.created_by = ( SELECT auth.uid() AS uid)) AND ( SELECT has_institution_role(a.institution_id, 'teacher'::text) AS has_institution_role)))))`
- WITH CHECK: `(( SELECT has_institution_role(online_assessment_questions.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role) OR (EXISTS ( SELECT 1
   FROM online_assessments a
  WHERE ((a.id = online_assessment_questions.assessment_id) AND (a.institution_id = online_assessment_questions.institution_id) AND (a.created_by = ( SELECT auth.uid() AS uid)) AND ( SELECT has_institution_role(a.institution_id, 'teacher'::text) AS has_institution_role)))))`

### `public.online_assessments.online_assessments_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(( SELECT has_institution_role(online_assessments.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role) OR ((status = ANY (ARRAY['scheduled'::text, 'open'::text, 'published'::text])) AND ( SELECT has_institution_role(online_assessments.institution_id, 'student'::text) AS has_institution_role) AND (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.institution_id = online_assessments.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid)) AND (s.class_name = online_assessments.class_name))))))`

### `public.online_assessments.online_assessments_staff_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `( SELECT has_institution_role(online_assessments.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role)`

### `public.online_assessments.online_assessments_staff_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND ( SELECT has_institution_role(online_assessments.institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) AS has_institution_role))`

### `public.online_assessments.online_assessments_staff_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(( SELECT has_institution_role(online_assessments.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role) OR (( SELECT has_institution_role(online_assessments.institution_id, 'teacher'::text) AS has_institution_role) AND (created_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(( SELECT has_institution_role(online_assessments.institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) AS has_institution_role) OR (( SELECT has_institution_role(online_assessments.institution_id, 'teacher'::text) AS has_institution_role) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.online_session_events.online_session_events_scoped_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `private.can_manage_online_session(session_id, ( SELECT auth.uid() AS uid))`

### `public.online_session_participants.online_session_participants_scoped_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) OR private.can_manage_online_session(session_id, ( SELECT auth.uid() AS uid)))`

### `public.online_sessions.online_sessions_scoped_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR ((class_id IS NOT NULL) AND has_institution_role(institution_id, ARRAY['teacher'::text]) AND can_teach_class(institution_id, class_id)) OR ((class_id IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM (student_placements sp
     JOIN students s ON (((s.id = sp.student_id) AND (s.institution_id = sp.institution_id))))
  WHERE ((sp.institution_id = online_sessions.institution_id) AND (sp.class_id = online_sessions.class_id) AND (sp.status = 'active'::text) AND (sp.effective_from <= CURRENT_DATE) AND ((sp.effective_to IS NULL) OR (sp.effective_to >= CURRENT_DATE)) AND (s.user_id = ( SELECT auth.uid() AS uid)))))) OR ((class_id IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM (student_guardians sg
     JOIN student_placements sp ON (((sp.student_id = sg.student_id) AND (sp.institution_id = sg.institution_id))))
  WHERE ((sg.institution_id = online_sessions.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid)) AND (sp.class_id = online_sessions.class_id) AND (sp.status = 'active'::text) AND (sp.effective_from <= CURRENT_DATE) AND ((sp.effective_to IS NULL) OR (sp.effective_to >= CURRENT_DATE)))))) OR private.is_online_session_participant(id, ( SELECT auth.uid() AS uid)))`

### `public.parent_guardians.parent_guardians_select_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM (guardian_students gs
     JOIN students s ON (((s.id = gs.student_id) AND (s.institution_id = gs.institution_id))))
  WHERE ((gs.guardian_id = parent_guardians.id) AND (gs.institution_id = parent_guardians.institution_id) AND ((s.user_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
           FROM student_guardians sg
          WHERE ((sg.student_id = s.id) AND (sg.institution_id = s.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid))))))))))`

### `public.parent_guardians.parent_guardians_staff_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.parent_guardians.parent_guardians_staff_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.parent_guardians.parent_guardians_staff_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.payment_gateway_reviews.college_ops_payment_gateway_reviews_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'delete'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))))`

### `public.payment_gateway_reviews.college_ops_payment_gateway_reviews_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'create'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))))`

### `public.payment_gateway_reviews.college_ops_payment_gateway_reviews_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'fees'::text, 'view'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.payment_gateway_reviews.college_ops_payment_gateway_reviews_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'fees'::text, 'edit'::text, ( SELECT COALESCE(fp.campus_id, fi.campus_id, s.campus_id) AS "coalesce"
   FROM ((fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
     LEFT JOIN students s ON (((s.id = fi.student_id) AND (s.institution_id = fi.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))), ( SELECT private.college_department_for_student(fi.student_id) AS college_department_for_student
   FROM (fee_payments fp
     LEFT JOIN fee_invoices fi ON (((fi.id = fp.invoice_id) AND (fi.institution_id = fp.institution_id))))
  WHERE ((fp.id = payment_gateway_reviews.payment_id) AND (fp.institution_id = payment_gateway_reviews.institution_id))))`

### `public.payment_gateway_reviews.payment_gateway_reviews_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.payroll_adjustments.payroll_adjustments_finance_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR ((status = ANY (ARRAY['approved'::text, 'applied'::text])) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = payroll_adjustments.teacher_id) AND (t.institution_id = payroll_adjustments.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.payroll_items.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_items.institution_id, 'payroll'::text, 'delete'::text, NULL::uuid, private.college_department_for_teacher(payroll_items.teacher_id)) AS has_institution_permission)`

### `public.payroll_items.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(payroll_items.institution_id, 'payroll'::text, 'create'::text, NULL::uuid, private.college_department_for_teacher(payroll_items.teacher_id)) AS has_institution_permission)`

### `public.payroll_items.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_items.institution_id, 'payroll'::text, 'view'::text, NULL::uuid, private.college_department_for_teacher(payroll_items.teacher_id)) AS has_institution_permission)`

### `public.payroll_items.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_items.institution_id, 'payroll'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(payroll_items.teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(payroll_items.institution_id, 'payroll'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(payroll_items.teacher_id)) AS has_institution_permission)`

### `public.payroll_items.payroll_items_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.payroll_items.payroll_items_finance_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.payroll_items.payroll_items_finance_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.payroll_items.payroll_items_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = payroll_items.teacher_id) AND (t.institution_id = payroll_items.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.payroll_runs.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_runs.institution_id, 'payroll'::text, 'delete'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.payroll_runs.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(payroll_runs.institution_id, 'payroll'::text, 'create'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.payroll_runs.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_runs.institution_id, 'payroll'::text, 'view'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.payroll_runs.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(payroll_runs.institution_id, 'payroll'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(payroll_runs.institution_id, 'payroll'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.payroll_runs.payroll_runs_employee_own_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM (payroll_items pi
     JOIN teachers t ON (((t.id = pi.teacher_id) AND (t.institution_id = pi.institution_id))))
  WHERE ((pi.payroll_run_id = payroll_runs.id) AND (pi.institution_id = payroll_runs.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))`

### `public.payroll_runs.payroll_runs_finance`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.portal_access_audit_events.portal_access_audit_admin_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.portal_access_invitations.portal_access_invitations_admin_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.portal_access_requests.portal_access_requests_applicant_or_admin_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((auth_user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.portal_registration_settings.portal_registration_settings_admin_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.procurement_request_items.college_ops_procurement_request_items_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_request_items.college_ops_procurement_request_items_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_request_items.college_ops_procurement_request_items_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.procurement_request_items.college_ops_procurement_request_items_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_request_items.procurement_request_items_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM procurement_requests r
  WHERE ((r.id = procurement_request_items.request_id) AND (r.institution_id = procurement_request_items.institution_id) AND (r.requested_by = ( SELECT auth.uid() AS uid)) AND (r.status = ANY (ARRAY['draft'::text, 'submitted'::text]))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM procurement_requests r
  WHERE ((r.id = procurement_request_items.request_id) AND (r.institution_id = procurement_request_items.institution_id) AND (r.requested_by = ( SELECT auth.uid() AS uid)) AND (r.status = ANY (ARRAY['draft'::text, 'submitted'::text]))))))`

### `public.procurement_request_items.procurement_request_items_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM procurement_requests r
  WHERE ((r.id = procurement_request_items.request_id) AND (r.institution_id = procurement_request_items.institution_id) AND (r.requested_by = ( SELECT auth.uid() AS uid))))))`

### `public.procurement_requests.college_ops_procurement_requests_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_requests.college_ops_procurement_requests_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_requests.college_ops_procurement_requests_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR (requested_by = ( SELECT auth.uid() AS uid)))`

### `public.procurement_requests.college_ops_procurement_requests_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.procurement_requests.procurement_requests_creator_delete_draft`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((requested_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id) AND (status = 'draft'::text) AND (NOT (EXISTS ( SELECT 1
   FROM purchase_orders o
  WHERE ((o.request_id = procurement_requests.id) AND (o.institution_id = procurement_requests.institution_id))))) AND (NOT (EXISTS ( SELECT 1
   FROM supplier_quotes q
  WHERE ((q.request_id = procurement_requests.id) AND (q.institution_id = procurement_requests.institution_id))))))`

### `public.procurement_requests.procurement_requests_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text]))`

### `public.procurement_requests.procurement_requests_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((requested_by = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]))`

### `public.procurement_requests.procurement_requests_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.profiles.users can update their own profile`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(id = ( SELECT auth.uid() AS uid))`
- WITH CHECK: `(id = ( SELECT auth.uid() AS uid))`

### `public.profiles.users can view their own profile`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((id = ( SELECT auth.uid() AS uid)) OR is_admin_for_user(id))`

### `public.programs.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(programs.institution_id, 'programs'::text, 'delete'::text, programs.campus_id, programs.department_id) AS has_institution_permission)`

### `public.programs.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(programs.institution_id, 'programs'::text, 'create'::text, programs.campus_id, programs.department_id) AS has_institution_permission)`

### `public.programs.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(programs.institution_id, 'programs'::text, 'view'::text, programs.campus_id, programs.department_id) AS has_institution_permission)`

### `public.programs.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(programs.institution_id, 'programs'::text, 'edit'::text, programs.campus_id, programs.department_id) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(programs.institution_id, 'programs'::text, 'edit'::text, programs.campus_id, programs.department_id) AS has_institution_permission)`

### `public.programs.programs_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.programs.programs_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.programs.programs_admin_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.programs.programs_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.purchase_order_items.college_ops_purchase_order_items_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_order_items.college_ops_purchase_order_items_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_order_items.college_ops_purchase_order_items_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.purchase_order_items.college_ops_purchase_order_items_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_order_items.purchase_order_items_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.purchase_order_items.purchase_order_items_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.purchase_orders.college_ops_purchase_orders_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_orders.college_ops_purchase_orders_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_orders.college_ops_purchase_orders_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.purchase_orders.college_ops_purchase_orders_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.purchase_orders.purchase_orders_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.purchase_orders.purchase_orders_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.question_bank_items.question_bank_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text])) AND (NOT (EXISTS ( SELECT 1
   FROM assessment_paper_items p
  WHERE ((p.question_id = question_bank_items.id) AND (p.institution_id = question_bank_items.institution_id))))) AND (NOT (EXISTS ( SELECT 1
   FROM online_assessment_questions q
  WHERE ((q.question_id = question_bank_items.id) AND (q.institution_id = question_bank_items.institution_id)))))))`

### `public.question_bank_items.question_bank_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]))`

### `public.question_bank_items.question_bank_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid))))`

### `public.question_bank_items.question_bank_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text]))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'exam_officer'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text]))))`

### `public.rooms.rooms_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.rooms.rooms_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.rooms.rooms_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.rooms.rooms_stage8_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text])`

### `public.scheduled_report_execution_history.college_ops_scheduled_report_execution_history_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.scheduled_report_execution_history.college_ops_scheduled_report_execution_history_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'reports'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.scheduled_report_execution_history.college_ops_scheduled_report_execution_history_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'reports'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.scheduled_report_execution_history.college_ops_scheduled_report_execution_history_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'reports'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.scheduled_report_execution_history.scheduled_report_execution_history_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.staff_documents.staff_documents_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.staff_documents.staff_documents_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.staff_documents.staff_documents_delete_own`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((uploaded_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id))`

### `public.staff_documents.staff_documents_insert_self_or_admin`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((uploaded_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = staff_documents.teacher_id) AND (t.institution_id = staff_documents.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.staff_documents.staff_documents_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = staff_documents.teacher_id) AND (t.institution_id = staff_documents.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.student_behaviour_events.stage7_student_behaviour_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_behaviour_events.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_behaviour_events.stage7_student_behaviour_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_behaviour_events.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))))`

### `public.student_behaviour_events.stage7_student_behaviour_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_behaviour_events.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_behaviour_events.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_behaviour_events.student_behaviour_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_care_access.stage7_care_access_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_care_access.stage7_care_access_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND (granted_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = student_care_access.institution_id) AND (m.user_id = student_care_access.user_id) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['teacher'::text, 'admin'::text, 'owner'::text]))))))`

### `public.student_care_access.stage7_care_access_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE ((m.institution_id = student_care_access.institution_id) AND (m.user_id = student_care_access.user_id) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['teacher'::text, 'admin'::text, 'owner'::text]))))))`

### `public.student_care_access.stage7_care_access_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.student_certificates.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(student_certificates.institution_id, 'certificates'::text, 'delete'::text, NULL::uuid, private.college_department_for_student(student_certificates.student_id)) AS has_institution_permission)`

### `public.student_certificates.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(student_certificates.institution_id, 'certificates'::text, 'create'::text, NULL::uuid, private.college_department_for_student(student_certificates.student_id)) AS has_institution_permission)`

### `public.student_certificates.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(student_certificates.institution_id, 'certificates'::text, 'view'::text, NULL::uuid, private.college_department_for_student(student_certificates.student_id)) AS has_institution_permission)`

### `public.student_certificates.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(student_certificates.institution_id, 'certificates'::text, 'edit'::text, NULL::uuid, private.college_department_for_student(student_certificates.student_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(student_certificates.institution_id, 'certificates'::text, 'edit'::text, NULL::uuid, private.college_department_for_student(student_certificates.student_id)) AS has_institution_permission)`

### `public.student_certificates.student_certificates_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND (status = 'draft'::text))`

### `public.student_certificates.student_certificates_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.student_certificates.student_certificates_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR ((status = 'issued'::text) AND can_view_student(student_id)))`

### `public.student_certificates.student_certificates_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_cocurricular_activities.student_cocurricular_activities_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_cocurricular_activities.student_cocurricular_activities_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_cocurricular_activities.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_cocurricular_activities.student_cocurricular_activities_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_cocurricular_activities.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))))`

### `public.student_cocurricular_activities.student_cocurricular_activities_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_cocurricular_activities.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_cocurricular_activities.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_competency_records.student_competency_records_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_competency_records.student_competency_records_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_competency_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_competency_records.student_competency_records_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_competency_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))))`

### `public.student_competency_records.student_competency_records_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_competency_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_competency_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_counselling_appointments.stage7_counselling_appointments_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'pending'::text) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_counselling_appointments.student_id) AND (s.institution_id = student_counselling_appointments.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_counselling_appointments.student_id) AND (g.institution_id = student_counselling_appointments.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_appointments.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write)))))`

### `public.student_counselling_appointments.stage7_counselling_appointments_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (requested_by = ( SELECT auth.uid() AS uid)) OR (assigned_to = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_appointments.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_read))))`

### `public.student_counselling_appointments.stage7_counselling_appointments_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_appointments.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write))) OR ((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'pending'::text)))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_appointments.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write))) OR ((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'cancelled'::text)))`

### `public.student_counselling_notes.stage7_counselling_notes_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_notes.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write))))`

### `public.student_counselling_notes.stage7_counselling_notes_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_notes.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write)))))`

### `public.student_counselling_notes.stage7_counselling_notes_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_notes.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_read))))`

### `public.student_counselling_notes.stage7_counselling_notes_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_notes.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_counselling_notes.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'counselling'::text) AND a.can_write))))`

### `public.student_discipline_communications.stage7_discipline_communications_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_discipline_communications.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_discipline_communications.stage7_discipline_communications_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.institution_id = student_discipline_communications.institution_id) AND (g.student_id = student_discipline_communications.student_id) AND (g.parent_user_id = student_discipline_communications.sent_to_parent_user_id)))) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_discipline_communications.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_discipline_communications.stage7_discipline_communications_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_discipline_communications.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))) OR (parent_visible AND (sent_to_parent_user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_discipline_communications.student_id) AND (g.institution_id = student_discipline_communications.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.student_discipline_communications.stage7_discipline_communications_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_discipline_communications.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_discipline_communications.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_documents.student_documents_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_documents.student_documents_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_documents.student_documents_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR ((visibility = 'student_guardian'::text) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_documents.student_id) AND (s.institution_id = student_documents.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians sg
  WHERE ((sg.student_id = student_documents.student_id) AND (sg.institution_id = student_documents.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid))))))))`

### `public.student_documents.student_documents_staff_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((uploaded_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.student_emergency_contacts.stage7_emergency_contacts_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_emergency_contacts.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_emergency_contacts.stage7_emergency_contacts_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_emergency_contacts.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write)))))`

### `public.student_emergency_contacts.stage7_emergency_contacts_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_emergency_contacts.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_read))) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_emergency_contacts.student_id) AND (s.institution_id = student_emergency_contacts.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_emergency_contacts.student_id) AND (g.institution_id = student_emergency_contacts.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.student_emergency_contacts.stage7_emergency_contacts_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_emergency_contacts.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_emergency_contacts.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_guardians.stage7_discipline_staff_guardian_lookup`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_guardians.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))`

### `public.student_guardians.student guardians can view their own links`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((parent_user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.student_health_emergency.student_health_emergency_admin_all`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_health_incidents.stage7_health_incidents_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_incidents.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_health_incidents.stage7_health_incidents_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_incidents.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write)))))`

### `public.student_health_incidents.stage7_health_incidents_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_incidents.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_read))))`

### `public.student_health_incidents.stage7_health_incidents_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_incidents.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_incidents.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_health_records.stage7_health_records_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_health_records.stage7_health_records_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write)))))`

### `public.student_health_records.stage7_health_records_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_read))))`

### `public.student_health_records.stage7_health_records_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_health_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'health'::text) AND a.can_write))))`

### `public.student_history.student_history_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_history.student_id) AND (s.institution_id = student_history.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians sg
  WHERE ((sg.student_id = student_history.student_id) AND (sg.institution_id = student_history.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.student_leave_requests.stage7_student_leave_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_leave_requests.stage7_student_leave_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (status = 'pending'::text) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_leave_requests.student_id) AND (s.institution_id = student_leave_requests.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_leave_requests.student_id) AND (g.institution_id = student_leave_requests.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid)))))))`

### `public.student_leave_requests.stage7_student_leave_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_leave_requests.student_id) AND (s.institution_id = student_leave_requests.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_leave_requests.student_id) AND (g.institution_id = student_leave_requests.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.student_leave_requests.stage7_student_leave_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = 'pending'::text) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = student_leave_requests.student_id) AND (s.institution_id = student_leave_requests.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = student_leave_requests.student_id) AND (g.institution_id = student_leave_requests.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR ((status = 'cancelled'::text) AND (created_by = ( SELECT auth.uid() AS uid)) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL)))`

### `public.student_placements.student_placements_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_placements.student_placements_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_placements.student_placements_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_placements.student_placements_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR can_view_student(student_id))`

### `public.student_progress_history.student_progress_history_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_progress_history.student_progress_history_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_progress_history.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_progress_history.student_progress_history_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_progress_history.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))))`

### `public.student_progress_history.student_progress_history_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_progress_history.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_progress_history.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_skill_records.student_skill_records_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_skill_records.student_skill_records_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_skill_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write)))))`

### `public.student_skill_records.student_skill_records_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_skill_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_read))))`

### `public.student_skill_records.student_skill_records_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_skill_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM student_care_access a
  WHERE ((a.institution_id = student_skill_records.institution_id) AND (a.user_id = ( SELECT auth.uid() AS uid)) AND (a.area = 'discipline'::text) AND a.can_write))))`

### `public.student_transport_allocations.college_ops_student_transport_allocations_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'delete'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = student_transport_allocations.student_id) AND (s.institution_id = student_transport_allocations.institution_id))), ( SELECT private.college_department_for_student(student_transport_allocations.student_id) AS college_department_for_student))`

### `public.student_transport_allocations.college_ops_student_transport_allocations_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'create'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = student_transport_allocations.student_id) AND (s.institution_id = student_transport_allocations.institution_id))), ( SELECT private.college_department_for_student(student_transport_allocations.student_id) AS college_department_for_student))`

### `public.student_transport_allocations.college_ops_student_transport_allocations_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'transport'::text, 'view'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = student_transport_allocations.student_id) AND (s.institution_id = student_transport_allocations.institution_id))), ( SELECT private.college_department_for_student(student_transport_allocations.student_id) AS college_department_for_student)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text])) OR can_view_student(student_id))`

### `public.student_transport_allocations.college_ops_student_transport_allocations_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = student_transport_allocations.student_id) AND (s.institution_id = student_transport_allocations.institution_id))), ( SELECT private.college_department_for_student(student_transport_allocations.student_id) AS college_department_for_student))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM students s
  WHERE ((s.id = student_transport_allocations.student_id) AND (s.institution_id = student_transport_allocations.institution_id))), ( SELECT private.college_department_for_student(student_transport_allocations.student_id) AS college_department_for_student))`

### `public.student_transport_allocations.transport_allocations_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_transport_allocations.transport_allocations_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_transport_allocations.transport_allocations_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.student_transport_allocations.transport_allocations_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text]) OR can_view_student(student_id))`

### `public.student_transport_fee_charges.college_ops_student_transport_fee_charges_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'delete'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))))`

### `public.student_transport_fee_charges.college_ops_student_transport_fee_charges_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'create'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))))`

### `public.student_transport_fee_charges.college_ops_student_transport_fee_charges_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'transport'::text, 'view'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])) OR (EXISTS ( SELECT 1
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id) AND can_view_student(a.student_id)))))`

### `public.student_transport_fee_charges.college_ops_student_transport_fee_charges_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id))))`

### `public.student_transport_fee_charges.transport_fee_charges_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM (student_transport_allocations a
     JOIN student_guardians g ON (((g.student_id = a.student_id) AND (g.institution_id = a.institution_id))))
  WHERE ((a.id = student_transport_fee_charges.allocation_id) AND (a.institution_id = student_transport_fee_charges.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.student_transport_fee_payments.college_ops_student_transport_fee_payments_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'delete'::text, ( SELECT s.campus_id
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))))`

### `public.student_transport_fee_payments.college_ops_student_transport_fee_payments_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'create'::text, ( SELECT s.campus_id
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))))`

### `public.student_transport_fee_payments.college_ops_student_transport_fee_payments_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `((private.has_institution_permission(institution_id, 'transport'::text, 'view'::text, ( SELECT s.campus_id
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])) OR (EXISTS ( SELECT 1
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id) AND can_view_student(a.student_id)))))`

### `public.student_transport_fee_payments.college_ops_student_transport_fee_payments_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM (student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id))))`

### `public.student_transport_fee_payments.transport_fee_payments_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text]) OR (EXISTS ( SELECT 1
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM ((student_transport_fee_charges c
     JOIN student_transport_allocations a ON (((a.id = c.allocation_id) AND (a.institution_id = c.institution_id))))
     JOIN student_guardians g ON (((g.student_id = a.student_id) AND (g.institution_id = a.institution_id))))
  WHERE ((c.id = student_transport_fee_payments.charge_id) AND (c.institution_id = student_transport_fee_payments.institution_id) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))`

### `public.students.administrators can add students`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.students.administrators can delete students`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.students.administrators can update students`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.students.authorized users can view student records`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `can_view_student(id)`

### `public.students.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(students.institution_id, 'students'::text, 'delete'::text, students.campus_id, private.college_department_for_student(students.id)) AS has_institution_permission)`

### `public.students.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(students.institution_id, 'students'::text, 'create'::text, students.campus_id, private.college_department_for_student(students.id)) AS has_institution_permission)`

### `public.students.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(students.institution_id, 'students'::text, 'view'::text, students.campus_id, private.college_department_for_student(students.id)) AS has_institution_permission)`

### `public.students.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(students.institution_id, 'students'::text, 'edit'::text, students.campus_id, private.college_department_for_student(students.id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(students.institution_id, 'students'::text, 'edit'::text, students.campus_id, private.college_department_for_student(students.id)) AS has_institution_permission)`

### `public.study_materials.study_materials_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.study_materials.study_materials_insert_staff`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (uploaded_by = ( SELECT auth.uid() AS uid)) AND ((class_id IS NULL) OR can_teach_class(institution_id, class_id))))`

### `public.study_materials.study_materials_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'exam_officer'::text]) OR ((visibility = 'published'::text) AND ((class_id IS NULL) OR (EXISTS ( SELECT 1
   FROM classes c
  WHERE ((c.id = study_materials.class_id) AND (c.institution_id = study_materials.institution_id) AND can_view_class(study_materials.institution_id, c.name)))))))`

### `public.study_materials.study_materials_update_staff`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (uploaded_by = ( SELECT auth.uid() AS uid))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (uploaded_by = ( SELECT auth.uid() AS uid)) AND ((class_id IS NULL) OR can_teach_class(institution_id, class_id))))`

### `public.subjects.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(subjects.institution_id, 'subjects'::text, 'delete'::text, subjects.campus_id, subjects.department_id) AS has_institution_permission)`

### `public.subjects.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(subjects.institution_id, 'subjects'::text, 'create'::text, subjects.campus_id, subjects.department_id) AS has_institution_permission)`

### `public.subjects.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(subjects.institution_id, 'subjects'::text, 'view'::text, subjects.campus_id, subjects.department_id) AS has_institution_permission)`

### `public.subjects.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(subjects.institution_id, 'subjects'::text, 'edit'::text, subjects.campus_id, subjects.department_id) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(subjects.institution_id, 'subjects'::text, 'edit'::text, subjects.campus_id, subjects.department_id) AS has_institution_permission)`

### `public.subjects.subjects_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.subjects.subjects_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.subjects.subjects_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.subjects.subjects_stage8_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'student'::text, 'parent'::text, 'exam_officer'::text])`

### `public.supplier_directory.college_ops_supplier_directory_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_directory.college_ops_supplier_directory_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_directory.college_ops_supplier_directory_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.supplier_directory.college_ops_supplier_directory_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_directory.suppliers_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.supplier_directory.suppliers_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.supplier_invoices.college_ops_supplier_invoices_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_invoices.college_ops_supplier_invoices_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_invoices.college_ops_supplier_invoices_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.supplier_invoices.college_ops_supplier_invoices_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_invoices.supplier_invoices_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.supplier_invoices.supplier_invoices_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.supplier_quotes.college_ops_supplier_quotes_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'delete'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_quotes.college_ops_supplier_quotes_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'create'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_quotes.college_ops_supplier_quotes_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'procurement'::text, 'view'::text, NULL::uuid, NULL::uuid) OR false)`

### `public.supplier_quotes.college_ops_supplier_quotes_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`
- WITH CHECK: `private.has_institution_permission(institution_id, 'procurement'::text, 'edit'::text, NULL::uuid, NULL::uuid)`

### `public.supplier_quotes.supplier_quotes_manage`
- Command: ALL; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.supplier_quotes.supplier_quotes_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'accountant'::text])`

### `public.teacher_assignments.teacher_assignments_admin_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teacher_assignments.teacher_assignments_admin_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teacher_assignments.teacher_assignments_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teacher_assignments.teacher_assignments_read_scoped`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = teacher_assignments.teacher_id) AND (t.institution_id = teacher_assignments.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.teachers.administrators can add teachers`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teachers.administrators can delete teachers`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teachers.administrators can update teachers`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.teachers.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(teachers.institution_id, 'employees'::text, 'delete'::text, teachers.campus_id, teachers.department_id) AS has_institution_permission)`

### `public.teachers.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(teachers.institution_id, 'employees'::text, 'create'::text, teachers.campus_id, teachers.department_id) AS has_institution_permission)`

### `public.teachers.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(teachers.institution_id, 'employees'::text, 'view'::text, teachers.campus_id, teachers.department_id) AS has_institution_permission)`

### `public.teachers.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(teachers.institution_id, 'employees'::text, 'edit'::text, teachers.campus_id, teachers.department_id) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(teachers.institution_id, 'employees'::text, 'edit'::text, teachers.campus_id, teachers.department_id) AS has_institution_permission)`

### `public.teachers.public can view published GIDC faculty profiles`
- Command: SELECT; permissive: PERMISSIVE; roles: `anon`
- USING: `((institution_id = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::uuid, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid])) AND (is_public_profile = true) AND (employment_status = 'active'::text))`

### `public.teachers.teachers_owner_admin_or_self_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (user_id = ( SELECT auth.uid() AS uid))))`

### `public.timetable_entries.administrators can delete timetable entries`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.timetable_entries.authorized users can view class timetable`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]) OR can_view_class(institution_id, class_name))`

### `public.timetable_entries.creator_can_delete_own_timetable_entries`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((created_by = ( SELECT auth.uid() AS uid)) AND is_institution_member(institution_id))`

### `public.timetable_entries.teachers and administrators can add timetable entries`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.timetable_entries.teachers and administrators can update timetable entries`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.transport_attendance_events.college_ops_transport_attendance_events_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'delete'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))))`

### `public.transport_attendance_events.college_ops_transport_attendance_events_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'create'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))))`

### `public.transport_attendance_events.college_ops_transport_attendance_events_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(private.has_institution_permission(institution_id, 'transport'::text, 'view'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id)))) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `public.transport_attendance_events.college_ops_transport_attendance_events_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))))`
- WITH CHECK: `private.has_institution_permission(institution_id, 'transport'::text, 'edit'::text, ( SELECT s.campus_id
   FROM (student_transport_allocations a
     JOIN students s ON (((s.id = a.student_id) AND (s.institution_id = a.institution_id))))
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))), ( SELECT private.college_department_for_student(a.student_id) AS college_department_for_student
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id))))`

### `public.transport_attendance_events.transport_attendance_events_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((recorded_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]) AND (EXISTS ( SELECT 1
   FROM student_transport_allocations a
  WHERE ((a.id = transport_attendance_events.allocation_id) AND (a.institution_id = transport_attendance_events.institution_id) AND (a.status = 'active'::text)))))`

### `public.transport_attendance_events.transport_attendance_events_select`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text])`

### `public.visitor_entries.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(visitor_entries.institution_id, 'visitors'::text, 'delete'::text, NULL::uuid, private.college_department_for_teacher(visitor_entries.host_teacher_id)) AS has_institution_permission)`

### `public.visitor_entries.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(visitor_entries.institution_id, 'visitors'::text, 'create'::text, NULL::uuid, private.college_department_for_teacher(visitor_entries.host_teacher_id)) AS has_institution_permission)`

### `public.visitor_entries.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(visitor_entries.institution_id, 'visitors'::text, 'view'::text, NULL::uuid, private.college_department_for_teacher(visitor_entries.host_teacher_id)) AS has_institution_permission)`

### `public.visitor_entries.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(visitor_entries.institution_id, 'visitors'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(visitor_entries.host_teacher_id)) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(visitor_entries.institution_id, 'visitors'::text, 'edit'::text, NULL::uuid, private.college_department_for_teacher(visitor_entries.host_teacher_id)) AS has_institution_permission)`

### `public.visitor_entries.visitor_entries_delete`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.visitor_entries.visitor_entries_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((created_by = ( SELECT auth.uid() AS uid)) AND (has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text]) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = visitor_entries.host_teacher_id) AND (t.institution_id = visitor_entries.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))))`

### `public.visitor_entries.visitor_entries_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = visitor_entries.host_teacher_id) AND (t.institution_id = visitor_entries.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.visitor_entries.visitor_entries_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = visitor_entries.host_teacher_id) AND (t.institution_id = visitor_entries.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = visitor_entries.host_teacher_id) AND (t.institution_id = visitor_entries.institution_id) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `public.website_content_versions.GIDC owners and admins can create website content versions`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((institution_id = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::uuid, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid])) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) AND ((created_by IS NULL) OR (created_by = ( SELECT auth.uid() AS uid))))`

### `public.website_content_versions.GIDC owners and admins can view website content versions`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `((institution_id = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::uuid, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::uuid])) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]))`

### `public.work_tasks.administrators create work tasks`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.work_tasks.administrators delete work tasks`
- Command: DELETE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.work_tasks.admins and assignees update work tasks`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text]) AND (lower(assigned_to_email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))`
- WITH CHECK: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text]) AND (lower(assigned_to_email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))`

### `public.work_tasks.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(work_tasks.institution_id, 'work_tasks'::text, 'delete'::text, work_tasks.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.work_tasks.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(work_tasks.institution_id, 'work_tasks'::text, 'create'::text, work_tasks.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.work_tasks.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(work_tasks.institution_id, 'work_tasks'::text, 'view'::text, work_tasks.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.work_tasks.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(work_tasks.institution_id, 'work_tasks'::text, 'edit'::text, work_tasks.campus_id, NULL::uuid) AS has_institution_permission)`
- WITH CHECK: `( SELECT private.has_institution_permission(work_tasks.institution_id, 'work_tasks'::text, 'edit'::text, work_tasks.campus_id, NULL::uuid) AS has_institution_permission)`

### `public.work_tasks.staff view assigned work and admins view all`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (has_institution_role(institution_id, ARRAY['teacher'::text, 'accountant'::text, 'exam_officer'::text]) AND (lower(assigned_to_email) = lower(( SELECT (auth.jwt() ->> 'email'::text))))))`

### `public.workflow_approvals.college_custom_scope_delete`
- Command: DELETE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'delete'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.workflow_approvals.college_custom_scope_insert`
- Command: INSERT; permissive: RESTRICTIVE; roles: `authenticated`
- WITH CHECK: `( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'create'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.workflow_approvals.college_custom_scope_select`
- Command: SELECT; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'view'::text, NULL::uuid, NULL::uuid) AS has_institution_permission)`

### `public.workflow_approvals.college_custom_scope_update`
- Command: UPDATE; permissive: RESTRICTIVE; roles: `authenticated`
- USING: `(( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission) OR ( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'approve'::text, NULL::uuid, NULL::uuid) AS has_institution_permission))`
- WITH CHECK: `(( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'edit'::text, NULL::uuid, NULL::uuid) AS has_institution_permission) OR ( SELECT private.has_institution_permission(workflow_approvals.institution_id, 'approvals'::text, 'approve'::text, NULL::uuid, NULL::uuid) AS has_institution_permission))`

### `public.workflow_approvals.workflow_approvals_admin_update`
- Command: UPDATE; permissive: PERMISSIVE; roles: `authenticated`
- USING: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`
- WITH CHECK: `has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text])`

### `public.workflow_approvals.workflow_approvals_insert`
- Command: INSERT; permissive: PERMISSIVE; roles: `authenticated`
- WITH CHECK: `((requested_by = ( SELECT auth.uid() AS uid)) AND has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text, 'teacher'::text, 'accountant'::text, 'exam_officer'::text]))`

### `public.workflow_approvals.workflow_approvals_read`
- Command: SELECT; permissive: PERMISSIVE; roles: `authenticated`
- USING: `(has_institution_role(institution_id, ARRAY['owner'::text, 'admin'::text]) OR (requested_by = ( SELECT auth.uid() AS uid)))`

## 2. Public function catalogue
Function source bodies are intentionally not copied into this report. This inventory records callable signatures and security-relevant attributes only.

### `public.acknowledge_employee_appraisal(p_institution_id uuid, p_appraisal_id uuid, p_response text)`
- Returns: `employee_appraisals`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.activate_edu_owner_after_email_confirmation()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.allocate_hostel_bed(p_institution_id uuid, p_student_id uuid, p_bed_id uuid, p_check_in_date date, p_expected_checkout_date date, p_notes text)`
- Returns: `hostel_residents`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.approve_assessment_paper(p_institution_id uuid, p_paper_id uuid)`
- Returns: `assessment_papers`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.approve_facility_room_reservation(p_institution_id uuid, p_reservation_id uuid)`
- Returns: `facility_room_reservations`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.approve_payroll_run(p_institution_id uuid, p_payroll_run_id uuid)`
- Returns: `payroll_runs`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.approve_purchase_order(p_institution_id uuid, p_purchase_order_id uuid)`
- Returns: `purchase_orders`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.audit_exam_result_marks()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.can_teach_class(target_institution uuid, target_class uuid)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.can_view_class(target_institution uuid, target_class text)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.can_view_student(target_student uuid)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.claim_edu_bootstrap()`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.complete_edu_bootstrap()`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.convert_admission_enquiry(p_institution_id uuid, p_enquiry_id uuid, p_admission_no text, p_full_name text, p_email text, p_class_name text)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.create_finance_journal(p_institution_id uuid, p_journal_no text, p_journal_date date, p_description text, p_reference text, p_lines jsonb)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.create_online_session(p_institution_id uuid, p_session_type text, p_title text, p_class_id uuid, p_subject_id uuid, p_academic_session_id uuid, p_starts_at timestamp with time zone, p_media_mode text, p_target_user_ids uuid[])`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.create_payroll_adjustment(p_institution_id uuid, p_teacher_id uuid, p_period_start date, p_period_end date, p_adjustment_type text, p_amount numeric, p_description text)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.create_student_transport_allocation(p_institution_id uuid, p_student_id uuid, p_route_record_id uuid, p_stop_record_id uuid, p_vehicle_record_id uuid, p_effective_from date, p_effective_to date, p_transport_fee numeric, p_notes text)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.create_student_transport_fee_charge(p_institution_id uuid, p_allocation_id uuid, p_billing_period text, p_due_date date)`
- Returns: `student_transport_fee_charges`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.decide_institution_setting_approval(p_institution_id uuid, p_approval_id uuid, p_decision text, p_notes text)`
- Returns: `workflow_approvals`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.end_online_session(p_session_id uuid)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.end_student_transport_allocation(p_institution_id uuid, p_allocation_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.enforce_academic_reference_tenant()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.enforce_exam_result_relationships()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.enforce_student_institution()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.generate_payroll_run(p_institution_id uuid, p_period_start date, p_period_end date, p_pay_date date, p_notes text)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.get_online_assessment_delivery(p_institution_id uuid, p_attempt_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.gidc_disconnect_google_classroom(p_institution_id uuid)`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.gidc_read_google_classroom_tokens(p_institution_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.gidc_record_google_classroom_test(p_institution_id uuid, p_success boolean, p_message text)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.gidc_store_google_classroom_connection(p_institution_id uuid, p_user_id uuid, p_google_sub text, p_email text, p_name text, p_scopes text[], p_token_payload jsonb, p_expires_at timestamp with time zone)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.gidc_update_google_classroom_tokens(p_institution_id uuid, p_token_payload jsonb, p_expires_at timestamp with time zone)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.grade_online_assessment_attempt(p_institution_id uuid, p_attempt_id uuid, p_manual_marks numeric, p_review_notes text)`
- Returns: `online_assessment_attempts`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.guard_attendance_device_event_review()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=true; authenticated=true

### `public.guard_exam_result_mark_correction()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.guard_exam_result_workflow()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.guard_examination_assessment_weight_total()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.guard_examination_grade_band_overlap()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.guard_fee_receipt_payment_eligibility()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.guard_leave_balance_person()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=true; authenticated=true

### `public.guard_stage7_campus_scope()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=true; authenticated=true

### `public.guard_student_assignment_submission()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.guard_timetable_overlap()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.guard_work_task_assignment()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.handle_edu_institution_owner_signup()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.has_institution_role(target_institution uuid, allowed_role text)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.has_institution_role(target_institution uuid, allowed_roles text[])`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.hire_hr_candidate(p_institution_id uuid, p_candidate_id uuid, p_employee_no text, p_joining_date date)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.is_admin_for_user(target_user uuid)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.is_institution_member(target_institution uuid)`
- Returns: `boolean`; language: sql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.issue_fee_receipt(p_institution_id uuid, p_payment_id uuid, p_template_key text)`
- Returns: `fee_receipt_ledger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.issue_fee_receipts_bulk(p_institution_id uuid, p_payment_ids uuid[], p_template_key text)`
- Returns: `SETOF fee_receipt_ledger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.issue_library_book(p_institution_id uuid, p_book_record_id uuid, p_student_id uuid, p_due_at date, p_notes text)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.join_online_session(p_session_id uuid)`
- Returns: `TABLE(id uuid, institution_id uuid, session_type text, title text, room_name text, starts_at timestamp with time zone, media_mode text, participant_role text)`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.leave_online_session(p_session_id uuid)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.list_online_session_contacts(p_institution_id uuid)`
- Returns: `TABLE(user_id uuid, display_name text, role text)`; language: plpgsql; volatility: stable; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.log_scheduled_report_execution(p_institution_id uuid, p_report_record_id uuid, p_report_name text, p_source_module text, p_output_filename text, p_row_count integer, p_filter_snapshot jsonb)`
- Returns: `scheduled_report_execution_history`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.mark_payroll_run_paid(p_institution_id uuid, p_payroll_run_id uuid)`
- Returns: `payroll_runs`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.persist_gidc_website_content(p_institution_id uuid, p_content jsonb, p_make_public boolean, p_operation text)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=true

### `public.portal_approve_access_request(p_request_id uuid, p_actor_id uuid, p_guardian_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=false

### `public.portal_claim_access_request(p_request_id uuid, p_auth_user_id uuid, p_claim_token_hash text)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=false

### `public.portal_consume_registration_rate_limit(p_key_hash text, p_window_start timestamp with time zone, p_limit integer)`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=false

### `public.post_finance_journal(p_institution_id uuid, p_journal_id uuid)`
- Returns: `finance_journals`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.post_goods_receipt(p_institution_id uuid, p_receipt_id uuid)`
- Returns: `goods_receipts`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.prevent_academic_timetable_conflicts()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.process_fee_discount_application(p_institution_id uuid, p_application_id uuid, p_decision text, p_remarks text)`
- Returns: `fee_discount_applications`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.process_fee_refund(p_institution_id uuid, p_refund_id uuid, p_decision text, p_remarks text)`
- Returns: `fee_refunds`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.protect_student_assignment_submission()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=true; authenticated=true

### `public.record_cafeteria_sale(p_institution_id uuid, p_receipt_number text, p_buyer_label text, p_buyer_type text, p_payment_method text, p_payment_status text, p_lines jsonb, p_notes text)`
- Returns: `cafeteria_sales`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_facility_asset_lifecycle(p_institution_id uuid, p_asset_id uuid, p_event_type text, p_event_date date, p_payload jsonb)`
- Returns: `facility_asset_lifecycle_events`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_fee_payment(p_invoice_id uuid, p_amount numeric, p_payment_method text, p_payment_reference text, p_payment_date date, p_notes text)`
- Returns: `TABLE(payment_id uuid, receipt_no text, invoice_id uuid, paid_amount numeric, balance numeric, invoice_status text)`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=true

### `public.record_fee_payment(p_invoice_id uuid, p_amount numeric, p_payment_method text, p_transaction_reference text, p_bank_name text, p_cheque_number text, p_remarks text)`
- Returns: `uuid`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_hostel_fee_payment(p_institution_id uuid, p_charge_id uuid, p_amount numeric, p_payment_method text, p_payment_reference text)`
- Returns: `hostel_fee_payments`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_hostel_movement(p_institution_id uuid, p_resident_id uuid, p_movement_type text, p_notes text)`
- Returns: `void`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_inventory_movement(p_institution_id uuid, p_item_record_id uuid, p_movement_type text, p_quantity numeric, p_unit_cost numeric, p_movement_date date, p_reference_code text, p_notes text)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.record_payment_gateway_review(p_institution_id uuid, p_payment_id uuid, p_provider_name text, p_transaction_reference text, p_provider_status text, p_evidence_note text)`
- Returns: `payment_gateway_reviews`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.record_student_attendance_scan(p_institution_id uuid, p_admission_no text, p_attendance_date date, p_period_label text, p_class_name text, p_section_name text, p_campus_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, private`
- EXECUTE: anon=false; authenticated=true

### `public.record_student_transport_fee_payment(p_institution_id uuid, p_charge_id uuid, p_amount numeric, p_payment_method text, p_payment_reference text)`
- Returns: `student_transport_fee_payments`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.release_edu_bootstrap()`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=false

### `public.return_library_book(p_institution_id uuid, p_loan_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.review_attendance_device_event(p_event_id uuid, p_action text, p_attendance_date date, p_period_label text, p_attendance_status text, p_event_time time without time zone, p_review_note text, p_correction_reason text, p_shift_id uuid)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=true

### `public.review_institution_form_submission(p_institution_id uuid, p_submission_id uuid, p_decision text, p_review_note text)`
- Returns: `institution_form_submissions`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.review_payroll_adjustment(p_institution_id uuid, p_adjustment_id uuid, p_decision text, p_review_notes text)`
- Returns: `payroll_adjustments`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.review_possible_duplicate(p_institution_id uuid, p_entity_type text, p_record_a_id uuid, p_record_b_id uuid, p_matched_on text, p_decision text, p_review_note text)`
- Returns: `institution_duplicate_review_decisions`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.review_procurement_request(p_institution_id uuid, p_request_id uuid, p_decision text, p_notes text)`
- Returns: `procurement_requests`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.save_attendance_register(p_population text, p_class_name text, p_section_name text, p_attendance_date date, p_period_label text, p_academic_session_id uuid, p_rows jsonb)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.save_employee_attendance_register(p_institution_id uuid, p_attendance_date date, p_population text, p_campus_id uuid, p_shift_id uuid, p_rows jsonb)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=true; authenticated=true

### `public.save_employee_salary_profile(p_institution_id uuid, p_teacher_id uuid, p_base_salary numeric, p_monthly_allowances numeric, p_monthly_deductions numeric, p_effective_from date, p_effective_to date, p_notes text, p_profile_id uuid)`
- Returns: `employee_salary_profiles`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.save_institution_attendance_register(p_institution_id uuid, p_population text, p_class_name text, p_section_name text, p_attendance_date date, p_period_label text, p_academic_session_id uuid, p_rows jsonb)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=pg_catalog, public`
- EXECUTE: anon=false; authenticated=true

### `public.save_student_attendance_register(p_institution_id uuid, p_attendance_date date, p_class_name text, p_section_name text, p_campus_id uuid, p_period_label text, p_rows jsonb, p_late_after time without time zone)`
- Returns: `jsonb`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=true; authenticated=true

### `public.select_supplier_quote(p_institution_id uuid, p_quote_id uuid)`
- Returns: `supplier_quotes`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.set_exam_result_grade()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=false

### `public.set_fee_receipt_sequence(p_institution_id uuid, p_prefix text, p_next_number bigint)`
- Returns: `fee_receipt_sequences`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.set_institution_membership_status(p_institution_id uuid, p_membership_id uuid, p_status text)`
- Returns: `memberships`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.start_online_assessment_attempt(p_institution_id uuid, p_assessment_id uuid)`
- Returns: `online_assessment_attempts`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.submit_online_assessment_attempt(p_institution_id uuid, p_attempt_id uuid, p_responses jsonb)`
- Returns: `online_assessment_attempts`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.submit_procurement_request(p_institution_id uuid, p_request_id uuid)`
- Returns: `procurement_requests`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.sync_academic_session_compat_columns()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_attendance_student_snapshot()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_department_compat_columns()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_fee_invoice_compat_columns()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_fee_invoice_student_snapshot()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_fee_payment_compat_columns()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.sync_subject_compat_columns()`
- Returns: `trigger`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=false

### `public.transfer_hostel_resident(p_institution_id uuid, p_resident_id uuid, p_new_bed_id uuid, p_notes text)`
- Returns: `hostel_residents`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: false; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.transition_exam_results(p_institution_id uuid, p_exam_id uuid, p_next_status text)`
- Returns: `integer`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=""`
- EXECUTE: anon=false; authenticated=true

### `public.update_institution_helpdesk_ticket(p_institution_id uuid, p_ticket_id uuid, p_status text, p_assign_to_self boolean, p_resolution_note text)`
- Returns: `institution_helpdesk_tickets`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public`
- EXECUTE: anon=false; authenticated=true

### `public.withdraw_institution_helpdesk_ticket(p_institution_id uuid, p_ticket_id uuid)`
- Returns: `boolean`; language: plpgsql; volatility: volatile; strict: false
- SECURITY DEFINER: true; fixed search_path: `search_path=public, pg_temp`
- EXECUTE: anon=false; authenticated=true

## 3. Public trigger catalogue

### `public.academic_sessions.sync_academic_session_compat_columns`
- Function: `public.sync_academic_session_compat_columns()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_academic_session_compat_columns BEFORE INSERT OR UPDATE ON academic_sessions FOR EACH ROW EXECUTE FUNCTION sync_academic_session_compat_columns()`

### `public.assignment_submissions.assignment_submissions_student_history_audit`
- Function: `public.audit_student_assignment_submission()`; enabled state: enabled
- Definition: `CREATE TRIGGER assignment_submissions_student_history_audit AFTER INSERT OR DELETE OR UPDATE ON assignment_submissions FOR EACH ROW EXECUTE FUNCTION private.audit_student_assignment_submission()`

### `public.assignment_submissions.guard_student_assignment_submission`
- Function: `public.guard_student_assignment_submission()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_student_assignment_submission BEFORE INSERT OR UPDATE ON assignment_submissions FOR EACH ROW EXECUTE FUNCTION guard_student_assignment_submission()`

### `public.assignment_submissions.protect_student_assignment_submission`
- Function: `public.protect_student_assignment_submission()`; enabled state: enabled
- Definition: `CREATE TRIGGER protect_student_assignment_submission BEFORE UPDATE ON assignment_submissions FOR EACH ROW EXECUTE FUNCTION protect_student_assignment_submission()`

### `public.attendance.attendance_student_history_audit`
- Function: `public.audit_student_attendance()`; enabled state: enabled
- Definition: `CREATE TRIGGER attendance_student_history_audit AFTER INSERT OR DELETE OR UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION private.audit_student_attendance()`

### `public.attendance.attendance_student_tenant_check`
- Function: `public.enforce_student_institution()`; enabled state: enabled
- Definition: `CREATE TRIGGER attendance_student_tenant_check BEFORE INSERT OR UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION enforce_student_institution()`

### `public.attendance.sync_attendance_student_snapshot`
- Function: `public.sync_attendance_student_snapshot()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_attendance_student_snapshot BEFORE INSERT OR UPDATE ON attendance FOR EACH ROW EXECUTE FUNCTION sync_attendance_student_snapshot()`

### `public.attendance_device_events.attendance_device_event_review_guard`
- Function: `public.guard_attendance_device_event_review()`; enabled state: enabled
- Definition: `CREATE TRIGGER attendance_device_event_review_guard BEFORE UPDATE ON attendance_device_events FOR EACH ROW EXECUTE FUNCTION guard_attendance_device_event_review()`

### `public.classes.classes_reference_tenant_check`
- Function: `public.enforce_academic_reference_tenant()`; enabled state: enabled
- Definition: `CREATE TRIGGER classes_reference_tenant_check BEFORE INSERT OR UPDATE ON classes FOR EACH ROW EXECUTE FUNCTION enforce_academic_reference_tenant()`

### `public.departments.sync_department_compat_columns`
- Function: `public.sync_department_compat_columns()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_department_compat_columns BEFORE INSERT OR UPDATE ON departments FOR EACH ROW EXECUTE FUNCTION sync_department_compat_columns()`

### `public.employee_leave_requests.employee_leave_overlap_guard`
- Function: `public.check_employee_leave_overlap()`; enabled state: enabled
- Definition: `CREATE TRIGGER employee_leave_overlap_guard BEFORE INSERT OR UPDATE OF teacher_id, institution_id, start_date, end_date, status ON employee_leave_requests FOR EACH ROW EXECUTE FUNCTION private.check_employee_leave_overlap()`

### `public.employee_leave_requests.stage7_employee_leave_campus_guard`
- Function: `public.guard_stage7_campus_scope()`; enabled state: enabled
- Definition: `CREATE TRIGGER stage7_employee_leave_campus_guard BEFORE INSERT OR UPDATE OF campus_id, institution_id ON employee_leave_requests FOR EACH ROW EXECUTE FUNCTION guard_stage7_campus_scope()`

### `public.employee_shifts.stage7_employee_shifts_campus_guard`
- Function: `public.guard_stage7_campus_scope()`; enabled state: enabled
- Definition: `CREATE TRIGGER stage7_employee_shifts_campus_guard BEFORE INSERT OR UPDATE OF campus_id, institution_id ON employee_shifts FOR EACH ROW EXECUTE FUNCTION guard_stage7_campus_scope()`

### `public.exam_results.audit_exam_result_marks`
- Function: `public.audit_exam_result_marks()`; enabled state: enabled
- Definition: `CREATE TRIGGER audit_exam_result_marks AFTER UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION audit_exam_result_marks()`

### `public.exam_results.college_custom_exam_result_transitions`
- Function: `public.guard_custom_exam_result_transitions()`; enabled state: enabled
- Definition: `CREATE TRIGGER college_custom_exam_result_transitions BEFORE INSERT OR UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION private.guard_custom_exam_result_transitions()`

### `public.exam_results.exam_result_relationship_guard`
- Function: `public.enforce_exam_result_relationships()`; enabled state: enabled
- Definition: `CREATE TRIGGER exam_result_relationship_guard BEFORE INSERT OR UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION enforce_exam_result_relationships()`

### `public.exam_results.exam_result_student_tenant_check`
- Function: `public.enforce_student_institution()`; enabled state: enabled
- Definition: `CREATE TRIGGER exam_result_student_tenant_check BEFORE INSERT OR UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION enforce_student_institution()`

### `public.exam_results.exam_results_student_history_audit`
- Function: `public.audit_student_exam_result()`; enabled state: enabled
- Definition: `CREATE TRIGGER exam_results_student_history_audit AFTER INSERT OR DELETE OR UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION private.audit_student_exam_result()`

### `public.exam_results.guard_exam_result_mark_correction`
- Function: `public.guard_exam_result_mark_correction()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_exam_result_mark_correction BEFORE UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION guard_exam_result_mark_correction()`

### `public.exam_results.guard_exam_result_workflow`
- Function: `public.guard_exam_result_workflow()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_exam_result_workflow BEFORE UPDATE ON exam_results FOR EACH ROW EXECUTE FUNCTION guard_exam_result_workflow()`

### `public.exam_results.set_exam_result_grade`
- Function: `public.set_exam_result_grade()`; enabled state: enabled
- Definition: `CREATE TRIGGER set_exam_result_grade BEFORE INSERT OR UPDATE OF marks_obtained, total_marks, is_absent, institution_id ON exam_results FOR EACH ROW EXECUTE FUNCTION set_exam_result_grade()`

### `public.examination_assessment_weights.guard_examination_assessment_weight_total`
- Function: `public.guard_examination_assessment_weight_total()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_examination_assessment_weight_total BEFORE INSERT OR UPDATE ON examination_assessment_weights FOR EACH ROW EXECUTE FUNCTION guard_examination_assessment_weight_total()`

### `public.examination_grade_bands.guard_examination_grade_band_overlap`
- Function: `public.guard_examination_grade_band_overlap()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_examination_grade_band_overlap BEFORE INSERT OR UPDATE ON examination_grade_bands FOR EACH ROW EXECUTE FUNCTION guard_examination_grade_band_overlap()`

### `public.fee_invoices.invoice_student_relationship_guard`
- Function: `public.sync_fee_invoice_student_snapshot()`; enabled state: enabled
- Definition: `CREATE TRIGGER invoice_student_relationship_guard BEFORE INSERT OR UPDATE ON fee_invoices FOR EACH ROW EXECUTE FUNCTION sync_fee_invoice_student_snapshot()`

### `public.fee_invoices.invoice_student_tenant_check`
- Function: `public.enforce_student_institution()`; enabled state: enabled
- Definition: `CREATE TRIGGER invoice_student_tenant_check BEFORE INSERT OR UPDATE ON fee_invoices FOR EACH ROW EXECUTE FUNCTION enforce_student_institution()`

### `public.fee_invoices.sync_fee_invoice_compat_columns`
- Function: `public.sync_fee_invoice_compat_columns()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_fee_invoice_compat_columns BEFORE INSERT OR UPDATE ON fee_invoices FOR EACH ROW EXECUTE FUNCTION sync_fee_invoice_compat_columns()`

### `public.fee_payments.sync_fee_payment_compat_columns`
- Function: `public.sync_fee_payment_compat_columns()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_fee_payment_compat_columns BEFORE INSERT OR UPDATE ON fee_payments FOR EACH ROW EXECUTE FUNCTION sync_fee_payment_compat_columns()`

### `public.fee_receipt_ledger.fee_receipt_eligibility_guard`
- Function: `public.guard_fee_receipt_payment_eligibility()`; enabled state: enabled
- Definition: `CREATE TRIGGER fee_receipt_eligibility_guard BEFORE INSERT ON fee_receipt_ledger FOR EACH ROW EXECUTE FUNCTION guard_fee_receipt_payment_eligibility()`

### `public.guardian_students.guardian_students_history_audit`
- Function: `public.audit_student_guardian_link()`; enabled state: enabled
- Definition: `CREATE TRIGGER guardian_students_history_audit AFTER INSERT OR DELETE OR UPDATE ON guardian_students FOR EACH ROW EXECUTE FUNCTION private.audit_student_guardian_link()`

### `public.institutional_records.institutional_records_audit`
- Function: `public.audit_institutional_record()`; enabled state: enabled
- Definition: `CREATE TRIGGER institutional_records_audit AFTER INSERT OR DELETE OR UPDATE ON institutional_records FOR EACH ROW EXECUTE FUNCTION private.audit_institutional_record()`

### `public.leave_balances.guard_leave_balance_person`
- Function: `public.guard_leave_balance_person()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_leave_balance_person BEFORE INSERT OR UPDATE ON leave_balances FOR EACH ROW EXECUTE FUNCTION guard_leave_balance_person()`

### `public.online_sessions.guard_online_session_institution_links`
- Function: `public.guard_online_session_institution_links()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_online_session_institution_links BEFORE INSERT OR UPDATE OF institution_id, class_id, subject_id, academic_session_id ON online_sessions FOR EACH ROW EXECUTE FUNCTION private.guard_online_session_institution_links()`

### `public.parent_guardians.parent_guardians_history_audit`
- Function: `public.audit_parent_guardian()`; enabled state: enabled
- Definition: `CREATE TRIGGER parent_guardians_history_audit AFTER DELETE OR UPDATE ON parent_guardians FOR EACH ROW EXECUTE FUNCTION private.audit_parent_guardian()`

### `public.programs.programs_reference_tenant_check`
- Function: `public.enforce_academic_reference_tenant()`; enabled state: enabled
- Definition: `CREATE TRIGGER programs_reference_tenant_check BEFORE INSERT OR UPDATE ON programs FOR EACH ROW EXECUTE FUNCTION enforce_academic_reference_tenant()`

### `public.student_documents.student_documents_history_audit`
- Function: `public.audit_student_document()`; enabled state: enabled
- Definition: `CREATE TRIGGER student_documents_history_audit AFTER INSERT OR DELETE OR UPDATE ON student_documents FOR EACH ROW EXECUTE FUNCTION private.audit_student_document()`

### `public.student_guardians.guardian_student_tenant_check`
- Function: `public.enforce_student_institution()`; enabled state: enabled
- Definition: `CREATE TRIGGER guardian_student_tenant_check BEFORE INSERT OR UPDATE ON student_guardians FOR EACH ROW EXECUTE FUNCTION enforce_student_institution()`

### `public.student_leave_requests.stage7_student_leave_campus_guard`
- Function: `public.guard_stage7_campus_scope()`; enabled state: enabled
- Definition: `CREATE TRIGGER stage7_student_leave_campus_guard BEFORE INSERT OR UPDATE OF campus_id, institution_id ON student_leave_requests FOR EACH ROW EXECUTE FUNCTION guard_stage7_campus_scope()`

### `public.student_placements.student_placement_close_previous`
- Function: `public.close_previous_student_placement()`; enabled state: enabled
- Definition: `CREATE TRIGGER student_placement_close_previous BEFORE INSERT ON student_placements FOR EACH ROW EXECUTE FUNCTION private.close_previous_student_placement()`

### `public.student_placements.student_placement_sync_class_name`
- Function: `public.sync_student_class_name()`; enabled state: enabled
- Definition: `CREATE TRIGGER student_placement_sync_class_name AFTER INSERT OR UPDATE OF class_id, status, effective_to ON student_placements FOR EACH ROW EXECUTE FUNCTION private.sync_student_class_name()`

### `public.student_placements.student_placements_history_audit`
- Function: `public.audit_student_placement()`; enabled state: enabled
- Definition: `CREATE TRIGGER student_placements_history_audit AFTER INSERT OR DELETE OR UPDATE ON student_placements FOR EACH ROW EXECUTE FUNCTION private.audit_student_placement()`

### `public.students.students_guard_admission_status_transition`
- Function: `public.guard_student_admission_status_transition()`; enabled state: enabled
- Definition: `CREATE TRIGGER students_guard_admission_status_transition BEFORE UPDATE OF application_status ON students FOR EACH ROW EXECUTE FUNCTION private.guard_student_admission_status_transition()`

### `public.students.students_history_audit`
- Function: `public.audit_student_record()`; enabled state: enabled
- Definition: `CREATE TRIGGER students_history_audit AFTER INSERT OR UPDATE ON students FOR EACH ROW EXECUTE FUNCTION private.audit_student_record()`

### `public.subjects.subjects_reference_tenant_check`
- Function: `public.enforce_academic_reference_tenant()`; enabled state: enabled
- Definition: `CREATE TRIGGER subjects_reference_tenant_check BEFORE INSERT OR UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION enforce_academic_reference_tenant()`

### `public.subjects.sync_subject_compat_columns`
- Function: `public.sync_subject_compat_columns()`; enabled state: enabled
- Definition: `CREATE TRIGGER sync_subject_compat_columns BEFORE INSERT OR UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION sync_subject_compat_columns()`

### `public.teachers.teachers_employee_history_audit`
- Function: `public.audit_teacher_history()`; enabled state: enabled
- Definition: `CREATE TRIGGER teachers_employee_history_audit AFTER INSERT OR UPDATE ON teachers FOR EACH ROW EXECUTE FUNCTION private.audit_teacher_history()`

### `public.timetable_entries.timetable_entries_prevent_conflicts`
- Function: `public.prevent_academic_timetable_conflicts()`; enabled state: enabled
- Definition: `CREATE TRIGGER timetable_entries_prevent_conflicts BEFORE INSERT OR UPDATE OF institution_id, weekday, start_time, end_time, class_name, teacher_name, room ON timetable_entries FOR EACH ROW EXECUTE FUNCTION prevent_academic_timetable_conflicts()`

### `public.timetable_entries.timetable_overlap_guard`
- Function: `public.guard_timetable_overlap()`; enabled state: enabled
- Definition: `CREATE TRIGGER timetable_overlap_guard BEFORE INSERT OR UPDATE ON timetable_entries FOR EACH ROW EXECUTE FUNCTION guard_timetable_overlap()`

### `public.timetable_entries.timetable_publication_role_guard`
- Function: `public.guard_timetable_publication_status_by_role()`; enabled state: enabled
- Definition: `CREATE TRIGGER timetable_publication_role_guard BEFORE INSERT OR UPDATE OF status ON timetable_entries FOR EACH ROW EXECUTE FUNCTION private.guard_timetable_publication_status_by_role()`

### `public.work_tasks.guard_work_task_assignment`
- Function: `public.guard_work_task_assignment()`; enabled state: enabled
- Definition: `CREATE TRIGGER guard_work_task_assignment BEFORE INSERT OR UPDATE ON work_tasks FOR EACH ROW EXECUTE FUNCTION guard_work_task_assignment()`

### `public.workflow_approvals.college_custom_approval_decisions`
- Function: `public.guard_custom_approval_decisions()`; enabled state: enabled
- Definition: `CREATE TRIGGER college_custom_approval_decisions BEFORE INSERT OR UPDATE ON workflow_approvals FOR EACH ROW EXECUTE FUNCTION private.guard_custom_approval_decisions()`

## 4. Storage object policies

### `storage.objects.GIDC owners and admins can delete public media`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'gidc-public-media'::text) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = split_part(objects.name, '/'::text, 1)) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.GIDC owners and admins can update public media`
- Command: UPDATE; roles: `authenticated`
- USING: `((bucket_id = 'gidc-public-media'::text) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = split_part(objects.name, '/'::text, 1)) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`
- WITH CHECK: `((bucket_id = 'gidc-public-media'::text) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = split_part(objects.name, '/'::text, 1)) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.GIDC owners and admins can upload public media`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'gidc-public-media'::text) AND (split_part(name, '/'::text, 1) = ANY (ARRAY['20b0493c-1e73-421f-91f0-6868eeadd838'::text, '1df694ac-22c1-4b5c-a2c3-a176382511bf'::text])) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = split_part(objects.name, '/'::text, 1)) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.administrators can delete institution files`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'institution-files'::text) AND has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text]))`

### `storage.objects.members can upload institution files`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'institution-files'::text) AND has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))`

### `storage.objects.members can view institution files`
- Command: SELECT; roles: `authenticated`
- USING: `((bucket_id = 'institution-files'::text) AND is_institution_member(((storage.foldername(name))[1])::uuid))`

### `storage.objects.portal_registration_document_read`
- Command: SELECT; roles: `authenticated`
- USING: `((bucket_id = 'portal-registration-private'::text) AND (EXISTS ( SELECT 1
   FROM portal_access_requests r
  WHERE (((r.id)::text = split_part(objects.name, '/'::text, 1)) AND ((r.auth_user_id = ( SELECT auth.uid() AS uid)) OR has_institution_role(r.institution_id, ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.portal_registration_document_upload`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'portal-registration-private'::text) AND (EXISTS ( SELECT 1
   FROM portal_access_requests r
  WHERE (((r.id)::text = split_part(objects.name, '/'::text, 1)) AND (r.auth_user_id = ( SELECT auth.uid() AS uid)) AND (r.request_status = ANY (ARRAY['pending_management_review'::text, 'correction_requested'::text, 'documents_required'::text]))))))`

### `storage.objects.public can view GIDC public media`
- Command: SELECT; roles: `anon`
- USING: `(bucket_id = 'gidc-public-media'::text)`

### `storage.objects.staff_files_admin_delete`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'staff-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.staff_files_delete_own`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'staff-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE (((t.id)::text = (storage.foldername(objects.name))[2]) AND ((t.institution_id)::text = (storage.foldername(objects.name))[1]) AND (t.user_id = ( SELECT auth.uid() AS uid))))))`

### `storage.objects.staff_files_insert_own_or_admin`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'staff-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND ((EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE (((t.id)::text = (storage.foldername(objects.name))[2]) AND ((t.institution_id)::text = (storage.foldername(objects.name))[1]) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `storage.objects.staff_files_select_own_or_admin`
- Command: SELECT; roles: `authenticated`
- USING: `((bucket_id = 'staff-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND ((EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))) OR (EXISTS ( SELECT 1
   FROM teachers t
  WHERE (((t.id)::text = (storage.foldername(objects.name))[2]) AND ((t.institution_id)::text = (storage.foldername(objects.name))[1]) AND (t.user_id = ( SELECT auth.uid() AS uid)))))))`

### `storage.objects.stage7_attendance_files_admin_delete`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'attendance-private'::text) AND (array_length(storage.foldername(name), 1) = 3) AND has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text]))`

### `storage.objects.stage7_attendance_files_insert`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'attendance-private'::text) AND (array_length(storage.foldername(name), 1) = 3) AND (has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text]) OR (((storage.foldername(name))[2] = 'students'::text) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = ((storage.foldername(objects.name))[3])::uuid) AND (s.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = ((storage.foldername(objects.name))[3])::uuid) AND (g.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))) OR (((storage.foldername(name))[2] = 'employees'::text) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = ((storage.foldername(objects.name))[3])::uuid) AND (t.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (t.user_id = ( SELECT auth.uid() AS uid))))))))`

### `storage.objects.stage7_attendance_files_own_delete`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'attendance-private'::text) AND (array_length(storage.foldername(name), 1) = 3) AND (has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text]) OR (((storage.foldername(name))[2] = 'students'::text) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = ((storage.foldername(objects.name))[3])::uuid) AND (s.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = ((storage.foldername(objects.name))[3])::uuid) AND (g.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))) OR (((storage.foldername(name))[2] = 'employees'::text) AND (EXISTS ( SELECT 1
   FROM teachers t
  WHERE ((t.id = ((storage.foldername(objects.name))[3])::uuid) AND (t.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (t.user_id = ( SELECT auth.uid() AS uid))))))))`

### `storage.objects.stage7_attendance_files_read`
- Command: SELECT; roles: `authenticated`
- USING: `((bucket_id = 'attendance-private'::text) AND (array_length(storage.foldername(name), 1) = 3) AND (has_institution_role(((storage.foldername(name))[1])::uuid, ARRAY['owner'::text, 'admin'::text]) OR (((storage.foldername(name))[2] = 'students'::text) AND (EXISTS ( SELECT 1
   FROM student_leave_requests l
  WHERE ((l.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (l.student_id = ((storage.foldername(objects.name))[3])::uuid) AND (l.supporting_document_path = objects.name)))) AND ((EXISTS ( SELECT 1
   FROM students s
  WHERE ((s.id = ((storage.foldername(objects.name))[3])::uuid) AND (s.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (s.user_id = ( SELECT auth.uid() AS uid))))) OR (EXISTS ( SELECT 1
   FROM student_guardians g
  WHERE ((g.student_id = ((storage.foldername(objects.name))[3])::uuid) AND (g.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (g.parent_user_id = ( SELECT auth.uid() AS uid))))))) OR (((storage.foldername(name))[2] = 'employees'::text) AND (EXISTS ( SELECT 1
   FROM (employee_leave_requests l
     JOIN teachers t ON (((t.id = l.teacher_id) AND (t.institution_id = l.institution_id))))
  WHERE ((l.institution_id = ((storage.foldername(objects.name))[1])::uuid) AND (l.teacher_id = ((storage.foldername(objects.name))[3])::uuid) AND (l.supporting_document_path = objects.name) AND (t.user_id = ( SELECT auth.uid() AS uid))))))))`

### `storage.objects.student_files_delete_admin`
- Command: DELETE; roles: `authenticated`
- USING: `((bucket_id = 'student-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))`

### `storage.objects.student_files_insert_staff`
- Command: INSERT; roles: `authenticated`
- WITH CHECK: `((bucket_id = 'student-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND (EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))))))`

### `storage.objects.student_files_read_scoped`
- Command: SELECT; roles: `authenticated`
- USING: `((bucket_id = 'student-files'::text) AND (array_length(storage.foldername(name), 1) = 2) AND ((EXISTS ( SELECT 1
   FROM memberships m
  WHERE (((m.institution_id)::text = (storage.foldername(objects.name))[1]) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.status = 'active'::text) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text, 'teacher'::text]))))) OR (EXISTS ( SELECT 1
   FROM (student_documents d
     JOIN students s ON (((s.id = d.student_id) AND (s.institution_id = d.institution_id))))
  WHERE ((d.storage_path = objects.name) AND ((d.institution_id)::text = (storage.foldername(objects.name))[1]) AND (d.visibility = 'student_guardian'::text) AND ((s.user_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
           FROM student_guardians sg
          WHERE ((sg.student_id = s.id) AND (sg.institution_id = s.institution_id) AND (sg.parent_user_id = ( SELECT auth.uid() AS uid)))))))))))`

## 5. Caveats
- This file is a metadata snapshot, not a migration or executable policy bundle.
- Supabase-managed schemas remain platform-owned; do not recreate their internal tables/functions in application migrations.
- Function signatures and grants do not prove the function's authorization logic is safe; per-function negative tests remain required.
- RLS policy catalogue plus SQL role simulation does not replace direct PostgREST/API checks for every supported role/action.