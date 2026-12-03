# GIDC public website — acceptance and unresolved content

This document separates implemented code from content that still requires a verified institutional source or authorised college approval.

## Implemented in the review branch

- Dedicated public routes: Home, About, Academics, Admissions, Principal, Faculty, Departments, Campus, Facilities, Student Life, Events, News & Announcements, Gallery, E-magazine, Contact, Student Registration, Portal Login, and Privacy & Information Use.
- The page navigation groups secondary destinations under an accessible More menu and provides a mobile menu.
- Admissions and registration point to the official SECCAP service. They do not claim unverified deadlines or collect credentials in a fake form.
- The hero uses the approved entrance photograph from the current published gallery when no explicit hero image is selected.
- Public content reads are bounded by a 15-second timeout and expose a Retry action on failure.
- Route-specific document titles and description metadata are set.
- Website content saves use an authenticated database function. Private drafts are stored as snapshots and do not replace the last public website record. Publishing updates the public record and captures a version. Explicit unpublishing sets the public record private and creates a separate history version.
- The initial published website setting is retained as version 1. The owner/admin content editor can compare recent snapshots and restore a prior public version or private draft.
- Existing image and magazine PDF upload workflows remain in the editor.

## Verified existing content preserved

- College entrance photograph — campus and hero fallback.
- Four classroom photographs — Academics.
- Bookshelves photograph — Facilities.
- Outdoor assembly photograph — Student Life.
- Eight event photographs — Events, including teacher-guidance photograph number 5.
- Pakistan Navy recruitment/awareness poster — existing public announcement; verify its official destination before adding an outbound registration link.
- Unidentified office portrait remains excluded.
- The horizontal official logo asset is retained; no square-cropped substitute is used.

## Institutional content still required before full public acceptance

- **Principal:** provide the currently serving principal's approved name, designation, message, portrait and publication approval. No public principal profile is presently marked for publication in the live data.
- **Faculty:** add or approve verified staff profiles in the internal staff register, including designation, department, qualifications, biography and approved portrait. Public faculty and department counts are currently zero.
- **Departments:** verify official department names, department heads and programme mappings before publication. The department table currently has no GIDC department rows.
- **Academic programmes:** the official Sindh government college directory currently lists Science. Confirm current-session programme names, combinations, eligibility and admissions rules through the relevant current official notice.
- **Facilities:** the gallery verifies classroom, bookshelves and campus-entrance photographs, but a written facilities inventory (laboratories, library services, accessibility, student services, equipment) requires college approval.
- **History, mission and vision:** current website copy is general institutional copy. Replace or approve it against an official college history or governing document before presenting it as a formal institutional statement.
- **Contact:** verified college phone, email and full postal address have not been supplied in the website record.
- **Events:** the approved images are preserved, but actual event titles, dates, event reports and achievements require confirmed event records.
- **E-magazine:** no approved PDF issue or cover has been supplied.
- **Privacy:** the new page is explicitly a website information summary, not a legal privacy policy. Publish a complete institution-approved notice, retention terms, contact and applicable statutory references only after review.
- **Student registration:** the page directs applicants to the official admission route. A true student account can only be issued after a verified admission/student record exists; self-service registration is not enabled by this page.
- **Pakistan Navy poster:** confirm the event/recruitment external destination and whether the announcement should remain publicly visible or move to an archive.

## Remaining product work (not claimed complete)

The existing CollegeWebsiteManager is not yet a full block/page builder. The following capabilities still need implementation and testing before the complete PROMPT 3 acceptance can be signed:

- Page-specific records and CRUD for pages and section blocks; section reorder, duplication, add/delete, and draft preview using the real public renderer.
- Approval workflow with submit-for-approval, approve, reject and reviewer notes.
- Scheduled publication/unpublication, archive and restore actions, a timed scheduler/cron execution path, and review/approval workflow. Explicit unpublish is implemented; scheduled unpublish is not.
- Full content comparison view (field-level before/after values) and permanent version-retention policy; current editor shows changed field names and the most recent 30 versions.
- Media library with searchable/filterable records, categories, replacement and confirmed deletion; image crop and compression controls; safe garbage-collection for unreferenced storage objects.
- Public gallery lightbox and video preview; magazine embedded PDF viewer, publication download and issue archive.
- SEO/social metadata editor, structured data and per-page canonical URLs.
- Automated end-to-end checks for every public route across desktop, tablet and mobile, plus screenshot artifact review.
- Live production browser verification of the current site and of published-content refresh after deployment.

## Release gate

This change is for review only. Do not merge to main or deploy to https://gidcbadin.pages.dev until the feature-branch build, responsive screenshots, RLS/RPC checks, page-by-page browser tests, and institutional-content approvals have been reviewed.
