import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY =
  Deno.env.get("SUPABASE_SECRET_KEY") ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  "";
const APP_ALLOWED_INSTITUTIONS = new Set([
  "20b0493c-1e73-421f-91f0-6868eeadd838",
  "1df694ac-22c1-4b5c-a2c3-a176382511bf",
]);
const BUCKET = "admission-applications";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_FILE_BYTES = 12 * 1024 * 1024;
const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png"]);
const encoder = new TextEncoder();

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Admission application service is not configured.");
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function allowedOrigin(origin: string | null) {
  if (!origin) return false;
  return origin === "https://gidcbadin.pages.dev" ||
    origin === "http://localhost:5173" ||
    origin === "http://127.0.0.1:5173" ||
    /^https:\/\/[a-z0-9-]+\.gidcbadin\.pages\.dev$/.test(origin);
}

function headersFor(origin: string | null) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (allowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin!;
    headers["Access-Control-Allow-Headers"] =
      "authorization, apikey, x-client-info, content-type";
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Max-Age"] = "600";
  }
  return headers;
}

function reply(
  body: Record<string, unknown>,
  status = 200,
  origin: string | null = null,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: headersFor(origin),
  });
}

function clean(value: FormDataEntryValue | unknown, max = 240) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max);
}

function normalizePhone(value: string) {
  return value.replace(/[^0-9]/g, "");
}

function validEmail(value: string) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const part = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return "GIDC-" + new Date().getFullYear() + "-" + part.slice(0, 5) + "-" + part.slice(5);
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

async function rateLimit(request: Request, action: string, maximum = 8) {
  const ip = request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const key = await sha256("gidc-admission:" + action + ":" + ip);
  const { data, error } = await admin.rpc("admission_application_rate_limit", {
    p_rate_key: key,
    p_window_seconds: 900,
    p_max_requests: maximum,
  });
  if (error) throw error;
  return data === true;
}

async function requireCollegeAdmin(request: Request, institutionId: string) {
  if (!APP_ALLOWED_INSTITUTIONS.has(institutionId)) {
    throw new Error("INSTITUTION_NOT_ALLOWED");
  }
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new Error("AUTH_REQUIRED");

  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) throw new Error("AUTH_REQUIRED");

  const { data: membership, error: membershipError } = await admin
    .from("memberships")
    .select("role,status")
    .eq("institution_id", institutionId)
    .eq("user_id", userData.user.id)
    .in("role", ["owner", "admin"])
    .eq("status", "active")
    .maybeSingle();
  if (membershipError) throw membershipError;
  if (!membership) throw new Error("COLLEGE_ADMIN_REQUIRED");

  return userData.user;
}

function safeFileName(value: string) {
  const stripped = value.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(-80);
  return stripped || "document";
}


function newAdmissionNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(7));
  const suffix = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return "GIDC-" + new Date().getFullYear() + "-" + suffix;
}

function documentTypeFromLabel(label: string) {
  if (label === "student-photo") return "photo";
  if (label === "identity-document") return "identity";
  if (label === "previous-result") return "previous_school";
  if (label === "character-certificate") return "other";
  return "other";
}

