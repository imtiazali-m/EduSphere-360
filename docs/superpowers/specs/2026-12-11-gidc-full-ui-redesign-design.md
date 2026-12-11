# GIDC 360 — Full Front-End Redesign

**Date:** 11 December 2026

## Intent
Create one coherent, distinctive visual identity for Government Islamia Degree College Badin across the public website and the authenticated college portal. The aim is to make the existing React application feel like one carefully art-directed institution rather than a collection of styles accumulated across separate phases.

## Goals
- Use the approved butter-cream, forest-green and gold identity consistently.
- Make headings, body text, navigation, fields, controls and data tables comfortably readable.
- Present the sign-in and account screens as calm, centered, form-first experiences.
- Give the dashboard a light academic navigation surface, clear role-aware hierarchy and consistent workspace chrome.
- Apply consistent icon sizing, stroke, alignment and contextual treatment without replacing the approved college crest.
- Use restrained entrance, focus, hover and scroll transitions, respecting reduced-motion preferences.
- Keep layouts responsive from small mobile screens to wide desktops.

## Non-goals
- No Supabase schema, records, authentication rules, role permissions, integrations, API, routing semantics or backend changes.
- No fabricated student, staff, financial or institutional data.
- No invented campus photography, logos or institutional history.
- No production-domain switch or deployment to the main branch.

## Approach
Use the existing React/Vite application and its current components. Add one final, shared CSS layer after the current GIDC identity styles so the public site, authentication screens and all existing role workspaces share a single final visual system. Preserve the current page components, menus and database wiring. Deploy this branch to the existing Cloudflare Pages project as a review-only branch preview.

## Visual direction
- Butter-cream canvas and warm white content surfaces.
- Forest-green primary actions, headings and navigation states.
- Gold reserved for emphasis, focus and selected states.
- Manrope/DM Sans typography with larger, more confident hierarchy.
- A light navigation rail with legible labels and purposefully framed Lucide icons.
- Restrained motion and strong keyboard focus visibility.
