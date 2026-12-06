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
requireText(dashboard,/pro-nav-pending/,'Mapped but unaccepted routes must show acceptance pending, not connected.')
requireText(dashboard,/pro-nav-unavailable/,'Explicitly unavailable routes must be identified.')
if(dashboard.includes('title="Connected workspace"'))throw new Error('Mapped routes must not be marked Connected workspace before operational acceptance.')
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
requireText(attendance,/student_placements/,'Attendance roster must resolve current class/section placements.')
requireText(attendance,/correction_reason:correctionReasons\[person\.id\]/,'Attendance changes must send correction reasons to the database.')
requireText(attendance,/attendanceStatusOptions:AttendanceMark\[\].*remote.*half_day/,'Employee attendance must offer only supported remote and half-day states.')
requireText(attendance,/attendanceStatusOptions\.map/,'Attendance rows must use population-specific statuses.')
requireText(attendance,/correction_reason:correctionReasons\[person\.id\]/,'Employee attendance corrections must send correction reasons.')
requireText(attendance,/correction_reason:existing\.find/,'Attendance exports must preserve correction reasons.')
requireText(attendance,/F\.R\. \'\+person\.fr_number/,'Attendance rows must display F.R. numbers when available.')

requireText(modules,/name: 'fr_number'/,'Student record forms must capture F.R. number.')
requireText(modules,/name: 'father_name'/,'Student record forms must capture father name.')
requireText(migration,/add column if not exists fr_number text/i,'Migration must add optional F.R. number.')
requireText(migration,/add column if not exists father_name text/i,'Migration must add father name.')
requireText(migration,/attendance_register_scope_uq[\s\S]*coalesce\(section_name/i,'Attendance register uniqueness must include section.')
requireText(migration,/student_placements[\s\S]*c\.name = p_class_name/i,'Attendance database validation must accept the current effective class placement.')
requireText(migration,/on conflict[\s\S]*coalesce\(section_name/i,'Attendance register saves must upsert using the section-aware uniqueness scope.')
requireText(migration,/on conflict\(institution_id, student_id, attendance_date, period_label\)/i,'Attendance record writes must remain duplicate-safe.')
requireText(migration,/revoke all on function public\.save_student_attendance_register[\s\S]*from public, anon/i,'Attendance save RPCs must not be callable anonymously.')
requireText(migration,/guard_student_attendance_correction[\s\S]*correction reason of at least five characters/i,'Database must require correction reasons when changing saved attendance marks.')

const assessments=read('src/components/AssessmentWorkspace.tsx')
const examCorrectionMigration=read('supabase/migrations/20261204123000_harden_exam_result_corrections.sql')
const employeeCorrectionMigration=read('supabase/migrations/20261204130000_harden_employee_attendance_corrections.sql')
const legacyPaymentMigration=read('supabase/migrations/20261204124500_harden_legacy_fee_payment_rpc.sql')
requireText(assessments,/correctionReason/,'Examination marks entry must capture correction reasons.')
requireText(assessments,/correctionReason\.trim\(\)\.length<10/,'Examination corrections must require a 10-character reason.')
requireText(assessments,/window\.confirm\(/,'Bulk examination mark saves must require confirmation.')
const saveMarksStart=assessments.indexOf('async function saveMarks()')
const saveMarksEnd=assessments.indexOf('async function transition(',saveMarksStart)
const saveMarksSource=assessments.slice(saveMarksStart,saveMarksEnd)
requireText(saveMarksSource,/supabase\.rpc\('save_exam_marks_batch'/,'Examination marks must save through one all-or-nothing RPC call.')
requireText(saveMarksSource,/correction_reason:old&&old\.approval_status!=='draft'&&changed\?draft\.correctionReason\.trim\(\):null/,'Examination corrections must send the actual user-supplied reason.')
requireText(saveMarksSource,/expected_updated_at:old\?\.updated_at/,'Examination marks save must send a concurrency snapshot for existing results.')
if(/for\s*\(const item of prepared\)/.test(saveMarksSource))throw new Error('Examination marks must not be written one row at a time.')
requireText(examCorrectionMigration,/old\.approval_status <> 'draft'[\s\S]*length\(trim\(coalesce\(new\.correction_reason,''\)\)\) < 10/i,'Database must require correction reasons for every submitted-result change.')
requireText(employeeCorrectionMigration,/before update of status, check_in_time, check_out_time/i,'Employee attendance status and time corrections must be audited.')
requireText(employeeCorrectionMigration,/correction reason of at least five characters/i,'Database must require correction reasons for employee attendance changes.')
requireText(legacyPaymentMigration,/public\.record_fee_payment\([\s\S]*v_today[\s\S]*canonical/i,'Legacy payment RPC must delegate to the strict canonical payment implementation.')
requireText(legacyPaymentMigration,/bank_name = nullif\(btrim\(p_bank_name\)/,'Legacy payment wrapper must preserve bank metadata.')
requireText(legacyPaymentMigration,/cheque_number = nullif\(btrim\(p_cheque_number\)/,'Legacy payment wrapper must preserve cheque metadata.')
requireText(legacyPaymentMigration,/revoke all on function public\.record_fee_payment\(uuid,numeric,text,text,text,text,text\) from public, anon/i,'Legacy payment RPC must not be executable by anonymous/public callers.')

requireText(navCss,/pro-pakistan-clock/,'Pakistan clock must have responsive styling.')
requireText(navCss,/pro-search-results/,'Global search result list must have responsive styling.')
requireText(attendanceCss,/mark-late/,'Late status must have visible styling.')
requireText(attendanceCss,/attendance-correction-reason/,'Correction reason must have visible styling.')


requireText(assessments,/grade_label:''.*min_percentage:''.*max_percentage:''/,'New grade bands must start blank rather than using an example grade scale.')
requireText(assessments,/component_name:''.*weight_percent:''/,'New assessment weights must start blank rather than using an example weight.')
requireText(assessments,/rubric_name:''.*maximum_marks:''.*criteria:''/,'New rubrics must start blank rather than using example criteria.')
requireText(assessments,/question_type:''.*difficulty:''.*marks:''.*options:''.*answer_key:''/,'New questions must not contain example options or an assumed answer key.')
requireText(assessments,/pass_marks:''/,'New exams and online tests must require an explicit pass mark.')
requireText(assessments,/manualScore,setManualScore\]=useState\(''\)/,'Manual answer grading must not prefill a zero score.')
requireText(assessments,/zero must be entered explicitly when appropriate/,'A zero manual mark must be explicitly entered by the marker.')
requireText(assessments,/overlaps an existing grade band/,'Grade bands must not overlap and create ambiguous grading.')
requireText(assessments,/combined institution-wide assessment weights cannot exceed 100%/,'Institution-wide assessment weights must not exceed 100%.')
requireText(assessments,/valid start\/end times/,'Online tests must have an explicit valid start and end time before scheduling.')
if(/grade_label:'A'|weight_percent:'60'|options:'Option A|pass_marks:'40'|maximum_marks:'10',pass_marks:'4'/.test(assessments))throw new Error('Examination forms must not seed example grade, weighting, answer or pass-mark values.')

const qtiImport=assessments.slice(assessments.indexOf('async function qtiImport('),assessments.indexOf(' function qtiExport()'))
requireText(qtiImport,/qti-prompt/,'QTI import must preserve prompts nested inside QTI interaction structures.')
requireText(qtiImport,/qti-item-body/,'QTI import must require actual item body content.')
requireText(qtiImport,/normal-maximum/,'QTI import must preserve source item maximum marks.')
requireText(qtiImport,/difficulty[\s\S]*'unrated'/,'QTI import must not invent a difficulty rating when source metadata is absent.')
requireText(qtiImport,/status:'review'/,'QTI imports must enter a review queue rather than publish unverified items.')
requireText(qtiImport,/from\('question_bank_items'\)\.insert\(rows\)/,'QTI import must submit the complete validated file as one bulk insert.')
requireText(qtiImport,/No records were imported/,'Invalid QTI data must be rejected before any rows are written.')
if(/prompt=.*\|\|.*Imported item|marks:1|difficulty:'medium'/.test(qtiImport))throw new Error('QTI import must not invent missing prompt, marks or difficulty.')
const qtiExport=assessments.slice(assessments.indexOf(' function qtiExport()'),assessments.indexOf(' async function questionStatus'))
requireText(qtiExport,/normal-maximum=/,'QTI export must retain each question maximum mark.')
const qtiDifficultyMigration=read('supabase/migrations/20261206172000_allow_unrated_question_imports.sql')
requireText(qtiDifficultyMigration,/unrated/,'Question difficulty schema must preserve unknown imported difficulty explicitly.')

const atomicExamMigration=read('supabase/migrations/20261206162000_atomic_exam_marks_batch.sql')
requireText(assessments,/configuredGradeBands/,'Examination pass reporting must use the institution grade bands.')
requireText(assessments,/gradeBandForResult/,'Examination reports must classify marks through the institution grade bands.')
requireText(assessments,/Pass counts are unavailable until the institution configures official grade bands/,'Examination pass metrics must disclose when official grade bands are missing.')
requireText(assessments,/Not configured/,'Exam subject reports must not invent a pass threshold for unclassified results.')
if(/Number\(r\.marks_obtained\)\s*>=\s*Number\(r\.total_marks\)\s*\*\s*0\.4|pct\s*>=\s*40/.test(assessments))throw new Error('Examination reporting must not apply an assumed 40% pass threshold.')

requireText(atomicExamMigration,/security invoker/i,'Atomic marks RPC must preserve caller RLS through SECURITY INVOKER.')
requireText(atomicExamMigration,/for share/i,'Atomic marks RPC must serialize against examination workflow transitions.')
requireText(atomicExamMigration,/jsonb_array_elements/,'Atomic marks RPC must validate the complete submitted batch.')
requireText(atomicExamMigration,/A student appears more than once/,'Atomic marks RPC must reject duplicate students in one register.')
requireText(atomicExamMigration,/expected_updated_at/,'Atomic marks RPC must prevent stale concurrent overwrites.')
requireText(atomicExamMigration,/New marks cannot be added after the examination approval workflow has started/,'Atomic marks RPC must protect submitted exam workflows from late draft inserts.')
requireText(atomicExamMigration,/revoke all on function public\.save_exam_marks_batch\(uuid,uuid,jsonb\) from public, anon/i,'Atomic marks RPC must not be executable by anonymous/public callers.')

const authorizationSearchPathMigration=read('supabase/migrations/20261206170000_harden_authorization_helper_search_paths.sql')
for(const signature of [
  'public.can_teach_class(uuid, uuid)',
  'public.can_view_class(uuid, text)',
  'public.can_view_student(uuid)',
  'public.has_institution_role(uuid, text)',
  'public.has_institution_role(uuid, text[])',
  'public.is_admin_for_user(uuid)',
  'public.is_institution_member(uuid)',
]){
  requireText(authorizationSearchPathMigration,new RegExp('alter function '+signature.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' set search_path = \'\';','i'),'Authorization helper must pin search_path to empty: '+signature)
}

console.log('PASS Prompt 5 hardening source regression checks, including atomic examination mark persistence and authorization helper hardening.')
