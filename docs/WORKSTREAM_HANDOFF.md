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
