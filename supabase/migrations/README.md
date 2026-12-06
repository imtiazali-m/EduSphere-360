# Migration history

**Current reconciliation refresh: 4 December 2026.** This repository contains timestamped migration SQL and legacy numbered SQL, but `main` is not yet an exact mirror of the linked Supabase migration ledger. The live project reports 105 applied versions; `main` contains 103 SQL files (92 timestamped + 11 legacy). Matching by exact 14-digit version and normalized migration name maps 80 exact-version entries plus 11 additional name-only matches. Fourteen remote-applied versions have no matching source file on `main`; one timestamped `main` file (`20261115060000_attendance_device_event_review_approval.sql`) has no matching remote version or name. Three of the older remote-applied SQL sources have been recovered to `docs/recovered-applied-migrations/` on the WS1 branch; seven earlier November 14 sources remain unresolved. The recovered archive is intentionally outside this directory so the Supabase CLI cannot execute it.

The repository files and the remote migration ledger require reconciliation before applying SQL. The remote migration ledger and repository migration files **must not be replayed blindly**. Do not rename or mark any migration applied solely to fix filename mismatches. Keep every historical version and SQL source intact, preserve the applied ledger, and recover missing original SQL from the original branch/commit or authoritative deployed migration record before approving new DDL. A same-name/different-version match requires explicit provenance mapping and must not be silently renamed. The historical notes below are retained for context; they are not the current ledger snapshot.

The current online application includes the reviewed schema changes for the existing live schema, Faculty & Employee Management, and Student Management operations (admission lifecycle, linked guardian contacts, class placements, private student documents and audit history for attendance, published results, assignment submissions, guardian policy consolidation and activity indexes). The Student Management and Faculty/Employee migrations have already been applied to the linked project; do not replay them manually.

The older numbered SQL files are preserved as legacy project material. Do not execute them blindly against the existing production database: parts of their schema are already present with different legacy column names. Reconcile the remote migration history before any future schema deployment.


The institutional platform expansion adds campuses, a typed institution-scoped operational record layer with immutable audit events, approval and data-transfer queues, bulk attendance registers, device-source registry, class coverage, library circulation, inventory movements, student transport allocations, payroll runs/items and institution settings. The bulk attendance RPC is invoker-security and uses the active member's institution plus existing row-level security. Device-based attendance is registered as not configured until a real provider feed is connected.

The institutional policy refinement consolidates permissive SELECT policies, limits teacher-visible employee records to the signed-in employee, adds institution-scoped leave-to-class-cover references, and adds foreign-key indexes for the new institutional tables.

The campus-scope migration adds an institution-scoped campus reference to the existing student, faculty, academic, finance, assessment, communication and operations tables, preserves existing unassigned records, and adds an atomic stock-movement function that prevents negative stock. A follow-up fixes the row-count check in that function.


The announcement read-receipts migration adds per-user read state for published institution announcements. Its row-level security only permits an authenticated user with an active institution membership to read or update their own receipt; there is no client DELETE grant. The Notification Centre uses those receipts to display unread totals and mark individual or all visible announcements as read.


A follow-up performance migration adds the missing lookup index for announcement receipt user IDs and removes the redundant fee-payment SELECT policy. The surviving fee-payment policy includes the same owner/admin/accountant grant and additionally permits linked student/guardian visibility through the student-access check, so the redundant policy was a strict subset.


The finance/accounting workflow migration adds a tenant-scoped chart of accounts, balanced journal headers and lines, and employee salary profiles. Posting a journal is database-validated: at least two lines are required and total debits must equal total credits. Payroll runs snapshot the active salary profiles effective during the selected period; only an owner or administrator can approve a run, and the finance close operation requires every employee payment to be marked paid. New finance tables have RLS enabled and explicit authenticated grants.

The salary profile lifecycle uses an atomic database function to close the previous active profile and save the new effective version in one transaction. Employees can read only their own salary profiles and payroll item records; a separate RLS policy allows them to read only the payroll run headers containing their own payroll entries.

Institution setting change requests are stored in the workflow approval queue. Owner/admin approval applies the requested setting and records the decision in one database function, so an approved request cannot be left unapplied because a separate client-side update failed.


The transport accountant read migration preserves the consolidated institution-scoped record policy while allowing finance staff to inspect transport allocation records and related transport register entries. Parent/student portal visibility and teacher employee-record isolation remain explicit in the policy.


