import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, CheckCircle2, FileText, GraduationCap, KeyRound,
  LockKeyhole, ShieldCheck, UploadCloud, Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import "../styles/auth-experience.css";
import "../styles/portal-access.css";

type Navigate = (screen: "welcome" | "login" | "setup" | "portal-register") => void;
type RequestType = "student" | "parent";
type PortalRequest = {
  id: string;
  request_type: RequestType;
  request_status: string;
  created_at: string;
  updated_at?: string;
  reviewed_at?: string | null;
  review_notes?: string | null;
  request_details?: Record<string, unknown>;
};

const GENERIC_FAILURE =
  "We could not verify the supplied details. Check the college-issued access code and information, or contact the college office.";

function Field({
  label, value, onChange, type = "text", required = true, placeholder, autoComplete,
}: {
  label: string; value: string; onChange: (value: string) => void; type?: string;
  required?: boolean; placeholder?: string; autoComplete?: string;
}) {
  return (
    <label className="es-auth-field">
      <span>{label}</span>
      <div className="es-auth-input">
        <input type={type} value={value} required={required} maxLength={type === "email" ? 254 : 160}
          autoComplete={autoComplete} placeholder={placeholder}
          onChange={event => onChange(event.target.value)} />
      </div>
    </label>
  );
}

export function PortalRegistrationScreen({ navigate }: { navigate: Navigate }) {
  const { user, refreshUserContext } = useAuth();
  const [requestType, setRequestType] = useState<RequestType>("student");
  const [invitationCode, setInvitationCode] = useState(() => new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("code") ?? "");
  const [applicantFullName, setApplicantFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [studentFullName, setStudentFullName] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("Parent");
  const [academicSession, setAcademicSession] = useState("");
  const [className, setClassName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [myRequests, setMyRequests] = useState<PortalRequest[]>([]);
  const [correctionRequested, setCorrectionRequested] = useState(false);
  const [checkingCorrectionRequest, setCheckingCorrectionRequest] = useState(false);

  const loadMyRequests = useCallback(async () => {
    if (!user || !supabase) {
      setMyRequests([]);
      setCorrectionRequested(false);
      setCheckingCorrectionRequest(false);
      return;
    }
    setCheckingCorrectionRequest(true);
    try {
      const { data, error } = await supabase.functions.invoke("portal-access", {
        body: { action: "my_requests" },
      });
      if (error) throw error;
      const requests = Array.isArray(data?.requests) ? data.requests as PortalRequest[] : [];
      setMyRequests(requests);
      setCorrectionRequested(user.role === "student" &&
        requests.some(request => request.request_type === "student" && request.request_status === "correction_requested"));
    } catch {
      setMyRequests([]);
      setCorrectionRequested(false);
    } finally {
      setCheckingCorrectionRequest(false);
    }
  }, [user?.id, user?.role]);

  useEffect(() => {
    void loadMyRequests();
  }, [loadMyRequests, message]);

  useEffect(() => {
    if (user) {
      setApplicantFullName(user.fullName);
      setEmail(user.email);
      if (user.role === "parent") setRequestType("parent");
      else if (user.role === "student") setRequestType("student");
    }
  }, [user?.id, user?.email, user?.fullName]);

  const isFamilyAccount = user?.role === "parent";
  const canSubmit = !user || isFamilyAccount || user.unlinkedRegistration === true ||
    (user.role === "student" && correctionRequested);
  const typeLabel = requestType === "student" ? "Student portal" : "Parent / guardian portal";

  async function resendVerification(emailToSend = sentTo) {
    if (!supabase || !emailToSend) return;
    setBusy(true);
    setError("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: emailToSend,
        options: { emailRedirectTo: window.location.origin + "/" },
      });
      if (error) throw error;
      setSentTo(emailToSend);
      setMessage("A fresh verification email has been sent. Open the newest link in the same browser, then sign in.");
    } catch {
      setError("The verification email could not be resent. Wait a moment and try again, or contact the college office.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) {
      setError("The college authentication service is unavailable. Contact the college office.");
      return;
    }
    if (!canSubmit) {
      setError("This account has no correctable portal request. Contact the college office for a new authorised invitation.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!invitationCode.trim() || !applicantFullName.trim() || !studentFullName.trim() ||
        !admissionNo.trim() || !dateOfBirth || !guardianName.trim() || !normalizedEmail) {
      setError("Complete the required fields and use the access code issued by the college.");
      return;
    }
    if (requestType === "parent" && relationship.trim().length < 2) {
      setError("Enter the relationship to the student.");
      return;
    }
    if (!user && password.length < 10) {
      setError("Use a password with at least 10 characters.");
      return;
    }
    if (!user && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    const registration = {
      requestType,
      invitationCode: invitationCode.trim().toLowerCase(),
      applicantFullName: applicantFullName.trim(),
      email: normalizedEmail,
      studentFullName: studentFullName.trim(),
      admissionNo: admissionNo.trim(),
      dateOfBirth,
      guardianName: guardianName.trim(),
      phone: phone.trim(),
      relationship: requestType === "parent" ? relationship.trim() : "",
      academicSession: academicSession.trim(),
      className: className.trim(),
    };

    setBusy(true);
    try {
      if (user) {
        const { data, error: invokeError } = await supabase.functions.invoke("portal-access", {
          body: { action: "submit_request", registration },
        });
        if (invokeError) throw invokeError;
        if (data?.success !== true) throw new Error(data?.message || GENERIC_FAILURE);
        setMessage(requestType === "student"
          ? "Your request has been submitted. The college will verify the existing admission record and approve student portal access."
          : "Your request has been submitted. The college will verify it and approve the family link. No student admission record was changed.");
        await refreshUserContext();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/",
            data: {
              full_name: applicantFullName.trim(),
              portal_registration: registration,
            },
          },
        });
        // Supabase intentionally returns an ambiguous response for an existing email.
        // Do not claim that an email was sent when no confirmation message was issued.
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setMessage("An account already exists for this email. Return to login and sign in with the existing password, then choose Student / Parent registration and enter the college-issued code. When the address is still unverified, you can resend its confirmation below. Use Forgot password if needed.");
        } else if (signUpError) {
          throw signUpError;
        } else if (!data.user) {
          throw new Error(GENERIC_FAILURE);
        } else if (data.session) {
          const refreshed = await refreshUserContext();
          if (refreshed) {
            setMessage("Your email is verified and your access request has been submitted for college approval.");
          } else {
            setMessage("Your account was created. Check your email to verify the address, then return to the portal.");
            setSentTo(normalizedEmail);
          }
        } else {
          setSentTo(normalizedEmail);
          setMessage("We sent an email confirmation link. Open it using this same browser, then sign in. Your portal request will be checked against the college-issued code and admission record.");
        }
      }
    } catch (problem) {
      setError(problem instanceof Error && problem.message && !/fetch|network|function/i.test(problem.message)
        ? problem.message
        : GENERIC_FAILURE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="es-auth-page gidc-login-page es-portal-register-page">
      <section className="es-auth-main">
        <div className="es-auth-topline">
          <button type="button" className="es-auth-back" onClick={() => navigate("login")}>
            <ArrowLeft size={15} /> Back to login
          </button>
          <p>Already have access? <button type="button" onClick={() => navigate("login")}>Login</button></p>
        </div>
        <div className="es-auth-form-wrap es-portal-register-wrap">
          <section className="es-auth-card es-portal-register-card">
            <div className="es-auth-avatar gidc-login-avatar">
              <span><img src="/gidc-badin-official-logo.svg" alt="Government Islamia Degree College Badin logo" /></span>
              <i><CheckCircle2 size={11} /></i>
            </div>
            <div className="es-auth-form-heading">
              <span className="es-auth-overline">GOVERNMENT ISLAMIA DEGREE COLLEGE BADIN</span>
              <h2>Student & family portal access</h2>
              <p>Request access to an existing college admission record. The access code is issued by the college; this form cannot create an admission.</p>
            </div>

            {(sentTo || message.startsWith("An account already exists for this email.")) && message && (
              <button type="button" className="es-auth-text-button" disabled={busy}
                onClick={() => void resendVerification(sentTo || email.trim().toLowerCase())}>
                {busy ? "Sending…" : "Resend verification email (if unverified)"}
              </button>
            )}
            {message && (
              <div className="es-auth-notice es-portal-feedback" role="status">
                <CheckCircle2 size={17} />
                <div><b>{sentTo ? "Check your email" : "Request status"}</b><span>{message}</span>
                  {sentTo && <small>Verification email sent to {sentTo}</small>}
                </div>
              </div>
            )}
            {error && <div className="es-auth-error" role="alert">{error}</div>}

            {!message && (
              <form className="es-auth-form es-portal-register-form" onSubmit={submit}>
                <div className="es-portal-type-switch" role="group" aria-label="Portal type">
                  {(!user || user.unlinkedRegistration) && <button type="button" className={requestType === "student" ? "is-active" : ""}
                    onClick={() => { setRequestType("student"); if (!user) setApplicantFullName(studentFullName); }}>
                    <GraduationCap size={17} /> Student
                  </button>}
                  {(!user || user.unlinkedRegistration) && <button type="button" className={requestType === "parent" ? "is-active" : ""}
                    onClick={() => { setRequestType("parent"); if (!user && !applicantFullName.trim()) setApplicantFullName(""); }}>
                    <Users size={17} /> Parent / guardian
                  </button>}
                  {user && !user.unlinkedRegistration && <div className="es-portal-authenticated-type">{user.role === "student" ? <GraduationCap size={17}/> : <Users size={17}/>} {user.role === "student" ? "Student portal access" : "Parent / guardian access"}</div>}
                </div>

                <Field label="College-issued invitation code" value={invitationCode} onChange={setInvitationCode}
                  placeholder="Enter the single-use code" />
                <div className="es-portal-field-grid">
                  <Field label={requestType === "student" ? "Student full name" : "Parent / guardian full name"}
                    value={applicantFullName} onChange={setApplicantFullName}
                    placeholder="Enter the name recorded by the college" autoComplete="name" />
                  <Field label="Email for portal access" value={email} onChange={setEmail} type="email"
                    placeholder="you@example.com" autoComplete="email" />
                </div>

                <div className="es-portal-section-label"><GraduationCap size={16} /> Existing student record</div>
                <div className="es-portal-field-grid">
                  <Field label="Student full name" value={studentFullName} onChange={value=>{setStudentFullName(value);if(!user&&requestType==="student")setApplicantFullName(value)}}
                    placeholder="As recorded by the college" />
                  <Field label="Official admission number" value={admissionNo} onChange={setAdmissionNo}
                    placeholder="Admission number" />
                  <label className="es-auth-field"><span>Date of birth</span>
                    <div className="es-auth-input"><input type="date" required value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} /></div>
                  </label>
                  <Field label="Father / guardian name" value={guardianName} onChange={setGuardianName}
                    placeholder="As recorded by the college" />
                </div>
                {requestType === "parent" && (
                  <div className="es-portal-field-grid">
                    <Field label="Relationship to student" value={relationship} onChange={setRelationship}
                      placeholder="Parent, mother, father, guardian" />
                    <Field label="Contact phone" value={phone} onChange={setPhone} required={false}
                      placeholder="Optional contact number" />
                  </div>
                )}
                {requestType === "student" && (
                  <Field label="Contact phone (optional)" value={phone} onChange={setPhone}
                    required={false} placeholder="Optional contact number" />
                )}
                <div className="es-portal-field-grid">
                  <Field label={requestType === "student" ? "Academic session" : "Academic session (optional)"} value={academicSession} onChange={setAcademicSession}
                    required={requestType === "student"} placeholder="e.g. Batch 2026-27" />
                  <Field label={requestType === "student" ? "Class / programme" : "Class / programme (optional)"} value={className} onChange={setClassName}
                    required={requestType === "student"} placeholder="As recorded on admission" />
                </div>

                {!user && (
                  <>
                    <div className="es-portal-section-label"><LockKeyhole size={16} /> Create your sign-in password</div>
                    <div className="es-portal-field-grid">
                      <label className="es-auth-field"><span>Password (minimum 10 characters)</span>
                        <div className="es-auth-input"><LockKeyhole size={16} />
                          <input type={showPassword ? "text" : "password"} minLength={10} required
                            autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
                          <button type="button" className="es-password-toggle" onClick={() => setShowPassword(v => !v)}
                            aria-label={showPassword ? "Hide password" : "Show password"}>
                            <KeyRound size={16} />
                          </button>
                        </div>
                      </label>
                      <Field label="Confirm password" value={confirmPassword} onChange={setConfirmPassword}
                        type="password" autoComplete="new-password" placeholder="Enter password again" />
                    </div>
                  </>
                )}

                <div className="es-portal-privacy-note">
                  <ShieldCheck size={17} />
                  <span>Your information is checked privately against an existing approved record. The college reviews every requested student or family link.</span>
                </div>
                <button className="es-auth-submit" type="submit" disabled={busy || checkingCorrectionRequest || (!!user && !canSubmit)}>
                  {busy ? "Submitting securely…" : checkingCorrectionRequest ? "Checking request status…" : user ? "Submit access request" : "Create account & verify email"}
                  <ArrowRight size={17} />
                </button>
              </form>
            )}

            {message && (
              <div className="es-portal-actions">
                <button type="button" className="es-auth-submit" onClick={() => navigate("login")}>Continue to login <ArrowRight size={17} /></button>
                {isFamilyAccount && <button type="button" className="es-auth-text-button" onClick={() => {
                  setMessage(""); setSentTo(""); setError(""); setInvitationCode(""); setStudentFullName("");
                  setAdmissionNo(""); setDateOfBirth(""); setGuardianName(""); setPhone("");
                  setRelationship("Parent"); setAcademicSession(""); setClassName("");
                }}>Request access for another child</button>}
              </div>
            )}
            {user && myRequests.length > 0 && (
              <section className="es-portal-request-history" aria-label="Your portal access requests">
                <h3>Your portal requests</h3>
                {myRequests.map(request => (
                  <article className="es-portal-request-card" key={request.id}>
                    <small>{request.request_type === "student" ? "Student portal request" : "Family portal request"}</small>
                    <b>{request.request_status.replaceAll("_", " ")}</b>
                    <span>Updated {new Date(request.updated_at ?? request.created_at).toLocaleString()}</span>
                    {request.review_notes && <p>{request.review_notes}</p>}
                  </article>
                ))}
              </section>
            )}
            <div className="es-auth-secure-note"><ShieldCheck size={15} /> Official admissions remain under college management control.</div>
          </section>
        </div>
        <footer className="es-auth-main-foot">
          <span>© {new Date().getFullYear()} Government Islamia Degree College Badin</span>
          <span>{typeLabel} · Verified access only</span>
        </footer>
      </section>
    </main>
  );
}