async function convertWebsiteApplication(
  request: Request,
  payload: Record<string, unknown>,
) {
  const institutionId = clean(payload.institutionId, 64);
  const user = await requireCollegeAdmin(request, institutionId);
  const enquiryId = clean(payload.enquiryId, 64);
  if (!enquiryId) {
    return { status: 400, body: { error: "Select an application to convert." } };
  }

  const { data: enquiry, error: enquiryError } = await admin
    .from("admission_enquiries")
    .select("*")
    .eq("id", enquiryId)
    .eq("institution_id", institutionId)
    .maybeSingle();
  if (enquiryError) throw enquiryError;
  if (!enquiry) return { status: 404, body: { error: "The application was not found." } };
  if (enquiry.source !== "website") {
    return { status: 400, body: { error: "Only applications submitted through the GIDC website can use this conversion action." } };
  }
  if (enquiry.status === "converted" && enquiry.converted_student_id) {
    return { status: 200, body: { success: true, alreadyConverted: true, studentId: enquiry.converted_student_id } };
  }
  if (enquiry.status === "not_interested") {
    return { status: 400, body: { error: "A closed application cannot be converted." } };
  }

  const applicationDetails = (
    enquiry.application_details && typeof enquiry.application_details === "object"
      ? enquiry.application_details
      : {}
  ) as Record<string, unknown>;
  const labels = Array.isArray(applicationDetails.document_labels)
    ? applicationDetails.document_labels as { path?: string; label?: string }[]
    : [];
  const storedPaths = Array.isArray(enquiry.document_paths)
    ? enquiry.document_paths.filter((item: unknown) => typeof item === "string") as string[]
    : [];
  const labelByPath = new Map(labels.filter(item => item.path).map(item => [String(item.path), String(item.label ?? "document")]));
  const studentId = crypto.randomUUID();
  const admissionNo = newAdmissionNumber();
  const createdObjects: string[] = [];
  const studentDocuments: {
    document_type: string;
    title: string;
    file_name: string;
    storage_path: string;
    mime_type: string;
    file_size: number;
  }[] = [];

  try {
    for (const sourcePath of storedPaths) {
      if (
        !sourcePath.startsWith(institutionId + "/") ||
        sourcePath.includes("..") ||
        sourcePath.split("/").length !== 3
      ) {
        throw new Error("An application document path is invalid.");
      }

      const { data: blob, error: downloadError } = await admin
        .storage.from(BUCKET)
        .download(sourcePath);
      if (downloadError || !blob) throw downloadError ?? new Error("An application document could not be read.");
      if (blob.size <= 0 || blob.size > MAX_FILE_BYTES) {
        throw new Error("An application document exceeds the allowed file size.");
      }

      const originalName = safeFileName(sourcePath.split("/").pop() ?? "document");
      const label = labelByPath.get(sourcePath) ?? "document";
      const docType = documentTypeFromLabel(label);
      const destinationPath = institutionId + "/" + studentId + "/" + docType + "-" + originalName;
      const mimeType = blob.type || "application/octet-stream";
      const { error: uploadError } = await admin
        .storage.from("student-files")
        .upload(destinationPath, blob, {
          contentType: mimeType,
          upsert: false,
        });
      if (uploadError) throw uploadError;
      createdObjects.push(destinationPath);

      studentDocuments.push({
        document_type: docType,
        title: label.replaceAll("-", " "),
        file_name: originalName,
        storage_path: destinationPath,
        mime_type: mimeType,
        file_size: blob.size,
      });
    }

    const { data, error } = await admin.rpc("convert_website_admission_application", {
      p_institution_id: institutionId,
      p_enquiry_id: enquiryId,
      p_student_id: studentId,
      p_admission_no: admissionNo,
      p_actor_id: user.id,
      p_documents: studentDocuments,
    });
    if (error) throw error;
    const result = Array.isArray(data) ? data[0] : data;

    if (!result?.created) {
      if (createdObjects.length) {
        await admin.storage.from("student-files").remove(createdObjects).catch(() => undefined);
      }
      return {
        status: 200,
        body: { success: true, alreadyConverted: true, studentId: result?.student_id ?? enquiry.converted_student_id },
      };
    }

    // Keep the original intake files private as the application audit copy.
    // The same documents are also registered in the student's private file vault.

    return {
      status: 200,
      body: {
        success: true,
        studentId: result.student_id,
        admissionNo,
        message: "The reviewed application has been converted. Student, guardian and document records have been created.",
      },
    };
  } catch (error) {
    if (createdObjects.length) {
      await admin.storage.from("student-files").remove(createdObjects).catch(() => undefined);
    }
    throw error;
  }
}

