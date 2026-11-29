# EduSphere 360 — Complete Menu Inventory & Seven-Role Reorganization Proposal

**Prepared:** 29 November 2026  
**Repository:** `imtiazali-m/EduSphere-360`  
**Source baseline:** `40c33fb20f2fe427887b18dd28e27802de559675` (`main`)  
**Status:** Original inventory plus approved implementation specification. The Dashboard-plus-14 functional navigation implementation is now in draft [PR #97](https://github.com/imtiazali-m/EduSphere-360/pull/97) on branch `menu-reorganization-audit-20261129`; it is not merged or deployed. This document remains the exact original-main baseline and design record.

## 1. Executive summary

The current `main` source defines **25 top-level menu groups**, containing **362 submenu entries**, plus **7 nested catalogues** containing **85 additional entries**. That is **32 catalogue groups** and **447 submenu entries** in total. Dashboard is a direct landing page and has no submenu entries.

The source role filter currently produces these visible menus:

| Role | Visible menu groups (Dashboard included) | Visible submenu entries |
|---|---:|---:|
| Owner | 25 | 362 |
| Administrator | 25 | 362 |
| Teacher | 16 | 209 |
| Student | 12 | 135 |
| Parent / Guardian | 12 | 131 |
| Accountant | 13 | 141 |
| Examination Officer | 8 | 69 |

These counts describe what the current source menu filter makes visible. They do not certify that each destination's complete workflow has passed authenticated end-to-end testing.

### Approved target structure

The accepted target contains **Dashboard plus exactly 14 functional parent groups**:

1. Administration
2. Students & Admissions
3. People & HR
4. Academic Management
5. Attendance & Student Care
6. Examinations & Assessment
7. Finance & Payments
8. Communication & Engagement
9. Library & Learning Resources
10. Campus Operations
11. Certificates & Documents
12. Reports & Analytics
13. AI Assistant
14. Data Management & Integrations

The first implementation preserves all 447 source submenu IDs (25 original top-level catalogues and 7 nested catalogues) while placing each original destination under one of these functional parents and adding the new owner/admin-only Attendance Alerts board (448 target submenu destinations total). The source route keys are retained so a display rename or relocation does not alter its underlying route. The new role allow-lists are verified by CI against student/parent privacy, teacher duties, accountant-only finance controls and examination-officer privileges. A passing source test is not a live, authenticated end-to-end approval of every destination.

## 2. Original current menu — complete source inventory

### Dashboard (0 submenu entries)
- Direct dashboard page; dashboard widgets are role-specific.

### Administration (16 submenu entries)
1. Institute Profile
2. Campus and Branch Management
3. Organisational Structure
4. Department Directory
5. Designation Catalogue
6. Academic Structure & Sections
7. Institute Settings
8. Branding & Document Settings
9. Student Policies
10. Faculty Policies
11. User Access & Invitations
12. Role & Permission Management
13. Document Access
14. Approval Workflows
15. Security & Access History
16. Administrative Audit

### Academics (13 submenu entries)
1. Academic Sessions
2. Classes & Sections
3. Subjects
4. Curriculum
5. Lesson Plans
6. Timetable
7. Homework
8. Learning Materials
9. Online Learning
10. Live Online Classes
11. Classroom Activities
12. Academic Calendar
13. Learning Progress

### People Management & Human Resources (10 submenu entries)
1. Admissions & Enrollment
2. Students
3. Parents & Guardians
4. Teachers
5. Faculty & Staff
6. HR & Recruitment
7. Employee Contracts & Documents
8. Employee Performance
9. Payroll & Salary Records
10. Alumni

### Attendance (21 submenu entries)
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records

### Behaviour & Skills (12 submenu entries)
1. Behaviour Dashboard
2. Behaviour Records
3. Positive Behaviour
4. Disciplinary Incidents
5. Warnings
6. Rewards and Recognition
7. Student Skills
8. Co-curricular Activities
9. Competency Tracking
10. Student Progress History
11. Behaviour Analytics
12. Downloadable Behaviour Reports

### Question Bank and Question Papers (17 submenu entries)
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History

### Examinations, Assessments and Results (9 submenu entries)
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports

### Class Tests (11 submenu entries)
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports

### Digital Library (13 submenu entries)
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports

### Certificates and Documentation (18 submenu entries)
1. Certificate Dashboard
2. Editable Document Templates
3. Certificate Templates
4. ID Card Designer
5. Character Certificate
6. Enrollment Certificate
7. Bonafide Certificate
8. Leaving Certificate
9. Achievement Certificate
10. Experience Certificate
11. Bulk Certificate Generation
12. Certificate Verification
13. Document Records
14. Letters & Applications
15. Form Builder
16. Form Submissions
17. Document Verification
18. Certificate History

### Fees Management (16 submenu entries)
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports

### Account Reversal & Adjustments (12 submenu entries)
1. Receivables Dashboard
2. Total Outstanding
3. Student-wise Receivables
4. Invoice-wise Receivables
5. Overdue Accounts
6. Partial Payment Balances
7. Ageing Analysis
8. Collection Follow-ups
9. Outstanding History
10. Receivable Reconciliation
11. Collection Forecasts
12. Receivables Reports

### Payments and Collections (12 submenu entries)
1. Payments Dashboard
2. Payment Collection
3. Cash Payments
4. Bank Payments
5. Online Payment Records
6. Partial Payments
7. Payment Verification
8. Payment Reconciliation
9. Failed and Pending Payments
10. Refund Processing
11. Payment History
12. Collection Reports

### Receipts (10 submenu entries)
1. Receipt Dashboard
2. Generate Receipt
3. Receipt Templates
4. Receipt Numbering
5. Fee Receipts
6. Payment Receipts
7. Bulk Receipt Generation
8. Receipt Verification
9. Receipt Reprinting
10. Receipt History

### Accounting & Finance (12 submenu entries)
1. Accounts Dashboard
2. Chart of Accounts
3. Income
4. Expenses
5. Transactions
6. Vouchers
7. Cash Book
8. Bank Book
9. General Ledger
10. Account Reconciliation
11. Financial Statements
12. Financial Reports

### Financial Reconciliation and Audit (13 submenu entries)
1. Reconciliation Dashboard
2. Financial Reconciliation
3. Bank Reconciliation
4. Cash Reconciliation
5. Fee Collection Reconciliation
6. Payment Reconciliation
7. Transaction Verification
8. User Activity Logs
9. Access History
10. Change History
11. Administrative Audit
12. Audit Logs
13. Audit Reports

### Communication and WhatsApp (29 submenu entries)
1. Communication Dashboard
2. Reception & Enquiries
3. Parent Communication
4. Internal Messages
5. Individual Messages
6. Class-wise Messaging
7. Bulk Messages
8. WhatsApp Integration
9. Message Templates
10. Email Notifications
11. Circulars & Notices
12. Events & Activities
13. Assignment Notifications
14. Employee Notifications
15. Internet Calling
16. Complaints & Helpdesk
17. Delivery History
18. Communication Logs
19. Notification Centre
20. Communication Reports
21. Sports & Extracurricular Activities
22. Sports & Clubs
23. Teams & Members
24. Coaches & Supervisors
25. Activity Schedules
26. Participation Records
27. Competitions & Results
28. Achievements
29. Activity Reports

### Transport Management (12 submenu entries)
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports

### Inventory Management (27 submenu entries)
1. Inventory Dashboard
2. Item Categories
3. Item Catalogue
4. Items Management
5. Supplier Directory
6. Suppliers
7. Purchase Requests
8. Quotation Comparison
9. Purchase Approvals
10. Purchase Records
11. Purchase Orders
12. Goods Receipt
13. Stock In
14. Supplier Invoices
15. Stock Allocation
16. Stock Out
17. Stock Adjustments
18. Inventory History
19. Stock Reports
20. Cafeteria Dashboard
21. Menu & Price List
22. Daily Availability
23. Meal Plans
24. Sales Transactions
25. Cafeteria Inventory
26. Cafeteria Reports
27. Procurement Reports

### Room & Facility Management (26 submenu entries)
1. Facilities Dashboard
2. Classroom Management
3. Laboratories
4. Library Rooms
5. Room Allocation
6. Room Availability
7. Room Reservations
8. Facility Maintenance
9. Facility History
10. Facilities Reports
11. Hostel Dashboard
12. Hostel Buildings
13. Room & Bed Register
14. Resident Allocation
15. Room Transfers
16. Check-in & Check-out
17. Hostel Visitor Register
18. Hostel Fees
19. Accommodation Maintenance
20. Occupancy Reports
21. Asset Register
22. Asset Assignment
23. Asset Transfers
24. Asset Warranty
25. Asset Disposal
26. Asset Reports

### Visitor Management (9 submenu entries)
1. Visitor Dashboard
2. Visitor Registration
3. Visitor Information
4. Visitor Approvals
5. Visitor Passes
6. Entry and Exit Records
7. Visitor Notifications
8. Visit History
9. Visitor Reports

### Reports & Analytics (16 submenu entries)
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History

### AI Intelligence (13 submenu entries)
1. AI Assistant
2. AI Document Assistant
3. AI Question Generation
4. AI Timetable Suggestions
5. AI Learning Recommendations
6. Smart Reports
7. Student Analysis
8. Student Performance Prediction
9. Examination Analysis
10. Fee Collection Prediction
11. Academic Performance Insights
12. Attendance and Behaviour Insights
13. Institutional Intelligence

### Backup, Restore and Data Management (15 submenu entries)
1. Backup Dashboard
2. Create Backup
3. Scheduled Cloud Backups
4. Backup History
5. Data Validation
6. Duplicate Detection
7. Import Data
8. Bulk Data Import
9. Import History
10. Export Data
11. Export History
12. Restore Data
13. Data Recovery
14. Data Integrity Reports
15. Integration Status

## 3. Original nested catalogues — complete source inventory

### Administration → Institute Settings / System Administration — Institutional Systems and Configuration (15 entries)
**Current role visibility:** Owner, Administrator
1. Institution Configuration
2. Education System Configuration
3. Education Levels
4. Grade and Academic Level Configuration
5. Academic Settings
6. Institution Settings
7. Campus Settings
8. General System Settings
9. User Management
10. Invitations and Access
11. Role Management
12. User Permissions
13. Module Permissions
14. Approval Permissions
15. Security Configuration

### Academics → Academic Sessions — Academic Sessions (9 entries)
**Current role visibility:** Owner, Administrator
1. Create Academic Session
2. All Academic Sessions
3. Session Start and End Dates
4. Session Calendar
5. Active Session Management
6. Session-wise Student Records
7. Session-wise Examination Records
8. Session Reports
9. Session History

### Academics → Classes & Sections — Classes and Sections (10 entries)
**Current role visibility:** Owner, Administrator
1. Add Class
2. All Classes
3. Sections
4. Class Teachers
5. Class Allocation
6. Student Class Assignment
7. Class Capacity
8. Class History
9. Class Promotion History
10. Transfer History

### Academics → Subjects — Subjects (10 entries)
**Current role visibility:** Owner, Administrator
1. Add Subject
2. All Subjects
3. Subject Categories
4. Subject Combinations
5. Subject Allocation
6. Class-wise Subjects
7. Teacher Assignment
8. Subject Syllabus
9. Subject Performance
10. Subject-wise Reports

### Academics → Curriculum — Curriculum and Learning Resources (13 entries)
**Current role visibility:** Owner, Administrator, Teacher, Student, Parent / Guardian
1. Curriculum Dashboard
2. Curriculum Map
3. Syllabus Management
4. Subject-wise Curriculum
5. Chapter-wise Learning Resources
6. Learning Outcomes
7. Teaching Resources
8. Learning Materials
9. Resource Downloads
10. Lesson Plans
11. Curriculum Coverage
12. Learning Progress Tracking
13. Curriculum Reports

### Academics → Timetable — Timetable (13 entries)
**Current role visibility:** Owner, Administrator, Teacher, Examination Officer, Student, Parent / Guardian
1. Timetable Dashboard
2. Master Timetable
3. Teacher Availability
4. Class Timetable
5. Teacher Timetable
6. Room Timetable
7. Period Timetable
8. Timetable Conflicts
9. Substitution Management
10. Timetable Publishing
11. Timetable History
12. Class Coverage
13. Engaged Classes

### Academics → Teaching & Assignments — Teaching, Homework and Assignments (15 entries)
**Current role visibility:** Owner, Administrator, Teacher, Student, Parent / Guardian
1. Teaching Dashboard
2. Lesson Plans
3. Create Assignment
4. Assignment Design and Management
5. Homework
6. Homework Calendar
7. Teaching Materials
8. Downloadable Attachments
9. Student Submissions
10. Teacher Review
11. Marks and Feedback
12. Pending Assignments
13. Pending Reviews
14. Assignment History
15. Assignment Reports

## 4. Current menu actually visible to each of the seven roles

The lists below reproduce the current `roleNavigationGroups` logic and `roleItemAllow` filters from `main`. Dashboard is a direct page with no child entries. Owner and Administrator currently have the same menu visibility; access-control differences must be enforced by permissions, not just by labels.

### Owner — 25 groups / 362 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Administration
1. Institute Profile
2. Campus and Branch Management
3. Organisational Structure
4. Department Directory
5. Designation Catalogue
6. Academic Structure & Sections
7. Institute Settings
8. Branding & Document Settings
9. Student Policies
10. Faculty Policies
11. User Access & Invitations
12. Role & Permission Management
13. Document Access
14. Approval Workflows
15. Security & Access History
16. Administrative Audit
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Subjects
4. Curriculum
5. Lesson Plans
6. Timetable
7. Homework
8. Learning Materials
9. Online Learning
10. Live Online Classes
11. Classroom Activities
12. Academic Calendar
13. Learning Progress
#### People Management & Human Resources
1. Admissions & Enrollment
2. Students
3. Parents & Guardians
4. Teachers
5. Faculty & Staff
6. HR & Recruitment
7. Employee Contracts & Documents
8. Employee Performance
9. Payroll & Salary Records
10. Alumni
#### Attendance
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records
#### Behaviour & Skills
1. Behaviour Dashboard
2. Behaviour Records
3. Positive Behaviour
4. Disciplinary Incidents
5. Warnings
6. Rewards and Recognition
7. Student Skills
8. Co-curricular Activities
9. Competency Tracking
10. Student Progress History
11. Behaviour Analytics
12. Downloadable Behaviour Reports
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Digital Library
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports
#### Certificates and Documentation
1. Certificate Dashboard
2. Editable Document Templates
3. Certificate Templates
4. ID Card Designer
5. Character Certificate
6. Enrollment Certificate
7. Bonafide Certificate
8. Leaving Certificate
9. Achievement Certificate
10. Experience Certificate
11. Bulk Certificate Generation
12. Certificate Verification
13. Document Records
14. Letters & Applications
15. Form Builder
16. Form Submissions
17. Document Verification
18. Certificate History
#### Fees Management
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports
#### Account Reversal & Adjustments
1. Receivables Dashboard
2. Total Outstanding
3. Student-wise Receivables
4. Invoice-wise Receivables
5. Overdue Accounts
6. Partial Payment Balances
7. Ageing Analysis
8. Collection Follow-ups
9. Outstanding History
10. Receivable Reconciliation
11. Collection Forecasts
12. Receivables Reports
#### Payments and Collections
1. Payments Dashboard
2. Payment Collection
3. Cash Payments
4. Bank Payments
5. Online Payment Records
6. Partial Payments
7. Payment Verification
8. Payment Reconciliation
9. Failed and Pending Payments
10. Refund Processing
11. Payment History
12. Collection Reports
#### Receipts
1. Receipt Dashboard
2. Generate Receipt
3. Receipt Templates
4. Receipt Numbering
5. Fee Receipts
6. Payment Receipts
7. Bulk Receipt Generation
8. Receipt Verification
9. Receipt Reprinting
10. Receipt History
#### Accounting & Finance
1. Accounts Dashboard
2. Chart of Accounts
3. Income
4. Expenses
5. Transactions
6. Vouchers
7. Cash Book
8. Bank Book
9. General Ledger
10. Account Reconciliation
11. Financial Statements
12. Financial Reports
#### Financial Reconciliation and Audit
1. Reconciliation Dashboard
2. Financial Reconciliation
3. Bank Reconciliation
4. Cash Reconciliation
5. Fee Collection Reconciliation
6. Payment Reconciliation
7. Transaction Verification
8. User Activity Logs
9. Access History
10. Change History
11. Administrative Audit
12. Audit Logs
13. Audit Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Reception & Enquiries
3. Parent Communication
4. Internal Messages
5. Individual Messages
6. Class-wise Messaging
7. Bulk Messages
8. WhatsApp Integration
9. Message Templates
10. Email Notifications
11. Circulars & Notices
12. Events & Activities
13. Assignment Notifications
14. Employee Notifications
15. Internet Calling
16. Complaints & Helpdesk
17. Delivery History
18. Communication Logs
19. Notification Centre
20. Communication Reports
21. Sports & Extracurricular Activities
22. Sports & Clubs
23. Teams & Members
24. Coaches & Supervisors
25. Activity Schedules
26. Participation Records
27. Competitions & Results
28. Achievements
29. Activity Reports
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports
#### Inventory Management
1. Inventory Dashboard
2. Item Categories
3. Item Catalogue
4. Items Management
5. Supplier Directory
6. Suppliers
7. Purchase Requests
8. Quotation Comparison
9. Purchase Approvals
10. Purchase Records
11. Purchase Orders
12. Goods Receipt
13. Stock In
14. Supplier Invoices
15. Stock Allocation
16. Stock Out
17. Stock Adjustments
18. Inventory History
19. Stock Reports
20. Cafeteria Dashboard
21. Menu & Price List
22. Daily Availability
23. Meal Plans
24. Sales Transactions
25. Cafeteria Inventory
26. Cafeteria Reports
27. Procurement Reports
#### Room & Facility Management
1. Facilities Dashboard
2. Classroom Management
3. Laboratories
4. Library Rooms
5. Room Allocation
6. Room Availability
7. Room Reservations
8. Facility Maintenance
9. Facility History
10. Facilities Reports
11. Hostel Dashboard
12. Hostel Buildings
13. Room & Bed Register
14. Resident Allocation
15. Room Transfers
16. Check-in & Check-out
17. Hostel Visitor Register
18. Hostel Fees
19. Accommodation Maintenance
20. Occupancy Reports
21. Asset Register
22. Asset Assignment
23. Asset Transfers
24. Asset Warranty
25. Asset Disposal
26. Asset Reports
#### Visitor Management
1. Visitor Dashboard
2. Visitor Registration
3. Visitor Information
4. Visitor Approvals
5. Visitor Passes
6. Entry and Exit Records
7. Visitor Notifications
8. Visit History
9. Visitor Reports
#### Reports & Analytics
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History
#### AI Intelligence
1. AI Assistant
2. AI Document Assistant
3. AI Question Generation
4. AI Timetable Suggestions
5. AI Learning Recommendations
6. Smart Reports
7. Student Analysis
8. Student Performance Prediction
9. Examination Analysis
10. Fee Collection Prediction
11. Academic Performance Insights
12. Attendance and Behaviour Insights
13. Institutional Intelligence
#### Backup, Restore and Data Management
1. Backup Dashboard
2. Create Backup
3. Scheduled Cloud Backups
4. Backup History
5. Data Validation
6. Duplicate Detection
7. Import Data
8. Bulk Data Import
9. Import History
10. Export Data
11. Export History
12. Restore Data
13. Data Recovery
14. Data Integrity Reports
15. Integration Status

### Administrator — 25 groups / 362 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Administration
1. Institute Profile
2. Campus and Branch Management
3. Organisational Structure
4. Department Directory
5. Designation Catalogue
6. Academic Structure & Sections
7. Institute Settings
8. Branding & Document Settings
9. Student Policies
10. Faculty Policies
11. User Access & Invitations
12. Role & Permission Management
13. Document Access
14. Approval Workflows
15. Security & Access History
16. Administrative Audit
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Subjects
4. Curriculum
5. Lesson Plans
6. Timetable
7. Homework
8. Learning Materials
9. Online Learning
10. Live Online Classes
11. Classroom Activities
12. Academic Calendar
13. Learning Progress
#### People Management & Human Resources
1. Admissions & Enrollment
2. Students
3. Parents & Guardians
4. Teachers
5. Faculty & Staff
6. HR & Recruitment
7. Employee Contracts & Documents
8. Employee Performance
9. Payroll & Salary Records
10. Alumni
#### Attendance
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records
#### Behaviour & Skills
1. Behaviour Dashboard
2. Behaviour Records
3. Positive Behaviour
4. Disciplinary Incidents
5. Warnings
6. Rewards and Recognition
7. Student Skills
8. Co-curricular Activities
9. Competency Tracking
10. Student Progress History
11. Behaviour Analytics
12. Downloadable Behaviour Reports
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Digital Library
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports
#### Certificates and Documentation
1. Certificate Dashboard
2. Editable Document Templates
3. Certificate Templates
4. ID Card Designer
5. Character Certificate
6. Enrollment Certificate
7. Bonafide Certificate
8. Leaving Certificate
9. Achievement Certificate
10. Experience Certificate
11. Bulk Certificate Generation
12. Certificate Verification
13. Document Records
14. Letters & Applications
15. Form Builder
16. Form Submissions
17. Document Verification
18. Certificate History
#### Fees Management
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports
#### Account Reversal & Adjustments
1. Receivables Dashboard
2. Total Outstanding
3. Student-wise Receivables
4. Invoice-wise Receivables
5. Overdue Accounts
6. Partial Payment Balances
7. Ageing Analysis
8. Collection Follow-ups
9. Outstanding History
10. Receivable Reconciliation
11. Collection Forecasts
12. Receivables Reports
#### Payments and Collections
1. Payments Dashboard
2. Payment Collection
3. Cash Payments
4. Bank Payments
5. Online Payment Records
6. Partial Payments
7. Payment Verification
8. Payment Reconciliation
9. Failed and Pending Payments
10. Refund Processing
11. Payment History
12. Collection Reports
#### Receipts
1. Receipt Dashboard
2. Generate Receipt
3. Receipt Templates
4. Receipt Numbering
5. Fee Receipts
6. Payment Receipts
7. Bulk Receipt Generation
8. Receipt Verification
9. Receipt Reprinting
10. Receipt History
#### Accounting & Finance
1. Accounts Dashboard
2. Chart of Accounts
3. Income
4. Expenses
5. Transactions
6. Vouchers
7. Cash Book
8. Bank Book
9. General Ledger
10. Account Reconciliation
11. Financial Statements
12. Financial Reports
#### Financial Reconciliation and Audit
1. Reconciliation Dashboard
2. Financial Reconciliation
3. Bank Reconciliation
4. Cash Reconciliation
5. Fee Collection Reconciliation
6. Payment Reconciliation
7. Transaction Verification
8. User Activity Logs
9. Access History
10. Change History
11. Administrative Audit
12. Audit Logs
13. Audit Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Reception & Enquiries
3. Parent Communication
4. Internal Messages
5. Individual Messages
6. Class-wise Messaging
7. Bulk Messages
8. WhatsApp Integration
9. Message Templates
10. Email Notifications
11. Circulars & Notices
12. Events & Activities
13. Assignment Notifications
14. Employee Notifications
15. Internet Calling
16. Complaints & Helpdesk
17. Delivery History
18. Communication Logs
19. Notification Centre
20. Communication Reports
21. Sports & Extracurricular Activities
22. Sports & Clubs
23. Teams & Members
24. Coaches & Supervisors
25. Activity Schedules
26. Participation Records
27. Competitions & Results
28. Achievements
29. Activity Reports
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports
#### Inventory Management
1. Inventory Dashboard
2. Item Categories
3. Item Catalogue
4. Items Management
5. Supplier Directory
6. Suppliers
7. Purchase Requests
8. Quotation Comparison
9. Purchase Approvals
10. Purchase Records
11. Purchase Orders
12. Goods Receipt
13. Stock In
14. Supplier Invoices
15. Stock Allocation
16. Stock Out
17. Stock Adjustments
18. Inventory History
19. Stock Reports
20. Cafeteria Dashboard
21. Menu & Price List
22. Daily Availability
23. Meal Plans
24. Sales Transactions
25. Cafeteria Inventory
26. Cafeteria Reports
27. Procurement Reports
#### Room & Facility Management
1. Facilities Dashboard
2. Classroom Management
3. Laboratories
4. Library Rooms
5. Room Allocation
6. Room Availability
7. Room Reservations
8. Facility Maintenance
9. Facility History
10. Facilities Reports
11. Hostel Dashboard
12. Hostel Buildings
13. Room & Bed Register
14. Resident Allocation
15. Room Transfers
16. Check-in & Check-out
17. Hostel Visitor Register
18. Hostel Fees
19. Accommodation Maintenance
20. Occupancy Reports
21. Asset Register
22. Asset Assignment
23. Asset Transfers
24. Asset Warranty
25. Asset Disposal
26. Asset Reports
#### Visitor Management
1. Visitor Dashboard
2. Visitor Registration
3. Visitor Information
4. Visitor Approvals
5. Visitor Passes
6. Entry and Exit Records
7. Visitor Notifications
8. Visit History
9. Visitor Reports
#### Reports & Analytics
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History
#### AI Intelligence
1. AI Assistant
2. AI Document Assistant
3. AI Question Generation
4. AI Timetable Suggestions
5. AI Learning Recommendations
6. Smart Reports
7. Student Analysis
8. Student Performance Prediction
9. Examination Analysis
10. Fee Collection Prediction
11. Academic Performance Insights
12. Attendance and Behaviour Insights
13. Institutional Intelligence
#### Backup, Restore and Data Management
1. Backup Dashboard
2. Create Backup
3. Scheduled Cloud Backups
4. Backup History
5. Data Validation
6. Duplicate Detection
7. Import Data
8. Bulk Data Import
9. Import History
10. Export Data
11. Export History
12. Restore Data
13. Data Recovery
14. Data Integrity Reports
15. Integration Status

### Teacher — 16 groups / 209 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Timetable
4. Online Learning
5. Academic Calendar
6. Learning Progress
#### People Management & Human Resources
1. Students
2. Teachers
3. Employee Contracts & Documents
4. Employee Performance
5. Payroll & Salary Records
#### Attendance
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records
#### Behaviour & Skills
1. Behaviour Dashboard
2. Behaviour Records
3. Positive Behaviour
4. Disciplinary Incidents
5. Warnings
6. Rewards and Recognition
7. Student Skills
8. Co-curricular Activities
9. Competency Tracking
10. Student Progress History
11. Behaviour Analytics
12. Downloadable Behaviour Reports
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Digital Library
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports
#### Certificates and Documentation
1. Certificate Dashboard
2. Editable Document Templates
3. Certificate Templates
4. ID Card Designer
5. Character Certificate
6. Enrollment Certificate
7. Bonafide Certificate
8. Leaving Certificate
9. Achievement Certificate
10. Experience Certificate
11. Certificate Verification
12. Document Records
13. Letters & Applications
14. Form Builder
15. Form Submissions
16. Document Verification
17. Certificate History
#### Communication and WhatsApp
1. Communication Dashboard
2. Parent Communication
3. Internal Messages
4. Individual Messages
5. Class-wise Messaging
6. Email Notifications
7. Circulars & Notices
8. Events & Activities
9. Assignment Notifications
10. Employee Notifications
11. Complaints & Helpdesk
12. Delivery History
13. Communication Logs
14. Notification Centre
15. Communication Reports
16. Sports & Extracurricular Activities
17. Sports & Clubs
18. Teams & Members
19. Coaches & Supervisors
20. Activity Schedules
21. Participation Records
22. Competitions & Results
23. Achievements
24. Activity Reports
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports
#### Room & Facility Management
1. Facilities Dashboard
2. Classroom Management
3. Laboratories
4. Library Rooms
5. Room Allocation
6. Room Availability
7. Room Reservations
8. Facility Maintenance
9. Facility History
10. Facilities Reports
11. Hostel Dashboard
12. Hostel Buildings
13. Room & Bed Register
14. Resident Allocation
15. Room Transfers
16. Check-in & Check-out
17. Hostel Visitor Register
18. Hostel Fees
19. Accommodation Maintenance
20. Occupancy Reports
21. Asset Register
22. Asset Assignment
23. Asset Transfers
24. Asset Warranty
25. Asset Disposal
26. Asset Reports
#### Visitor Management
1. Visitor Dashboard
2. Visitor Registration
3. Visitor Information
4. Visitor Approvals
5. Visitor Passes
6. Entry and Exit Records
7. Visitor Notifications
8. Visit History
9. Visitor Reports
#### Reports & Analytics
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History
#### AI Intelligence
1. AI Assistant
2. AI Document Assistant
3. AI Question Generation
4. AI Timetable Suggestions
5. AI Learning Recommendations
6. Smart Reports
7. Student Analysis
8. Student Performance Prediction
9. Examination Analysis
10. Academic Performance Insights
11. Attendance and Behaviour Insights

### Student — 12 groups / 135 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Subjects
4. Curriculum
5. Lesson Plans
6. Timetable
7. Homework
8. Learning Materials
9. Online Learning
10. Classroom Activities
11. Academic Calendar
12. Learning Progress
#### People Management & Human Resources
1. Students
#### Attendance
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Digital Library
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports
#### Certificates and Documentation
1. Certificate Dashboard
2. Character Certificate
3. Enrollment Certificate
4. Bonafide Certificate
5. Leaving Certificate
6. Achievement Certificate
7. Certificate Verification
8. Document Records
9. Form Submissions
10. Document Verification
11. Certificate History
#### Fees Management
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Circulars & Notices
3. Events & Activities
4. Assignment Notifications
5. Complaints & Helpdesk
6. Notification Centre
7. Sports & Extracurricular Activities
8. Sports & Clubs
9. Activity Schedules
10. Participation Records
11. Competitions & Results
12. Achievements
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports

### Parent / Guardian — 12 groups / 131 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Timetable
4. Online Learning
5. Academic Calendar
6. Learning Progress
#### People Management & Human Resources
1. Students
2. Parents & Guardians
#### Attendance
1. Student Attendance
2. Teacher Attendance
3. Staff Attendance
4. Automatic Attendance
5. QR / Barcode Check-in
6. Biometric Verification
7. Student Attendance Cards
8. Teacher Attendance Cards
9. Staff Attendance Cards
10. Attendance History
11. Leave Applications
12. Leave Review & Approvals
13. Leave Balances
14. Leave Reports
15. Attendance Reports
16. Student Attendance Reports
17. Teacher Attendance Reports
18. Staff Attendance Reports
19. Student Discipline
20. Student Counselling & Wellbeing
21. Health & Emergency Records
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Digital Library
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Management
5. Book Registration
6. Digital Library
7. Learning Materials
8. Resource Downloads
9. Book Issue and Returns
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports
#### Certificates and Documentation
1. Certificate Dashboard
2. Character Certificate
3. Enrollment Certificate
4. Bonafide Certificate
5. Leaving Certificate
6. Achievement Certificate
7. Certificate Verification
8. Document Records
9. Form Submissions
10. Document Verification
11. Certificate History
#### Fees Management
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Parent Communication
3. Circulars & Notices
4. Events & Activities
5. Assignment Notifications
6. Complaints & Helpdesk
7. Notification Centre
8. Sports & Extracurricular Activities
9. Sports & Clubs
10. Activity Schedules
11. Participation Records
12. Competitions & Results
13. Achievements
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports

### Accountant — 13 groups / 141 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### People Management & Human Resources
1. Payroll & Salary Records
#### Fees Management
1. Fees Dashboard
2. Fee Categories
3. Fee Structure
4. Student Fee Assignment
5. Fee Invoices
6. Payment Collection
7. Partial Payments
8. Online Payments
9. Discounts
10. Scholarships
11. Outstanding Dues
12. Fee Refunds
13. Fee Receipts
14. Class-wise Collection Reports
15. Section-wise Collection Reports
16. Overall Collection Reports
#### Account Reversal & Adjustments
1. Receivables Dashboard
2. Total Outstanding
3. Student-wise Receivables
4. Invoice-wise Receivables
5. Overdue Accounts
6. Partial Payment Balances
7. Ageing Analysis
8. Collection Follow-ups
9. Outstanding History
10. Receivable Reconciliation
11. Collection Forecasts
12. Receivables Reports
#### Payments and Collections
1. Payments Dashboard
2. Payment Collection
3. Cash Payments
4. Bank Payments
5. Online Payment Records
6. Partial Payments
7. Payment Verification
8. Payment Reconciliation
9. Failed and Pending Payments
10. Refund Processing
11. Payment History
12. Collection Reports
#### Receipts
1. Receipt Dashboard
2. Generate Receipt
3. Receipt Templates
4. Receipt Numbering
5. Fee Receipts
6. Payment Receipts
7. Bulk Receipt Generation
8. Receipt Verification
9. Receipt Reprinting
10. Receipt History
#### Accounting & Finance
1. Accounts Dashboard
2. Chart of Accounts
3. Income
4. Expenses
5. Transactions
6. Vouchers
7. Cash Book
8. Bank Book
9. General Ledger
10. Account Reconciliation
11. Financial Statements
12. Financial Reports
#### Financial Reconciliation and Audit
1. Reconciliation Dashboard
2. Financial Reconciliation
3. Bank Reconciliation
4. Cash Reconciliation
5. Fee Collection Reconciliation
6. Payment Reconciliation
7. Transaction Verification
8. User Activity Logs
9. Access History
10. Change History
11. Administrative Audit
12. Audit Logs
13. Audit Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Circulars & Notices
3. Employee Notifications
4. Complaints & Helpdesk
5. Notification Centre
6. Communication Reports
#### Transport Management
1. Transport Dashboard
2. Vehicle Management
3. Drivers Management
4. Transport Routes
5. Route Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History
12. Transport Reports
#### Inventory Management
1. Inventory Dashboard
2. Item Categories
3. Item Catalogue
4. Items Management
5. Supplier Directory
6. Suppliers
7. Purchase Requests
8. Quotation Comparison
9. Purchase Approvals
10. Purchase Records
11. Purchase Orders
12. Goods Receipt
13. Stock In
14. Supplier Invoices
15. Stock Allocation
16. Stock Out
17. Stock Adjustments
18. Inventory History
19. Stock Reports
20. Cafeteria Dashboard
21. Menu & Price List
22. Daily Availability
23. Meal Plans
24. Sales Transactions
25. Cafeteria Inventory
26. Cafeteria Reports
27. Procurement Reports
#### Reports & Analytics
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History
#### AI Intelligence
1. AI Assistant
2. Smart Reports
3. Fee Collection Prediction
4. Institutional Intelligence

### Examination Officer — 8 groups / 69 submenu entries
#### Dashboard
- Direct dashboard page; no conventional submenu.
#### Academics
1. Academic Sessions
2. Classes & Sections
3. Timetable
4. Academic Calendar
5. Learning Progress
#### Question Bank and Question Papers
1. Question Bank Dashboard
2. Question Categories
3. Subject-wise Questions
4. Chapter-wise Questions
5. Multiple-Choice Questions
6. Short Questions
7. Long Questions
8. Difficulty Levels
9. Question Builder
10. Question Review
11. Question Paper Designer
12. Paper Templates
13. Marks Distribution
14. Random Question Selection
15. Question Bank Import and Export
16. Question Paper Download
17. Question Paper Version History
#### Examinations, Assessments and Results
1. Examination Programs
2. Examination Timetable
3. Question Bank
4. Online Tests and Quizzes
5. Marks Entry
6. Grades and Grading System
7. Results and Result Approval
8. Report Cards
9. Examination Reports
#### Class Tests
1. Class Test Dashboard
2. Create Class Tests
3. Test Schedule
4. Test Questions
5. Online Tests
6. Written Tests
7. Marks Entry
8. Test Results
9. Student-wise Test History
10. Performance Analysis
11. Test Reports
#### Communication and WhatsApp
1. Communication Dashboard
2. Circulars & Notices
3. Events & Activities
4. Notification Centre
#### Reports & Analytics
1. Reports Dashboard
2. Report Templates
3. Form Templates
4. Student Reports
5. Employee Reports
6. Attendance Reports
7. Examination Reports
8. Academic Reports
9. Class Reports
10. Fee Reports
11. Payroll Reports
12. Financial Reports
13. Comparative Analytics
14. Custom Report Builder
15. Scheduled Reports
16. Report History
#### AI Intelligence
1. AI Assistant
2. AI Question Generation
3. Smart Reports
4. Student Performance Prediction
5. Examination Analysis
6. Academic Performance Insights
7. Institutional Intelligence

## 5. Reorganization proposal — clean, consistent top-level navigation

Recommendation: replace the current 25 top-level operational groups with **14 functional groups plus Dashboard**. Keep every existing workflow and data module; move it under one clear owner, remove duplicate destinations, and retain stable internal route IDs so links do not break. This is a presentation and access-model redesign, not a deletion of existing features.

### Administration (18)
1. Institute Profile & Identity
2. Campus & Branches
3. Organisational Structure
4. Departments
5. Designations
6. Institution Configuration
7. Education System & Levels
8. Institution Settings
9. Branding & Document Settings
10. Student Policies
11. Faculty & Staff Policies
12. User Accounts & Invitations
13. Roles & Permissions
14. Module Permissions
15. Document Access
16. Approval Workflows
17. Security & Access History
18. Administrative Audit

### Students & Admissions (16)
1. Admissions Dashboard
2. Admission Enquiries
3. New Admission
4. Admission Applications
5. Student Directory
6. Student Profiles
7. Guardian & Family Records
8. Enrollment & Class Placement
9. Class & Section Assignment
10. Student ID Cards
11. Student Documents
12. Student History
13. Promotion & Transfers
14. Alumni Records
15. Student Data Export
16. Bulk Student Operations

### People & HR (18)
1. Staff Dashboard
2. Employee Directory
3. Add Employee
4. Faculty Profiles
5. Non-Teaching Staff
6. Departments & Designations
7. Teaching Workload & Subject Allocation
8. Employee Qualifications
9. Contracts & Documents
10. Employee ID Cards
11. Employee History
12. Employee Attendance
13. Leave Applications & Approvals
14. Employee Performance & Appraisals
15. Payroll & Salary Records
16. HR & Recruitment
17. Job Postings & Candidates
18. Interviews

### Academic Management (33)
1. Academic Dashboard
2. Academic Sessions
3. Academic Terms & Calendar
4. Programs & Education Levels
5. Classes
6. Sections & Groups
7. Class Teachers
8. Student Class Placement
9. Subjects Catalogue
10. Subject Allocation
11. Curriculum Map
12. Syllabus Management
13. Subject-wise Curriculum
14. Chapter-wise Learning Resources
15. Learning Outcomes
16. Curriculum Coverage
17. Lesson Plans
18. Teaching Dashboard
19. Homework & Assignments
20. Assignment Submissions
21. Teacher Review & Feedback
22. Learning Materials
23. Online Learning
24. Live Online Classes
25. Master Timetable
26. Class Timetable
27. Teacher Timetable
28. Room Timetable
29. Timetable Conflicts
30. Timetable History
31. Classroom Activities
32. Learning Progress
33. Academic Reports

### Attendance & Student Care (21)
1. Attendance Dashboard
2. Student Attendance Register
3. Staff Attendance Register
4. Daily & Period-wise Attendance
5. QR / Barcode Check-in
6. Biometric Device Management
7. Attendance Device Events & Review
8. Attendance Corrections
9. Attendance History
10. Student Attendance Cards
11. Staff Attendance Cards
12. Leave Applications
13. Leave Review & Approvals
14. Leave Balances
15. Leave Reports
16. Attendance Reports
17. Student Discipline & Incidents
18. Positive Behaviour & Recognition
19. Student Skills & Competencies
20. Student Counselling & Wellbeing
21. Health & Emergency Records

### Examinations & Assessment (21)
1. Examination Dashboard
2. Examination Programs
3. Examination Calendar & Timetable
4. Question Bank
5. Question Categories
6. Chapter & Topic Bank
7. Question Builder
8. Question Paper Designer
9. Paper Templates
10. Marks Distribution
11. Class Tests
12. Online Tests & Quizzes
13. Written Assessments
14. Marks Entry
15. Marks Verification
16. Grades & Grading System
17. Results & Approval
18. Report Cards
19. Result Sheets & Award Lists
20. Examination Reports
21. Assessment History

### Finance & Payments (32)
1. Finance Dashboard
2. Fee Categories
3. Fee Structures
4. Student Fee Assignment
5. Fee Invoices
6. Fee Collection
7. Partial Payments
8. Online Payment Gateway
9. Fee Discounts
10. Scholarships
11. Outstanding Dues
12. Receivables & Ageing
13. Collection Follow-ups
14. Fee Refunds
15. Payment Verification
16. Cash Payments
17. Bank Payments
18. Payment Reconciliation
19. Payment History
20. Generate Receipts
21. Receipt Templates & Numbering
22. Receipt Verification & Reprinting
23. Accounts & Chart of Accounts
24. Income & Expenses
25. Transactions & Vouchers
26. Cash Book & Bank Book
27. General Ledger
28. Financial Statements
29. Financial Reconciliation
30. Financial Audit Trail
31. Payroll Payments
32. Finance Reports

### Communication & Engagement (26)
1. Communication Dashboard
2. Reception & Enquiries
3. Announcements & Circulars
4. Events & Activities
5. Parent Communication
6. Internal Messages
7. Individual Messages
8. Class-wise Messaging
9. Bulk Messages
10. WhatsApp Integration
11. Email Notifications
12. Message Templates
13. Delivery History
14. Communication Logs
15. Notification Centre
16. Complaints & Helpdesk
17. Helpdesk History
18. Sports & Extracurricular Activities
19. Sports & Clubs
20. Teams & Members
21. Coaches & Supervisors
22. Activity Schedules
23. Participation Records
24. Competitions & Results
25. Achievements
26. Internet Calling

### Library & Learning Resources (13)
1. Library Dashboard
2. Book Catalogue
3. Book Categories
4. Book Registration
5. Book Management
6. Book Issue & Returns
7. Digital Library
8. Learning Materials
9. Resource Downloads
10. Reading Records
11. Reading Cards
12. Student Reading History
13. Library Reports

### Campus Operations (50)
1. Operations Dashboard
2. Transport Dashboard
3. Vehicle Management
4. Drivers Management
5. Transport Routes & Stops
6. Student Transport Allocation
7. Transport Assignments
8. Transport Fees
9. Transport Attendance
10. Vehicle Maintenance
11. Transport History & Reports
12. Facilities Dashboard
13. Classrooms & Laboratories
14. Library Rooms
15. Room Allocation & Availability
16. Room Reservations
17. Facility Maintenance
18. Facility History
19. Hostel Dashboard
20. Hostel Buildings
21. Room & Bed Register
22. Resident Allocation
23. Room Transfers
24. Check-in & Check-out
25. Hostel Visitor Register
26. Hostel Fees
27. Accommodation Maintenance
28. Occupancy Reports
29. Inventory Dashboard
30. Item Categories & Catalogue
31. Suppliers
32. Purchase Requests
33. Quotation Comparison
34. Purchase Approvals
35. Purchase Orders
36. Goods Receipt
37. Stock In & Stock Out
38. Stock Allocation & Adjustments
39. Inventory History & Reports
40. Cafeteria Menu & Pricing
41. Daily Availability & Meal Plans
42. Sales Transactions
43. Cafeteria Inventory & Reports
44. Visitor Register & Gate Passes
45. Visitor Approvals & History
46. Asset Register
47. Asset Assignment & Transfers
48. Asset Warranty & Disposal
49. Asset Maintenance & Reports
50. Procurement Reports

### Certificates & Documents (18)
1. Certificates Dashboard
2. Certificate Templates
3. Editable Document Templates
4. ID Card Designer
5. Character Certificates
6. Bonafide Certificates
7. Enrollment Certificates
8. Leaving Certificates
9. Achievement Certificates
10. Experience Certificates
11. Bulk Certificate Drafts
12. Certificate Verification
13. Certificate History
14. Document Register
15. Letters & Applications
16. Dynamic Form Builder
17. Form Submissions
18. Document Verification

### Reports & Analytics (23)
1. Reports Dashboard
2. Student Reports
3. Admissions Reports
4. Staff & HR Reports
5. Attendance Reports
6. Behaviour & Student Care Reports
7. Academic Reports
8. Examination Reports
9. Class Reports
10. Fee Reports
11. Receivables Reports
12. Payroll Reports
13. Financial Reports
14. Transport Reports
15. Inventory & Procurement Reports
16. Facilities & Hostel Reports
17. Visitor Reports
18. Report Templates
19. Form Templates
20. Custom Report Builder
21. Scheduled Reports
22. Report Execution History
23. Comparative Analytics

### AI Assistant (13)
1. AI Assistant
2. AI Document Assistant
3. AI Question Generation
4. AI Timetable Suggestions
5. AI Learning Recommendations
6. Student Analysis
7. Student Performance Prediction
8. Examination Analysis
9. Fee Collection Forecast
10. Academic Performance Insights
11. Attendance & Behaviour Insights
12. Institutional Intelligence
13. Smart Reports

### Data Management & Integrations (22)
1. Data Management Dashboard
2. Create Backup
3. Scheduled Cloud Backups
4. Backup History
5. Restore & Recovery
6. Data Validation & Integrity
7. Duplicate Detection
8. Import Data
9. Bulk Data Import
10. Import History
11. Export Data
12. Export History
13. Integration Centre
14. AI Provider Connections
15. WhatsApp & Email Connections
16. Google & Microsoft Connections
17. Zoom & Online-Class Connections
18. Canva & Media Connections
19. YouTube Connections
20. Biometric Device Connections
21. Payment Provider Connections
22. Integration Health & Logs

## 6. Proposed seven-role navigation

The role model below is the proposed user experience. Each role sees only the relevant items in the reorganised menu. Record visibility, create/update/delete rights and approval rights remain separate permission decisions.

### Owner
- **Dashboard** — institution-wide KPIs, approvals and alerts.
- **All 14 functional menus** — full institution scope, including configuration, governance, data management and integrations.
- **Owner-only actions inside Administration** — institution ownership, owner/admin appointment, sensitive access settings, irreversible deletion approval, backup restoration and integration secret governance.

### Administrator
- **Dashboard** — operational overview and pending approvals.
- **Administration** — profile, campuses, academic setup, policies, users, roles and routine governance; cannot transfer ownership or bypass owner-only security controls.
- **Students & Admissions** — applications, directory, profiles, enrollment, guardians, class placement, promotion, transfer and documents.
- **People & HR** — staff registration, faculty allocation, contracts, qualifications, attendance and permitted HR workflows.
- **Academic Management** — institution academic planning and delivery.
- **Attendance & Student Care** — registers, devices, corrections, leave, behaviour and care access.
- **Examinations & Assessment** — exam planning, question bank, tests, marks, approvals and results.
- **Finance & Payments** — finance administration subject to financial approval limits.
- **Communication & Engagement** — notices, messages, events, helpdesk and provider configuration only where authorised.
- **Library & Learning Resources** — catalogue, circulation and digital resources.
- **Campus Operations** — transport, facilities, hostel, inventory, procurement, cafeteria, visitors and assets.
- **Certificates & Documents; Reports & Analytics; AI Assistant; Data Management & Integrations** — institution scope, with restore and secret-management actions reserved to owner where appropriate.

### Teacher
- **Dashboard** — assigned classes, attendance due, assignments and academic notices.
- **Students & Admissions** — assigned student directory, permitted student profiles, guardian contacts and student progress; no admission approval or bulk export.
- **Academic Management** — assigned sessions, classes, subjects, lesson plans, homework, assignment submissions, feedback, teaching resources, timetable and online classes.
- **Attendance & Student Care** — attendance for assigned classes, own staff attendance, own leave, and care/discipline functions only where separately granted.
- **Examinations & Assessment** — prepare questions/tests, enter marks for assigned classes and view permitted results; no global exam administration or final approval by default.
- **Library & Learning Resources** — browse resources; circulation actions only if separately assigned as librarian.
- **Communication & Engagement** — class/parent messaging, notices, events and helpdesk; no provider secret management.
- **Certificates & Documents** — submit or generate permitted student/employee documents.
- **Reports & Analytics** — assigned-class, attendance and academic reports only.
- **AI Assistant** — teaching, lesson, question and student-progress assistance within assigned data scope.

### Student
- **Dashboard** — personal learning, attendance, due assignments, timetable and notices.
- **My Learning (Academic Management)** — my classes, subjects, timetable, lessons, homework, submissions, feedback, learning materials, online classes and progress.
- **My Attendance (Attendance & Student Care)** — own register, history and leave applications; no staff register, device or correction controls.
- **My Assessments (Examinations & Assessment)** — exam schedule, class tests, permitted quizzes, marks and published results; no question-bank administration, marks entry or result approval.
- **My Fees (Finance & Payments)** — own invoices, payment options, receipts and outstanding balance; no fee-structure setup, discount approval or institution financial reports.
- **Library & Learning Resources** — browse catalogue, digital resources and own issued/reading records; no catalogue administration.
- **My Certificates & Documents** — request, view and download own approved documents.
- **Communication & Engagement** — circulars, student messages, events, activities, complaints and notifications.
- **My Transport (Campus Operations)** — own route/allocation/history only when assigned.
- **My Profile & Account** — personal details and security settings permitted by policy.

### Parent / Guardian
- **Dashboard** — linked children, attendance, assignments, results, fees and notices.
- **My Children (Students & Admissions)** — linked child profiles, placement and permitted history; no institution-wide directory.
- **Child Learning (Academic Management)** — linked timetable, subjects, homework, submissions, feedback and progress.
- **Child Attendance (Attendance & Student Care)** — linked attendance and leave applications; no staff attendance or biometric settings.
- **Examinations & Assessment** — linked exam timetable and published report cards/results; no marks entry or exam administration.
- **Fees & Receipts (Finance & Payments)** — linked invoices, payment history, receipts and outstanding dues.
- **Library & Learning Resources** — catalogue and linked child borrowing/reading records.
- **Communication & Engagement** — parent communication, official notices, events, helpdesk and notifications.
- **Certificates & Documents** — linked child certificate requests and approved downloads.
- **Transport (Campus Operations)** — linked child route, allocation and transport charges/history.
- **My Profile & Family** — guardian profile and linked-child management where authorised.

### Accountant
- **Dashboard** — collections, outstanding receivables, payments, payroll and financial exceptions.
- **Finance & Payments** — fee setup when authorised, invoices, collections, partial payments, discounts/scholarships within limits, refunds, online payment reviews, cash/bank records and payment history.
- **Receivables** — student/invoice balances, ageing, collection follow-ups and reconciliation.
- **Receipts** — receipt issuance, numbering, verification, reprinting and history.
- **Accounting & Finance** — chart of accounts, income, expenses, journals, vouchers, cash/bank books and general ledger.
- **Financial Reconciliation & Audit** — financial transaction verification, bank/cash/payment reconciliation and financial audit trail; no HR/security audit access unless separately granted.
- **People & HR** — payroll and salary records/payments only as authorised; no general personnel file access.
- **Campus Operations** — supplier invoices, procurement costs and transport fee records only if assigned.
- **Reports & Analytics** — finance, fee, payroll and collection reports.
- **AI Assistant** — financial summaries and collection forecasting within finance permissions.
- **Communication & Engagement** — finance notices and notifications; no provider secrets or institution-wide message exports.

### Examination Officer
- **Dashboard** — exam calendar, pending marks, moderation and result-publication status.
- **Academic Management** — academic sessions, classes, sections, subjects and timetables as read-only or examination-scoped references.
- **Examinations & Assessment** — examination programmes, scheduling, rooms, invigilation when implemented, marks entry/review, grades, result processing, approvals if specifically assigned, report cards, award lists and examination history.
- **Question Bank and Papers** — questions, categories, chapters/topics, paper design, templates, marks distribution, import/export and version history.
- **Class Tests** — test creation, scheduling, question sets, marks and results for examination scope.
- **Students & Admissions** — read-only student/class lists needed for exam administration, not admissions or student-account management.
- **Reports & Analytics** — exam, class and academic performance reports.
- **Communication & Engagement** — exam notices, examination-group announcements and notifications.
- **AI Assistant** — question generation, exam analysis, grade trends and academic performance insights.

## 7. Administration submenu redesign in detail

1. **Institute Profile & Identity** — Institute Profile; Campus & Branches; Organisational Structure; Departments; Designations; Branding & Document Settings.
2. **Academic Configuration** — Institution Configuration; Education System & Levels; Academic Settings; Academic Sessions; Academic Terms; Academic Structure; Classes & Sections; Subjects. Day-to-day class, subject, timetable and teaching workflows open from Academic Management, not duplicated in Administration.
3. **Institution Settings & Policies** — Institute Settings; Campus Settings; General System Settings; Student Policies; Faculty & Staff Policies; Document Settings.
4. **Users & Access** — User Management; User Access & Invitations; Role Management; Role & Permission Management; Module Permissions; User Permissions; Document Access.
5. **Approvals & Governance** — Approval Workflows; Approval Permissions; Administrative Audit; Security & Access History.

Administration must not contain duplicate links to the same working screen. Each entry has one canonical owner; other menus may offer contextual shortcuts to that canonical screen.

## 8. Naming, routing and safety rules

- Use short, consistent, action-oriented names: **Register**, **Create**, **Manage**, **Review**, **History**, **Reports** only where they describe a real function.
- Do not use generic placeholder pages or repeated irrelevant guidance cards.
- Preserve every existing record, table and working action. Menu changes must never delete data.
- Keep internal route IDs stable while changing visible labels. Build an explicit legacy-key-to-new-label map so renaming a submenu does not break deep links.
- Each submenu must have its own purpose, data source, role rules, fields, validations, save/update/delete/archive actions, export/print and feedback as appropriate.
- Distinguish **delete**, **archive**, **cancel**, **withdraw** and **void**. Financial transactions, published results, attendance registers and audit evidence require controlled correction/void workflows rather than unrestricted hard deletion.
- A hidden menu is not security. Enforce tenant scope and role/action permissions in Supabase RLS, RPCs and Edge Functions, then verify negative access tests.
- Teachers see assigned classes; students see their own records; parents see only linked children; accountants see permitted finance records; examination officers see examination scope.
- Provider integrations must show Connected only after real credential validation and a successful provider test.

## 9. Implementation plan

1. Freeze this baseline and export the complete old→new route/key map.
2. Create a navigation presentation layer that groups existing stable workspace keys under the proposed 14 categories; do not change data tables or record identifiers.
3. Define one authoritative role→menu→submenu→action permission matrix for all seven roles, including view/create/update/delete/archive/approve/export/print actions.
4. Rename and reorder all display labels while preserving canonical route IDs and adding backward-compatible aliases.
5. Update Dashboard dispatch, route resolver, exact route audit, route-view audit, sidebar/mobile navigation and Quick Access.
6. Update Supabase RLS/RPC/Edge Function rules only where required, after migration history reconciliation and test-environment validation. Never blindly replay old migrations.
7. Test every submenu for create/read/update/delete-or-archive, validation, export/print and tenant isolation; test all seven roles with positive and negative tests.
8. Run clean CI build and desktop/tablet/mobile browser checks on a feature branch; produce screenshots and route reports.
9. Open a review PR; deploy to a non-production Pages preview first. Only after acceptance and production smoke test publish to the existing `gidcbadin` target.

## 10. Current branch/dependency cautions

- The latest `main` baseline is the 23 November commit above. The repository has open work branches/PRs for navigation workspaces, role-specific leave, the college redesign, receipt workflows and security/migration assurance.
- Draft PR #65 reports 1,061 role-aware route evaluations with 0 unavailable routes on its own branch, but also reports 432 lifecycle-pending destinations. It is not merged into `main`; its claims must be revalidated against the integration base before use.
- PRs #95 and #96 are open migration/security-assurance work. Their proposed migration and documentation must not be treated as applied production database changes.
- The redesign must integrate with existing route/workspace work rather than creating a parallel prototype or blindly merging dependent branches.

## 11. Acceptance criteria for completion

- One canonical menu structure and one role matrix, with no duplicate submenu destinations.
- Every visible destination opens its correct purpose-specific workspace.
- All seven roles pass authenticated positive and negative permission tests.
- Every editable record type has the correct update and delete/archive/cancel/void action.
- All CRUD and document operations persist to the correct institution scope.
- No dead links, generic placeholders, irrelevant top cards or misleading connected badges.
- Full test suite, clean production build, responsive browser checks, deployment smoke test and rollback reference are recorded.

---

**This is the audited current-source inventory and recommended target design. The proposed hierarchy is not yet applied to the live website.**
