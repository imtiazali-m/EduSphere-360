# GIDC Badin — Complete Menu Audit & Approved 14-Group Restructure

**Audit source:** live repository source on `main`, files `src/lib/institutionalCatalog.ts` and `src/lib/navigationCatalog.ts`  
**Audited source revision:** `2d38794507cee0fa973db1c8e28e55b531984e36` (29 November 2026)  
**Status:** source-level menu inventory and proposed information architecture; not yet a production deployment or end-to-end functional sign-off.

## 1. Verified source count and reconciliation

The current sidebar contains exactly **25 visible main-menu groups and 362 visible submenu destinations**. This confirms the user's approved 25→14 baseline. The full source catalogue has 32 group records: the 25 visible groups plus **7 nested-only groups** (85 additional nested submenu entries) that are rendered inside their parent areas rather than as separate sidebar headings. Across the full catalogue there are 447 submenu entries (362 visible + 85 nested-only); Dashboard is a direct landing destination with no child submenu.

Older repository documents report 22/122, 33/430, or 8/20 for earlier navigation snapshots. Those figures are not the current sidebar count. The current source order and role-navigation filter are the source of truth for this audit.

**Restructure rule:** consolidate the 25 visible main-menu groups into the approved 14 functional groups, and reorganize the 7 nested-only groups within those same functional groups. Preserve all 447 catalogue submenu entries, role restrictions, route keys, records, and existing database relationships.

## 2. Approved 14 functional groups

The following mapping covers all 25 visible sidebar groups and all 7 nested-only catalogue groups. No source group or submenu is to be discarded.

### 01. Dashboard & AI Intelligence
Source groups: `Dashboard` (`dashboard`), `AI Intelligence` (`ai`)

**Dashboard** — 0 submenu entries; role expression: `all`.
- Dashboard landing destination (no submenu)

**AI Intelligence** — 13 submenu entries; role expression: `management.concat(['teacher','accountant','exam_officer'])`.
- AI Assistant
- AI Document Assistant
- AI Question Generation
- AI Timetable Suggestions
- AI Learning Recommendations
- Smart Reports
- Student Analysis
- Student Performance Prediction
- Examination Analysis
- Fee Collection Prediction
- Academic Performance Insights
- Attendance and Behaviour Insights
- Institutional Intelligence

### 02. Institute Governance & System Settings
Source groups: `Administration` (`administration`), `Institutional Systems and Configuration` (`institution-config`)

**Administration** — 16 submenu entries; role expression: `management`.
- Institute Profile
- Campus and Branch Management
- Organisational Structure
- Department Directory
- Designation Catalogue
- Academic Structure & Sections
- Institute Settings
- Branding & Document Settings
- Student Policies
- Faculty Policies
- User Access & Invitations
- Role & Permission Management
- Document Access
- Approval Workflows
- Security & Access History
- Administrative Audit

**Institutional Systems and Configuration** — 15 submenu entries; role expression: `management`.
- Institution Configuration
- Education System Configuration
- Education Levels
- Grade and Academic Level Configuration
- Academic Settings
- Institution Settings
- Campus Settings
- General System Settings
- User Management
- Invitations and Access
- Role Management
- User Permissions
- Module Permissions
- Approval Permissions
- Security Configuration

### 03. Academic Structure, Curriculum & Timetable
Source groups: `Academic Sessions` (`academic-sessions`), `Classes and Sections` (`classes-sections`), `Subjects` (`subjects`), `Academics` (`academic-management`), `Curriculum and Learning Resources` (`curriculum`), `Timetable` (`timetable`)

**Academic Sessions** — 9 submenu entries; role expression: `management`.
- Create Academic Session
- All Academic Sessions
- Session Start and End Dates
- Session Calendar
- Active Session Management
- Session-wise Student Records
- Session-wise Examination Records
- Session Reports
- Session History

**Classes and Sections** — 10 submenu entries; role expression: `management`.
- Add Class
- All Classes
- Sections
- Class Teachers
- Class Allocation
- Student Class Assignment
- Class Capacity
- Class History
- Class Promotion History
- Transfer History

