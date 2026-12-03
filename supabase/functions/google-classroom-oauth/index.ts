import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const GOOGLE_CLIENT_ID = Deno.env.get("GOOGLE_CLIENT_ID") ?? "";
const GOOGLE_CLIENT_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
const SITE_ORIGIN = "https://gidcbadin.pages.dev";
const REDIRECT_URI =
  Deno.env.get("GOOGLE_REDIRECT_URI") ??
  (SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/google-classroom-oauth");

const SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.rosters.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.students.readonly",
  "https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly",
  "https://www.googleapis.com/auth/classroom.student-submissions.students.readonly",
];

type TokenPayload = {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  scope?: string;
  expires_at: string;
};

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function corsHeaders(req: Request) {
  const requestOrigin = req.headers.get("Origin");
  const origin = requestOrigin === SITE_ORIGIN ? requestOrigin : SITE_ORIGIN;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function jsonResponse(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json" },
  });
}

function redirectResult(status: "connected" | "error", reason?: string) {
  const url = new URL(SITE_ORIGIN + "/");
  url.searchParams.set("gidc_google_oauth", status);
  if (reason) url.searchParams.set("reason", reason);
  return Response.redirect(url.toString() + "#/", 302);
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomUrlToken(size = 48) {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256Base64Url(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(digest));
}

async function requireInstitutionAdmin(req: Request, institutionId: string) {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new HttpError(503, "The college connection service is not available.");
  }
  const authorization = req.headers.get("Authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new HttpError(401, "Sign in to the GIDC portal before connecting Google.");

  const { data: userData, error: userError } = await admin.auth.getUser(match[1]);
  if (userError || !userData.user) throw new HttpError(401, "Your GIDC session is invalid or has expired.");

  if (!institutionId) throw new HttpError(400, "An institution workspace is required.");
  const { data: membership, error: membershipError } = await admin
    .from("memberships")
    .select("institution_id,role")
    .eq("institution_id", institutionId)
    .eq("user_id", userData.user.id)
    .eq("status", "active")
    .in("role", ["owner", "admin"])
    .maybeSingle();

  if (membershipError) throw new HttpError(500, "The GIDC administrator permission could not be verified.");
  if (!membership) throw new HttpError(403, "Only an active GIDC owner or administrator can manage this Google connection.");

  return { user: userData.user, institutionId: membership.institution_id as string };
}

function assertGoogleCredentials() {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    throw new HttpError(503, "Google OAuth server credentials have not been configured in Supabase yet.");
  }
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new HttpError(503, "The college connection service is not available.");
  }
}

async function beginOAuth(req: Request, body: Record<string, unknown>) {
  assertGoogleCredentials();
  const institutionId = String(body.institutionId ?? "");
  const { user } = await requireInstitutionAdmin(req, institutionId);

  const state = randomUrlToken(48);
  const nonce = randomUrlToken(32);
  const verifier = randomUrlToken(64);
  const stateHash = await sha256Hex(state);
  const challenge = await sha256Base64Url(verifier);
  const now = new Date();

  const { error: cleanupError } = await admin
    .from("google_classroom_oauth_states")
    .delete()
    .lt("expires_at", now.toISOString());
  if (cleanupError) throw new HttpError(500, "A secure Google authorization session could not be prepared.");

  const { error: insertError } = await admin.from("google_classroom_oauth_states").insert({
    state_hash: stateHash,
    user_id: user.id,
    institution_id: institutionId,
    nonce,
    code_verifier: verifier,
    expires_at: new Date(now.getTime() + 10 * 60 * 1000).toISOString(),
  });
  if (insertError) throw new HttpError(500, "A secure Google authorization session could not be saved.");

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES.join(" "));
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("include_granted_scopes", "true");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");

  return jsonResponse(req, { authorizationUrl: url.toString() });
}

async function consumeOAuthState(state: string) {
  const stateHash = await sha256Hex(state);
  const { data, error } = await admin
    .from("google_classroom_oauth_states")
    .delete()
    .eq("state_hash", stateHash)
    .gt("expires_at", new Date().toISOString())
    .select("user_id,institution_id,nonce,code_verifier")
    .maybeSingle();

  if (error || !data) throw new HttpError(400, "The Google authorization session expired or was already used.");
  return data;
}

async function exchangeGoogleCode(code: string, verifier: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token || !data.id_token) {
    throw new HttpError(400, "Google could not complete authorization. Check the OAuth client and registered callback URI.");
  }
  return data as Record<string, unknown> & {
    access_token: string;
    id_token: string;
    refresh_token?: string;
    token_type?: string;
    scope?: string;
    expires_in?: number;
  };
}

