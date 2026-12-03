# Workstream 2 — Public Website, Welcome Page and Website Updater

**Branch:** redesign/public-experience  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Workstream 2 specialist; shared route and deployment integration remain with the Master Coordinator.

## Mission
Deliver the real GIDC Badin public website and working Website Updater on the existing Cloudflare Pages + Supabase production architecture. This is not a disconnected prototype.

## Owned paths
- src/components/CollegeHomePage.tsx
- src/components/NewLandingPage.tsx
- src/components/CollegeWebsiteManager.tsx
- src/components/PublicPages.tsx
- Public-only styles associated with those components
- Public images/assets under public/ only when approved and correctly sourced

## Shared-file restrictions
Do not independently edit src/App.tsx, src/main.tsx, AuthScreens.tsx, Dashboard.tsx, navigation catalogues, shared Supabase client or global design tokens. The active App route currently mounts CollegeHomePage; NewLandingPage.tsx is present but is not the active public entry. Propose the exact page switch to the coordinator rather than assuming the file is live.

## Required public pages
Preserve and test the current source-defined public sections: Home, About, Academics, Principal, Faculty, Departments, Campus & Facilities, Student Life, Events, News & Announcements, Gallery, E-magazine and Contact. Any added pages must have a route, content owner and working navigation.

## Current priority findings
- The active entry point renders CollegeHomePage, not NewLandingPage.
- CollegeHomePage and CollegeWebsiteManager duplicate two hard-coded GIDC institution IDs. Confirm the canonical college tenant and ensure public queries cannot select another tenant's content.
- The public site reads published website settings, public faculty profiles and public announcements from Supabase. Test real anonymous access and publishing.
- The custom approved-photo ZIP importer has no dedicated regression suite; test compressed/stored images, nested directories, invalid/password ZIPs, size limits, duplicate files and Storage upload.
- The current home page must use actual approved GIDC photos. Do not generate or substitute a fictional campus building, staff member or event image.
- Preserve the approved image category mapping and the teacher-guidance event photo under Events.

## Required tests
- All public pages at desktop, tablet and mobile sizes; keyboard navigation, contrast, focus, loading, empty and error states.
- Public data visibility only for published GIDC content.
- Website Updater create/edit/delete, upload, preview, save draft and publish/unpublish workflows.
- Gallery, news/announcements, faculty/principal profiles, magazine PDF and approved image import, with Storage access checks.
- Verify all image sources, contact details and official links before publication.

## Constraints
- Keep existing Cloudflare Pages production target gidcbadin; no preview-only or disconnected deployment.
- No invented college facts, people, photographs or contact information.
- Do not introduce paid services or paid asset libraries without approval.
- Do not change the production deployment workflow; request coordinator review.

## PR acceptance
Submit a PR to main with before/after screenshots, public route list, test viewport evidence, content/asset source notes, Storage/publishing results and the exact tested commit. Do not deploy this branch directly.



## Live public content findings added 2026-12-03
- PR #102's backend audit reports one public site-settings row and one public announcement visible to anonymous SQL role simulation, but zero public faculty profiles among six active GIDC staff. Publish only staff profiles explicitly approved by the college owner.
- The `gidc-public-media` Storage bucket is public and has no `file_size_limit` or `allowed_mime_types` configured. Coordinate WS1 to set defensible media limits/MIME types before relying on uploads.
- The two configured GIDC institution IDs map to `GOVERNMENT ISLAMIA DEGREE COLLEGE` and `Islamia degree college`; treat the latter as unresolved, not an assumed duplicate. Do not consolidate either tenant or move content until WS1 maps all records and owner confirms.
- Live Supabase ledger has applied website content version history, atomic-save and unpublish migrations, but matching SQL files are not yet present under current main version identifiers. Do not build on undocumented schema behavior; coordinate with WS1 to source the exact migration scripts.
- Anonymous SQL role simulation is not a substitute for the production public web/PostgREST smoke test.


## Active public implementation now tracked — 2026-12-03
[PR #108](https://github.com/imtiazali-m/EduSphere-360/pull/108) is the current public website/CMS implementation. It changes CollegeHomePage, CollegeWebsiteManager, public styles, responsive checks, package scripts, the production workflow and three website migrations. Its latest checked push build and three PR verification workflows passed, but it remains draft/unmerged.
- It adds 18 public routes, including Admissions, Student registration, Portal login and Privacy; official SECCAP link; accessible More navigation; hero fallback to approved entrance image; 15-second abort/retry for public data; route metadata; atomic website content saving; private drafts; unpublish; and 30-version restoration.
- Its acceptance file documents remaining content approvals (principal/faculty/department/programme/contact/events/magazine/privacy) and missing CMS capabilities (block/page builder, approvals, schedule, full media library, comparisons, archive etc.). Do not report full CMS completion.
- It changes `.github/workflows/cloudflare-pages-release.yml`; that path remains coordinator-controlled. Review that workflow change centrally before merge.
- Its three website migrations match already-applied live IDs; no replay. Coordinate all site/CMS work through PR #108 rather than duplicate changes here.