**Subjects** — 10 submenu entries; role expression: `management`.
- Add Subject
- All Subjects
- Subject Categories
- Subject Combinations
- Subject Allocation
- Class-wise Subjects
- Teacher Assignment
- Subject Syllabus
- Subject Performance
- Subject-wise Reports

**Academics** — 13 submenu entries; role expression: `academic.concat(['student','parent'])`.
- Academic Sessions
- Classes & Sections
- Subjects
- Curriculum
- Lesson Plans
- Timetable
- Homework
- Learning Materials
- Online Learning
- Live Online Classes
- Classroom Activities
- Academic Calendar
- Learning Progress

**Curriculum and Learning Resources** — 13 submenu entries; role expression: `family`.
- Curriculum Dashboard
- Curriculum Map
- Syllabus Management
- Subject-wise Curriculum
- Chapter-wise Learning Resources
- Learning Outcomes
- Teaching Resources
- Learning Materials
- Resource Downloads
- Lesson Plans
- Curriculum Coverage
- Learning Progress Tracking
- Curriculum Reports

**Timetable** — 13 submenu entries; role expression: `academic.concat(['student','parent'])`.
- Timetable Dashboard
- Master Timetable
- Teacher Availability
- Class Timetable
- Teacher Timetable
- Room Timetable
- Period Timetable
- Timetable Conflicts
- Substitution Management
- Timetable Publishing
- Timetable History
- Class Coverage
- Engaged Classes

### 04. Admissions, Students, Families & People
Source groups: `People Management & Human Resources` (`people-hr`)

**People Management & Human Resources** — 10 submenu entries; role expression: `all`.
- Admissions & Enrollment
- Students
- Parents & Guardians
- Teachers
- Faculty & Staff
- HR & Recruitment
- Employee Contracts & Documents
- Employee Performance
- Payroll & Salary Records
- Alumni

### 05. Attendance, Leave & Student Welfare
Source groups: `Attendance` (`attendance`), `Behaviour & Skills` (`behaviour`)

**Attendance** — 21 submenu entries; role expression: `staff.concat(['student','parent'])`.
- Student Attendance
- Teacher Attendance
- Staff Attendance
- Automatic Attendance
- QR / Barcode Check-in
- Biometric Verification
- Student Attendance Cards
- Teacher Attendance Cards
- Staff Attendance Cards
- Attendance History
- Leave Applications
- Leave Review & Approvals
- Leave Balances
- Leave Reports
- Attendance Reports
- Student Attendance Reports
- Teacher Attendance Reports
- Staff Attendance Reports
- Student Discipline
- Student Counselling & Wellbeing
- Health & Emergency Records

**Behaviour & Skills** — 12 submenu entries; role expression: `staff`.
- Behaviour Dashboard
- Behaviour Records
- Positive Behaviour
- Disciplinary Incidents
- Warnings
- Rewards and Recognition
- Student Skills
- Co-curricular Activities
- Competency Tracking
- Student Progress History
- Behaviour Analytics
- Downloadable Behaviour Reports

### 06. Teaching, Homework & Assignments
Source groups: `Teaching, Homework and Assignments` (`teaching`)

**Teaching, Homework and Assignments** — 15 submenu entries; role expression: `family`.
- Teaching Dashboard
- Lesson Plans
- Create Assignment
- Assignment Design and Management
- Homework
- Homework Calendar
- Teaching Materials
- Downloadable Attachments
- Student Submissions
- Teacher Review
- Marks and Feedback
- Pending Assignments
- Pending Reviews
- Assignment History
- Assignment Reports

### 07. Examinations, Assessments & Question Bank
Source groups: `Question Bank and Question Papers` (`question-bank`), `Examinations, Assessments and Results` (`examinations`), `Class Tests` (`class-tests`)

