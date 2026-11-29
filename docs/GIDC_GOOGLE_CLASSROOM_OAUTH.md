# GIDC Google Workspace & Classroom OAuth

This integration belongs to the live Government Islamia Degree College Badin website, hosted at `https://gidcbadin.pages.dev`. It connects an institution Google Workspace account to Google Classroom; it is not a Google sign-in method for GIDC portal users.

## OAuth endpoints

- Website origin (Google authorized JavaScript origin): `https://gidcbadin.pages.dev`
- Server callback (Google authorized redirect URI):
  `https://osqhgsqrqhollxxtwrgy.supabase.co/functions/v1/google-classroom-oauth`
- Supabase Edge Function: `google-classroom-oauth`
- Function JWT gateway verification: disabled for the public Google callback only. All browser POST actions validate the user's Supabase JWT and active `owner`/`admin` institution membership inside the function.

The callback URI is derived from the active Supabase project URL unless `GOOGLE_REDIRECT_URI` is explicitly set. The Google OAuth client must contain the exact callback URI above in its Authorized redirect URIs list. The website origin belongs in Authorized JavaScript origins; it is not the callback URI.

## Supabase Edge Function secrets

Set these in the active GIDC Supabase project under **Edge Functions → Secrets**:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (optional; when set, it must exactly equal the callback URI above)

Do not place the Google client secret in Vite variables, browser code, a GitHub secret used by frontend builds, SQL migration source, or chat. Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function runtime.

## Requested access

The first connection asks for OpenID email/profile plus read-only Classroom scopes:

- Courses: `classroom.courses.readonly`
- Class rosters: `classroom.rosters.readonly`
- Coursework for taught/administered classes: `classroom.coursework.students.readonly`
- Course materials: `classroom.courseworkmaterials.readonly`
- Student submissions and grades: `classroom.student-submissions.students.readonly`

No course creation, course editing, roster changes, or deletion scopes are requested. The initial live test calls the Classroom `courses.list` endpoint. It does not yet synchronize EduSphere classes, student rosters, coursework or grades; those are separate academic workflow implementations.

## Token and state security

- OAuth uses authorization code flow, PKCE S256, a random one-time state value, and a nonce.
- OAuth state is stored server-side with a short expiry and consumed once.
- The callback validates the Google ID token audience, issuer, expiry, nonce and verified email.
- Access and refresh tokens are encrypted using Supabase Vault. Public connection metadata does not include the provider token or its Vault secret ID.
- Only service-role database functions can store, read, refresh or remove Vault tokens. Those functions reject any caller whose JWT role is not `service_role`.
- Browser users can read only safe connection metadata under an active institution owner/admin RLS policy; browser roles cannot read OAuth state or token columns.
- Disconnect attempts Google token revocation and removes the encrypted Vault secret and connection record.

## Deployment and test sequence

1. Apply the versioned SQL migration to the linked GIDC Supabase project.
2. Deploy the `google-classroom-oauth` Edge Function with `verify_jwt = false`; the handler enforces authentication for browser POST operations itself.
3. Set the two Google OAuth secrets in Supabase. Never send the client secret to another person or store it in source control.
4. Add the exact server callback URI above to the web OAuth client in Google Cloud Console and make sure the Google Classroom API is enabled.
5. Sign in to the GIDC portal as an active institution owner/admin and open Integrations → Google Workspace & Classroom.
6. Connect the college Google account, approve the requested read-only scopes, then confirm the live Classroom API test shows **Passed**.

A connection is not considered fully verified until the final live authorization and Classroom API test succeed. Google OAuth client verification/test-user settings may still apply depending on the consent-screen publishing status and the account type.
