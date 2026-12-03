import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8')
const dashboard=read('src/components/Dashboard.tsx')
const attendance=read('src/components/AttendanceWorkspace.tsx')
const modules=read('src/lib/modules.ts')
const migration=read('supabase/migrations/20261204121000_harden_attendance_registers_and_student_identity.sql')
const navCss=read('src/styles/navigation-refinement.css')
const attendanceCss=read('src/styles/attendance-enhancements.css')

const requireText=(source,pattern,message)=>{
  assert.match(source,pattern,message)
}

requireText(dashboard,/timeZone:\s*'Asia\/Karachi'/,'Dashboard must format visible dates using Pakistan Standard Time.')
requireText(dashboard,/setInterval\(\(\)\s*=>\s*setClockNow\(new Date\(\)\),\s*1000\)/,'Dashboard clock must update every second.')
requireText(dashboard,/pro-topbar-page-title/,'Top bar must show page identity and context.')
requireText(dashboard,/Website Updater/,'Authorized managers must have a labelled Website Updater shortcut.')
requireText(dashboard,/Quick Access/,'Sidebar must provide role-based Quick Access.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('students'\)/,'Global search must include student records.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('teachers'\)/,'Global search must include staff records.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('fee_invoices'\)/,'Global search must include financial records.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('fee_payments'\)/,'Global search must include payment receipts.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('admission_enquiries'\)/,'Global search must include admission enquiries.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('classes'\)/,'Global search must include classes and sections.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('exam_results'\)/,'Global search must include examination results.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('academic_sessions'\)/,'Global search must include academic sessions.')
requireText(dashboard,/(?:supabase|searchClient)\.from\('student_documents'\)/,'Global search must include student documents.')
requireText(dashboard,/\.eq\('institution_id',\s*institutionId\)/,'Every record search query must scope by institution.')
requireText(dashboard,/visibleSections\.flatMap\(section => section\.groups\)/,'Page search must honor the visible role-filtered menu.')
requireText(dashboard,/buildStats\(user!\.role, data\)/,'Lifetime management KPIs must not shrink with date analytics filters.')

requireText(attendance,/timeZone:'Asia\/Karachi'/,'Attendance dates/times must use Pakistan Standard Time.')
requireText(attendance,/setCorrectionReasons/,'Attendance must capture explicit correction reasons.')
requireText(attendance,/window\.confirm\(/,'Bulk attendance saves must require confirmation.')
requireText(attendance,/markAll\('late'\)/,'Bulk attendance must support marking all late.')
requireText(attendance,/fr_number,father_name/,'Attendance roster must load official register and father details.')
requireText(attendance,/correction_reason:correctionReasons\[person\.id\]/,'Attendance changes must send correction reasons to the database.')
requireText(attendance,/F\.R\. \'\+person\.fr_number/,'Attendance rows must display F.R. numbers when available.')

requireText(modules,/name: 'fr_number'/,'Student record forms must capture F.R. number.')
requireText(modules,/name: 'father_name'/,'Student record forms must capture father name.')
requireText(migration,/add column if not exists fr_number text/i,'Migration must add optional F.R. number.')
requireText(migration,/add column if not exists father_name text/i,'Migration must add father name.')
requireText(migration,/attendance_register_scope_uq[\s\S]*coalesce\(section_name/i,'Attendance register uniqueness must include section.')
requireText(migration,/on conflict[\s\S]*coalesce\(section_name/i,'Attendance register saves must upsert using the section-aware uniqueness scope.')
requireText(migration,/on conflict\(institution_id, student_id, attendance_date, period_label\)/i,'Attendance record writes must remain duplicate-safe.')
requireText(migration,/revoke all on function public\.save_student_attendance_register[\s\S]*from public, anon/i,'Attendance save RPCs must not be callable anonymously.')
requireText(migration,/guard_student_attendance_correction[\s\S]*correction reason of at least five characters/i,'Database must require correction reasons when changing saved attendance marks.')

const assessments=read('src/components/AssessmentWorkspace.tsx')
const examCorrectionMigration=read('supabase/migrations/20261204123000_harden_exam_result_corrections.sql')
const legacyPaymentMigration=read('supabase/migrations/20261204124500_harden_legacy_fee_payment_rpc.sql')
requireText(assessments,/correctionReason/,'Examination marks entry must capture correction reasons.')
requireText(assessments,/correctionReason\.trim\(\)\.length<10/,'Examination corrections must require a 10-character reason.')
requireText(assessments,/window\.confirm\(/,'Bulk examination mark saves must require confirmation.')
requireText(assessments,/correction_reason:draft\.correctionReason\.trim\(\)/,'Examination corrections must send the user-supplied reason.')
requireText(examCorrectionMigration,/old\.approval_status <> 'draft'[\s\S]*length\(trim\(coalesce\(new\.correction_reason,''\)\)\) < 10/i,'Database must require correction reasons for every submitted-result change.')
requireText(legacyPaymentMigration,/public\.record_fee_payment\([\s\S]*v_today[\s\S]*canonical/i,'Legacy payment RPC must delegate to the strict canonical payment implementation.')
requireText(legacyPaymentMigration,/bank_name = nullif\(btrim\(p_bank_name\)/,'Legacy payment wrapper must preserve bank metadata.')
requireText(legacyPaymentMigration,/cheque_number = nullif\(btrim\(p_cheque_number\)/,'Legacy payment wrapper must preserve cheque metadata.')
requireText(legacyPaymentMigration,/revoke all on function public\.record_fee_payment\(uuid,numeric,text,text,text,text,text\) from public, anon/i,'Legacy payment RPC must not be executable by anonymous/public callers.')

requireText(navCss,/pro-pakistan-clock/,'Pakistan clock must have responsive styling.')
requireText(navCss,/pro-search-results/,'Global search result list must have responsive styling.')
requireText(attendanceCss,/mark-late/,'Late status must have visible styling.')
requireText(attendanceCss,/attendance-correction-reason/,'Correction reason must have visible styling.')

console.log('PASS Prompt 5 hardening source regression checks.')
