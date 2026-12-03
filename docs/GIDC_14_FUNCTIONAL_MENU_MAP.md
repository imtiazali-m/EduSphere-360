# GIDC sidebar — 14 functional parent menus

This change replaces the former 25 top-level sidebar groups with 14 functional parent groups. Existing catalogue group keys, submenu labels, route resolution, role filtering and workspace dispatch remain in place underneath these parents. No submenu destination is intentionally removed by this navigation consolidation.

| # | Functional parent | Existing submenu groups retained |
|---:|---|---|
| 1 | Dashboard | Dashboard |
| 2 | Administration & Governance | Administration; Backup, Restore and Data Management |
| 3 | Admissions & People | People Management & Human Resources |
| 4 | Academics & Learning | Academics (the existing curriculum, timetable and teaching destinations remain nested inside their parent academic workspace) |
| 5 | Attendance & Student Wellbeing | Attendance; Behaviour & Skills |
| 6 | Examinations & Assessment | Question Bank and Question Papers; Examinations, Assessments and Results; Class Tests |
| 7 | Finance & Accounts | Fees Management; Account Reversal & Adjustments; Payments and Collections; Receipts; Accounting & Finance; Financial Reconciliation and Audit |
| 8 | Communication & Engagement | Communication and WhatsApp |
| 9 | Library & Learning Resources | Digital Library |
| 10 | Campus & Transport Operations | Transport Management; Room & Facility Management; Visitor Management |
| 11 | Inventory & Procurement | Inventory Management |
| 12 | Certificates & Documents | Certificates and Documentation |
| 13 | Reports & Analytics | Reports & Analytics |
| 14 | AI Intelligence | AI Intelligence |

## Navigation safeguards

- Each existing top-level catalogue key is assigned to exactly one functional parent.
- The route resolver still receives the original submenu group key and submenu label; existing destination URLs are not rewritten by this change.
- Role-specific filtering continues to run before rendering. A functional parent only appears when at least one of its permitted child groups is visible to the signed-in role.
- Search results and active-page highlighting continue to use the original submenu group key.
- Opening a destination from the sidebar or a nested workspace expands its containing functional parent. The compact sidebar must expand before showing a selected submenu.
- This is a navigation consolidation only. It does not certify every underlying page workflow, write action, database permission, production deployment or external integration.

## Deferred items

Google Classroom, Zoom, Canva and WhatsApp integrations are intentionally postponed until the non-integration GIDC work and core workflow verification are complete.
