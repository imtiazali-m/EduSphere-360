import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, CheckCircle2, ClipboardCheck, Copy, FileText, KeyRound, RefreshCw,
  ShieldCheck, Users, XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { listRecords } from "../lib/data";
import { supabase } from "../lib/supabase";
import { userFacingError } from "../lib/userErrors";
import type { RecordRow } from "../lib/types";
import "../styles/portal-access.css";

type RequestStatus =
  | "contact_verification_pending" | "pending_management_review" | "correction_requested"
  | "documents_required" | "approved" | "rejected" | "duplicate" | "suspended" | "incomplete";
type PortalRequest = {
  id: string; student_id: string; request_type: "student" | "parent"; applicant_full_name: string;
  applicant_email: string; applicant_phone?: string; relationship?: string; request_status: RequestStatus;
  request_details?: Record<string, unknown>; document_paths?: string[]; created_at: string;
  reviewed_at?: string | null; review_notes?: string | null;
  student?: { id: string; admission_no?: string; full_name?: string; class_name?: string; guardian_name?: string } | null;
};
type Settings = {
  institution_id: string; registration_enabled: boolean; student_registration_enabled: boolean;
  guardian_registration_enabled: boolean; allow_graduated_student_accounts: boolean;
  opening_at: string | null; closing_at: string | null; required_student_fields: string[];
  required_guardian_fields: string[]; required_document_types: string[];
  eligible_academic_sessions: string[]; eligible_classes: string[];
  verification_method: "email"; notification_rules?: Record<string,unknown>;
};
type Invitation = { id: string; code: string; requestType: string; email: string | null; expiresAt: string };
type InvitationRecord = { id: string; student_id: string; request_type: "student"|"parent"; invited_email: string; expires_at: string; consumed_at: string|null; revoked_at: string|null; created_at: string };
type GuardianContact = { id: string; full_name: string; email?: string | null; phone?: string | null; relationship?: string | null };

