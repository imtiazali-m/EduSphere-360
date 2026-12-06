import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

const app = read('src/App.tsx')
const login = read('src/components/AuthScreens.tsx')
const registration = read('src/components/PortalRegistrationScreen.tsx')
const workspace = read('src/components/PortalAccessWorkspace.tsx')
const auth = read('src/lib/auth.ts')
const edge = read('supabase/functions/portal-access/index.ts')
const css = read('src/styles/auth-experience.css')
const sql = read('supabase/migrations/20261203190743_student_guardian_portal_access.sql')
const guardianRecovery = read('supabase/migrations/20261206115351_20261206114500_allow_guardian_relink_after_unlink.sql')

assert.match(app, /routePath\.startsWith\('#\/portal-register'\)/, 'The direct portal-registration route must be recognised')
assert.match(app, /route\.screen==='portal-register'\?<PortalRegistrationScreen/, 'The registration route must render the registration screen')
assert.match(app, /user&&user\.membershipStatus!=='active'\?<PortalAccessStatusScreen/, 'Non-active portal memberships must be routed to a status screen')

assert.match(login, /Student \/ Parent registration/, 'Login must link to student/parent registration')
const loginStart = login.indexOf('export function LoginScreen')
const loginEnd = login.indexOf('function LegalNotice', loginStart)
assert.ok(loginStart >= 0 && loginEnd > loginStart, 'Could not locate the login screen source')
assert.ok(!login.slice(loginStart, loginEnd).includes('<AuthVisualPanel'), 'The centred login must not render the legacy right-side artwork')
assert.match(css, /\.gidc-login-page\s*\{[\s\S]*?display:\s*flex/, 'The GIDC login must use the centred layout rules')

assert.match(registration, /supabase\.auth\.signUp\(/, 'New portal users must register through Supabase Auth')
assert.match(registration, /portal_registration:\s*registration/, 'Verified signup must preserve the submitted portal registration details')
assert.match(registration, /emailRedirectTo:\s*window\.location\.origin\s*\+\s*"\/"/, 'Email confirmation must return to the college site')
for (const action of ['submit_request', 'my_requests', 'register_document']) {
  assert.ok(registration.includes(`action: "${action}"`) || registration.includes(`action: '${action}'`), `Registration UI is missing the ${action} action`)
}
assert.match(registration, /portal-registration-private/, 'Supporting documents must use the private portal bucket')

assert.match(auth, /user_metadata\?\.portal_registration/, 'Auth recovery must preserve the pending registration payload')
assert.match(auth, /action: 'submit_request', registration: pendingRegistration/, 'Verified Auth recovery must submit the pending registration')
assert.match(edge, /if \(!user\.email \|\| !user\.email_confirmed_at\)/, 'The Edge Function must reject unverified email identities')
assert.match(edge, /async function requireAdmin[\s\S]*?\["owner", "admin"\]\.includes\(data\.role\)/, 'Management actions must require an active owner/admin membership')
assert.match(workspace, /if\(!user \|\| !\["owner","admin"\]\.includes\(user\.role\)\) return/, 'The management workspace must not load for non-admin roles')
for (const action of ['get_settings', 'save_settings', 'issue_invitation', 'list_requests', 'review_request', 'audit_history']) {
  assert.ok(workspace.includes(`"${action}"`), `Management workspace is missing the ${action} action`)
}
assert.match(workspace, /createSignedUrl\(path,300\)/, 'Private supporting documents must be opened with short-lived signed URLs')
assert.match(edge, /settingsFor\([\s\S]*?registration_enabled !== true/, 'Public portal registration must remain closed unless management enables it')
assert.match(edge, /portal_access_invitations/, 'Portal requests must be backed by college-issued invitations')
assert.match(edge, /application_status/, 'Portal activation must validate the existing admission status')
assert.equal((edge.match(/!\["active", "graduated"\]\.includes\(student\.status\)/g) || []).length, 2, 'Request submission and invitation issuance must both reject non-active admission records')
assert.match(workspace, /\["active","graduated"\]\.includes\(String\(row\.status\?\?" "\)\)/, 'Management eligibility list must match the server and approval active-status rule')
assert.match(edge, /portal_claim_access_request/, 'Verified registration claims must use the restricted database RPC')
assert.match(edge, /portal_approve_access_request/, 'Management approval must use the restricted database RPC')
assert.match(edge, /portal_unlink_guardian_relationship/, 'Guardian relationship correction must use the atomic database RPC')
assert.match(edge, /canReopenParentMembership = \(count \?\? 0\) === 0/, 'A suspended parent with no remaining child links must be allowed to request a new invitation')
assert.match(edge, /duplicate\.request_status !== "correction_requested" \|\| duplicate\.auth_user_id !== user\.id/, 'Only the same verified applicant may resubmit a correction-required request')
assert.match(edge, /request_status: "contact_verification_pending"/, 'Corrected requests must re-enter the verified claim flow')
assert.match(auth, /unlinkedParentRegistration = role === 'parent' && membership\.status === 'suspended' && linkedStudentIds\.length === 0/, 'A parent suspended after their last link is removed must get the recovery path')
assert.match(registration, /const statusHeading = requiresFamilyRelink\s+\?\s+"Complete or correct family registration"/, 'The status screen must explain and expose the family relink recovery path')
assert.match(registration, /Request access to the correct child/, 'A suspended unlinked parent must be able to start a corrected request')
assert.match(registration, /canCorrectRequest = !suspended && studentOrGuardian && requests\.some\(request => request\.request_status === "correction_requested"\)/, 'All correction-required applicants must be able to reopen their submitted details')
assert.match(registration, /user\.role === "student" && correctionRequested/, 'A student may resubmit only when their own request is marked correction-required')
assert.match(registration, /action: "my_requests"/, 'The registration form must verify the authenticated student correction status')
assert.match(registration, /checkingCorrectionRequest \|\| \(!!user && !canSubmit\)/, 'Unauthorised student accounts must not submit extra portal requests')
assert.match(registration, /user\.role === "student" \? "Student portal access" : "Parent \/ guardian access"/, 'The authenticated registration form must show the correct portal role')
assert.match(registration, /const loadMyRequests = useCallback/, 'Signed-in users must be able to refresh their portal request history')
assert.match(registration, /className="es-portal-request-history"/, 'Parents must be able to see the status of additional child-link requests')
assert.match(registration, /request\.request_status\.replaceAll\("_", " "\)/, 'The request history must display readable request states')
assert.match(sql, /ENABLE ROW LEVEL SECURITY/i, 'Portal tables must enable row-level security')
assert.match(guardianRecovery, /v_role <> 'parent' or exists/i, 'Suspended memberships may only be reopened for parent accounts with no remaining child links')
assert.match(guardianRecovery, /set status = 'invited'/i, 'Recovered parent membership must remain invitation-pending until management approval')
assert.match(guardianRecovery, /reopened_unlinked_parent/, 'Parent recovery must be recorded in the audit event')

console.log('PASS: GIDC student/guardian portal routes, verified signup, invitation-gated request flow, admin-only management, private documents and restricted approval RPCs')
