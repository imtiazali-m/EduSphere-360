# External provider authorization checklist

This checklist is for connecting the Government Islamia Degree College portal to third-party services. Provider credentials must be stored in Supabase Edge Function secrets or encrypted server-side storage. Never paste client secrets, API tokens, access tokens, refresh tokens, or webhook verification values into ChatGPT, browser forms, source code, or GitHub issues.

## Already supplied by the institution

- **OpenAI API key:** the institution says it is already stored in Supabase.
- **Google Gemini API key:** the institution says it is already stored in Supabase.

Do not request these keys again. A configured key is not considered operational until the authenticated AI provider status and live test pass inside the application.

## Google Workspace / Classroom

1. Sign in to the institution's Google Cloud account and create or select an EduSphere project.
2. Enable the Google Classroom API.
3. Configure the OAuth consent screen. Use Internal only if the college has a managed Google Workspace domain and the authorizing user belongs to it; otherwise use External and add test users during development.
4. Create an OAuth client of type **Web application**. Keep the client ID and client secret available for secure server-side configuration.
5. Do not register an OAuth redirect URL yet. The application callback must be implemented and deployed first; a precise production callback URL will then be supplied for the Google client.
6. Authorize the institution's Google Workspace administrator account from the EduSphere Integrations page after the callback is live.
7. Start with the minimum Classroom scopes for the approved functions. Avoid requesting Drive-wide access unless a confirmed feature needs it. Google marks several Classroom scopes sensitive and may require OAuth verification before broad production use.

Provider documentation:
- https://developers.google.com/workspace/classroom/guides/auth
- https://developers.google.com/workspace/classroom/quickstart/js

## Zoom Meetings

1. Sign in to the Zoom App Marketplace with the college account owner or an account admin who has developer permissions.
2. Create a **General OAuth app**. Choose admin-managed/account-wide installation only if the college wants an administrator to authorize access for the institutional account; otherwise use a user-managed app for a single user's account.
3. Add only the meeting and user scopes required for scheduling classes and managing sessions. Configure the OAuth redirect URL and OAuth allowlist only after the production callback has been implemented and supplied.
4. Keep the Client ID, Client Secret, and Webhook Secret Token in Supabase Edge Function secrets.
5. The college administrator must authorize the app using Zoom's Add/Authorize flow. Then verify meeting creation, teacher host permissions, student join permissions and webhook delivery.

Provider documentation:
- https://developers.zoom.us/docs/integrations/create/
- https://developers.zoom.us/docs/build-flow/basic-info/oauth-info/
- https://developers.zoom.us/docs/integrations/oauth/

## Canva

1. Sign in to the Canva Developer Portal using the institution's Canva account.
2. Create a Canva Connect app. A public/private app using OAuth authorization-code with PKCE is the appropriate starting point when EduSphere needs access to the institution user's designs.
3. Select only the Connect API scopes required for the confirmed design workflows (for example, browsing/creating or exporting the institution's designs).
4. Keep the Client ID and Client Secret server-side. Configure the redirect URL only after the EduSphere callback endpoint has been implemented and supplied.
5. Authorize the institution's Canva account through the EduSphere Integrations page and test design selection/export before showing the connection as active.

Provider documentation:
- https://www.canva.dev/docs/apps/rest-apis/authentication/
- https://www.canva.dev/docs/apps/rest-apis/reference/authentication/

## WhatsApp Business Platform

1. Sign in to Meta for Developers with the college's Meta Business Portfolio administrator.
2. Create a Meta app and add the **WhatsApp** product. Link the correct WhatsApp Business Account (WABA) and the college sending phone number; complete the required business and phone verification.
3. Create a production System User in Meta Business Settings and grant only the required WhatsApp Business assets and permissions. Generate a system-user access token with `whatsapp_business_management` and `whatsapp_business_messaging`.
4. Record the WABA ID and Phone Number ID. Keep the access token and Meta App Secret private.
5. The EduSphere webhook callback and verify-token value must be implemented and deployed before configuring the callback in Meta. Then subscribe to message and message-status events and verify signed webhook requests.
6. Create and obtain approval for the message templates the college intends to use (such as notices and opted-in fee/attendance notifications). Enforce recipient consent, opt-outs, template rules and delivery-status history. A WhatsApp connection must not be marked active merely because an access token exists.

Provider documentation:
- https://developers.facebook.com/documentation/business-messaging/whatsapp/overview
- https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account/

## Exact credentials that will be requested after the server handlers are ready

| Provider | Server-side configuration |
|---|---|
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` |
| Zoom | `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET`, `ZOOM_REDIRECT_URI`, `ZOOM_WEBHOOK_SECRET_TOKEN` |
| Canva | `CANVA_CLIENT_ID`, `CANVA_CLIENT_SECRET`, `CANVA_REDIRECT_URI` |
| WhatsApp | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `META_APP_SECRET` |

OAuth client IDs and callback URLs are configuration values. Client secrets, access tokens and webhook tokens are private credentials and must be entered only in the Supabase Dashboard under **Project Settings / Edge Functions / Secrets** (or another approved secure secret manager). No secret values should be sent in chat.

## What is not yet ready

The current application contains setup/status screens, but no production OAuth callback and token-persistence flow for Google, Zoom or Canva, and no production WhatsApp sender/webhook flow. The live Supabase project also has no dedicated provider-token or OAuth-state tables. The application must implement signed OAuth state, callback validation, encrypted server-side token persistence, refresh/revocation, institution/role ownership, webhook verification and audit history before any provider is labelled connected.

For that reason, do not register invented redirect URLs, and do not mark a provider as connected until a real end-to-end test passes. This work can proceed separately from the navigation and submenu improvements.