const settingDefaults = (institutionId: string): Settings => ({
  institution_id: institutionId, registration_enabled: false, student_registration_enabled: false,
  guardian_registration_enabled: false, allow_graduated_student_accounts: false,
  opening_at: null, closing_at: null,
  required_student_fields: ["admission_no","full_name","date_of_birth","guardian_name","academic_session","class_name"],
  required_guardian_fields: ["admission_no","student_name","guardian_name","relationship","email"],
  eligible_academic_sessions: [], eligible_classes: [], verification_method: "email",
  required_document_types: [], notification_rules: {},
});
const statuses: { key: string; label: string }[] = [
  { key: "all", label: "All requests" }, { key: "contact_verification_pending", label: "Verification pending" },
  { key: "pending_management_review", label: "Verified / review" }, { key: "correction_requested", label: "Corrections" },
  { key: "documents_required", label: "Documents required" }, { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" }, { key: "duplicate", label: "Duplicates" },
  { key: "incomplete", label: "Incomplete" }, { key: "suspended", label: "Suspended" },
];
function formatStatus(value: string) { return value.replaceAll("_", " "); }
function localDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Date(date.getTime() - date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

export function PortalAccessWorkspace({ onToast }: { onToast: (message:string,error?:boolean)=>void }) {
  const { user, mode } = useAuth();
  const [settings,setSettings]=useState<Settings>(()=>settingDefaults(user!.institutionId));
  const [students,setStudents]=useState<RecordRow[]>([]);
  const [requests,setRequests]=useState<PortalRequest[]>([]);
  const [invitations,setInvitations]=useState<InvitationRecord[]>([]);
  const [events,setEvents]=useState<Record<string,unknown>[]>([]);
  const [guardians,setGuardians]=useState<GuardianContact[]>([]);
  const [guardianSelections,setGuardianSelections]=useState<Record<string,string>>({});
  const [filter,setFilter]=useState("all");
  const [tab,setTab]=useState<"overview"|"settings"|"invitations"|"requests"|"history">("overview");
  const [studentId,setStudentId]=useState("");
  const [requestType,setRequestType]=useState<"student"|"parent">("student");
  const [invitedEmail,setInvitedEmail]=useState("");
  const [invitation,setInvitation]=useState<Invitation|null>(null);
  const [reviewNotes,setReviewNotes]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  const invoke=useCallback(async (action:string,extra:Record<string,unknown>={})=>{
    if(!supabase) throw new Error("Supabase is not configured.");
    const {data,error}=await supabase.functions.invoke("portal-access",{
      body:{action,institutionId:user!.institutionId,...extra},
    });
    if(error) throw error;
    if(data?.error) throw new Error(String(data.error));
    return data;
  },[user?.id,user?.institutionId]);

  const loadAll=useCallback(async ()=>{
    if(!user || !["owner","admin"].includes(user.role)) return;
    setLoading(true);setError("");
    try{
      const [settingsResult,requestResult,studentRows,eventResult,guardianResult,invitationResult]=await Promise.all([
        invoke("get_settings"),invoke("list_requests",{status:"all"}),
        listRecords(mode,user,"students"),invoke("audit_history"),invoke("list_guardians"),invoke("list_invitations"),
      ]);
      setSettings({...settingDefaults(user.institutionId),...(settingsResult.settings??{})});
      setRequests(Array.isArray(requestResult.requests)?requestResult.requests:[]);
      setStudents(studentRows);
      setEvents(Array.isArray(eventResult.events)?eventResult.events:[]);
      setGuardians(Array.isArray(guardianResult.guardians)?guardianResult.guardians:[]);
      setInvitations(Array.isArray(invitationResult.invitations)?invitationResult.invitations:[]);
    }catch(problem){
      const message=userFacingError(problem,"Portal access records could not be loaded.");
      setError(message);
    }finally{setLoading(false)}
  },[invoke,mode,user?.id,user?.institutionId,user?.role]);

  const loadInvitations=useCallback(async()=>{
    const result=await invoke("list_invitations");
    setInvitations(Array.isArray(result.invitations)?result.invitations:[]);
  },[invoke]);

  useEffect(()=>{void loadAll()},[loadAll]);

  const eligibleStudents=useMemo(()=>students.filter(row=>
    ["approved","enrolled"].includes(String(row.application_status??"")) &&
    ["active","graduated"].includes(String(row.status??"")) &&
    (settings.allow_graduated_student_accounts || row.status!=="graduated") &&
    (requestType!=="student" || !row.user_id)
  ),[students,requestType,settings.allow_graduated_student_accounts]);

  const counts=useMemo(()=>({
    total:requests.length,
    pending:requests.filter(row=>["contact_verification_pending","pending_management_review","correction_requested","documents_required"].includes(row.request_status)).length,
    verified:requests.filter(row=>row.request_status==="pending_management_review").length,
    rejected:requests.filter(row=>row.request_status==="rejected").length,
    duplicate:requests.filter(row=>row.request_status==="duplicate").length,
    incomplete:requests.filter(row=>row.request_status==="incomplete").length,
    approved:requests.filter(row=>row.request_status==="approved").length,
    suspended:requests.filter(row=>row.request_status==="suspended").length,
  }),[requests]);

  async function saveSettings(){
    setBusy(true);setError("");
    try{
      const payload={...settings,opening_at:settings.opening_at||null,closing_at:settings.closing_at||null,
        required_document_types:settings.required_document_types.map(v=>v.trim()).filter(Boolean)};
      const result=await invoke("save_settings",{settings:payload});
      setSettings({...settingDefaults(user!.institutionId),...(result.settings??{})});
      onToast("Portal registration settings saved. Registration remains closed unless explicitly enabled.");
      await loadAll();
    }catch(problem){onToast(userFacingError(problem,"Settings could not be saved."),true)}
    finally{setBusy(false)}
  }

  async function createInvitation(){
    if(!studentId){onToast("Choose an eligible existing student record first.",true);return}
    setBusy(true);setInvitation(null);
    try{
      const result=await invoke("issue_invitation",{
        studentId,requestType,email:invitedEmail.trim().toLowerCase()||undefined,expiresInDays:14,
      });
      setInvitation(result.invitation??null);
      if(!result.invitation) throw new Error("The invitation code was not returned.");
      onToast("Single-use invitation created. Share it privately with the verified student or guardian.");
      await loadInvitations();
    }catch(problem){onToast(userFacingError(problem,"The invitation could not be issued."),true)}
    finally{setBusy(false)}
  }

  async function revokeInvitation(row:InvitationRecord){
    if(window.confirm("Revoke this unused invitation? Anyone holding its code will no longer be able to use it." )!==true)return;
    setBusy(true);
    try{
      await invoke("revoke_invitation",{invitationId:row.id});
      onToast("The unused invitation has been revoked.");
      await loadInvitations();
    }catch(problem){onToast(userFacingError(problem,"The invitation could not be revoked."),true)}
    finally{setBusy(false)}
  }

  async function review(row:PortalRequest,decision:string){
    const notes=(reviewNotes[row.id]??"").trim();
    if(["request_correction","reject","mark_duplicate","unlink_relationship"].includes(decision)&&!notes){
      onToast("Enter a review note before continuing.",true);return;
    }
    setBusy(true);
    try{
      await invoke("review_request",{requestId:row.id,decision,notes,guardianId:guardianSelections[row.id]||undefined});
      onToast(decision==="approve"?"Portal account approved and linked to the existing record.":decision==="unlink_relationship"?"The incorrect child relationship was removed. Other approved child links remain intact.":"Registration review updated.");
      await loadAll();
    }catch(problem){onToast(userFacingError(problem,"The registration review could not be completed."),true)}
    finally{setBusy(false)}
  }

  async function openDocument(path:string){
    if(!supabase)return;
    const {data,error}=await supabase.storage.from("portal-registration-private").createSignedUrl(path,300);
    if(error){onToast("The private document could not be opened.",true);return}
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }

  const displayedRequests=requests.filter(row=>filter==="all"||row.request_status===filter);
  const selectedStudent=students.find(row=>row.id===studentId);

  return <div className="page-content ed360-module-page es-portal-admin-page">
    <div className="page-title-row"><div><div className="eyebrow">ACCESS CONTROL / FAMILY IDENTITY</div>
      <h1>Student &amp; Family Portal</h1><p>Verify account access to approved admission records and manage guardian relationships.</p></div>
      <button type="button" className="button button-secondary" onClick={()=>void loadAll()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>

    <nav className="ed360-operations-window-nav" aria-label="Portal access workspace">
      {(["overview","requests","invitations","settings","history"] as const).map(item=>
        <button type="button" key={item} className={tab===item?"active":""} onClick={()=>setTab(item)}>
          {item==="overview"?"Overview":item==="requests"?"Registration review":item==="invitations"?"Issue access code":item==="settings"?"Registration settings":"Audit history"}
          {item==="requests"&&<b>{counts.pending}</b>}
        </button>
      )}
    </nav>

    {error&&<div className="es-portal-admin-error" role="alert">{error}</div>}
    {loading?<div className="table-card"><div className="table-empty">Loading secure portal records…</div></div>:<>
      <section className="es-portal-admin-overview" hidden={tab!=="overview"}>
        <header><div><span>STUDENT &amp; FAMILY IDENTITIES</span><h2>Registration overview</h2><p>Access is granted only after verified invitation and management approval.</p></div>
          <span className={settings.registration_enabled?"es-portal-enabled":"es-portal-disabled"}>{settings.registration_enabled?"Registration enabled":"Registration closed"}</span>
        </header>
        <div className="es-portal-admin-metrics">
          <div><span><Users size={17}/></span><small>Total requests</small><strong>{counts.total}</strong></div>
          <div><span><Activity size={17}/></span><small>Awaiting action</small><strong>{counts.pending}</strong></div>
          <div><span><ShieldCheck size={17}/></span><small>Verified review</small><strong>{counts.verified}</strong></div>
          <div><span><CheckCircle2 size={17}/></span><small>Approved</small><strong>{counts.approved}</strong></div>
          <div><span><XCircle size={17}/></span><small>Rejected</small><strong>{counts.rejected}</strong></div>
          <div><span><ClipboardCheck size={17}/></span><small>Duplicates</small><strong>{counts.duplicate}</strong></div>
          <div><span><FileText size={17}/></span><small>Incomplete</small><strong>{counts.incomplete}</strong></div>
          <div><span><KeyRound size={17}/></span><small>Suspended</small><strong>{counts.suspended}</strong></div>
        </div>
        <div className="es-portal-admin-notice"><ShieldCheck size={18}/><div><b>Admissions remain authoritative</b><span>Public registration requests never create an admission. Student/guardian access is linked to a pre-existing approved or enrolled record, and parents can see only children approved for their account.</span></div></div>
        <div className="es-portal-admin-lower">
          <article className="table-card"><h3>Portal availability</h3><p>Student: {settings.student_registration_enabled?"Open":"Closed"} · Guardian: {settings.guardian_registration_enabled?"Open":"Closed"}</p>
            <button type="button" className="button button-secondary" onClick={()=>setTab("settings")}>Manage settings</button></article>
          <article className="table-card"><h3>Eligible admission records</h3><strong>{eligibleStudents.length}</strong><p>Approved/enrolled and eligible for a student access invitation.</p>
            <button type="button" className="button button-secondary" onClick={()=>setTab("invitations")}>Issue access code</button></article>
        </div>
      </section>

      <section className="es-portal-admin-settings table-card" hidden={tab!=="settings"}>
        <header><div><h2>Registration rules</h2><p>These controls apply to new portal requests, not official admission decisions.</p></div></header>
        <div className="es-portal-settings-grid">
          {([
            ["registration_enabled","Enable portal registration"],
            ["student_registration_enabled","Allow student access requests"],
            ["guardian_registration_enabled","Allow parent / guardian access requests"],
            ["allow_graduated_student_accounts","Allow graduated students"],
          ] as const).map(([key,label])=>
            <label className="es-portal-setting-toggle" key={key}>
              <span><b>{label}</b><small>{key==="registration_enabled"?"Master switch for all new requests.":key==="student_registration_enabled"?"Only college-invited eligible students.":key==="guardian_registration_enabled"?"Only verified invited guardians.":"Allow read-only historic student portal accounts."}</small></span>
              <input type="checkbox" checked={Boolean(settings[key])} disabled={key!=="registration_enabled"&&!settings.registration_enabled}
                onChange={event=>setSettings(old=>({...old,[key]:event.target.checked}))}/>
            </label>
          )}
        </div>
        <div className="es-portal-field-grid">
          <label className="field-label">Registration opens<input className="input-control" type="datetime-local" value={localDateTime(settings.opening_at)} onChange={e=>setSettings(old=>({...old,opening_at:e.target.value?new Date(e.target.value).toISOString():null}))}/></label>
          <label className="field-label">Registration closes<input className="input-control" type="datetime-local" value={localDateTime(settings.closing_at)} onChange={e=>setSettings(old=>({...old,closing_at:e.target.value?new Date(e.target.value).toISOString():null}))}/></label>
        </div>
        <div className="es-portal-field-grid">
          <label className="field-label">Eligible academic sessions (comma-separated; empty = all active sessions)
            <input className="input-control" value={settings.eligible_academic_sessions.join(", ")}
              onChange={e=>setSettings(old=>({...old,eligible_academic_sessions:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}))}
              placeholder="e.g. Batch 2026-27"/>
          </label>
          <label className="field-label">Eligible classes / programmes (comma-separated; empty = all active classes)
            <input className="input-control" value={settings.eligible_classes.join(", ")}
              onChange={e=>setSettings(old=>({...old,eligible_classes:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}))}
              placeholder="e.g. 12th"/>
          </label>
        </div>
        <div className="es-portal-field-grid">
          <label className="field-label">Required student fields (comma-separated)
            <input className="input-control" value={settings.required_student_fields.join(", ")}
              onChange={e=>setSettings(old=>({...old,required_student_fields:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}))}
              placeholder="admission_no, full_name, date_of_birth, guardian_name, academic_session, class_name"/>
          </label>
          <label className="field-label">Required guardian fields (comma-separated)
            <input className="input-control" value={settings.required_guardian_fields.join(", ")}
              onChange={e=>setSettings(old=>({...old,required_guardian_fields:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}))}
              placeholder="admission_no, student_name, guardian_name, relationship, email"/>
          </label>
        </div>
        <label className="field-label">Required document types (comma-separated)
          <input className="input-control" value={settings.required_document_types.join(", ")}
            onChange={e=>setSettings(old=>({...old,required_document_types:e.target.value.split(",").map(v=>v.trim()).filter(Boolean)}))}
            placeholder="e.g. B-Form, Previous marksheet"/>
        </label>
        <div className="es-portal-email-verification">
          <b>Verification method</b><span>Email confirmation (Supabase Auth). Phone/SMS verification is not enabled, so no paid SMS service is used.</span>
        </div>
        <div className="es-portal-locked-rules"><ShieldCheck size={17}/><span><b>Always enforced</b> College-issued single-use invitation, verified email, server-side student record matching, and owner/administrator approval. These mandatory controls cannot be disabled.</span></div>
        <div className="modal-actions"><button type="button" className="button button-primary" disabled={busy} onClick={()=>void saveSettings()}>{busy?"Saving…":"Save registration rules"}</button></div>
      </section>

      <section className="es-portal-admin-invitations table-card" hidden={tab!=="invitations"}>
        <header><div><h2>Issue portal access code</h2><p>Generate a single-use invitation for a student or parent linked to an existing approved admission.</p></div></header>
        <div className="es-portal-invitation-form">
          <label className="field-label">Existing student record
            <select className="input-control" value={studentId} onChange={e=>{const selected=students.find(row=>row.id===e.target.value);setStudentId(e.target.value);setInvitation(null);setInvitedEmail(String(selected?.[requestType==="student"?"email":"guardian_email"]??""))}}>
              <option value="">Select eligible student…</option>
              {eligibleStudents.map(row=><option key={row.id} value={row.id}>{String(row.full_name??"Student")} — {String(row.admission_no??"")} · {String(row.class_name??"")}</option>)}
            </select>
          </label>
          <div className="es-portal-field-grid">
            <label className="field-label">Portal type<select className="input-control" value={requestType} onChange={e=>{const next=e.target.value as "student"|"parent";setRequestType(next);setInvitation(null);setInvitedEmail(String(selectedStudent?.[next==="student"?"email":"guardian_email"]??""))}}>
              <option value="student">Student</option><option value="parent">Parent / guardian</option>
            </select></label>
            <label className="field-label">Verified recipient email<input className="input-control" type="email" required value={invitedEmail} onChange={e=>setInvitedEmail(e.target.value)} placeholder={requestType==="student"?"Student email":"Parent / guardian email"}/><small className="field-help">The one-use code is locked to this email address. A parent invitation can be issued to a different verified guardian.</small></label>
          </div>
          {selectedStudent&&<div className="es-portal-selected-student"><b>{String(selectedStudent.full_name??"")}</b><span>{String(selectedStudent.admission_no??"")} · {String(selectedStudent.class_name??"")}</span><small>Admission: {String(selectedStudent.application_status??"")}</small></div>}
          <button type="button" className="button button-primary" disabled={busy||!settings.registration_enabled||
            (requestType==="student"&&!settings.student_registration_enabled)||(requestType==="parent"&&!settings.guardian_registration_enabled)}
            onClick={()=>void createInvitation()}><KeyRound size={16}/>{busy?"Generating…":"Generate one-use access code"}</button>
          {!settings.registration_enabled&&<p className="es-portal-subtle">Enable registration in Settings before issuing invitations.</p>}
          {invitation&&<div className="es-portal-issued-code">
            <div><span>PRIVATE INVITATION CODE</span><small>Expires {new Date(invitation.expiresAt).toLocaleString()}</small></div>
            <strong>{invitation.code}</strong>
            <button type="button" className="button button-secondary" onClick={()=>{void navigator.clipboard.writeText(invitation.code);onToast("Access code copied. Share it only with the intended student or guardian.")}}><Copy size={15}/> Copy code</button>
            <p>The full code is shown once and is stored only as a hash. It becomes invalid after use or expiry.</p>
          </div>}
        </div>
      </section>

      <section className="es-portal-invitation-history table-card" hidden={tab!=="invitations"}>
        <header><div><h2>Invitation history</h2><p>Unused codes can be revoked. Used and expired invitations are retained for audit history; the original code is never displayed again.</p></div></header>
        {!invitations.length?<div className="table-empty">No invitations have been issued yet.</div>:<div className="es-portal-invitation-list">
          {invitations.map(row=>{
            const student=students.find(item=>item.id===row.student_id);
            const expired=new Date(row.expires_at).getTime()<=Date.now();
            const status=row.revoked_at?"Revoked":row.consumed_at?"Used":expired?"Expired":"Available";
            const revokable=!row.revoked_at&&!row.consumed_at&&!expired;
            return <article className="es-portal-invitation-row" key={row.id}>
              <div className="es-portal-invitation-student">
                <b>{String(student?.full_name??"Existing student record")}</b>
                <small>{String(student?.admission_no??"")} · {String(student?.class_name??"")}</small>
              </div>
              <div><small>Portal type</small><b>{row.request_type==="student"?"Student":"Parent / guardian"}</b></div>
              <div><small>Recipient email</small><b>{row.invited_email}</b></div>
              <div><small>Expires</small><b>{new Date(row.expires_at).toLocaleString()}</b></div>
              <div><small>Status</small><b className={"es-portal-invitation-state es-portal-invitation-"+status.toLowerCase()}>{status}</b></div>
              {revokable&&<button type="button" className="button button-danger" disabled={busy} onClick={()=>void revokeInvitation(row)}>Revoke</button>}
            </article>;
          })}
        </div>}
      </section>

      <section className="es-portal-admin-requests table-card" hidden={tab!=="requests"}>
        <header><div><h2>Registration review queue</h2><p>Review actual identity evidence and approve only the correct record relationship.</p></div></header>
        <div className="es-portal-status-filters">
          {statuses.map(item=><button key={item.key} type="button" className={filter===item.key?"active":""} onClick={()=>setFilter(item.key)}>{item.label} <b>{item.key==="all"?requests.length:requests.filter(row=>row.request_status===item.key).length}</b></button>)}
        </div>
        {!displayedRequests.length?<div className="table-empty">No requests in this status.</div>:<div className="es-portal-review-list">
          {displayedRequests.map(row=><article className="es-portal-review-card" key={row.id}>
            <div className="es-portal-review-head">
              <div><span>{row.request_type==="student"?"STUDENT ACCESS":"PARENT / GUARDIAN ACCESS"}</span>
                <h3>{row.applicant_full_name}</h3><p>{row.applicant_email}{row.applicant_phone?" · "+row.applicant_phone:""}</p></div>
              <strong className={"es-portal-state es-portal-state-"+row.request_status}>{formatStatus(row.request_status)}</strong>
            </div>
            <div className="es-portal-review-details">
              <span><small>Linked student record</small><b>{row.student?.full_name??"Unavailable"}</b></span>
              <span><small>Admission no.</small><b>{row.student?.admission_no??"—"}</b></span>
              <span><small>Class</small><b>{row.student?.class_name??"—"}</b></span>
              <span><small>Relationship</small><b>{row.relationship??"Student"}</b></span>
              <span><small>Email verification</small><b>{row.request_status==="contact_verification_pending"?"Pending":"Verified"}</b></span>
              <span><small>Submitted</small><b>{new Date(row.created_at).toLocaleDateString()}</b></span>
            </div>
            {row.document_paths?.length? <div className="es-portal-admin-docs"><FileText size={15}/>{row.document_paths.map(path=><button type="button" key={path} onClick={()=>void openDocument(path)}>{path.split("/").pop()}</button>)}</div>:null}
            {row.review_notes&&<p className="es-portal-review-note">Previous note: {row.review_notes}</p>}
            {row.request_type==="parent" && ["pending_management_review","correction_requested","documents_required"].includes(row.request_status) &&
              <label className="field-label">Match an existing guardian contact (optional)
                <select className="input-control" value={guardianSelections[row.id]??""}
                  onChange={e=>setGuardianSelections(old=>({...old,[row.id]:e.target.value}))}>
                  <option value="">Automatic email + name match, or create new on approval</option>
                  {guardians.map(contact=><option key={contact.id} value={contact.id}>
                    {contact.full_name} · {contact.email||"No email"}{contact.phone?" · "+contact.phone:""}
                  </option>)}
                </select>
                <small className="field-help">Select only the verified contact for this applicant. A new contact is created only after approval when no existing contact matches.</small>
              </label>}
            {["pending_management_review","correction_requested","documents_required"].includes(row.request_status)&&
              <div className="es-portal-review-actions">
                <label className="field-label">Review note (required for correction/rejection)
                  <input className="input-control" value={reviewNotes[row.id]??""} onChange={e=>setReviewNotes(old=>({...old,[row.id]:e.target.value}))} placeholder="Add a note for this applicant"/>
                </label>
                <div className="es-portal-review-buttons">
                  <button type="button" className="button button-primary" disabled={busy||row.request_status==="contact_verification_pending"} onClick={()=>void review(row,"approve")}><CheckCircle2 size={15}/> Approve &amp; link</button>
                  <button type="button" className="button button-secondary" disabled={busy} onClick={()=>void review(row,"request_correction")}>Request correction</button>
                  <button type="button" className="button button-secondary" disabled={busy} onClick={()=>void review(row,"documents_required")}>Require documents</button>
                  <button type="button" className="button button-danger" disabled={busy} onClick={()=>void review(row,"reject")}>Reject</button>
                  <button type="button" className="button button-danger" disabled={busy} onClick={()=>void review(row,"mark_duplicate")}>Mark duplicate</button>
                </div>
              </div>}
            {row.request_status==="approved"&&row.request_type==="parent"&&<div className="es-portal-review-actions">
              <label className="field-label">Reason for relationship correction
                <input className="input-control" value={reviewNotes[row.id]??""} onChange={e=>setReviewNotes(old=>({...old,[row.id]:e.target.value}))} placeholder="Explain why this child link must be removed"/>
              </label>
              <button type="button" className="button button-danger" disabled={busy||!(reviewNotes[row.id]??"").trim()}
                onClick={()=>{if(window.confirm("Remove this child from the guardian account? Other approved child links will remain.")) void review(row,"unlink_relationship")}}>
                Correct / remove this child link
              </button>
            </div>}
            {row.request_status==="approved"&&<button type="button" className="button button-danger" disabled={busy} onClick={()=>void review(row,"suspend")}>Suspend portal membership</button>}
            {row.request_status==="suspended"&&<button type="button" className="button button-secondary" disabled={busy} onClick={()=>void review(row,"restore")}>Restore portal membership</button>}
          </article>)}
        </div>}
      </section>

      <section className="es-portal-admin-history table-card" hidden={tab!=="history"}>
        <header><div><h2>Portal audit history</h2><p>Administrative decisions and invitation lifecycle events.</p></div></header>
        {!events.length?<div className="table-empty">No portal access events have been recorded.</div>:
          <div className="table-scroll"><table><thead><tr><th>Event</th><th>Time</th><th>Request</th><th>Actor</th></tr></thead><tbody>
            {events.map(event=><tr key={String(event.id)}><td>{String(event.event_key??"")}</td><td>{new Date(String(event.occurred_at)).toLocaleString()}</td><td>{String(event.request_id??"—")}</td><td>{String(event.actor_user_id??"System")}</td></tr>)}
          </tbody></table></div>}
      </section>
    </>}
  </div>;
}
