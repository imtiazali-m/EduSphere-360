import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Clipboard, FileClock, RefreshCw, Save, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { invokePortalAccess } from '../lib/portalAccess'
import '../styles/portal-access.css'

type Settings = {
  registration_enabled:boolean
  student_registration_enabled:boolean
  guardian_registration_enabled:boolean
  allow_graduated_student_accounts:boolean
  opening_at:string|null
  closing_at:string|null
  required_document_types:string[]
}
type Student = {id:string;admission_no:string|null;full_name:string;class_name:string|null;guardian_name:string|null;email:string|null;guardian_email:string|null;application_status:string;status:string;user_id:string|null}
type PortalRequest = {
  id:string;student_id:string;request_type:'student'|'parent';applicant_full_name:string;applicant_email:string;
  applicant_phone:string|null;request_status:string;created_at:string;review_notes:string|null;
  student?:Student|null;request_details?:Record<string,unknown>;document_paths?:string[]
}
type PortalDocument={type?:string;path:string;fileName?:string;uploadedAt?:string;contentType?:string;size?:number|null}
const requestDocuments=(row:PortalRequest):PortalDocument[]=>{
  const raw=row.request_details?.documents
  if(Array.isArray(raw))return raw.filter((item):item is Record<string,unknown>=>Boolean(item&&typeof item==='object'&&typeof (item as Record<string,unknown>).path==='string')).map(item=>({type:String(item.type??'supporting_document'),path:String(item.path),fileName:String(item.fileName??''),uploadedAt:String(item.uploadedAt??''),contentType:String(item.contentType??''),size:typeof item.size==='number'?item.size:null}))
  return (row.document_paths??[]).map(path=>({path,fileName:path.split('/').pop()??path}))
}
const defaults:Settings={registration_enabled:false,student_registration_enabled:false,guardian_registration_enabled:false,allow_graduated_student_accounts:false,opening_at:null,closing_at:null,required_document_types:[]}
const label=(value:string)=>value.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())
const when=(value?:string|null)=>value?new Date(value).toLocaleString():'—'
const statuses=['all','pending_management_review','correction_requested','documents_required','approved','rejected','duplicate','suspended']