Stage 9 adds institution-scoped examination grade bands and assessment weights, online assessments/questions/attempts, rechecking requests, immutable mark correction history and reusable rubrics. Results move through a database-guarded submission, checking, approval and publication lifecycle. Online attempts enforce server-side timing and attempt limits, save question order, omit answer keys from student delivery, auto-score objective items and route written answers to authorised manual review. Grade ranges cannot overlap, component weights are capped per session/class/subject, and post-submission mark corrections are role-restricted and audited. QTI XML exchange currently covers basic standalone assessment-item files; it does not claim full package or certification conformance.


The academic, student-care and campus-operations migration adds institution-scoped question bank items, assessment papers and paper-question relationships; curriculum unit plans; confidential student behaviour events with explicit family visibility; student certificates with institution-unique numbers and verification codes; visitor entry records; facility assets; and maintenance requests. Every new table has row-level security enabled, explicit authenticated grants and institution-safe foreign keys where records relate to other institution data. Linked learners and guardians can read only published curriculum units, explicitly family-visible behaviour events, and issued certificates permitted by the student-link policy.

Question-paper approval is a separate guarded database function. It requires an owner, administrator or exam officer, at least one question, published question-bank entries and a question-mark total matching the paper maximum. Draft question lines can be removed while the paper remains in draft.


The institutional catalogue permission migration aligns the generic catalogue write policy with the role-specific UI: only owners and administrators can create or edit institution-wide library, transport and facilities master records. Teachers retain the dedicated library circulation workflow and teaching/academic operations; accountants retain inventory and finance access subject to their existing policies. Read access and portal visibility are unchanged.


The atomic library circulation migration adds invoker-security issue and return functions. A transaction-scoped advisory lock keyed to the institution and registered book serializes concurrent checkouts against the stored copy count without requiring teachers to update the admin-managed book catalogue; active duplicate loans are rejected. Return processing locks the loan, prevents duplicate returns, and calculates the overdue fine from the book's configured per-day rate. Both functions require an active owner, administrator or teacher role and continue to execute under the caller's row-level security permissions.


The atomic transport allocation migration adds database-side creation and end-allocation functions. It validates institution-scoped active students and registered route/stop/vehicle records, locks the student to serialize overlapping allocation checks, locks the vehicle for seat-capacity checks, and records lifecycle changes with the authenticated administrator. The UI calls these functions rather than issuing direct inserts or status updates.


The Stage 5 administration, Stage 6 people/HR, Stage 7 attendance/leave/wellbeing, Stage 8 academic-management, and Stage 9 assessment-weight migrations have been restored from the linked Supabase project's recorded migration statements. Filenames use the exact remote migration versions; these files document already-applied schema changes and must not be replayed manually against the linked production database.


## Government Islamia Degree College Badin — custom role permissions

The college redesign adds three migrations to the linked Supabase project:

- `20261113173320_college_custom_role_profiles_and_scope_policies.sql` creates tenant-scoped job role profiles and user assignments, stores module/action grants, supports optional campus and department scope, and intersects existing row-level policies on core student, employee, academic, attendance, exam, fee, HR, payroll, library, certificate and visitor records.
- `20261113173552_college_private_permission_guards.sql` moves permission evaluators into the non-API `private` schema and guards examination result approval/publication and approval-queue decisions.
- `20261113174054_college_approval_profile_action_alignment.sql` allows an explicitly delegated approval profile to perform an approval decision without granting general edit access.

The seven existing membership roles remain the authentication ceiling. Profiles such as Principal, Vice Principal, HOD, Registrar, Admissions Officer, Examination Controller, Invigilator, Accounts Officer, Cashier, HR Manager, Librarian and Receptionist are job/access profiles assigned to a matching active membership role. A profile cannot elevate an account to owner or administrator. An account with any custom assignment is restricted to its active profiles; an account with no custom assignment retains its prior role-based access. Do not seed or assign profiles automatically; the institution owner/authorised administrator must review the employee and scope before assignment.

The current permission guard covers direct RLS-backed access to the listed tables and has explicit database triggers for result and approval status decisions. Review existing SECURITY DEFINER RPCs separately before claiming every RPC-based action has full custom-profile enforcement. The existing project security advisor still reports pre-existing SECURITY DEFINER functions exposed to authenticated users and recommends reviewing them individually.


- `20261113175058_college_custom_role_high_impact_rpc_guards.sql` adds the custom-profile checks to question-paper approval, payroll approval and adjustments, transport fee charge creation, and institutional setting approval RPCs. These checks run in addition to the original base membership-role checks.


The admission-stage guard migration adds a database trigger to the existing student admission lifecycle. It rejects invalid status jumps, restricts stage changes to institution owners and administrators with the relevant student edit scope, and assigns reviewer identity and review timestamps from the authenticated database session. It also synchronises the student's active, pending or inactive record status with the admission outcome. The trigger is invoker-security and runs under the existing students row-level policies.