async function handleJson(request: Request, payload: Record<string, unknown>) {
  const action = clean(payload.action, 40);

  if (action === "validate_code") {
    if (!await rateLimit(request, "validate-code", 20)) {
      return { status: 429, body: { error: "Too many attempts. Please try again later." } };
    }
    const code = clean(payload.code, 48).toUpperCase();
    if (!/^GIDC-\d{4}-[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/.test(code)) {
      return { status: 400, body: { error: "Enter the application reference provided by the college." } };
    }
    const hash = await sha256(code);
    const { data, error } = await admin
      .from("admission_application_codes")
      .select("institution_id,class_applied_for,academic_session,intended_email,intended_phone,expires_at,used_at,revoked_at")
      .eq("code_hash", hash)
      .maybeSingle();
    if (error) throw error;
    if (
      !data ||
      !APP_ALLOWED_INSTITUTIONS.has(data.institution_id) ||
      data.used_at ||
      data.revoked_at ||
      new Date(data.expires_at).getTime() <= Date.now()
    ) {
      return { status: 400, body: { error: "This application reference is invalid, expired or already used. Contact the college for a new reference." } };
    }
    return {
      status: 200,
      body: {
        valid: true,
        classAppliedFor: data.class_applied_for,
        academicSession: data.academic_session,
        requiresEmailMatch: Boolean(data.intended_email),
        requiresPhoneMatch: Boolean(data.intended_phone),
        expiresAt: data.expires_at,
      },
    };
  }

  if (action === "issue_code") {
    const institutionId = clean(payload.institutionId, 64);
    const user = await requireCollegeAdmin(request, institutionId);
    const classAppliedFor = clean(payload.classAppliedFor, 120);
    const academicSession = clean(payload.academicSession, 40);
    const intendedEmail = clean(payload.intendedEmail, 160).toLowerCase();
    const intendedPhone = clean(payload.intendedPhone, 40);
    const expiresInDays = Math.max(1, Math.min(30, Number(payload.expiresInDays) || 14));
    if (!classAppliedFor) {
      return { status: 400, body: { error: "Select the class or programme for this reference." } };
    }
    if (!validEmail(intendedEmail)) {
      return { status: 400, body: { error: "Enter a valid email address or leave it blank." } };
    }
    const code = randomCode();
    const codeHash = await sha256(code);
    const expiresAt = new Date(Date.now() + expiresInDays * 86400000).toISOString();
    const { data, error } = await admin
      .from("admission_application_codes")
      .insert({
        institution_id: institutionId,
        code_hash: codeHash,
        code_last4: code.slice(-4),
        intended_email: intendedEmail || null,
        intended_phone: intendedPhone ? normalizePhone(intendedPhone) : null,
        class_applied_for: classAppliedFor,
        academic_session: academicSession || null,
        expires_at: expiresAt,
        created_by: user.id,
      })
      .select("id,code_last4,class_applied_for,academic_session,expires_at,created_at")
      .single();
    if (error) throw error;
    return { status: 200, body: { success: true, code, reference: data } };
  }

  if (action === "list_codes") {
    const institutionId = clean(payload.institutionId, 64);
    await requireCollegeAdmin(request, institutionId);
    const { data, error } = await admin
      .from("admission_application_codes")
      .select("id,code_last4,intended_email,intended_phone,class_applied_for,academic_session,expires_at,used_at,revoked_at,created_at")
      .eq("institution_id", institutionId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return { status: 200, body: { references: data ?? [] } };
  }

  if (action === "revoke_code") {
    const institutionId = clean(payload.institutionId, 64);
    const user = await requireCollegeAdmin(request, institutionId);
    const id = clean(payload.id, 64);
    if (!id) return { status: 400, body: { error: "Select a reference to revoke." } };
    const { error } = await admin
      .from("admission_application_codes")
      .update({ revoked_at: new Date().toISOString(), revoked_by: user.id })
      .eq("id", id)
      .eq("institution_id", institutionId)
      .is("used_at", null)
      .is("revoked_at", null);
    if (error) throw error;
    return { status: 200, body: { success: true } };
  }

  if (action === "convert_application") {
    if (!await rateLimit(request, "convert-application", 20)) {
      return { status: 429, body: { error: "Too many conversion requests. Please try again later." } };
    }
    const converted = await convertWebsiteApplication(request, payload);
    return converted;
  }

  if (action === "get_document_url") {
    const institutionId = clean(payload.institutionId, 64);
    await requireCollegeAdmin(request, institutionId);
    const path = clean(payload.path, 500);
    if (!path.startsWith(institutionId + "/") || path.includes("..")) {
      return { status: 400, body: { error: "Invalid document reference." } };
    }
    const { data: found, error: lookupError } = await admin
      .from("admission_enquiries")
      .select("id")
      .eq("institution_id", institutionId)
      .contains("document_paths", [path])
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (!found) return { status: 404, body: { error: "Document not found." } };
    const { data, error } = await admin.storage.from(BUCKET).createSignedUrl(path, 90);
    if (error) throw error;
    return { status: 200, body: { signedUrl: data.signedUrl } };
  }

  return { status: 400, body: { error: "Unsupported action." } };
}

async function handleSubmission(request: Request) {
  if (!await rateLimit(request, "submit-application", 5)) {
    return { status: 429, body: { error: "Too many applications from this connection. Please contact the College Admissions Office." } };
  }

  const form = await request.formData();
  if (clean(form.get("website"), 160)) {
    return { status: 400, body: { error: "The application could not be accepted." } };
  }

  const code = clean(form.get("applicationReference"), 48).toUpperCase();
  if (!/^GIDC-\d{4}-[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/.test(code)) {
    return { status: 400, body: { error: "Enter the application reference provided by the college." } };
  }
  const codeHash = await sha256(code);
  const { data: reference, error: referenceError } = await admin
    .from("admission_application_codes")
    .select("institution_id,intended_email,intended_phone,class_applied_for,academic_session,expires_at,used_at,revoked_at")
    .eq("code_hash", codeHash)
    .maybeSingle();
  if (referenceError) throw referenceError;
  if (
    !reference ||
    !APP_ALLOWED_INSTITUTIONS.has(reference.institution_id) ||
    reference.used_at ||
    reference.revoked_at ||
    new Date(reference.expires_at).getTime() <= Date.now()
  ) {
    return { status: 400, body: { error: "This application reference is invalid, expired or already used. Contact the college for a new reference." } };
  }

  const studentName = clean(form.get("studentName"), 160);
  const dobText = clean(form.get("dateOfBirth"), 10);
  const fatherName = clean(form.get("fatherName"), 160);
  const guardianName = clean(form.get("guardianName"), 160) || fatherName;
  const guardianRelationship = clean(form.get("guardianRelationship"), 60);
  const guardianPhone = clean(form.get("guardianPhone"), 40);
  const guardianEmail = clean(form.get("guardianEmail"), 160).toLowerCase();
  const studentEmail = clean(form.get("studentEmail"), 160).toLowerCase();
  const studentPhone = clean(form.get("studentPhone"), 40);
  const gender = clean(form.get("gender"), 30);
  const bFormNumber = clean(form.get("bFormNumber"), 40);
  const address = clean(form.get("address"), 500);
  const city = clean(form.get("city"), 80);
  const previousInstitution = clean(form.get("previousInstitution"), 180);
  const previousExam = clean(form.get("previousExam"), 120);
  const previousBoard = clean(form.get("previousBoard"), 120);
  const previousRollNumber = clean(form.get("previousRollNumber"), 60);
  const passingYear = clean(form.get("passingYear"), 4);
  const totalMarks = clean(form.get("totalMarks"), 12);
  const obtainedMarks = clean(form.get("obtainedMarks"), 12);
  const guardianOccupation = clean(form.get("guardianOccupation"), 100);
  const emergencyContact = clean(form.get("emergencyContact"), 40);
  const declaration = clean(form.get("declaration"), 10);

  if (!studentName || !fatherName || !dobText || !guardianPhone || !studentPhone || !studentEmail || !address || !declaration) {
    return { status: 400, body: { error: "Complete all required student, contact and guardian details." } };
  }
  const parsedDob = new Date(dobText + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dobText) ||
    !Number.isFinite(parsedDob.getTime()) ||
    parsedDob.toISOString().slice(0, 10) !== dobText ||
    parsedDob.getTime() > Date.now()
  ) {
    return { status: 400, body: { error: "Enter a valid date of birth." } };
  }
  if (!validEmail(studentEmail) || !validEmail(guardianEmail)) {
    return { status: 400, body: { error: "Check the email addresses and try again." } };
  }
  const passingYearNumber = passingYear ? Number(passingYear) : null;
  const totalMarksNumber = totalMarks ? Number(totalMarks) : null;
  const obtainedMarksNumber = obtainedMarks ? Number(obtainedMarks) : null;
  if (
    (passingYearNumber !== null && (!Number.isInteger(passingYearNumber) || passingYearNumber < 1900 || passingYearNumber > new Date().getFullYear())) ||
    (totalMarksNumber !== null && (!Number.isFinite(totalMarksNumber) || totalMarksNumber < 0)) ||
    (obtainedMarksNumber !== null && (!Number.isFinite(obtainedMarksNumber) || obtainedMarksNumber < 0)) ||
    (totalMarksNumber !== null && obtainedMarksNumber !== null && obtainedMarksNumber > totalMarksNumber)
  ) {
    return { status: 400, body: { error: "Check the passing year and marks. Obtained marks cannot exceed total marks." } };
  }
  if (reference.intended_email && studentEmail !== reference.intended_email) {
    return { status: 400, body: { error: "This reference was issued to a different email address. Contact the college if that needs correcting." } };
  }
  if (reference.intended_phone && normalizePhone(studentPhone) !== normalizePhone(reference.intended_phone)) {
    return { status: 400, body: { error: "This reference was issued to a different phone number. Contact the college if that needs correcting." } };
  }

  const fileDefinitions = [
    ["studentPhoto", "student-photo"],
    ["bFormCopy", "identity-document"],
    ["marksheetCopy", "previous-result"],
    ["characterCertificate", "character-certificate"],
  ] as const;
  const uploads: { path: string; field: string }[] = [];
  const files: { file: File; field: string; prefix: string }[] = [];
  let totalBytes = 0;
  for (const [field, prefix] of fileDefinitions) {
    const entry = form.get(field);
    if (!(entry instanceof File) || entry.size === 0) continue;
    if (!ALLOWED_MIME.has(entry.type) || entry.size > MAX_FILE_BYTES) {
      return { status: 400, body: { error: "Each document must be a PDF, JPG or PNG no larger than 5 MB." } };
    }
    totalBytes += entry.size;
    if (totalBytes > MAX_TOTAL_FILE_BYTES) {
      return { status: 400, body: { error: "The combined document upload limit is 12 MB." } };
    }
    files.push({ file: entry, field, prefix });
  }

  const submissionId = crypto.randomUUID();
  try {
    for (const item of files) {
      const path = reference.institution_id + "/" + submissionId + "/" + item.prefix + "-" + safeFileName(item.file.name);
      const { error } = await admin.storage.from(BUCKET).upload(path, item.file, {
        contentType: item.file.type,
        upsert: false,
      });
      if (error) throw error;
      uploads.push({ path, field: item.field });
    }

    const applicationDetails = {
      gender,
      father_name: fatherName,
      student_email: studentEmail,
      student_phone: studentPhone,
      b_form_number: bFormNumber,
      address,
      city,
      previous_institution: previousInstitution,
      previous_exam: previousExam,
      previous_board: previousBoard,
      previous_roll_number: previousRollNumber,
      passing_year: passingYear,
      total_marks: totalMarks,
      obtained_marks: obtainedMarks,
      guardian_occupation: guardianOccupation,
      emergency_contact: emergencyContact,
      document_labels: uploads.map((item) => ({
        path: item.path,
        label: fileDefinitions.find(([field]) => field === item.field)?.[1] ?? "document",
      })),
    };

    const { data, error } = await admin.rpc("submit_website_admission_application", {
      p_code_hash: codeHash,
      p_student_name: studentName,
      p_date_of_birth: dobText,
      p_guardian_name: guardianName,
      p_guardian_relationship: guardianRelationship,
      p_guardian_phone: guardianPhone,
      p_guardian_email: guardianEmail || null,
      p_submitted_by_email: studentEmail,
      p_submitted_by_phone: studentPhone,
      p_application_details: applicationDetails,
      p_document_paths: uploads.map((item) => item.path),
    });
    if (error) throw error;
    const result = Array.isArray(data) ? data[0] : data;
    return {
      status: 200,
      body: {
        success: true,
        enquiryNumber: result?.enquiry_no,
        message: "Your application has been received by the Government Islamia Degree College Badin Admissions Office. Keep your enquiry number for follow-up.",
      },
    };
  } catch (error) {
    if (uploads.length) {
      await admin.storage.from(BUCKET).remove(uploads.map((item) => item.path)).catch(() => undefined);
    }
    throw error;
  }
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: headersFor(origin) });
  }
  if (request.method !== "POST") {
    return reply({ error: "Method not allowed." }, 405, origin);
  }
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const result = await handleSubmission(request);
      return reply(result.body, result.status, origin);
    }
    const payload = await request.json() as Record<string, unknown>;
    const result = await handleJson(request, payload);
    return reply(result.body, result.status, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "AUTH_REQUIRED") return reply({ error: "Please sign in with an authorised college account." }, 401, origin);
    if (message === "COLLEGE_ADMIN_REQUIRED") return reply({ error: "Only authorised college management can issue or manage application references." }, 403, origin);
    if (message === "INSTITUTION_NOT_ALLOWED") return reply({ error: "This institution is not configured for GIDC admission references." }, 403, origin);
    if (message.includes("REFERENCE_INVALID") || message.includes("REFERENCE_EMAIL_MISMATCH") || message.includes("REFERENCE_PHONE_MISMATCH")) {
      return reply({ error: "The application reference could not be used. Check its details or contact the College Admissions Office." }, 400, origin);
    }
    console.error("admission-application error:", message);
    return reply({ error: "The application could not be completed. Please try again or contact the College Admissions Office." }, 500, origin);
  }
});