**Question Bank and Question Papers** — 17 submenu entries; role expression: `exams`.
- Question Bank Dashboard
- Question Categories
- Subject-wise Questions
- Chapter-wise Questions
- Multiple-Choice Questions
- Short Questions
- Long Questions
- Difficulty Levels
- Question Builder
- Question Review
- Question Paper Designer
- Paper Templates
- Marks Distribution
- Random Question Selection
- Question Bank Import and Export
- Question Paper Download
- Question Paper Version History

**Examinations, Assessments and Results** — 9 submenu entries; role expression: `exams`.
- Examination Programs
- Examination Timetable
- Question Bank
- Online Tests and Quizzes
- Marks Entry
- Grades and Grading System
- Results and Result Approval
- Report Cards
- Examination Reports

**Class Tests** — 11 submenu entries; role expression: `exams`.
- Class Test Dashboard
- Create Class Tests
- Test Schedule
- Test Questions
- Online Tests
- Written Tests
- Marks Entry
- Test Results
- Student-wise Test History
- Performance Analysis
- Test Reports

### 08. Finance, Fees, Payments & Accounting
Source groups: `Fees Management` (`fees`), `Account Reversal & Adjustments` (`receivables`), `Payments and Collections` (`payments`), `Receipts` (`receipts`), `Accounting & Finance` (`accounts-finance`), `Financial Reconciliation and Audit` (`reconciliation`)

**Fees Management** — 16 submenu entries; role expression: `finance.concat(['student','parent'])`.
- Fees Dashboard
- Fee Categories
- Fee Structure
- Student Fee Assignment
- Fee Invoices
- Payment Collection
- Partial Payments
- Online Payments
- Discounts
- Scholarships
- Outstanding Dues
- Fee Refunds
- Fee Receipts
- Class-wise Collection Reports
- Section-wise Collection Reports
- Overall Collection Reports

**Account Reversal & Adjustments** — 12 submenu entries; role expression: `finance`.
- Receivables Dashboard
- Total Outstanding
- Student-wise Receivables
- Invoice-wise Receivables
- Overdue Accounts
- Partial Payment Balances
- Ageing Analysis
- Collection Follow-ups
- Outstanding History
- Receivable Reconciliation
- Collection Forecasts
- Receivables Reports

**Payments and Collections** — 12 submenu entries; role expression: `finance`.
- Payments Dashboard
- Payment Collection
- Cash Payments
- Bank Payments
- Online Payment Records
- Partial Payments
- Payment Verification
- Payment Reconciliation
- Failed and Pending Payments
- Refund Processing
- Payment History
- Collection Reports

**Receipts** — 10 submenu entries; role expression: `finance`.
- Receipt Dashboard
- Generate Receipt
- Receipt Templates
- Receipt Numbering
- Fee Receipts
- Payment Receipts
- Bulk Receipt Generation
- Receipt Verification
- Receipt Reprinting
- Receipt History

**Accounting & Finance** — 12 submenu entries; role expression: `finance`.
- Accounts Dashboard
- Chart of Accounts
- Income
- Expenses
- Transactions
- Vouchers
- Cash Book
- Bank Book
- General Ledger
- Account Reconciliation
- Financial Statements
- Financial Reports

**Financial Reconciliation and Audit** — 13 submenu entries; role expression: `finance`.
- Reconciliation Dashboard
- Financial Reconciliation
- Bank Reconciliation
- Cash Reconciliation
- Fee Collection Reconciliation
- Payment Reconciliation
- Transaction Verification
- User Activity Logs
- Access History
- Change History
- Administrative Audit
- Audit Logs
- Audit Reports

### 09. Communication, Events & Helpdesk
Source groups: `Communication and WhatsApp` (`communication`)

**Communication and WhatsApp** — 29 submenu entries; role expression: `all`.
- Communication Dashboard
- Reception & Enquiries
- Parent Communication
- Internal Messages
- Individual Messages
- Class-wise Messaging
- Bulk Messages
- WhatsApp Integration
- Message Templates
- Email Notifications
- Circulars & Notices
- Events & Activities
- Assignment Notifications
- Employee Notifications
- Internet Calling
- Complaints & Helpdesk
- Delivery History
- Communication Logs
- Notification Centre
- Communication Reports
- Sports & Extracurricular Activities
- Sports & Clubs
- Teams & Members
- Coaches & Supervisors
- Activity Schedules
- Participation Records
- Competitions & Results
- Achievements
- Activity Reports

