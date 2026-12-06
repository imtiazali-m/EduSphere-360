import { createClient, type User } from "npm:@supabase/supabase-js@2";

const BUCKET = "portal-registration-private";
const GENERIC = "We could not verify the supplied details. Check the college-issued access code and information, or contact the college office. The official admission record is not changed.";

function corsHeaders(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  let allowed = "https://gidcbadin.pages.dev";
  try {
    const parsed = new URL(origin);
    if (parsed.protocol === "https:" && (parsed.hostname === "gidcbadin.pages.dev" || parsed.hostname.endsWith(".gidcbadin.pages.dev"))) allowed = origin;
    if (parsed.origin === "http://localhost:5173") allowed = origin;
  } catch { /* use production origin */ }
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };
}
function reply(request: Request, value: unknown, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: corsHeaders(request) });
}
function clean(value: unknown, max = 160) {
  return typeof value === "string" ? value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max) : "";
}
function norm(value: unknown) {
  return clean(value, 200).replace(/\s+/g, " ").toLocaleLowerCase("en");
}
function isEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
async function hash(value: string) {
  const result = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(result), b => b.toString(16).padStart(2, "0")).join("");
}
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function windowStart() {
  const width = 15 * 60 * 1000;
  return new Date(Math.floor(Date.now() / width) * width).toISOString();
}

