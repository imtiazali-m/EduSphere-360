# GIDC 360 Full Front-End Redesign Implementation Plan

> **For agentic workers:** Execute this plan task by task and verify each task before proceeding.

**Goal:** Deliver a coherent, responsive GIDC visual redesign in a Cloudflare Pages branch preview while leaving production and backend behavior unchanged.

**Architecture:** Preserve the current React/Vite components and apply one final shared stylesheet after the existing GIDC theme files. Extend the existing responsive Playwright regression to prove the centered authentication layout and light GIDC dashboard shell, then use the repository's preview workflow.

**Tech Stack:** React 19, TypeScript, Vite 7, Lucide React, CSS, Node.js 22, Playwright, GitHub Actions, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-11-gidc-full-ui-redesign-design.md`

## Global Constraints
- Production remains on `main`; use branch `gidc-redesign-preview-20261211`.
- Do not modify Supabase, authentication logic, business operations, integrations, existing records, or roles.
- Keep the college's existing official crest and approved photo assets.
- Preserve all existing public routes and role-aware menu destinations.
- Honor `prefers-reduced-motion` and keyboard-visible focus.
- Preview target is the existing Cloudflare Pages project `gidcbadin`.

## Review Focus
- Narrow and wide viewport layout, including no horizontal overflow — responsive Playwright suite.
- Centered login card after hiding the decorative legacy panel — authentication layout assertions.
- Sidebar, search and active menu styles in the role dashboard — computed-style fixture assertion.
- Focus and reduced-motion behavior — CSS media-rule assertions and browser inspection.
- Public-page imagery and official crest integrity — existing homepage and asset checks.

---

### Task 1: Add visual regression checks and enable a dedicated preview branch

**Files:**
- Modify: `scripts/test-responsive-public.mjs`
- Modify: `.github/workflows/gidcbadin-preview.yml`
- Create: this design and plan document.

**Interfaces:**
- Consumes: current public-page and role-based login Playwright checks.
- Produces: assertions for centered form-first login, GIDC cream dashboard navigation, and an isolated Cloudflare Pages preview deployment.

- [x] Add browser assertions for authentication panel visibility and card centering.
- [x] Add a dashboard palette computed-style assertion.
- [x] Permit only the dedicated review branch in the existing preview workflow.

### Task 2: Apply the final shared GIDC design layer

**Files:**
- Create: `src/styles/gidc-2026-ui-redesign.css`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: existing public page, authentication, dashboard and workspace class contracts.
- Produces: shared GIDC tokens and scoped public/auth/dashboard/workspace styling.

- [ ] Set the butter-cream / forest-green / gold token system and readable typography scale.
- [ ] Center auth screens and hide the old illustrative side panel.
- [ ] Restyle public navigation, hero, section rhythm, cards, buttons and gallery surfaces.
- [ ] Restyle the dashboard shell, sidebar, search, menu groups, workspace panels, forms and tables.
- [ ] Add responsive refinements, keyboard focus states and reduced-motion support.

### Task 3: Verify and publish the review preview

**Files:**
- No backend or production files.

- [ ] Run type-check, project verification, regression suites, build and responsive Playwright checks in GitHub Actions.
- [ ] Confirm Cloudflare branch deployment is successful.
- [ ] Open the published preview URL and verify homepage and login render without browser errors.
- [ ] Share the preview URL; do not merge or deploy to production.