### 10. Library & Learning Resources
Source groups: `Digital Library` (`library`)

**Digital Library** — 13 submenu entries; role expression: `family`.
- Library Dashboard
- Book Catalogue
- Book Categories
- Book Management
- Book Registration
- Digital Library
- Learning Materials
- Resource Downloads
- Book Issue and Returns
- Reading Records
- Reading Cards
- Student Reading History
- Library Reports

### 11. Certificates & Documentation
Source groups: `Certificates and Documentation` (`certificates`)

**Certificates and Documentation** — 18 submenu entries; role expression: `management.concat(['teacher','student','parent'])`.
- Certificate Dashboard
- Editable Document Templates
- Certificate Templates
- ID Card Designer
- Character Certificate
- Enrollment Certificate
- Bonafide Certificate
- Leaving Certificate
- Achievement Certificate
- Experience Certificate
- Bulk Certificate Generation
- Certificate Verification
- Document Records
- Letters & Applications
- Form Builder
- Form Submissions
- Document Verification
- Certificate History

### 12. Campus Operations, Transport & Facilities
Source groups: `Transport Management` (`transport`), `Inventory Management` (`inventory`), `Room & Facility Management` (`facilities`), `Visitor Management` (`visitors`)

**Transport Management** — 12 submenu entries; role expression: `management.concat(['teacher','student','parent','accountant'])`.
- Transport Dashboard
- Vehicle Management
- Drivers Management
- Transport Routes
- Route Stops
- Student Transport Allocation
- Transport Assignments
- Transport Fees
- Transport Attendance
- Vehicle Maintenance
- Transport History
- Transport Reports

**Inventory Management** — 27 submenu entries; role expression: `management.concat(['accountant'])`.
- Inventory Dashboard
- Item Categories
- Item Catalogue
- Items Management
- Supplier Directory
- Suppliers
- Purchase Requests
- Quotation Comparison
- Purchase Approvals
- Purchase Records
- Purchase Orders
- Goods Receipt
- Stock In
- Supplier Invoices
- Stock Allocation
- Stock Out
- Stock Adjustments
- Inventory History
- Stock Reports
- Cafeteria Dashboard
- Menu & Price List
- Daily Availability
- Meal Plans
- Sales Transactions
- Cafeteria Inventory
- Cafeteria Reports
- Procurement Reports

**Room & Facility Management** — 26 submenu entries; role expression: `management.concat(['teacher'])`.
- Facilities Dashboard
- Classroom Management
- Laboratories
- Library Rooms
- Room Allocation
- Room Availability
- Room Reservations
- Facility Maintenance
- Facility History
- Facilities Reports
- Hostel Dashboard
- Hostel Buildings
- Room & Bed Register
- Resident Allocation
- Room Transfers
- Check-in & Check-out
- Hostel Visitor Register
- Hostel Fees
- Accommodation Maintenance
- Occupancy Reports
- Asset Register
- Asset Assignment
- Asset Transfers
- Asset Warranty
- Asset Disposal
- Asset Reports

**Visitor Management** — 9 submenu entries; role expression: `management.concat(['teacher'])`.
- Visitor Dashboard
- Visitor Registration
- Visitor Information
- Visitor Approvals
- Visitor Passes
- Entry and Exit Records
- Visitor Notifications
- Visit History
- Visitor Reports

### 13. Reports & Analytics
Source groups: `Reports & Analytics` (`reports`)

**Reports & Analytics** — 16 submenu entries; role expression: `management.concat(['teacher','accountant','exam_officer'])`.
- Reports Dashboard
- Report Templates
- Form Templates
- Student Reports
- Employee Reports
- Attendance Reports
- Examination Reports
- Academic Reports
- Class Reports
- Fee Reports
- Payroll Reports
- Financial Reports
- Comparative Analytics
- Custom Report Builder
- Scheduled Reports
- Report History