async function verifyGoogleIdentity(idToken: string, expectedNonce: string) {
  const response = await fetch(
    "https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken),
  );
  if (!response.ok) throw new HttpError(400, "Google identity verification failed.");

  const claims = await response.json();
  const expiresAt = Number(claims.exp) * 1000;
  const issuerOk = claims.iss === "accounts.google.com" || claims.iss === "https://accounts.google.com";
  if (
    claims.aud !== GOOGLE_CLIENT_ID ||
    !issuerOk ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now() ||
    claims.nonce !== expectedNonce ||
    !claims.sub ||
    !claims.email ||
    String(claims.email_verified) !== "true"
  ) {
    throw new HttpError(400, "Google identity verification did not match this authorization request.");
  }

  return {
    sub: String(claims.sub),
    email: String(claims.email),
    name: typeof claims.name === "string" ? claims.name : "",
  };
}

async function readStoredTokens(institutionId: string): Promise<TokenPayload | null> {
  const { data, error } = await admin.rpc("gidc_read_google_classroom_tokens", {
    p_institution_id: institutionId,
  });
  if (error) throw new HttpError(500, "The encrypted Google connection could not be read.");
  return data as TokenPayload | null;
}

async function storeConnection(
  institutionId: string,
  userId: string,
  identity: { sub: string; email: string; name: string },
  tokens: TokenPayload,
  scopes: string[],
) {
  const { error } = await admin.rpc("gidc_store_google_classroom_connection", {
    p_institution_id: institutionId,
    p_user_id: userId,
    p_google_sub: identity.sub,
    p_email: identity.email,
    p_name: identity.name,
    p_scopes: scopes,
    p_token_payload: tokens,
    p_expires_at: tokens.expires_at,
  });
  if (error) throw new HttpError(500, "Google authorization succeeded, but the encrypted connection could not be saved.");
}

async function refreshAccessToken(institutionId: string, tokens: TokenPayload) {
  const expiry = Date.parse(tokens.expires_at);
  if (Number.isFinite(expiry) && expiry > Date.now() + 120_000) return tokens;
  if (!tokens.refresh_token) throw new HttpError(401, "Google access expired. Reconnect the college account.");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: tokens.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const refreshed = await response.json().catch(() => ({}));
  if (!response.ok || !refreshed.access_token) {
    throw new HttpError(401, "Google authorization expired or was revoked. Reconnect the college account.");
  }

  const next: TokenPayload = {
    access_token: String(refreshed.access_token),
    refresh_token: String(refreshed.refresh_token ?? tokens.refresh_token),
    token_type: String(refreshed.token_type ?? tokens.token_type ?? "Bearer"),
    scope: String(refreshed.scope ?? tokens.scope ?? ""),
    expires_at: new Date(Date.now() + Number(refreshed.expires_in ?? 3600) * 1000).toISOString(),
  };
  const { error } = await admin.rpc("gidc_update_google_classroom_tokens", {
    p_institution_id: institutionId,
    p_token_payload: next,
    p_expires_at: next.expires_at,
  });
  if (error) throw new HttpError(500, "The renewed Google token could not be saved securely.");
  return next;
}

async function probeClassroomApi(accessToken: string) {
  const response = await fetch(
    "https://classroom.googleapis.com/v1/courses?pageSize=1&courseStates=ACTIVE",
    { headers: { Authorization: "Bearer " + accessToken } },
  );
  if (!response.ok) {
    return {
      success: false,
      courseCount: 0,
      message: response.status === 403
        ? "Google authorized the account, but Classroom API access was denied. Confirm the Classroom API is enabled and the account has eligible classes."
        : "Google authorized the account, but the Classroom API test returned HTTP " + response.status + ".",
    };
  }
  const result = await response.json().catch(() => ({}));
  const count = Array.isArray(result.courses) ? result.courses.length : 0;
  return {
    success: true,
    courseCount: count,
    message: "Classroom API test passed. " + count + " active course(s) were returned in the sample.",
  };
}

async function recordTest(institutionId: string, success: boolean, message: string) {
  await admin.rpc("gidc_record_google_classroom_test", {
    p_institution_id: institutionId,
    p_success: success,
    p_message: message,
  });
}