export function PortalAccessStatusScreen({ navigate }: { navigate: Navigate }) {
  const { user, refreshUserContext, signOut } = useAuth();
  const [requests, setRequests] = useState<PortalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [documentTypes, setDocumentTypes] = useState<Record<string,string>>({});

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setError("");
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("portal-access", { body: { action: "my_requests" } });
      if (invokeError) throw invokeError;
      setRequests(Array.isArray(data?.requests) ? data.requests : []);
    } catch {
      setError("The portal request status could not be loaded. Refresh and try again.");
    } finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { void load(); }, [load]);

  async function refresh() {
    setBusy(true);
    try {
      const updated = await refreshUserContext();
      if (updated?.membershipStatus === "active") return;
      await load();
    } catch { setError("Your access status could not be refreshed. Please try again."); }
    finally { setBusy(false); }
  }

  async function uploadDocument(requestId: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !supabase) return;
    if (!["application/pdf","image/jpeg","image/png"].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError("Upload a PDF, JPG or PNG file smaller than 8 MB.");
      return;
    }
    setBusy(true);
    setError("");
    setUploadMessage("");
    let uploadedPath: string | null = null;
    try {
      const ext = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : "jpg";
      const name = crypto.randomUUID() + "." + ext;
      const path = requestId + "/" + name;
      const { error: storageError } = await supabase.storage.from("portal-registration-private")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (storageError) throw storageError;
      uploadedPath = path;
      const { data, error: registerError } = await supabase.functions.invoke("portal-access", {
        body: { action: "register_document", requestId, fileName: name, documentType: documentTypes[requestId] || "Supporting document" },
      });
      if (registerError || data?.success !== true) throw registerError ?? new Error("Document metadata could not be saved.");
      uploadedPath = null;
      setUploadMessage("Your document has been uploaded privately.");
      await load();
    } catch {
      if (uploadedPath) {
        try {
          await supabase.storage.from("portal-registration-private").remove([uploadedPath]);
        } catch {
          // Keep the original upload error visible even if best-effort cleanup fails.
        }
      }
      setError("The document could not be uploaded. Check the file type and size, then retry.");
    } finally { setBusy(false); }
  }

  const suspended = user?.membershipStatus === "suspended";
  const invited = user?.membershipStatus === "invited";
  const studentOrGuardian = user?.role === "student" || user?.role === "parent";
  const requiresFamilyRelink = suspended && user?.role === "parent" && user?.unlinkedRegistration === true;
  const requiresStudentReapplication = suspended && user?.role === "student" && user?.unlinkedRegistration === true;
  const canCorrectRequest = !suspended && studentOrGuardian && requests.some(request => request.request_status === "correction_requested");
  const showCorrectionAction = requiresFamilyRelink || requiresStudentReapplication || canCorrectRequest;
  const statusHeading = requiresFamilyRelink
    ? "Complete or correct family registration"
    : requiresStudentReapplication
      ? "Request student portal access again"
      : suspended
        ? "Institution access suspended"
      : studentOrGuardian
        ? user?.unlinkedRegistration
          ? "Complete or correct your registration"
          : invited ? "Portal access awaiting approval" : "Portal access status"
        : "Institution account awaiting activation";
  const statusDescription = requiresFamilyRelink
    ? "Your previous child link was removed and your portal membership is safely suspended. Use a fresh college-issued invitation to request access to the correct child. Access returns only after college approval."
    : requiresStudentReapplication
      ? "Your previous student request was not approved. The official admission remains unlinked, so you may submit a new request only with a fresh college-issued invitation. Access returns only after management approval."
      : suspended
        ? "Your institution access is currently suspended. Contact the college office for an authorised review."
        : studentOrGuardian
        ? user?.unlinkedRegistration
          ? "Your verified account does not yet have an active college portal membership. Student and family records remain inaccessible. Choose the correct portal type, enter a college-issued one-use code and submit the existing admission details for management approval."
          : "Your email identity has been recognised. The college must approve the link to the existing student or family record before portal records become available."
        : "Your staff or management membership has not been activated by college management. Workspace and student records remain unavailable until an authorised administrator activates your account.";
  return (
    <main className="es-auth-page gidc-login-page es-portal-status-page">
      <section className="es-auth-main">
        <div className="es-auth-topline">
          <button type="button" className="es-auth-back" onClick={() => navigate("login")}><ArrowLeft size={15} /> Login</button>
          <button type="button" className="es-auth-text-button" onClick={() => void signOut()}>Sign out</button>
        </div>
        <div className="es-auth-form-wrap es-portal-status-wrap">
          <section className="es-auth-card es-portal-status-card">
            <div className="es-auth-avatar gidc-login-avatar"><span><img src="/gidc-badin-official-logo.svg" alt="Government Islamia Degree College Badin logo" /></span></div>
            <div className="es-auth-form-heading">
              <span className="es-auth-overline">GOVERNMENT ISLAMIA DEGREE COLLEGE BADIN</span>
              <h2>{statusHeading}</h2>
              <p>{statusDescription}</p>
            </div>
            {error && <div className="es-auth-error" role="alert">{error}</div>}
            {uploadMessage && <div className="es-auth-notice" role="status">{uploadMessage}</div>}
            <div className="es-portal-status-summary">
              <span><b>{user?.fullName ?? "Portal user"}</b><small>{user?.email}</small></span>
              <strong>{suspended ? "Suspended" : invited ? "Pending review" : "Active"}</strong>
            </div>
            {loading ? <div className="es-portal-loading">Loading your requests…</div> : requests.length === 0
              ? <div className="es-portal-empty">
                  <p>No access request details are available. Contact the college office for help.</p>
                  {user?.unlinkedRegistration && <button type="button" className="es-auth-submit" onClick={() => navigate("portal-register")}>Correct registration details <ArrowRight size={17}/></button>}
                </div>
              : requests.map(request => (
                <article className="es-portal-request-card" key={request.id}>
                  <div><small>{request.request_type === "student" ? "Student portal request" : "Family portal request"}</small>
                    <b>{request.request_status.replaceAll("_"," ")}</b>
                    <span>Submitted {new Date(request.created_at).toLocaleString()}</span>
                  </div>
                  {request.review_notes && <p>{request.review_notes}</p>}
                  {["pending_management_review","correction_requested","documents_required"].includes(request.request_status) && (
                    <div className="es-portal-upload-row">
                      <label className="es-auth-field"><span>Document type</span>
                        <div className="es-auth-input">
                          {Array.isArray(request.request_details?.required_documents) && (request.request_details?.required_documents as string[]).length > 0
                            ? <select required value={documentTypes[request.id] ?? ""} onChange={e => setDocumentTypes(old => ({...old,[request.id]:e.target.value}))}>
                                <option value="">Choose required document…</option>
                                {(request.request_details?.required_documents as string[]).map(type => <option key={type} value={type}>{type}</option>)}
                              </select>
                            : <input value={documentTypes[request.id] ?? ""} placeholder="e.g. B-Form / ID" onChange={e => setDocumentTypes(old => ({...old,[request.id]:e.target.value}))} />}
                        </div>
                      </label>
                      <label className="es-portal-upload-button">
                        <UploadCloud size={16} /> Upload document
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          disabled={busy} onChange={e => void uploadDocument(request.id,e)} />
                      </label>
                    </div>
                  )}
                  {Array.isArray(request.request_details?.required_documents) && (request.request_details?.required_documents as string[]).length > 0 && (
                    <p className="es-portal-required-docs">Required documents: {(request.request_details?.required_documents as string[]).join(", ")}</p>
                  )}
                  {Array.isArray(request.request_details?.documents) && (request.request_details?.documents as unknown[]).length > 0 && (
                    <div className="es-portal-document-list">
                      <FileText size={15} /> {(request.request_details?.documents as Record<string,unknown>[]).map(doc => String(doc.type ?? "Document")).join(", ")}
                    </div>
                  )}
                </article>
              ))}
            {showCorrectionAction && <button type="button" className="es-auth-submit" disabled={busy} onClick={() => navigate("portal-register")}>
              {requiresFamilyRelink ? "Request access to the correct child" : requiresStudentReapplication ? "Use a fresh student invitation" : "Correct registration details"} <ArrowRight size={17} />
            </button>}
            {!suspended && <button type="button" className="es-auth-submit" disabled={busy} onClick={() => void refresh()}>
              {busy ? "Checking…" : "Check approval status"} <ArrowRight size={17} />
            </button>}
            <button type="button" className="es-auth-text-button" onClick={() => navigate("login")}>Return to login</button>
          </section>
        </div>
        <footer className="es-auth-main-foot"><span>© {new Date().getFullYear()} Government Islamia Degree College Badin</span><span>Secure family access</span></footer>
      </section>
    </main>
  );
}