The 15 November 2026 attendance-device review migration adds an authorised human-review step for signed device events. It stores reviewer identity, review time, decision, audit note and links to the resulting attendance register/record; the original signed device evidence is immutable and direct browser updates are revoked. Student events may be reviewed by authorised owners, administrators and teachers; employee events are restricted to owners and administrators. Approvals reconcile into the existing student or employee attendance tables, require a correction reason for existing/manual or published entries, and cannot change a locked register. This migration was applied to the linked Supabase development project; it does not represent a production deployment.

The native online-class and calling workflow stores institution-scoped class sessions, direct/group call invitations, participant join/leave intervals and audit events. Teachers are restricted to assigned classes; students must have an active class placement. The Realtime invitation feed is enabled only on the participant table, and public/anonymous SQL access to these records is revoked. Live audio/video uses the separately hosted EduSphere WebRTC media server; recording is off by default. Reconnects are stored as separate attendance intervals so time away from the room is not counted.
Verified guardians may observe a live class only while a linked child has an active placement in that class. Guardian access does not expose other student participant rows, and the room token is subscribe-only for guardian observers.


## 4 December 2026 source-to-ledger gate

The reconciliation is tracked in:
- `docs/GIDC_BACKEND_INFRASTRUCTURE_AUDIT_2026-12-03.md` (current live inventory and acceptance gates)
- `docs/recovered-applied-migrations/MANIFEST.md` (three historical SQL sources recovered with source branch/commit/blob provenance)
- `docs/WS1_BACKEND_HANDOFF.md` (WS1 owner handoff and remaining source gaps)

The following branch sources need approved integration into `main` before they become canonical source files:
- `feat/gidc-public-website-portal`: public website content version history, atomic save and unpublish migrations.
- `auth-family-portal`: student/guardian portal-access migration and `portal-access` Edge Function source.
- `integration/college-operations-2026-11-14`: three recovered November 14 SQL sources; retained under docs for provenance pending version mapping.

The 7 unresolved earlier November 14 migration sources must be recovered before claiming full historical source completeness. The local-only attendance-device review SQL must be compared against live RPC/trigger definitions before it can be classified as superseded or unapplied.


## 6 December 2026 — fee-payment retry protection (pending release)

`20261206120000_fee_payment_idempotency.sql` is the Phase 1 (expand) migration on the WS1 review branch. It adds the nullable institution-scoped request UUID, unique partial index and idempotent replacement RPC while retaining the old RPC grants for already-deployed clients. It also preflights the live `fee_invoices_check` definition and all existing invoice rows before aligning `paid_amount` validation with the generated adjusted total (`amount + fine_amount - discount_amount`). The preflight aborts without schema change if any existing invoice exceeds its adjusted total. `../proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql` is Phase 2 (contract, intentionally outside this migration directory): it revokes the unkeyed RPCs only after the updated frontend has been deployed and verified. `supabase/rollback/rollback_20261206123000_restore_legacy_payment_rpc_grants.sql` restores the prior authenticated-only grants if Phase 2 must be reversed; it never re-grants anon/PUBLIC access. Phase 2 is stored in `supabase/proposed/`, not this directory, so a routine `supabase db push` cannot retire old client RPCs prematurely. Both finance collection entry points now persist the request UUID and exact payload. GitHub Actions run #4811 on commit `85c2876` passed both staged migrations, sequential and simultaneous same-invoice retries, changed-payload rejection, role/permission controls, historical-row preservation and the concurrent cross-invoice conflict test. Earlier full build and responsive browser checks passed in run #4722. GitHub Actions run #5094 on commit `c694da4` passed the disposable PostgreSQL migration tests, including the fine/discount invoice (1,100 PKR settlement), same-key retry after balance reaches zero, invalid historical-row preflight refusal with unchanged schema, changed-payload rejection, simultaneous retries, and Phase 2 retirement/rollback. The latest full production build and browser checks are still running.

**Neither migration has been applied to the linked production project.** Neither is in the remote applied migration ledger. The staged deployment order is Phase 1 expansion → frontend deploy and real payment-path verification → Phase 2 legacy RPC retirement. Before Phase 1, reconcile the historical migration ledger and verify a complete off-site database + Auth + Storage backup and restore path. The Free-plan manual database export must be supplemented because Supabase CLI dumps exclude platform-managed Auth and Storage schemas and the actual Storage objects. Existing payment rows are not rewritten and their new `idempotency_key` remains null.