export function FamilyPortalAccessWorkspace({onToast}:{onToast:(message:string,error?:boolean)=>void}) {
  const {user}=useAuth()
  const [tab,setTab]=useState<'requests'|'invitations'|'settings'|'audit'>('requests')
  const [settings,setSettings]=useState<Settings>(defaults)
  const [students,setStudents]=useState<Student[]>([])
  const [requests,setRequests]=useState<PortalRequest[]>([])
  const [audit,setAudit]=useState<Record<string,unknown>[]>([])
  const [filter,setFilter]=useState('all')
  const [studentId,setStudentId]=useState('')
  const [requestType,setRequestType]=useState<'student'|'parent'>('parent')
  const [inviteEmail,setInviteEmail]=useState('')
  const [expiresInDays,setExpiresInDays]=useState('14')
  const [issued,setIssued]=useState<{code:string;email:string;expiresAt:string}|null>(null)
  const [notes,setNotes]=useState<Record<string,string>>({})
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [savedAt,setSavedAt]=useState('')
  const [documentUrls,setDocumentUrls]=useState<Record<string,string>>({})

  const institutionId=user?.institutionId ?? ''
  const call=useCallback(async <T,>(action:string,fields:Record<string,unknown>={})=>invokePortalAccess<T>({action,institutionId,...fields}),[institutionId])

  const loadStudents=useCallback(async()=>{
    if(!supabase||!institutionId)return
    const {data,error}=await supabase.from('students').select('id,admission_no,full_name,class_name,guardian_name,email,guardian_email,application_status,status,user_id').eq('institution_id',institutionId).in('application_status',['approved','enrolled']).order('full_name').limit(500)
    if(error)throw error
    setStudents((data??[]) as Student[])
  },[institutionId])

  const loadRequests=useCallback(async()=>{
    const result=await call<{requests:PortalRequest[]}>('list_requests',{status:filter})
    setRequests(result.requests??[])
  },[call,filter])

  const loadAudit=useCallback(async()=>{
    const result=await call<{events:Record<string,unknown>[]}>('audit_history')
    setAudit(result.events??[])
  },[call])

  const loadSettings=useCallback(async()=>{
    const result=await call<{settings:Settings}>('get_settings')
    setSettings({...defaults,...(result.settings??{})})
  },[call])

  const refresh=useCallback(async()=>{
    setLoading(true)
    try { await Promise.all([loadSettings(),loadStudents(),loadRequests(),loadAudit()]) }
    catch(err) { onToast(err instanceof Error?err.message:'Family portal details could not be loaded.',true) }
    finally { setLoading(false) }
  },[loadSettings,loadStudents,loadRequests,loadAudit,onToast])
  useEffect(()=>{if(user?.role==='owner'||user?.role==='admin')void refresh();else setLoading(false)},[user?.id,user?.role,refresh])
  useEffect(()=>{
    if(tab!=='requests'||loading)return
    void loadRequests().catch(err=>onToast(err instanceof Error?err.message:'Portal requests could not be refreshed.',true))
  },[filter,tab,loading,loadRequests,onToast])

  async function saveSettings(event:FormEvent) {
    event.preventDefault();setBusy(true)
    try {
      await call('save_settings',{settings})
      setSavedAt(new Date().toLocaleTimeString())
      onToast('Family portal settings saved. Registration remains invitation-only and approval-required.')
    } catch(err) { onToast(err instanceof Error?err.message:'Portal settings could not be saved.',true) }
    finally {setBusy(false)}
  }

  async function issueInvitation(event:FormEvent) {
    event.preventDefault();setBusy(true);setIssued(null)
    try {
      const result=await call<{invitation:{code:string;email:string;expiresAt:string}}>('issue_invitation',{
        studentId,requestType,email:inviteEmail.trim()||undefined,expiresInDays:Number(expiresInDays),
      })
      setIssued(result.invitation)
      onToast('A single-use invitation code was issued. Share it only with the intended person through an approved channel.')
      await loadAudit()
    } catch(err) { onToast(err instanceof Error?err.message:'The invitation could not be issued.',true) }
    finally {setBusy(false)}
  }

  async function prepareDocumentPreview(path:string) {
    if(!supabase)return
    setBusy(true)
    try {
      const {data,error}=await supabase.storage.from('portal-registration-private').createSignedUrl(path,60)
      if(error)throw error
      if(!data?.signedUrl)throw new Error('A secure preview link could not be created.')
      setDocumentUrls(current=>({...current,[path]:data.signedUrl}))
      onToast('Private document preview link created. It expires in 60 seconds.')
    } catch(err) { onToast(err instanceof Error?err.message:'The private document could not be opened.',true) }
    finally {setBusy(false)}
  }

  async function reviewRequest(requestId:string,decision:string) {
    setBusy(true)
    try {
      await call('review_request',{requestId,decision,notes:notes[requestId]??''})
      onToast('The portal request was updated.')
      await Promise.all([loadRequests(),loadStudents(),loadAudit()])
    } catch(err) { onToast(err instanceof Error?err.message:'The request could not be reviewed.',true) }
    finally {setBusy(false)}
  }

  const selectedStudent=students.find(student=>student.id===studentId)??null
  const inviteOptions=students.filter(student=>requestType==='student'?!student.user_id:true)
  const canIssueInvitation=settings.registration_enabled&&(requestType==='student'?settings.student_registration_enabled:settings.guardian_registration_enabled)
  if(user?.role!=='owner'&&user?.role!=='admin')return <section className="portal-card"><h2>Restricted workspace</h2><p>Only an active owner or administrator can manage student and guardian portal access.</p></section>

  return <section className="portal-admin-workspace">
    <header className="portal-admin-heading">
      <div><span className="portal-eyebrow">STUDENT & FAMILY ACCESS CONTROL</span><h1>Family Portal Access</h1><p>Issue student or guardian invitations, review requests, configure registration windows and inspect the audit trail.</p></div>
      <button type="button" className="portal-refresh" onClick={()=>void refresh()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </header>
    <nav className="portal-admin-tabs" aria-label="Family portal sections">
      <button className={tab==='requests'?'active':''} onClick={()=>setTab('requests')} type="button"><Users size={15}/> Requests</button>
      <button className={tab==='invitations'?'active':''} onClick={()=>setTab('invitations')} type="button"><UserPlus size={15}/> Invitations</button>
      <button className={tab==='settings'?'active':''} onClick={()=>setTab('settings')} type="button"><ShieldCheck size={15}/> Settings</button>
      <button className={tab==='audit'?'active':''} onClick={()=>setTab('audit')} type="button"><FileClock size={15}/> Audit history</button>
    </nav>
    {loading?<div className="portal-card">Loading portal access records…</div>:<>
      {tab==='requests' && <div className="portal-card">
        <div className="portal-section-title"><div><h2>Portal access requests</h2><p>Requests remain unapproved until a college administrator makes a decision.</p></div><select aria-label="Filter requests" value={filter} onChange={e=>setFilter(e.target.value)}>{statuses.map(status=><option key={status} value={status}>{status==='all'?'All requests':label(status)}</option>)}</select></div>
        <div className="portal-admin-request-list">
          {requests.length===0?<p className="portal-empty">No requests match this filter.</p>:requests.map(row=><article className="portal-admin-request" key={row.id}>
            <div className="portal-request-main">
              <div><b>{row.applicant_full_name}</b><small>{row.request_type==='student'?'Student account':'Parent / guardian account'} · {row.applicant_email}</small></div>
              <span className="portal-status">{label(row.request_status)}</span>
            </div>
            <div className="portal-request-student"><span>Student: <b>{row.student?.full_name??'Record not available'}</b></span><span>Admission no.: <b>{row.student?.admission_no??'—'}</b></span><span>Class: <b>{row.student?.class_name??'—'}</b></span><span>Submitted: <b>{when(row.created_at)}</b></span></div>
            {requestDocuments(row).length>0&&<div className="portal-admin-documents"><b>Submitted documents</b>{requestDocuments(row).map(doc=><div className="portal-admin-document" key={doc.path}><span><strong>{label(doc.type??'supporting_document')}</strong><small>{doc.fileName||doc.path.split('/').pop()} · {doc.contentType||'File'} · {doc.size?Math.round(doc.size/1024)+' KB':'Size not available'}</small></span>{documentUrls[doc.path]?<a href={documentUrls[doc.path]} target="_blank" rel="noreferrer">Open private preview</a>:<button type="button" className="portal-secondary small" disabled={busy} onClick={()=>void prepareDocumentPreview(doc.path)}>Prepare secure preview</button>}</div>)}</div>}
            <label className="portal-admin-note"><span>Review note</span><textarea rows={2} value={notes[row.id]??row.review_notes??''} onChange={e=>setNotes(current=>({...current,[row.id]:e.target.value}))} placeholder="Optional note for the applicant or audit record"/></label>
            <div className="portal-review-actions">
              <button type="button" className="portal-primary small" disabled={busy||row.request_status==='approved'} onClick={()=>void reviewRequest(row.id,'approve')}>Approve</button>
              <button type="button" className="portal-secondary small" disabled={busy} onClick={()=>void reviewRequest(row.id,'request_correction')}>Request correction</button>
              <button type="button" className="portal-secondary small" disabled={busy} onClick={()=>void reviewRequest(row.id,'documents_required')}>Request documents</button>
              <button type="button" className="portal-danger small" disabled={busy} onClick={()=>void reviewRequest(row.id,'reject')}>Reject</button>
              <button type="button" className="portal-danger small" disabled={busy} onClick={()=>void reviewRequest(row.id,'mark_duplicate')}>Mark duplicate</button>
              {row.request_status==='suspended' && <button type="button" className="portal-secondary small" disabled={busy} onClick={()=>void reviewRequest(row.id,'restore')}>Restore access</button>}
              <button type="button" className="portal-danger small" disabled={busy} onClick={()=>void reviewRequest(row.id,'suspend')}>Suspend</button>
            </div>
          </article>)}
        </div>
      </div>}
      {tab==='invitations' && <div className="portal-card">
        <div className="portal-card-heading"><span className="portal-icon"><UserPlus size={18}/></span><div><h2>Issue a college invitation</h2><p>Only students with approved or enrolled admission records can receive a new portal invitation.</p></div></div>
        <form className="portal-form" onSubmit={issueInvitation}>
          <label><span>Existing student record</span><select required value={studentId} onChange={e=>{setStudentId(e.target.value);setInviteEmail('')}}><option value="">Select an eligible student</option>{inviteOptions.map(student=><option value={student.id} key={student.id}>{student.admission_no||'No admission number'} · {student.full_name} · {student.class_name||'Class not recorded'}</option>)}</select></label>
          <div className="portal-choice-row"><button type="button" className={requestType==='student'?'active':''} onClick={()=>{setRequestType('student');setInviteEmail('');setIssued(null)}}>Student account</button><button type="button" className={requestType==='parent'?'active':''} onClick={()=>{setRequestType('parent');setInviteEmail('');setIssued(null)}}>Parent / guardian account</button></div>
          {selectedStudent && <div className="portal-student-summary"><b>{selectedStudent.full_name}</b><span>{selectedStudent.admission_no||'No admission number'} · {selectedStudent.class_name||'Class not recorded'}</span><small>Invitation email default: {requestType==='student'?selectedStudent.email||'Not recorded':selectedStudent.guardian_email||'Not recorded'}</small></div>}
          <label><span>{requestType==='student'?'Student email address':'Parent / guardian email address'}</span><input type="email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="Enter the intended recipient email"/></label>
          <label><span>Invitation expiry (days)</span><select value={expiresInDays} onChange={e=>setExpiresInDays(e.target.value)}><option value="1">1 day</option><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option></select></label>
          <button className="portal-primary" type="submit" disabled={busy||!studentId||!canIssueInvitation}>{busy?'Issuing…':'Issue single-use invitation'} <ArrowRight size={16}/></button>
          {!canIssueInvitation&&<p className="portal-privacy-note">Enable portal registration and the selected account type in Settings before issuing invitations.</p>}
        </form>
        {issued && <div className="portal-invitation-result">
          <b>Invitation issued</b><small>For {issued.email} · expires {when(issued.expiresAt)}</small>
          <code>{issued.code}</code>
          <button type="button" className="portal-secondary" onClick={async()=>{try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard access is unavailable. Select the invitation code to copy it manually.');await navigator.clipboard.writeText(issued.code);onToast('Invitation code copied.')}catch(err){onToast(err instanceof Error?err.message:'Select the invitation code to copy it manually.',true)}}}><Clipboard size={15}/> Copy invitation code</button>
          <p>This code is displayed only once. Send it privately to the intended recipient. Do not post it publicly or send it to an unverified contact.</p>
        </div>}
      </div>}
      {tab==='settings' && <div className="portal-card">
        <div className="portal-card-heading"><span className="portal-icon"><ShieldCheck size={18}/></span><div><h2>Registration controls</h2><p>All invitations remain required, and all portal requests require management approval.</p></div></div>
        <form className="portal-settings-form" onSubmit={saveSettings}>
          <label className="portal-toggle"><input type="checkbox" checked={settings.registration_enabled} onChange={e=>setSettings(current=>({...current,registration_enabled:e.target.checked}))}/><span><b>Enable portal registration</b><small>Keep disabled until your office is ready to issue invitations.</small></span></label>
          <label className="portal-toggle"><input type="checkbox" checked={settings.student_registration_enabled} onChange={e=>setSettings(current=>({...current,student_registration_enabled:e.target.checked}))}/><span><b>Allow student account requests</b><small>Requires a verified email, valid invitation and existing student record.</small></span></label>
          <label className="portal-toggle"><input type="checkbox" checked={settings.guardian_registration_enabled} onChange={e=>setSettings(current=>({...current,guardian_registration_enabled:e.target.checked}))}/><span><b>Allow parent / guardian requests</b><small>Requires an invitation tied to the selected student and guardian details.</small></span></label>
          <label className="portal-toggle"><input type="checkbox" checked={settings.allow_graduated_student_accounts} onChange={e=>setSettings(current=>({...current,allow_graduated_student_accounts:e.target.checked}))}/><span><b>Allow graduated students</b><small>Leave off unless alumni portal access has been formally approved.</small></span></label>
          <div className="portal-field-grid"><label><span>Registration opens (optional)</span><input type="datetime-local" value={settings.opening_at?new Date(settings.opening_at).toISOString().slice(0,16):''} onChange={e=>setSettings(current=>({...current,opening_at:e.target.value?new Date(e.target.value).toISOString():null}))}/></label><label><span>Registration closes (optional)</span><input type="datetime-local" value={settings.closing_at?new Date(settings.closing_at).toISOString().slice(0,16):''} onChange={e=>setSettings(current=>({...current,closing_at:e.target.value?new Date(e.target.value).toISOString():null}))}/></label></div>
          <label><span>Required document types (comma separated)</span><input value={settings.required_document_types.join(', ')} onChange={e=>setSettings(current=>({...current,required_document_types:e.target.value.split(',').map(v=>v.trim()).filter(Boolean)}))} placeholder="e.g. identity_document, student_document"/></label>
          <div className="portal-security-reminder"><ShieldCheck size={17}/><span>Invitation code and college approval are always enforced by the server; these protections cannot be disabled from this screen.</span></div>
          <button className="portal-primary" type="submit" disabled={busy}>{busy?'Saving…':'Save registration controls'} <Save size={16}/></button>
          {savedAt&&<small>Last saved {savedAt}</small>}
        </form>
      </div>}
      {tab==='audit' && <div className="portal-card">
        <div className="portal-section-title"><div><h2>Portal access audit history</h2><p>Recent invitation, request, review and document events.</p></div><button type="button" className="portal-refresh" onClick={()=>void loadAudit()}><RefreshCw size={14}/> Refresh</button></div>
        {audit.length===0?<p className="portal-empty">No portal access events have been recorded.</p>:<div className="portal-audit-list">{audit.map((event,index)=><article key={String(event.id??index)}><b>{label(String(event.event_key??'Portal event'))}</b><small>{when(String(event.occurred_at??event.created_at??''))} · {String(event.event_metadata?JSON.stringify(event.event_metadata):'')}</small></article>)}</div>}
      </div>}
    </>}
  </section>
}