### 14. Data Management, Backup & Integrations
Source groups: `Backup, Restore and Data Management` (`backup`)

**Backup, Restore and Data Management** — 15 submenu entries; role expression: `management`.
- Backup Dashboard
- Create Backup
- Scheduled Cloud Backups
- Backup History
- Data Validation
- Duplicate Detection
- Import Data
- Bulk Data Import
- Import History
- Export Data
- Export History
- Restore Data
- Data Recovery
- Data Integrity Reports
- Integration Status

## 3. Functional verification status

A menu item being present or resolving to a component is not proof that the promised task works. Every submenu must be assigned one of these statuses during implementation:

- **Verified workflow:** authenticated create/read/update/delete or archive/restore tested against the intended GIDC institution and role.
- **Dedicated workspace, not yet verified:** a purpose-built component exists; its complete lifecycle remains to be tested.
- **Configured data module, not yet verified:** form/table configuration exists; field validation, relationships, RLS and record lifecycle remain to be tested.
- **Linked route:** opens a related workspace; verify that the requested sub-view is actually supported and not silently redirected to a generic view.
- **Unavailable / dependency blocked:** the page must say exactly what is missing; it must not display a false Connected or Completed status.
- **External authorization required:** provider OAuth/app credentials and a real test transaction/delivery are required.

The repository's route resolver contains explicit unavailable route families (among them bulk student operations, employee performance, custom/scheduled reporting history, question-bank import/export/versioning, parts of curriculum and student progress, certificate templates/bulk features, reading records/cards, transport attendance, room/facility reports, visitor approvals/notifications/reports, timetable publishing/substitution/coverage, online payment execution, receipt operations, and WhatsApp/message delivery). These are implementation targets, not completed integrations. Each item must be checked against the current route resolver and actual component contract before marking it complete.

## 4. Common action standard for every submenu

For each data-owning page, expose actions appropriate to the record type and role:

- Create/add when the workflow permits it.
- View/detail and search/filter.
- Edit/update with validation.
- Archive/deactivate for records that should remain in institutional history.
- Restore for archived records where retention policy allows.
- Delete only when legally and relationally safe; use confirmation, explain irreversible effects, and block deletion of financial/academic records with dependent or posted transactions where required.
- Export/print only for authorized roles; log sensitive exports.
- Empty, loading, error, permission-denied and success states that reflect actual backend results.

Do not add a generic delete button to immutable audit events, posted ledger entries, published result history or other records that require reversal/correction workflows. Use reversal, void, superseding record or archival instead. A zero-row update/delete under RLS must never be presented as success.

## 5. Security and data boundaries

- GIDC has two college institution records. The canonical `GOVERNMENT ISLAMIA DEGREE COLLEGE` record has active owner, admin and student memberships, one public website setting, six teacher records and one announcement. The legacy `Islamia degree college` record has no memberships, website setting, teachers or announcements, but it does contain three generic institutional records. `CollegeWebsiteManager.tsx` currently allows both IDs. Preserve the legacy record and its data; tighten the GIDC website-manager guard to the canonical institution only after the code review confirms no required public content is stored under the legacy ID.
- Connected Supabase project `edusphere360-dev` is ACTIVE_HEALTHY. The current public schema exposes 166 tables, all reported with RLS enabled by the table listing. This does not prove that every table has correct policies or that role/tenant isolation is sound.
- Current security advisor findings (29 November 2026): one RLS-enabled table with no policy (`platform_setup_control`); one `SECURITY DEFINER` function executable by `anon` (`record_student_attendance_scan`); 45 `SECURITY DEFINER` functions executable by authenticated users; and leaked-password protection disabled. The attendance scan function checks for an active owner/admin/teacher membership, and the current Attendance workspace uses the protected register RPC instead; nevertheless, the anonymous grant needs a reviewed, migration-backed restriction. Do not blanket-revoke the 45 authenticated grants: review each function's own authorization checks and callers.
- Current performance advisor findings: 304 foreign keys without covering indexes, 26 RLS policies with auth-function init-plan warnings, 136 unused indexes, and 39 tables with multiple permissive policies. Treat these as a prioritized review list, not a reason to blindly add/drop indexes or merge policies.
- Do not replay old migrations blindly. The repository itself documents migration-lineage reconciliation as a prerequisite. No schema migration or database permission change has been applied during this audit.
- OpenAI and Gemini keys are user-confirmed as already stored by the user in Supabase. Do not request or overwrite these keys; verify function configuration without exposing secret values.
- Keep provider secrets server-side. Never put private keys in `VITE_*` variables or browser code.

