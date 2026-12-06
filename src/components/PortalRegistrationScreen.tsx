import { useCallback, useEffect, useState, type FormEvent, type ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Mail, RefreshCw, ShieldCheck, Upload, Users } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { invokePortalAccess } from '../lib/portalAccess'
import '../styles/portal-access.css'

type RequestRow = {
  id: string
  request_type: 'student' | 'parent'
  request_status: string
  created_at: string
  updated_at?: string
  reviewed_at?: string | null
  review_notes?: string | null
  request_details?: Record<string, unknown>
}
type RegistrationValues = {
  requestType: 'student' | 'parent'
  invitationCode: string
  applicantFullName: string
  studentFullName: string
  admissionNo: string
  dateOfBirth: string
  guardianName: string
  phone: string
  relationship: string
  academicSession: string
  className: string
}
const emptyValues: RegistrationValues = {
  requestType: 'student', invitationCode: '', applicantFullName: '', studentFullName: '',
  admissionNo: '', dateOfBirth: '', guardianName: '', phone: '', relationship: '',
  academicSession: '', className: '',
}
const statusLabels: Record<string,string> = {
  contact_verification_pending: 'Email verification required',
  pending_management_review: 'Awaiting college approval',
  correction_requested: 'Correction requested',
  documents_required: 'Documents required',
  approved: 'Approved',
  rejected: 'Rejected',
  duplicate: 'Duplicate request',
  suspended: 'Access suspended',
}
const dateLabel = (value?: string) => value ? new Date(value).toLocaleString() : '—'

