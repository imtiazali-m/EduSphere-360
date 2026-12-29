# Workstream 5 — Automation, Media Studio, Analytics and Integrations

**Branch:** redesign/automation-integrations  
**Target PR base:** main  
**Shared baseline:** ea5b618f06dbc07e43fc2f5bc2be419d43bf84f7  
**Authority:** Workstream 5 specialist; data schema changes belong to WS1 and production release belongs to the Master Coordinator.

## Mission
Implement and verify real automated workflows, integration controls, notifications, analytics and media/AI features for GIDC. A visible button or saved key is not a connected integration.

## Owned frontend paths
- src/components/IntegrationManagementWorkspace.tsx
- src/components/AIAssistantWorkspace.tsx
- src/components/NativeCallingWorkspace.tsx
- src/components/OpenAIVoiceWorkspace.tsx
- src/components/NotificationCenter.tsx
- Associated feature-specific styles

## Owned Edge Function paths
- supabase/functions/ai-assistant/**
- supabase/functions/google-classroom-oauth/**
- supabase/functions/online-session-control/**
- supabase/functions/attendance-device-webhook/**
- supabase/functions/attendance-device-admin/**
- supabase/functions/_shared/device-signature.js
- Other provider-specific Edge Function code only after coordinator ownership review

## Shared-file and migration restrictions
Do not edit shared navigation, App.tsx, AuthContext, auth.ts or global theme contracts independently. Any schema/table/RPC/storage change must be raised to WS1 as a migration proposal before code depends on it.

## Starting integration state to verify
- OpenAI and Gemini keys have already been supplied to Supabase by the project owner; never ask for or display the secret values.
- Google OAuth Client ID/origin were configured; GIDC callback, secure token storage and actual Google Classroom course-list verification remain acceptance items.
- Zoom and Canva authorization are pending.
- WhatsApp Business is not enabled for this project currently; do not claim messages are being delivered or add a paid WhatsApp API without explicit authorization.
Recheck actual secrets/status only through safe existence checks and a real test handshake.

## Current priority findings
- Supabase reports eight active Edge Functions, but deployment status alone is not a provider acceptance result.
- Google OAuth code validates bearer identity and owner/admin membership, hashes one-time state and uses nonce/PKCE; complete the actual connect/list/refresh/disconnect test.
- Attendance webhook uses HMAC signing and a five-minute timestamp window; test replay, identity mismatch, inactive device, duplicate event and review approval.
- Review authenticated-executable SECURITY DEFINER functions with WS1.
- Integration status must distinguish Not configured, Authorization pending, Connected and Verified by a successful live test.

## Required tests
- AI: selected provider, model, quotas, provider failure, secret isolation and role scoping.
- Google: OAuth start/callback/state/nonce/PKCE, token vault, refresh, revoke/disconnect and course listing.
- Zoom/Canva: only claim Connected after owner-authorized OAuth and a successful provider API check.
- WhatsApp/SMS: leave disabled until the owner explicitly enables an approved delivery channel; test cost/consent/template constraints first.
- Attendance devices: signed payload, timestamp, replay, device mapping and manual review.
- Notifications: event source, recipient resolution, delivery channel, retries, logs and duplicate suppression.
- Analytics: reconcile to the same tenant-scoped source records; distinguish demo/sample visuals from live data.

## Constraints
- Zero-budget default: do not add paid services, subscriptions or usage commitments without explicit approval.
- Never expose API keys, refresh tokens, signing keys, secrets or real student data.
- Do not show "Connected" unless a real test passes.
- Do not use synthetic live records or claim WhatsApp/Zoom/Canva delivery without authorization.

## PR acceptance
Submit a PR to main with provider-by-provider state, successful test action evidence, safe error cases, RLS/tenant scope and any WS1 migration request. Do not deploy this branch directly.



## Updated live Edge Function state — 2026-12-03
Supabase now reports nine ACTIVE Edge Functions, adding `portal-access` v2 with verify_jwt=true. Its source is currently not in `supabase/functions/` on main, so treat this as deployed-but-unreconciled source, not a reproducible repository deployment. The handler validates the user Bearer token with auth.getUser and uses active owner/admin membership checks for institution management. Its service-role-only claim RPC and private registration Storage bucket have database-level grants/policies inspected, but workflow acceptance is still open. Coordinate with WS3 for auth and guardian flows and WS1 for the five recent portal/website migrations. Do not redeploy until exact source, dependency lock and environment contract are versioned.
