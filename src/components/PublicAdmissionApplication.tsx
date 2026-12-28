import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import '../styles/gidc-approved-interface.css'

type Props = { onBack: () => void }
type SubmissionResult = { success?: boolean; enquiryNumber?: string; message?: string; error?: string }

const documentFields = [
  { name: 'studentPhoto', label: 'Student photograph', note: 'JPG or PNG' },
  { name: 'bFormCopy', label: 'B-Form / identity document', note: 'PDF, JPG or PNG' },
  { name: 'marksheetCopy', label: 'Previous examination result', note: 'PDF, JPG or PNG' },
  { name: 'characterCertificate', label: 'Character certificate', note: 'PDF, JPG or PNG' },
] as const

const acceptedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png'])

export function PublicAdmissionApplication({ onBack }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<SubmissionResult | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!supabase) {
      setError('The college application service is not configured. Please contact the Admissions Office.')
      return
    }

    const form = event.currentTarget
    const payload = new FormData(form)
    const fileNames = documentFields.map(item => item.name)
    let totalBytes = 0
    for (const name of fileNames) {
      const file = payload.get(name)
      if (!(file instanceof File) || file.size === 0) continue
      if (!acceptedTypes.has(file.type) || file.size > 5 * 1024 * 1024) {
        setError('Each supporting document must be a PDF, JPG or PNG no larger than 5 MB.')
        return
      }
      totalBytes += file.size
    }
    if (totalBytes > 12 * 1024 * 1024) {
      setError('The combined supporting-document upload limit is 12 MB.')
      return
    }

    setBusy(true)
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admission-application', {
        body: payload,
      })
      if (invokeError) throw new Error('The application could not be submitted. Please check the reference code or contact the College Admissions Office.')
      const response = (data ?? {}) as SubmissionResult
      if (response.error) throw new Error(response.error)
      if (!response.success) throw new Error('The College Admissions Office did not confirm receipt. Please try again.')
      setResult(response)
      form.reset()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The application could not be submitted. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="gidc-application-page">
      <div className="gidc-application-topbar">
        <button type="button" className="gidc-application-back" onClick={onBack}>
          <ArrowLeft size={17}/> Back to college website
        </button>
        <span><ShieldCheck size={16}/> Official college admission intake</span>
      </div>
      <section className="gidc-application-wrap">
        <div className="gidc-application-heading">
          <p className="gidc-application-eyebrow">GOVERNMENT ISLAMIA DEGREE COLLEGE BADIN</p>
          <h1>Student admission application</h1>
          <p>Submit your information for review by the College Admissions Office. A student or guardian portal account is not created until the college verifies the application.</p>
        </div>

        {result ? (
          <section className="gidc-application-success" role="status" aria-live="polite">
            <span className="gidc-application-success-icon"><CheckCircle2 size={28}/></span>
            <p className="gidc-application-eyebrow">APPLICATION RECEIVED</p>
            <h2>Thank you. Your application has been submitted.</h2>
            <p>{result.message || 'The College Admissions Office has received your application.'}</p>
            {result.enquiryNumber && <div className="gidc-enquiry-number"><span>Enquiry number</span><strong>{result.enquiryNumber}</strong></div>}
            <p className="gidc-application-hint">Keep this enquiry number for follow-up. The college will review the details before any portal access is issued.</p>
            <button type="button" className="gidc-application-submit" onClick={onBack}>Return to college website <ArrowRight size={17}/></button>
          </section>
        ) : (
          <form className="gidc-application-form" onSubmit={submit} encType="multipart/form-data">
            <div className="gidc-application-reference">
              <label htmlFor="applicationReference">College-issued application reference <span>*</span></label>
              <input id="applicationReference" name="applicationReference" required maxLength={48} autoComplete="off" pattern="GIDC-[0-9]{4}-[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}" placeholder="GIDC-2026-ABCDE-FGHIJ"/>
              <small>Enter the single-use reference supplied by an authorised college representative. It determines the class and academic session for this application.</small>
            </div>

            <fieldset>
              <legend>01 — Student information</legend>
              <div className="gidc-application-grid">
                <label>Student full name <span>*</span><input name="studentName" required maxLength={160} autoComplete="name" placeholder="As written on official documents"/></label>
                <label>Date of birth <span>*</span><input name="dateOfBirth" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
                <label>Gender<select name="gender" defaultValue=""><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></label>
                <label>B-Form / CNIC number<input name="bFormNumber" maxLength={40} placeholder="As shown on the document"/></label>
                <label>Student mobile number <span>*</span><input name="studentPhone" type="tel" required maxLength={40} autoComplete="tel" placeholder="03XX XXXXXXX"/></label>
                <label>Student email address <span>*</span><input name="studentEmail" type="email" required maxLength={160} autoComplete="email" placeholder="name@example.com"/></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>02 — Parent or guardian information</legend>
              <div className="gidc-application-grid">
                <label>Father’s full name <span>*</span><input name="fatherName" required maxLength={160} placeholder="Father's full name"/></label>
                <label>Parent / guardian full name<input name="guardianName" maxLength={160} placeholder="Leave blank if same as father"/></label>
                <label>Relationship<select name="guardianRelationship" defaultValue=""><option value="">Select relationship</option><option>Father</option><option>Mother</option><option>Guardian</option></select></label>
                <label>Parent / guardian mobile <span>*</span><input name="guardianPhone" type="tel" required maxLength={40} placeholder="03XX XXXXXXX"/></label>
                <label>Parent / guardian email<input name="guardianEmail" type="email" maxLength={160} placeholder="name@example.com"/></label>
                <label>Parent / guardian occupation<input name="guardianOccupation" maxLength={100} placeholder="Occupation"/></label>
                <label>Emergency contact<input name="emergencyContact" type="tel" maxLength={40} placeholder="Alternative contact number"/></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>03 — Previous academic record</legend>
              <div className="gidc-application-grid">
                <label>Previous school / college<input name="previousInstitution" maxLength={180} placeholder="Institution name"/></label>
                <label>Previous examination<input name="previousExam" maxLength={120} defaultValue="Matriculation"/></label>
                <label>Board of examination<input name="previousBoard" maxLength={120} placeholder="e.g. BISE Hyderabad"/></label>
                <label>Previous roll number<input name="previousRollNumber" maxLength={60} placeholder="Roll number"/></label>
                <label>Passing year<input name="passingYear" type="number" min="1900" max={new Date().getFullYear()} placeholder="Year"/></label>
                <label>Total marks<input name="totalMarks" type="number" min="0" step="0.01" placeholder="Total marks"/></label>
                <label>Marks obtained<input name="obtainedMarks" type="number" min="0" step="0.01" placeholder="Obtained marks"/></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>04 — Address and supporting documents</legend>
              <div className="gidc-application-grid">
                <label className="gidc-application-wide">Residential address <span>*</span><textarea name="address" required maxLength={500} rows={3} placeholder="House, area, town / village, district"/></label>
                <label>City<input name="city" maxLength={80} placeholder="City / town"/></label>
              </div>
              <div className="gidc-application-files">
                {documentFields.map(item => (
                  <label className="gidc-application-file" key={item.name}>
                    <span><FileText size={17}/><b>{item.label}</b><small>{item.note} · Up to 5 MB</small></span>
                    <input type="file" name={item.name} accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"/>
                  </label>
                ))}
              </div>
              <small className="gidc-application-hint">Supporting documents are optional at submission. The college may request any missing documents during verification.</small>
            </fieldset>

            <label className="gidc-application-consent">
              <input type="checkbox" name="declaration" value="yes" required/>
              <span>I confirm that the information supplied is accurate and may be checked by Government Islamia Degree College Badin before an admission decision is made.</span>
            </label>

            <div className="gidc-application-honeypot" aria-hidden="true">
              <label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
            </div>

            {error && <div className="gidc-application-error" role="alert">{error}</div>}
            <button className="gidc-application-submit" type="submit" disabled={busy}>
              {busy ? 'Submitting application…' : 'Submit application for review'} <ArrowRight size={17}/>
            </button>
            <p className="gidc-application-footnote">Your application is stored for college review. It does not automatically create a student login or change existing college records.</p>
          </form>
        )}
      </section>
    </main>
  )
}