export function PortalRegistrationScreen({ onBack }: { onBack: () => void }) {
  const [authUser,setAuthUser] = useState<User|null>(null)
  const [values,setValues] = useState<RegistrationValues>(emptyValues)
  const [requests,setRequests] = useState<RequestRow[]>([])
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [mode,setMode] = useState<'signup'|'signin'>('signup')
  const [busy,setBusy] = useState(false)
  const [loading,setLoading] = useState(true)
  const [message,setMessage] = useState('')
  const [error,setError] = useState('')
  const [verificationPending,setVerificationPending] = useState(false)
  const [documentTypes,setDocumentTypes] = useState<Record<string,string>>({})
  const [uploading,setUploading] = useState<string|null>(null)

  const refreshRequests = useCallback(async () => {
    if (!supabase || !authUser?.email_confirmed_at) return
    try {
      const result = await invokePortalAccess<{requests:RequestRow[]}>({ action:'my_requests' })
      setRequests(result.requests ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration status could not be loaded.')
    }
  },[authUser?.id,authUser?.email_confirmed_at])

  useEffect(() => {
    let alive = true
    if (!supabase) { setLoading(false); return }
    void supabase.auth.getUser().then(({data}) => {
      if (alive) {
        setAuthUser(data.user)
        setVerificationPending(Boolean(data.user && !data.user.email_confirmed_at))
      }
    }).catch(() => undefined).finally(() => { if (alive) setLoading(false) })
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => {
      if (!alive) return
      setAuthUser(session?.user ?? null)
      setVerificationPending(Boolean(session?.user && !session.user.email_confirmed_at))
      setError('')
    })
    return () => { alive = false; subscription.unsubscribe() }
  },[])

  useEffect(() => { void refreshRequests() },[refreshRequests])

  function update<K extends keyof RegistrationValues>(key: K,value: RegistrationValues[K]) {
    setValues(current => ({...current,[key]:value}))
  }

  async function signUp(event: FormEvent) {
    event.preventDefault()
    if (!supabase) { setError('The college cloud service is not available.'); return }
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: window.location.origin + '/',
          data: { portal_access_request: true },
        },
      })
      if (result.error) throw result.error
      if (result.data.user && Array.isArray(result.data.user.identities) && result.data.user.identities.length === 0) {
        throw new Error('An account may already exist with this email. Use the sign-in option instead.')
      }
      setAuthUser(result.data.user)
      if (!result.data.session || !result.data.user?.email_confirmed_at) {
        setVerificationPending(true)
        setMessage('Check your email and confirm your address. Then return to this page and sign in to complete the portal request.')
      } else {
        setVerificationPending(false)
        setMessage('Email verified. Complete the college portal request below.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The account could not be created.')
    } finally { setBusy(false) }
  }

  async function signIn(event: FormEvent) {
    event.preventDefault()
    if (!supabase) { setError('The college cloud service is not available.'); return }
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password})
      if (result.error) throw result.error
      setAuthUser(result.data.user)
      if (!result.data.user.email_confirmed_at) {
        setVerificationPending(true)
        setMessage('Confirm your email address before submitting a portal request.')
      } else {
        setVerificationPending(false)
        setMessage('Signed in. Your portal request status is shown below.')
        const state = await invokePortalAccess<{requests:RequestRow[]}>({action:'my_requests'})
        setRequests(state.requests ?? [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
    } finally { setBusy(false) }
  }

  async function sendPasswordReset() {
    if (!supabase) { setError('The college cloud service is not available.'); return }
    if (!email.trim()) { setError('Enter your registered email address first.'); return }
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: window.location.origin + '/',
      })
      if (result.error) throw result.error
      setMessage('If this address has a portal account, a password-reset link has been sent. Open it on this site to choose a new password.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A password-reset request could not be sent.')
    } finally { setBusy(false) }
  }

  async function submitRequest(event: FormEvent) {
    event.preventDefault()
    if (!authUser?.email_confirmed_at) {
      setError('Sign in with a verified email address before submitting your request.')
      return
    }
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await invokePortalAccess<{success:boolean;message?:string;requestId?:string;requestStatus?:string}>({
        action:'submit_request',
        registration:{
          ...values,
          studentFullName:values.requestType==='student'?values.applicantFullName:values.studentFullName,
          email:authUser.email ?? '',
          invitationCode:values.invitationCode.trim(),
        },
      })
      if (!result.success) throw new Error(result.message || 'The college could not verify the supplied details.')
      setMessage('Your details were verified and the request has been sent to the college for management approval. Your admission record has not been changed.')
      setValues(emptyValues)
      await refreshRequests()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The request could not be submitted.')
    } finally { setBusy(false) }
  }

  async function uploadDocument(requestId:string,event:ChangeEvent<HTMLInputElement>) {
    const file=event.target.files?.[0]
    if (!file || !supabase) return
    event.target.value=''
    if (file.size > 8*1024*1024) { setError('Each document must be 8 MB or smaller.'); return }
    if (!['application/pdf','image/jpeg','image/png'].includes(file.type)) { setError('Upload a PDF, JPG or PNG document.'); return }
    const safeName=file.name.trim().replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,150) || 'document'
    const path=requestId + '/' + Date.now() + '-' + safeName
    setUploading(requestId); setError(''); setMessage('')
    let uploadedPath:string|null=null
    try {
      const uploaded=await supabase.storage.from('portal-registration-private').upload(path,file,{contentType:file.type,upsert:false})
      if (uploaded.error) throw uploaded.error
      uploadedPath=path
      await invokePortalAccess({action:'register_document',requestId,fileName:path.split('/').pop() ?? safeName,documentType:documentTypes[requestId] || 'supporting_document'})
      setMessage('The document was uploaded to your private registration request.')
      await refreshRequests()
    } catch (err) {
      if (uploadedPath) await supabase.storage.from('portal-registration-private').remove([uploadedPath]).catch(() => undefined)
      setError(err instanceof Error ? err.message : 'The document could not be uploaded.')
    } finally { setUploading(null) }
  }

  async function signOut() {
    if (!supabase) return
    setBusy(true)
    try { await supabase.auth.signOut(); setAuthUser(null); setRequests([]); setVerificationPending(false); setMessage('You have signed out.') }
    finally { setBusy(false) }
  }

  return <main className="portal-page">
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-brand">
          <span className="portal-crest"><img src="/gidc-badin-official-logo.svg" alt=""/></span>
          <span><b>Government Islamia Degree College Badin</b><small>STUDENT & FAMILY PORTAL</small></span>
        </div>
        <button className="portal-back" type="button" onClick={onBack}><ArrowLeft size={16}/> Back to login</button>
      </header>
      <section className="portal-intro">
        <span className="portal-eyebrow">AUTHORISED PORTAL ACCESS</span>
        <h1>Connect your account to a college record.</h1>
        <p>Use the invitation code issued by the college office. Your supplied details are checked against the existing student record, and the college must approve the request before portal access is activated.</p>
        <div className="portal-trust-row"><span><ShieldCheck size={15}/> Invitation required</span><span><CheckCircle2 size={15}/> Email verification</span><span><Users size={15}/> College approval</span></div>
      </section>

      {message && <div className="portal-notice" role="status"><CheckCircle2 size={17}/><span>{message}</span></div>}
      {error && <div className="portal-error" role="alert">{error}</div>}

      {loading ? <section className="portal-card">Checking your secure session…</section> : !authUser || verificationPending ? <section className="portal-card portal-auth-card">
        <div className="portal-card-heading"><span className="portal-icon"><Mail size={18}/></span><div><h2>{verificationPending ? 'Verify your email address' : mode === 'signup' ? 'Create a portal sign-in' : 'Sign in to your portal account'}</h2><p>{verificationPending ? 'A confirmation email must be verified before your student or family request can be submitted.' : 'Student and family accounts use a separate request process; this does not create a new institution.'}</p></div></div>
        {!verificationPending && <div className="portal-tabs"><button type="button" className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setError('');setMessage('')}}>Create sign-in</button><button type="button" className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setError('');setMessage('')}}>Already registered</button></div>}
        {verificationPending ? <div className="portal-verification">
          <Mail size={24}/><b>Check {authUser?.email || email}</b>
          <p>Open the confirmation link from Supabase Auth. The link returns to this portal. Once confirmed, sign in here to continue.</p>
          <button type="button" className="portal-secondary" onClick={()=>{setVerificationPending(false);setAuthUser(null);setMode('signin')}}>I have verified my email — sign in</button>
        </div> : <form className="portal-form" onSubmit={mode==='signup'?signUp:signIn}>
          <label><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="your email address"/></label>
          <label><span>Password</span><input type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode==='signup'?10:1} required value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signup'?'At least 10 characters':'Your password'}/></label>
          <button className="portal-primary" type="submit" disabled={busy}>{busy?'Please wait…':mode==='signup'?'Create portal sign-in':'Sign in'} <ArrowRight size={16}/></button>
          {mode==='signin' && <button type="button" className="portal-forgot-password" disabled={busy} onClick={()=>void sendPasswordReset()}>Forgot your password?</button>}
        </form>}
      </section> : <section className="portal-card">
        <div className="portal-card-heading"><span className="portal-icon"><GraduationCap size={19}/></span><div><h2>Student or parent access request</h2><p>Signed in as <b>{authUser.email}</b>. These details are compared with the approved college record.</p></div></div>
        <form className="portal-form" onSubmit={submitRequest}>
          <div className="portal-choice-row">
            <button type="button" className={values.requestType==='student'?'active':''} onClick={()=>update('requestType','student')}><GraduationCap size={17}/> Student account</button>
            <button type="button" className={values.requestType==='parent'?'active':''} onClick={()=>update('requestType','parent')}><Users size={17}/> Parent / guardian account</button>
          </div>
          <label><span>College invitation code</span><input required value={values.invitationCode} onChange={e=>update('invitationCode',e.target.value)} placeholder="Enter the code supplied by the college"/></label>
          <div className="portal-field-grid">
            <label><span>{values.requestType==='student'?'Student full name':'Parent / guardian full name'}</span><input required value={values.applicantFullName} onChange={e=>update('applicantFullName',e.target.value)} /></label>
            {values.requestType==='parent' && <label><span>Student full name</span><input required value={values.studentFullName} onChange={e=>update('studentFullName',e.target.value)}/></label>}
            <label><span>Admission number</span><input required value={values.admissionNo} onChange={e=>update('admissionNo',e.target.value)}/></label>
            <label><span>Student date of birth</span><input type="date" required value={values.dateOfBirth} onChange={e=>update('dateOfBirth',e.target.value)}/></label>
            <label><span>Guardian name on college record</span><input required value={values.guardianName} onChange={e=>update('guardianName',e.target.value)}/></label>
            <label><span>Contact phone (optional)</span><input type="tel" value={values.phone} onChange={e=>update('phone',e.target.value)}/></label>
            {values.requestType==='parent' && <label><span>Relationship to student</span><input required value={values.relationship} onChange={e=>update('relationship',e.target.value)} placeholder="Parent, mother, father, guardian…"/></label>}
            <label><span>Academic session{values.requestType==='student'?'':' (optional)'}</span><input required={values.requestType==='student'} value={values.academicSession} onChange={e=>update('academicSession',e.target.value)} placeholder="e.g. 2026–27"/></label>
            <label><span>Class / programme{values.requestType==='student'?'':' (optional)'}</span><input required={values.requestType==='student'} value={values.className} onChange={e=>update('className',e.target.value)}/></label>
          </div>
          <p className="portal-privacy-note">Do not submit another person’s information unless you are authorised. These details are used only to match the invitation and the existing college record.</p>
          <button className="portal-primary" type="submit" disabled={busy}>{busy?'Checking college record…':'Submit for college review'} <ArrowRight size={16}/></button>
        </form>
        {requests.length>0 && <div className="portal-requests">
          <div className="portal-section-title"><h3>Your requests</h3><button type="button" className="portal-refresh" onClick={()=>void refreshRequests()}><RefreshCw size={14}/> Refresh</button></div>
          {requests.map(row=><article className="portal-request-row" key={row.id}>
            <div><b>{row.request_type==='student'?'Student portal':'Parent / guardian portal'}</b><small>Submitted {dateLabel(row.created_at)}</small>{row.review_notes && <p>{row.review_notes}</p>}</div>
            <span className="portal-status">{statusLabels[row.request_status] || row.request_status}</span>
            {['pending_management_review','correction_requested','documents_required'].includes(row.request_status) && <div className="portal-upload-row">
              <select aria-label="Document type" value={documentTypes[row.id] || 'supporting_document'} onChange={e=>setDocumentTypes(current=>({...current,[row.id]:e.target.value}))}>
                <option value="supporting_document">Supporting document</option><option value="identity_document">Identity document</option><option value="student_document">Student document</option><option value="guardian_document">Guardian document</option>
              </select>
              <label className="portal-upload-button"><Upload size={15}/>{uploading===row.id?'Uploading…':'Upload document'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" disabled={uploading===row.id} onChange={event=>void uploadDocument(row.id,event)}/></label>
            </div>}
          </article>)}
        </div>}
        <div className="portal-signed-actions"><button type="button" className="portal-secondary" onClick={()=>void signOut()} disabled={busy}>Sign out of portal request</button></div>
      </section>}
      <footer className="portal-footer"><ShieldCheck size={15}/> Requests are linked only after email verification and college approval. Unapproved requests do not grant access to student records.</footer>
    </div>
  </main>
}