function clients(request: Request) {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const secretJson = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secretKeys = secretJson ? JSON.parse(secretJson) : {};
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? secretKeys.default;
  const publicJson = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  const publicKeys = publicJson ? JSON.parse(publicJson) : {};
  const publicKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? publicKeys.default;
  const authorization = request.headers.get("Authorization");
  if (!url || !serviceKey || !publicKey || !authorization) throw new Error("Sign in to continue.");
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const caller = createClient(url, publicKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return { admin, caller };
}

async function getUser(caller: ReturnType<typeof createClient>): Promise<User> {
  const { data, error } = await caller.auth.getUser();
  if (error || !data.user) throw new Error("Your sign-in session has expired. Sign in again.");
  return data.user;
}
async function requireAdmin(admin: ReturnType<typeof createClient>, user: User, institutionId: string) {
  const { data, error } = await admin.from("memberships")
    .select("role,status")
    .eq("institution_id", institutionId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  if (!data || !["owner", "admin"].includes(data.role)) throw new Error("Only an active institution owner or administrator can manage portal access.");
  return data.role as "owner" | "admin";
}
async function audit(admin: ReturnType<typeof createClient>, row: Record<string, unknown>) {
  const { error } = await admin.from("portal_access_audit_events").insert(row);
  if (error) throw error;
}
async function limitAttempt(admin: ReturnType<typeof createClient>, key: string, max: number) {
  const salt = Deno.env.get("PORTAL_RATE_LIMIT_SALT") ?? Deno.env.get("SUPABASE_URL") ?? "portal";
  const digest = await hash(salt + "|" + key);
  const { data, error } = await admin.rpc("portal_consume_registration_rate_limit", {
    p_key_hash: digest, p_window_start: windowStart(), p_limit: max,
  });
  if (error) throw error;
  return data === true;
}
async function settingsFor(admin: ReturnType<typeof createClient>, institutionId: string) {
  const { data, error } = await admin.from("portal_registration_settings").select("*")
    .eq("institution_id", institutionId).maybeSingle();
  if (error) throw error;
  if (!data || data.registration_enabled !== true) return null;
  const now = Date.now();
  if (data.opening_at && new Date(data.opening_at).getTime() > now) return null;
  if (data.closing_at && new Date(data.closing_at).getTime() <= now) return null;
  return data;
}
async function claim(
  admin: ReturnType<typeof createClient>, user: User, requestId: string, claimToken: string,
) {
  if (!user.email || !user.email_confirmed_at) throw new Error("Confirm your email address before continuing.");
  const { data, error } = await admin.rpc("portal_claim_access_request", {
    p_request_id: requestId, p_auth_user_id: user.id, p_claim_token_hash: await hash(claimToken),
  });
  if (error) throw error;
  const metadata = { ...(user.user_metadata ?? {}) };
  delete metadata.portal_registration;
  delete metadata.portal_registration_request_id;
  delete metadata.portal_registration_claim_token;
  await admin.auth.admin.updateUserById(user.id, { user_metadata: metadata });
  return data;
}

async function submitRequest(admin: ReturnType<typeof createClient>, user: User, input: Record<string, unknown>, request: Request) {
  if (!user.email || !user.email_confirmed_at) throw new Error("Confirm your email address before continuing.");
  const requestType = input.requestType === "student" ? "student" : input.requestType === "parent" ? "parent" : "";
  const token = clean(input.invitationCode, 128).replace(/\s/g, "").toLowerCase();
  const email = clean(user.email, 254).toLowerCase();
  const applicantName = clean(input.applicantFullName, 160);
  const studentName = clean(input.studentFullName, 160);
  const admissionNo = clean(input.admissionNo, 80);
  const dob = clean(input.dateOfBirth, 20).slice(0, 10);
  const guardianName = clean(input.guardianName, 160);
  const phone = clean(input.phone, 40);
  const relationship = clean(input.relationship, 60);
  const academicSession = clean(input.academicSession, 80);
  const className = clean(input.className, 80);
  if (!requestType || !token || !isEmail(email) || !applicantName || !studentName || !admissionNo || !dob || !guardianName ||
      (requestType === "student" && (!academicSession || !className)) ||
      (requestType === "parent" && relationship.length < 2)) {
    return { success: false, message: GENERIC };
  }
  if (norm(input.email) && norm(input.email) !== norm(email)) return { success: false, message: GENERIC };

  const ip = requestIp(request);
  const ipAllowed = await limitAttempt(admin, "ip:" + ip, 12);
  const userAllowed = await limitAttempt(admin, "user:" + user.id, 5);
  if (!ipAllowed || !userAllowed) return { success: false, rateLimited: true, message: "Too many attempts. Please try again later." };

  const { data: invitation, error: inviteError } = await admin.from("portal_access_invitations")
    .select("id,institution_id,student_id,request_type,invited_email,expires_at,consumed_at,revoked_at")
    .eq("token_hash", await hash(token)).is("consumed_at", null).is("revoked_at", null).maybeSingle();
  if (inviteError) throw inviteError;
  if (!invitation || invitation.request_type !== requestType ||
      new Date(invitation.expires_at).getTime() <= Date.now() ||
      (invitation.invited_email && invitation.invited_email !== email)) {
    return { success: false, message: GENERIC };
  }

  const settings = await settingsFor(admin, invitation.institution_id);
  if (!settings || (requestType === "student" && !settings.student_registration_enabled) ||
      (requestType === "parent" && !settings.guardian_registration_enabled)) {
    return { success: false, message: GENERIC };
  }
  const { data: student, error: studentError } = await admin.from("students")
    .select("id,institution_id,admission_no,full_name,date_of_birth,guardian_name,email,guardian_email,application_status,status,user_id,class_name,section_name")
    .eq("id", invitation.student_id).eq("institution_id", invitation.institution_id).maybeSingle();
  if (studentError) throw studentError;

  const studentRequired = Array.isArray(settings.required_student_fields) ? settings.required_student_fields as string[] : [];
  const guardianRequired = Array.isArray(settings.required_guardian_fields) ? settings.required_guardian_fields as string[] : [];
  const fieldValues: Record<string,string> = {
    admission_no: admissionNo,
    full_name: studentName,
    date_of_birth: dob,
    guardian_name: guardianName,
    academic_session: academicSession,
    class_name: className,
    student_name: studentName,
    applicant_full_name: applicantName,
    email,
    relationship,
    phone,
  };
  const requiredFields = requestType === "student" ? studentRequired : guardianRequired;
  if (requiredFields.some((field) => !fieldValues[field]?.trim())) {
    return { success: false, message: GENERIC };
  }

  if (!student ||
      student.admission_no !== admissionNo ||
      norm(student.full_name) !== norm(studentName) ||
      norm(student.guardian_name) !== norm(guardianName) ||
      String(student.date_of_birth ?? "").slice(0, 10) !== dob ||
      !["approved", "enrolled"].includes(student.application_status) ||
      !["active", "graduated"].includes(student.status) ||
      (student.status === "graduated" && !settings.allow_graduated_student_accounts) ||
      (requestType === "student" && student.user_id && student.user_id !== user.id) ||
      (requestType === "student" && norm(applicantName) !== norm(student.full_name)) ||
      (requestType === "student" && norm(className) !== norm(student.class_name))) {
    return { success: false, message: GENERIC };
  }

  if (requestType === "student") {
    const { data: linkedElsewhere, error: linkedElsewhereError } = await admin.from("students")
      .select("id")
      .eq("institution_id", invitation.institution_id)
      .eq("user_id", user.id)
      .neq("id", student.id)
      .limit(1)
      .maybeSingle();
    if (linkedElsewhereError) throw linkedElsewhereError;
    if (linkedElsewhere) return { success: false, message: GENERIC };
  }

  if (requestType === "student") {
    const { data: activeSessions, error: sessionsError } = await admin.from("academic_sessions")
      .select("session_name,name,is_active,is_current,status")
      .eq("institution_id", invitation.institution_id);
    if (sessionsError) throw sessionsError;
    const matchedSession = (activeSessions ?? []).find((session) =>
      (session.is_active === true || session.is_current === true || session.status === "active") &&
      (norm(session.session_name) === norm(academicSession) || norm(session.name) === norm(academicSession))
    );
    if (!matchedSession) return { success: false, message: GENERIC };
    const eligibleSessions = Array.isArray(settings.eligible_academic_sessions) ? settings.eligible_academic_sessions as string[] : [];
    if (eligibleSessions.length && !eligibleSessions.some((value) => norm(value) === norm(academicSession))) {
      return { success: false, message: GENERIC };
    }

    const { data: activeClasses, error: classesError } = await admin.from("classes")
      .select("name,section,is_active")
      .eq("institution_id", invitation.institution_id)
      .eq("is_active", true);
    if (classesError) throw classesError;
    const matchedClass = (activeClasses ?? []).find((item) =>
      norm(item.name) === norm(className) &&
      (!student.section_name || !item.section || norm(item.section) === norm(student.section_name))
    );
    if (!matchedClass) return { success: false, message: GENERIC };
    const eligibleClasses = Array.isArray(settings.eligible_classes) ? settings.eligible_classes as string[] : [];
    if (eligibleClasses.length && !eligibleClasses.some((value) => norm(value) === norm(className))) {
      return { success: false, message: GENERIC };
    }
  }

  const { data: membership, error: membershipError } = await admin.from("memberships")
    .select("role,status").eq("institution_id", invitation.institution_id).eq("user_id", user.id).maybeSingle();
  if (membershipError) throw membershipError;
  const expectedRole = requestType === "student" ? "student" : "parent";
  let canReopenParentMembership = false;
  let canReopenStudentMembership = false;
  if (membership && membership.role === "parent" && requestType === "parent" && membership.status === "suspended") {
    const { count, error: linksError } = await admin.from("student_guardians")
      .select("student_id", { count: "exact", head: true })
      .eq("institution_id", invitation.institution_id)
      .eq("parent_user_id", user.id);
    if (linksError) throw linksError;
    canReopenParentMembership = (count ?? 0) === 0;
  }
  if (membership && membership.role === "student" && requestType === "student" && membership.status === "suspended") {
    // Rejected student applications can be reconsidered only while the official
    // admission record remains unlinked. A previously approved/suspended student
    // keeps students.user_id set and cannot use a fresh invitation to bypass suspension.
    canReopenStudentMembership = student.user_id === null &&
      ["approved","enrolled"].includes(student.application_status) &&
      ["active","graduated"].includes(student.status) &&
      (student.status !== "graduated" || settings.allow_graduated_student_accounts === true);
  }
  if (membership && (membership.role !== expectedRole ||
      (membership.status === "suspended" && !canReopenParentMembership && !canReopenStudentMembership))) {
    return { success: false, message: GENERIC };
  }

  const activeStatuses = ["contact_verification_pending","pending_management_review","correction_requested","documents_required","approved"];
  const { data: duplicate, error: duplicateError } = await admin.from("portal_access_requests")
    .select("id,auth_user_id,request_status,request_details")
    .eq("institution_id", invitation.institution_id).eq("student_id", invitation.student_id)
    .eq("request_type", requestType).eq("applicant_email", email).in("request_status", activeStatuses).limit(1).maybeSingle();
  if (duplicateError) throw duplicateError;

  const claimToken = randomToken();
  const requestDetails = {
    ...(duplicate?.request_details && typeof duplicate.request_details === "object" ? duplicate.request_details : {}),
    student_name_entered: studentName,
    academic_session: academicSession,
    class_name_entered: className,
    required_documents: Array.isArray(settings.required_document_types) ? settings.required_document_types : [],
  };
  let requestId: string;
  if (duplicate) {
    // A corrected request can be resubmitted by the same verified identity using a
    // fresh college invitation. Reuse the existing row so the unique open-request
    // constraint remains effective and preserve previously uploaded private docs.
    if (duplicate.request_status !== "correction_requested" || duplicate.auth_user_id !== user.id) {
      return { success: false, message: "A request for this account is already on file. Use the same email to sign in and check its status." };
    }
    const { data: updated, error: updateError } = await admin.from("portal_access_requests")
      .update({
        invitation_id: invitation.id,
        auth_user_id: null,
        claim_token_hash: await hash(claimToken),
        applicant_full_name: applicantName,
        applicant_email: email,
        applicant_phone: phone || null,
        relationship: requestType === "parent" ? relationship : null,
        guardian_id: null,
        request_status: "contact_verification_pending",
        contact_verified_at: null,
        reviewed_by: null,
        reviewed_at: null,
        review_notes: null,
        request_details: requestDetails,
        updated_at: new Date().toISOString(),
      })
      .eq("id", duplicate.id).eq("auth_user_id", user.id).eq("request_status", "correction_requested")
      .select("id").single();
    if (updateError) throw updateError;
    requestId = updated.id;
  } else {
    const { data: requestRow, error: insertError } = await admin.from("portal_access_requests").insert({
      institution_id: invitation.institution_id,
      student_id: invitation.student_id,
      invitation_id: invitation.id,
      request_type: requestType,
      applicant_full_name: applicantName,
      applicant_email: email,
      applicant_phone: phone || null,
      relationship: requestType === "parent" ? relationship : null,
      claim_token_hash: await hash(claimToken),
      request_status: "contact_verification_pending",
      request_details: { ...requestDetails, documents: [] },
    }).select("id").single();
    if (insertError) {
      if (insertError.code === "23505") return { success: false, message: GENERIC };
      throw insertError;
    }
    requestId = requestRow.id;
  }
  const result = await claim(admin, user, requestId, claimToken);
  return { success: true, requestId, requestStatus: "pending_management_review", claim: result };
}
function requestIp(request: Request) {
  const direct = request.headers.get("cf-connecting-ip");
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return clean(direct || forwarded, 80) || "edge-client";
}
async function listRequests(admin: ReturnType<typeof createClient>, institutionId: string, status: string) {
  let query = admin.from("portal_access_requests").select(
    "id,institution_id,student_id,request_type,applicant_full_name,applicant_email,applicant_phone,relationship,guardian_id,auth_user_id,request_status,request_details,document_paths,contact_verified_at,reviewed_by,reviewed_at,review_notes,created_at,updated_at",
  ).eq("institution_id", institutionId).order("created_at", { ascending: false }).limit(250);
  if (status && status !== "all") query = query.eq("request_status", status);
  const { data, error } = await query;
  if (error) throw error;
  const ids = Array.from(new Set((data ?? []).map((row) => row.student_id)));
  const { data: students, error: studentError } = ids.length
    ? await admin.from("students").select("id,admission_no,full_name,class_name,section_name,guardian_name,application_status,status,user_id").in("id", ids)
    : { data: [], error: null };
  if (studentError) throw studentError;
  const byId = new Map((students ?? []).map((row) => [row.id, row]));
  return (data ?? []).map((row) => ({ ...row, student: byId.get(row.student_id) ?? null }));
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(request) });
  if (request.method !== "POST") return reply(request, { error: "Method not allowed." }, 405);
  try {
    const { admin, caller } = clients(request);
    const user = await getUser(caller);
    const body = await request.json() as Record<string, unknown>;
    const action = clean(body.action, 48);

    if (action === "submit_request") {
      const input = body.registration && typeof body.registration === "object"
        ? body.registration as Record<string, unknown>
        : body;
      const result = await submitRequest(admin, user, input, request);
      if (result.success) return reply(request, result);
      return reply(request, result, result.rateLimited ? 429 : 202);
    }

    if (action === "my_requests") {
      const { data, error } = await admin.from("portal_access_requests")
        .select("id,request_type,request_status,created_at,updated_at,reviewed_at,review_notes,request_details")
        .eq("auth_user_id", user.id).order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return reply(request, { requests: data ?? [] });
    }

    if (action === "register_document") {
      const requestId = clean(body.requestId, 64);
      const fileName = clean(body.fileName, 180);
      const docType = clean(body.documentType, 60);
      if (!/^[0-9a-f-]{36}$/i.test(requestId) || !/^[a-zA-Z0-9._-]{1,180}$/.test(fileName) || !docType) {
        return reply(request, { error: "Select a valid request and document." }, 400);
      }
      const { data: registration, error } = await admin.from("portal_access_requests")
        .select("id,institution_id,request_status,request_details,auth_user_id")
        .eq("id", requestId).eq("auth_user_id", user.id).maybeSingle();
      if (error) throw error;
      if (!registration || !["pending_management_review","correction_requested","documents_required"].includes(registration.request_status)) {
        return reply(request, { error: "This registration request is not accepting documents." }, 403);
      }
      const { data: storedFiles, error: storageError } = await admin.storage.from(BUCKET).list(requestId);
      if (storageError) throw storageError;
      const stored = (storedFiles ?? []).find((file) => file.name === fileName);
      if (!stored) return reply(request, { error: "The uploaded document could not be verified." }, 400);
      const settings = await admin.from("portal_registration_settings").select("required_document_types,allowed_document_mime_types,max_document_size_bytes")
        .eq("institution_id", registration.institution_id).maybeSingle();
      if (settings.error) throw settings.error;
      const details = (registration.request_details ?? {}) as Record<string, unknown>;
      const documents = Array.isArray(details.documents) ? details.documents as Record<string, unknown>[] : [];
      const path = requestId + "/" + fileName;
      const existingDoc = documents.find((document) => document.path === path);
      const doc = { type: docType, path, fileName, uploadedAt: new Date().toISOString(), size: stored.metadata?.size ?? null, contentType: stored.metadata?.mimetype ?? null };
      const nextDocuments = existingDoc ? documents.map((document) => document.path === path ? doc : document) : [...documents, doc];
      const { error: updateError } = await admin.from("portal_access_requests").update({
        request_details: { ...details, documents: nextDocuments },
        document_paths: nextDocuments.map((document) => String(document.path)),
        updated_at: new Date().toISOString(),
      }).eq("id", requestId);
      if (updateError) throw updateError;
      await audit(admin, { institution_id: registration.institution_id, actor_user_id: user.id, target_user_id: user.id,
        request_id: requestId, event_key: "portal_document.uploaded", event_metadata: { document_type: docType, file_name: fileName } });
      return reply(request, { success: true, document: doc });
    }

    const institutionId = clean(body.institutionId, 64);
    if (!/^[0-9a-f-]{36}$/i.test(institutionId)) return reply(request, { error: "Select a valid institution." }, 400);
    const role = await requireAdmin(admin, user, institutionId);

    if (action === "list_guardians") {
      const { data, error } = await admin.from("parent_guardians")
        .select("id,full_name,email,phone,relationship")
        .eq("institution_id", institutionId)
        .order("full_name", { ascending: true })
        .limit(500);
      if (error) throw error;
      return reply(request, { guardians: data ?? [] });
    }

    if (action === "get_settings") {
      const { data, error } = await admin.from("portal_registration_settings").select("*").eq("institution_id", institutionId).maybeSingle();
      if (error) throw error;
      return reply(request, { settings: data ?? {
        institution_id: institutionId, registration_enabled: false, student_registration_enabled: false,
        guardian_registration_enabled: false, require_invitation_code: true, require_management_approval: true,
        allow_graduated_student_accounts: false, opening_at: null, closing_at: null,
        required_student_fields: ["admission_no","full_name","date_of_birth","guardian_name","academic_session","class_name"],
        required_guardian_fields: ["admission_no","student_name","guardian_name","relationship","email"],
        eligible_academic_sessions: [], eligible_classes: [], verification_method: "email",
        required_document_types: [], max_document_size_bytes: 8388608,
        allowed_document_mime_types: ["application/pdf","image/jpeg","image/png"], notification_rules: {},
      }});
    }

    if (action === "save_settings") {
      const incoming = body.settings && typeof body.settings === "object" ? body.settings as Record<string, unknown> : {};
      const opening = incoming.opening_at ? new Date(String(incoming.opening_at)) : null;
      const closing = incoming.closing_at ? new Date(String(incoming.closing_at)) : null;
      if ((opening && !Number.isFinite(opening.getTime())) || (closing && !Number.isFinite(closing.getTime())) ||
          (opening && closing && closing.getTime() <= opening.getTime())) {
        return reply(request, { error: "The registration closing date must be after the opening date." }, 400);
      }
      const toArray = (value: unknown, fallback: string[]) => Array.isArray(value)
        ? value.map((item) => clean(item, 60)).filter(Boolean).slice(0, 20) : fallback;
      const update = {
        institution_id: institutionId,
        registration_enabled: incoming.registration_enabled === true,
        student_registration_enabled: incoming.student_registration_enabled === true,
        guardian_registration_enabled: incoming.guardian_registration_enabled === true,
        require_invitation_code: true,
        require_management_approval: true,
        allow_graduated_student_accounts: incoming.allow_graduated_student_accounts === true,
        opening_at: opening?.toISOString() ?? null,
        closing_at: closing?.toISOString() ?? null,
        required_student_fields: toArray(incoming.required_student_fields, ["admission_no","full_name","date_of_birth","guardian_name","academic_session","class_name"]),
        required_guardian_fields: toArray(incoming.required_guardian_fields, ["admission_no","student_name","guardian_name","relationship","email"]),
        eligible_academic_sessions: toArray(incoming.eligible_academic_sessions, []),
        eligible_classes: toArray(incoming.eligible_classes, []),
        verification_method: "email",
        required_document_types: toArray(incoming.required_document_types, []),
        notification_rules: incoming.notification_rules && typeof incoming.notification_rules === "object" ? incoming.notification_rules : {},
        updated_by: user.id, updated_at: new Date().toISOString(),
      };
      const { data, error } = await admin.from("portal_registration_settings").upsert(update, { onConflict: "institution_id" }).select("*").single();
      if (error) throw error;
      await audit(admin, { institution_id: institutionId, actor_user_id: user.id,
        event_key: "portal_settings.updated", entity_type: "portal_registration_settings", entity_id: institutionId,
        event_metadata: { role, registration_enabled: data.registration_enabled,
          student_registration_enabled: data.student_registration_enabled, guardian_registration_enabled: data.guardian_registration_enabled } });
      return reply(request, { settings: data });
    }

    if (action === "issue_invitation") {
      const studentId = clean(body.studentId, 64);
      const requestType = body.requestType === "parent" ? "parent" : body.requestType === "student" ? "student" : "";
      if (!requestType || !/^[0-9a-f-]{36}$/i.test(studentId)) return reply(request, { error: "Select a valid student and portal type." }, 400);
      const settings = await settingsFor(admin, institutionId);
      if (!settings || (requestType === "student" && !settings.student_registration_enabled) ||
          (requestType === "parent" && !settings.guardian_registration_enabled)) {
        return reply(request, { error: "Registration is not open for this portal type." }, 409);
      }
      const { data: student, error } = await admin.from("students")
        .select("id,admission_no,full_name,email,guardian_name,guardian_email,application_status,status,user_id")
        .eq("id", studentId).eq("institution_id", institutionId).maybeSingle();
      if (error) throw error;
      if (!student || !["approved","enrolled"].includes(student.application_status) ||
          !["active", "graduated"].includes(student.status) ||
          (student.status === "graduated" && !settings.allow_graduated_student_accounts) ||
          (requestType === "student" && student.user_id)) {
        return reply(request, { error: "This student record is not eligible for a new portal invitation." }, 409);
      }
      const email = clean(body.email ?? (requestType === "student" ? student.email : student.guardian_email), 254).toLowerCase();
      if (!isEmail(email)) return reply(request, { error: "Enter the intended student's or guardian's verified email address before issuing an invitation." }, 400);
      const token = randomToken();
      const { data: invitation, error: insertError } = await admin.from("portal_access_invitations").insert({
        institution_id: institutionId, student_id: studentId, request_type: requestType,
        invited_email: email, token_hash: await hash(token),
        expires_at: new Date(Date.now() + Math.min(30, Math.max(1, Number(body.expiresInDays) || 14)) * 86400000).toISOString(),
        created_by: user.id,
      }).select("id,expires_at").single();
      if (insertError) throw insertError;
      await audit(admin, { institution_id: institutionId, actor_user_id: user.id,
        event_key: "portal_invitation.issued", entity_type: "portal_access_invitation", entity_id: invitation.id,
        event_metadata: { student_id: studentId, request_type: requestType, expires_at: invitation.expires_at } });
      return reply(request, { invitation: { id: invitation.id, code: token, requestType, email, expiresAt: invitation.expires_at } });
    }

    if (action === "list_invitations") {
      const { data, error } = await admin.from("portal_access_invitations")
        .select("id,student_id,request_type,invited_email,expires_at,consumed_at,revoked_at,created_at")
        .eq("institution_id", institutionId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return reply(request, { invitations: data ?? [] });
    }

    if (action === "revoke_invitation") {
      const invitationId = clean(body.invitationId, 64);
      if (!/^[0-9a-f-]{36}$/i.test(invitationId)) {
        return reply(request, { error: "Select a valid invitation." }, 400);
      }
      const revokedAt = new Date().toISOString();
      const { data, error } = await admin.from("portal_access_invitations")
        .update({ revoked_at: revokedAt })
        .eq("id", invitationId)
        .eq("institution_id", institutionId)
        .is("consumed_at", null)
        .is("revoked_at", null)
        .select("id,student_id,request_type,invited_email,revoked_at")
        .maybeSingle();
      if (error) throw error;
      if (!data) return reply(request, { error: "This invitation is already used, expired, revoked or unavailable." }, 409);
      await audit(admin, {
        institution_id: institutionId, actor_user_id: user.id,
        event_key: "portal_invitation.revoked",
        entity_type: "portal_access_invitation", entity_id: data.id,
        event_metadata: { student_id: data.student_id, request_type: data.request_type, invited_email: data.invited_email },
      });
      return reply(request, { success: true, invitation: data });
    }

    if (action === "list_requests") {
      const status = clean(body.status, 48) || "all";
      return reply(request, { requests: await listRequests(admin, institutionId, status) });
    }

    if (action === "review_request") {
      const requestId = clean(body.requestId, 64);
      const decision = clean(body.decision, 48);
      const notes = clean(body.notes, 500);
      if (!/^[0-9a-f-]{36}$/i.test(requestId)) return reply(request, { error: "Select a valid registration request." }, 400);
      if (decision === "approve") {
        const { data, error } = await admin.rpc("portal_approve_access_request", {
          p_request_id: requestId, p_actor_id: user.id,
          p_guardian_id: /^[0-9a-f-]{36}$/i.test(clean(body.guardianId, 64)) ? clean(body.guardianId, 64) : null,
        });
        if (error) throw error;
        return reply(request, { result: data });
      }
      if (decision === "unlink_relationship") {
        const { data, error } = await admin.rpc("portal_unlink_guardian_relationship", {
          p_request_id: requestId,
          p_actor_id: user.id,
          p_notes: notes,
        });
        if (error) throw error;
        return reply(request, { result: data });
      }

      const decisionMap: Record<string,string> = {
        reject: "rejected", request_correction: "correction_requested",
        mark_duplicate: "duplicate", suspend: "suspended",
        restore: "approved", documents_required: "documents_required",
      };
      if (!decisionMap[decision]) return reply(request, { error: "Unsupported review action." }, 400);
      const { data: target, error: targetError } = await admin.from("portal_access_requests")
        .select("id,institution_id,auth_user_id,request_status,request_type,student_id,guardian_id")
        .eq("id", requestId).eq("institution_id", institutionId).maybeSingle();
      if (targetError) throw targetError;
      if (!target) return reply(request, { error: "Registration request not found." }, 404);

      const reviewableStatuses = ["pending_management_review","correction_requested","documents_required"];
      if (["reject","mark_duplicate","request_correction","documents_required"].includes(decision) &&
          !reviewableStatuses.includes(target.request_status)) {
        return reply(request, { error: "This request is no longer in a reviewable state." }, 409);
      }

      if (decision === "suspend" || decision === "restore") {
        const expectedStatus = decision === "suspend" ? "approved" : "suspended";
        const expectedMembershipStatus = decision === "suspend" ? "active" : "suspended";
        const { data: member, error } = await admin.from("memberships").select("id,role,status")
          .eq("institution_id", institutionId).eq("user_id", target.auth_user_id).maybeSingle();
        if (error) throw error;
        const expectedRole = target.request_type === "student" ? "student" : "parent";
        if (target.request_status !== expectedStatus || !member ||
            member.status !== expectedMembershipStatus || member.role !== expectedRole) {
          return reply(request, { error: "This portal membership is not in a valid state for this action." }, 409);
        }

        if (decision === "restore" && target.request_type === "student") {
          const { data: student, error: studentError } = await admin.from("students")
            .select("id,user_id,status,application_status")
            .eq("id", target.student_id).eq("institution_id", institutionId).maybeSingle();
          if (studentError) throw studentError;
          const { data: settings, error: settingsError } = await admin.from("portal_registration_settings")
            .select("allow_graduated_student_accounts")
            .eq("institution_id", institutionId).maybeSingle();
          if (settingsError) throw settingsError;
          if (!student || student.user_id !== target.auth_user_id ||
              !["approved","enrolled"].includes(student.application_status) ||
              !["active","graduated"].includes(student.status) ||
              (student.status === "graduated" && !settings?.allow_graduated_student_accounts)) {
            return reply(request, { error: "The student record is no longer eligible for portal restoration." }, 409);
          }
        }

        if (decision === "restore" && target.request_type === "parent") {
          const { count, error: linkError } = await admin.from("student_guardians")
            .select("student_id", { count: "exact", head: true })
            .eq("institution_id", institutionId).eq("parent_user_id", target.auth_user_id);
          if (linkError) throw linkError;
          if ((count ?? 0) < 1) {
            return reply(request, { error: "No approved child link remains. The guardian must submit a new invitation-backed request." }, 409);
          }
        }

        const { data: changed, error: membershipUpdateError } = await admin.from("memberships")
          .update({ status: decision === "suspend" ? "suspended" : "active" })
          .eq("id", member.id).eq("status", expectedMembershipStatus)
          .select("id").maybeSingle();
        if (membershipUpdateError) throw membershipUpdateError;
        if (!changed) return reply(request, { error: "The portal membership changed during review. Refresh and try again." }, 409);
      } else if (["reject","mark_duplicate"].includes(decision) && target.auth_user_id) {
        const { data: member, error } = await admin.from("memberships").select("id,role,status")
          .eq("institution_id", institutionId).eq("user_id", target.auth_user_id).maybeSingle();
        if (error) throw error;
        const expectedRole = target.request_type === "student" ? "student" : "parent";
        if (member && member.role === expectedRole && member.status === "invited") {
          const { error: suspendError } = await admin.from("memberships").update({ status: "suspended" })
            .eq("id", member.id).eq("status", "invited");
          if (suspendError) throw suspendError;
        }
      }

      const { data: updated, error: updateError } = await admin.from("portal_access_requests").update({
        request_status: decisionMap[decision], review_notes: notes || null,
        reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq("id", requestId).eq("institution_id", institutionId)
        .select("id,request_status,reviewed_at,review_notes").single();
      if (updateError) throw updateError;
      await audit(admin, { institution_id: institutionId, actor_user_id: user.id, target_user_id: target.auth_user_id,
        request_id: requestId, event_key: "portal_access." + decision,
        event_metadata: { request_type: target.request_type, student_id: target.student_id, notes: notes || null } });
      return reply(request, { request: updated });
    }

    if (action === "audit_history") {
      const { data, error } = await admin.from("portal_access_audit_events").select("*")
        .eq("institution_id", institutionId).order("occurred_at", { ascending: false }).limit(200);
      if (error) throw error;
      return reply(request, { events: data ?? [] });
    }

    return reply(request, { error: "Unknown portal access action." }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Portal access request failed.";
    console.error("portal-access:", message);
    const safe = /sign in|session has expired|authorised|administrator|unsupported|closing date|valid institution|select a valid|select an eligible|registration is not open|suspended portal account|confirm your email/i.test(message)
      ? message
      : "The portal access request could not be completed. Verify your details and try again, or contact the college office.";
    return reply(request, { error: safe }, /sign in|session has expired/.test(safe) ? 401 : 400);
  }
});