async function handleCallback(req: Request) {
  const url = new URL(req.url);
  const state = url.searchParams.get("state") ?? "";
  if (!state) return redirectResult("error", "invalid_state");

  let stateRecord: {
    user_id: string;
    institution_id: string;
    nonce: string;
    code_verifier: string;
  };
  try {
    stateRecord = await consumeOAuthState(state);
  } catch {
    return redirectResult("error", "invalid_state");
  }

  const providerError = url.searchParams.get("error");
  if (providerError) return redirectResult("error", providerError === "access_denied" ? "access_denied" : "provider_error");

  const code = url.searchParams.get("code") ?? "";
  if (!code) return redirectResult("error", "missing_code");

  try {
    assertGoogleCredentials();
    const providerTokens = await exchangeGoogleCode(code, stateRecord.code_verifier);
    const identity = await verifyGoogleIdentity(providerTokens.id_token, stateRecord.nonce);
    const { data: activeMembership, error: activeMembershipError } = await admin
      .from("memberships")
      .select("institution_id")
      .eq("institution_id", stateRecord.institution_id)
      .eq("user_id", stateRecord.user_id)
      .eq("status", "active")
      .in("role", ["owner", "admin"])
      .maybeSingle();
    if (activeMembershipError || !activeMembership) {
      throw new HttpError(403, "The GIDC administrator permission changed before Google authorization completed.");
    }
    const oldTokens = providerTokens.refresh_token ? null : await readStoredTokens(stateRecord.institution_id);
    const refreshToken = providerTokens.refresh_token ?? oldTokens?.refresh_token ?? "";
    if (!refreshToken) {
      throw new HttpError(400, "Google did not issue an offline refresh token. Re-authorize the college account with consent.");
    }

    const tokens: TokenPayload = {
      access_token: providerTokens.access_token,
      refresh_token: refreshToken,
      token_type: providerTokens.token_type ?? "Bearer",
      scope: providerTokens.scope ?? SCOPES.join(" "),
      expires_at: new Date(Date.now() + Number(providerTokens.expires_in ?? 3600) * 1000).toISOString(),
    };
    const scopes = String(providerTokens.scope ?? SCOPES.join(" ")).split(/\s+/).filter(Boolean);

    await storeConnection(
      stateRecord.institution_id,
      stateRecord.user_id,
      identity,
      tokens,
      scopes,
    );

    const test = await probeClassroomApi(tokens.access_token);
    await recordTest(stateRecord.institution_id, test.success, test.message);
    return redirectResult("connected");
  } catch (error) {
    console.error("Google Classroom OAuth callback failed:", error instanceof HttpError ? error.message : "unexpected callback error");
    return redirectResult("error", error instanceof HttpError && error.status === 403 ? "permission_changed" : error instanceof HttpError && error.status === 400 ? "google_authorization_failed" : "connection_save_failed");
  }
}

async function connectionStatus(req: Request, body: Record<string, unknown>) {
  const institutionId = String(body.institutionId ?? "");
  await requireInstitutionAdmin(req, institutionId);

  const { data, error } = await admin
    .from("google_classroom_connections")
    .select("connected_email,connected_name,scopes,access_token_expires_at,connected_at,last_tested_at,last_test_success,last_test_message,updated_at")
    .eq("institution_id", institutionId)
    .maybeSingle();

  if (error) throw new HttpError(500, "The Google Classroom connection status could not be read.");
  return jsonResponse(req, {
    credentialsConfigured: Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET),
    redirectUri: REDIRECT_URI,
    connected: Boolean(data),
    connection: data ? {
      email: data.connected_email,
      name: data.connected_name,
      scopes: data.scopes ?? [],
      accessTokenExpiresAt: data.access_token_expires_at,
      connectedAt: data.connected_at,
      lastTestedAt: data.last_tested_at,
      lastTestSuccess: data.last_test_success,
      lastTestMessage: data.last_test_message,
      updatedAt: data.updated_at,
    } : null,
  });
}

async function testConnection(req: Request, body: Record<string, unknown>) {
  assertGoogleCredentials();
  const institutionId = String(body.institutionId ?? "");
  await requireInstitutionAdmin(req, institutionId);

  try {
    const stored = await readStoredTokens(institutionId);
    if (!stored) throw new HttpError(404, "No Google Classroom account is connected.");
    const tokens = await refreshAccessToken(institutionId, stored);
    const test = await probeClassroomApi(tokens.access_token);
    await recordTest(institutionId, test.success, test.message);
    return jsonResponse(req, { ok: test.success, ...test });
  } catch (error) {
    const message = error instanceof HttpError ? error.message : "The Google Classroom live test failed.";
    await recordTest(institutionId, false, message).catch(() => undefined);
    return jsonResponse(req, { ok: false, message });
  }
}

async function disconnectConnection(req: Request, body: Record<string, unknown>) {
  const institutionId = String(body.institutionId ?? "");
  await requireInstitutionAdmin(req, institutionId);

  const tokens = await readStoredTokens(institutionId);
  if (tokens) {
    const revokeToken = tokens.refresh_token || tokens.access_token;
    await fetch("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: revokeToken }),
    }).catch(() => undefined);
  }

  const { data, error } = await admin.rpc("gidc_disconnect_google_classroom", {
    p_institution_id: institutionId,
  });
  if (error) throw new HttpError(500, "The Google connection could not be removed from secure storage.");
  return jsonResponse(req, { disconnected: Boolean(data) });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(req) });
  }
  if (req.method === "GET") return await handleCallback(req);
  if (req.method !== "POST") return jsonResponse(req, { error: "Method not allowed." }, 405);

  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const action = String(body.action ?? "");
    if (action === "status") return await connectionStatus(req, body);
    if (action === "start") return await beginOAuth(req, body);
    if (action === "test") return await testConnection(req, body);
    if (action === "disconnect") return await disconnectConnection(req, body);
    return jsonResponse(req, { error: "Unsupported Google Classroom action." }, 400);
  } catch (error) {
    const message = error instanceof HttpError ? error.message : "The Google Classroom request could not be completed.";
    const status = error instanceof HttpError ? error.status : 500;
    return jsonResponse(req, { error: message }, status);
  }
});
