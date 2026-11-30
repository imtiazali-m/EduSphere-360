import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const [oauth, config, migration, client] = await Promise.all([
  read("../supabase/functions/google-classroom-oauth/index.ts"),
  read("../supabase/config.toml"),
  read("../supabase/migrations/20261129101222_google_classroom_oauth_connections.sql"),
  read("../src/components/IntegrationManagementWorkspace.tsx"),
]);

function section(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, `Missing section start: ${start}`);
  const to = end ? source.indexOf(end, from + start.length) : source.length;
  assert.notEqual(to, -1, `Missing section end: ${end}`);
  return source.slice(from, to);
}

test("the public callback exception is paired with explicit POST JWT authentication", () => {
  assert.match(config, /\[functions\.google-classroom-oauth\][\s\S]*?verify_jwt = false/);
  const auth = section(oauth, "async function requireInstitutionAdmin", "function assertGoogleCredentials");
  assert.match(auth, /Authorization/);
  assert.match(auth, /admin\.auth\.getUser\(match\[1\]\)/);
  assert.match(oauth, /if \(req\.method !== "POST"\)/);
  for (const name of ["beginOAuth", "testConnection", "disconnectConnection"]) {
    const start = `async function ${name}`;
    const next = name === "beginOAuth" ? "async function consumeOAuthState"
      : name === "testConnection" ? "async function disconnectConnection"
      : "Deno.serve";
    assert.match(section(oauth, start, next), /requireInstitutionAdmin\(req, institutionId\)/, `${name} must require an active institution administrator`);
  }
});

test("only owner and admin are permitted; the other five app roles are denied by design", () => {
  const roles = ["owner", "admin", "teacher", "student", "parent", "accountant", "exam_officer"];
  const allowed = new Set(["owner", "admin"]);
  assert.deepEqual(roles.filter(role => allowed.has(role)), ["owner", "admin"]);
  assert.match(oauth, /\.in\("role",\s*\["owner",\s*"admin"\]\)/);
  assert.match(oauth, /\.eq\("institution_id",\s*institutionId\)/);
  assert.match(oauth, /\.eq\("user_id",\s*userData\.user\.id\)/);
  assert.match(oauth, /\.eq\("status",\s*"active"\)/);
});