## 6. External authorization checklist

These are the only provider authorizations currently identified as user-dependent. Core GIDC audit, menu restructuring, page repair and CRUD testing must continue without them.

| Provider | User authorization/setup required | What can proceed before authorization |
|---|---|---|
| Google | [Google Cloud Console](https://console.cloud.google.com/) → create/select a project; enable Google Classroom API (and only other required APIs); configure Google Auth Platform consent screen; create a Web application OAuth client; register the exact production callback URI; request least-privilege Classroom scopes; authorize the college Workspace account. Official scope guide: https://developers.google.com/workspace/classroom/guides/auth | Build non-connected UI, local configuration validation, and other website work. |
| Zoom | [Zoom App Marketplace](https://marketplace.zoom.us/) → Developer → Build App; select user-managed OAuth for a user-authorized college account (or Server-to-Server OAuth only if account-level automation is explicitly required); configure exact redirect URL/allow-list and webhook URL; add minimum meeting/user scopes; authorize the college account. Official docs: https://developers.zoom.us/docs/integrations/create/ | Meeting-management UI and non-provider workflows can be completed; live meeting creation/join verification waits. |
| WhatsApp | [Meta for Developers](https://developers.facebook.com/apps/) → create a Business app and add WhatsApp; connect the college Meta Business Portfolio, WhatsApp Business Account (WABA) and business phone; complete required business/phone verification; create a system-user token with `whatsapp_business_messaging` and `whatsapp_business_management`; configure HTTPS webhook verification and approved templates/opt-in. Official overview: https://developers.facebook.com/docs/whatsapp/cloud-api/overview | Internal notices, announcements, templates and delivery-log UI can be built; real WhatsApp delivery remains blocked. |
| Canva | [Canva Developers](https://www.canva.dev/docs/apps/) → create a public/private Connect app; configure OAuth 2.0 Authorization Code + PKCE, exact redirect URI and minimum scopes; authorize the Canva account. Official auth docs: https://www.canva.dev/docs/apps/rest-apis/authentication/ | Non-connected document/template management can proceed; live Canva import/export waits. |
| OpenAI / Gemini | No new authorization requested in this workstream; user states both API keys are already stored in Supabase. | Continue; verify safely without displaying secrets. |

**Current implementation boundary:** the existing integration workspace is a setup guide and displays Google, Zoom, WhatsApp and Canva as `Not connected`; it does not yet contain completed OAuth start/callback flows. Therefore, the links above are provider developer portals for app creation, not the final one-click authorization links. I will add the exact GIDC callback URI and one-click authorization action after the server-side callback/token storage workflow is implemented. Never ask the user to paste passwords, private keys or one-time codes into chat.

## 7. Release gates

1. Preserve the verified baseline of 25 visible main-menu groups / 362 visible submenu destinations; keep the 7 nested-only source groups and their 85 entries attached to the appropriate functional group.
2. Implement the 14-group navigation and preserve all 447 catalogue submenu labels and role rules.
3. Verify every route resolves to the intended page and sub-view.
4. Audit every page's data source, form fields, CRUD/archival behavior and relationships.
5. Verify RLS and institution isolation with actual authorized role accounts.
6. Run typecheck, project verifier, navigation/route-view audits, regression tests and responsive browser tests.
7. Deploy only the verified build to Cloudflare Pages project `gidcbadin`; verify `https://gidcbadin.pages.dev` after deployment.
8. Record provider-dependent features as pending until user authorization and successful provider-side test.

**No production deployment is claimed by this audit commit.**