test("OAuth state is random, hashed, short-lived, PKCE-bound and consumed once", () => {
  const start = section(oauth, "async function beginOAuth", "async function consumeOAuthState");
  const consume = section(oauth, "async function consumeOAuthState", "async function exchangeGoogleCode");
  assert.match(start, /const state = randomUrlToken\(48\)/);
  assert.match(start, /const nonce = randomUrlToken\(32\)/);
  assert.match(start, /const verifier = randomUrlToken\(64\)/);
  assert.match(start, /state_hash: stateHash/);
  assert.match(start, /10 \* 60 \* 1000/);
  assert.match(start, /code_challenge_method", "S256"/);
  assert.match(consume, /\.delete\(\)/);
  assert.match(consume, /\.eq\("state_hash", stateHash\)/);
  assert.match(consume, /\.gt\("expires_at"/);
  assert.match(consume, /\.select\("user_id,institution_id,nonce,code_verifier"\)/);
});

test("callback rechecks the initiating user's active owner/admin membership", () => {
  const callback = section(oauth, "async function handleCallback", "async function testConnection");
  assert.match(callback, /consumeOAuthState\(state\)/);
  assert.match(callback, /\.eq\("institution_id", stateRecord\.institution_id\)/);
  assert.match(callback, /\.eq\("user_id", stateRecord\.user_id\)/);
  assert.match(callback, /\.eq\("status", "active"\)/);
  assert.match(callback, /\.in\("role", \["owner", "admin"\]\)/);
});

test("Google identity validation binds audience, issuer, expiry, nonce and verified email", () => {
  const identity = section(oauth, "async function verifyGoogleIdentity", "async function readStoredTokens");
  for (const invariant of [
    /claims\.aud !== GOOGLE_CLIENT_ID/,
    /issuerOk/,
    /expiresAt <= Date\.now\(\)/,
    /claims\.nonce !== expectedNonce/,
    /claims\.sub/,
    /String\(claims\.email_verified\) !== "true"/,
  ]) assert.match(identity, invariant);
});

test("only read-only Classroom scopes are requested", () => {
  const scopes = section(oauth, "const SCOPES = [", "];");
  const classroomScopes = [...scopes.matchAll(/https:\/\/www\.googleapis\.com\/auth\/([^"]+)/g)].map(match => match[1]);
  assert.equal(classroomScopes.length, 5);
  assert.ok(classroomScopes.every(scope => scope.endsWith(".readonly")));
  assert.doesNotMatch(scopes, /classroom\.(courses|rosters|coursework)[^"]*(?:create|edit|delete|write)/i);
});

test("provider tokens remain in Vault-only service-role RPCs", () => {
  assert.match(migration, /vault\.create_secret\(/);
  assert.match(migration, /vault\.update_secret\(/);
  assert.match(migration, /vault\.decrypted_secrets/);
  assert.match(migration, /revoke all on table public\.google_classroom_oauth_states from public, anon, authenticated/i);
  assert.match(migration, /revoke all on table public\.google_classroom_connections from public, anon, authenticated/i);
  const safeGrant = migration.match(/grant select \(([\s\S]*?)\) on table public\.google_classroom_connections to authenticated;/i)?.[1];
  assert.ok(safeGrant, "authenticated users must receive only an explicit safe-column grant");
  for (const secretColumn of ["token_secret_id", "google_subject", "connected_by", "access_token_expires_at"]) {
    assert.doesNotMatch(safeGrant, new RegExp(secretColumn, "i"));
  }
  const helperRevokes = migration.match(/revoke all on function public\.gidc_[^;]+;/gi) ?? [];
  const helperGrants = migration.match(/grant execute on function public\.gidc_[^;]+;/gi) ?? [];
  assert.equal(helperRevokes.length, 5);
  assert.equal(helperGrants.length, 5);
  assert.ok(helperRevokes.every(line => /from public, anon, authenticated/i.test(line)));
  assert.ok(helperGrants.every(line => /to service_role/i.test(line)));
});

test("the browser reads only safe connection metadata and contains no provider secrets", () => {
  const select = client.match(/\.select\('([^']+)'\)/)?.[1] ?? "";
  assert.ok(select.length > 0);
  for (const safeColumn of ["connected_email", "connected_name", "scopes", "connected_at", "last_tested_at", "last_test_success", "last_test_message"]) {
    assert.ok(select.split(",").includes(safeColumn), `Missing safe metadata column ${safeColumn}`);
  }
  const queryStart = client.indexOf("supabase.from('google_classroom_connections')");
  assert.notEqual(queryStart, -1);
  const queryEnd = client.indexOf("if(queryError)", queryStart);
  assert.notEqual(queryEnd, -1);
  const googleQuery = client.slice(queryStart, queryEnd);
  const googleSelect = googleQuery.match(/\.select\('([^']+)'\)/)?.[1] ?? "";
  assert.ok(googleSelect.length > 0);
  for (const safeColumn of ["connected_email", "connected_name", "scopes", "connected_at", "last_tested_at", "last_test_success", "last_test_message"]) {
    assert.ok(googleSelect.split(",").includes(safeColumn), \`Missing Google metadata column \${safeColumn}\`);
  }
  for (const secretColumn of ["token_secret_id", "access_token", "refresh_token", "google_subject", "connected_by", "access_token_expires_at"]) {
    assert.doesNotMatch(googleSelect, new RegExp(secretColumn, "i"));
  }
  assert.doesNotMatch(client, /import\.meta\.env\.(?:VITE_)?(?:GOOGLE_CLIENT_SECRET|SUPABASE_SERVICE_ROLE_KEY)/);
  assert.doesNotMatch(client, /(?:^|[^A-Z0-9_])SUPABASE_SERVICE_ROLE_KEY(?:$|[^A-Z0-9_])/);
});

test("OAuth JSON and redirect responses cannot be cached or leak referrers", () => {
  assert.match(oauth, /const SECURITY_RESPONSE_HEADERS = \{[\s\S]*?"Cache-Control": "no-store, max-age=0"/);
  assert.match(oauth, /"Pragma": "no-cache"/);
  assert.match(oauth, /"Referrer-Policy": "no-referrer"/);
  assert.match(oauth, /"X-Content-Type-Options": "nosniff"/);
  const json = section(oauth, "function jsonResponse", "function redirectResult");
  const redirect = section(oauth, "function redirectResult", "function bytesToBase64Url");
  assert.match(json, /\.\.\.SECURITY_RESPONSE_HEADERS/);
  assert.match(redirect, /\.\.\.SECURITY_RESPONSE_HEADERS/);
  assert.match(redirect, /Location:/);
});
