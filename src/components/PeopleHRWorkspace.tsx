import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, ClipboardList, Copy, ExternalLink, FileText, KeyRound, Plus, Printer, RefreshCw, Search, ShieldCheck, Users, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { downloadCsv } from '../lib/csv'
import { exportDocx, exportXlsx, printOfficeReport, type OfficeColumn } from '../lib/officeExport'
import { userFacingError } from '../lib/userErrors'
import type { RecordRow } from '../lib/types'
import '../styles/people-hr-workspace.css'

type WindowKey = 'admissions' | 'recruitment' | 'contracts' | 'performance' | 'alumni'
type RecruitTab = 'vacancies' | 'candidates' | 'interviews'
type Field = { name: string; label: string; type?: 'text'|'email'|'tel'|'date'|'datetime-local'|'number'|'textarea'|'select'|'checkbox'; required?: boolean; options?: {value:string;label:string}[]; help?: string }
type Props = { initialWindow?: string; onToast: (message:string,error?:boolean)=>void; onNavigate:(route:string)=>void }

const dateToday = () => { const now=new Date();return now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0') }
const title = (value:unknown) => String(value??'').replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())
const dateLabel = (value:unknown) => value ? new Date(String(value).slice(0,10)+'T00:00:00').toLocaleDateString() : '—'
const makeId = (prefix:string) => prefix+'-'+new Date().getFullYear()+'-'+crypto.randomUUID().replaceAll('-','').slice(0,7).toUpperCase()
const textValue = (value:unknown) => value===null||value===undefined||value===''?'—':String(value)

const viewLabels:Record<WindowKey,string> = {
  admissions:'Admissions & Enrollment',
  recruitment:'HR & Recruitment',
  contracts:'Employee Contracts & Documents',
  performance:'Employee Performance',
  alumni:'Alumni',
}
const recruitTabs:{key:RecruitTab;label:string}[] = [
  {key:'vacancies',label:'Vacancies'},
  {key:'candidates',label:'Candidates'},
  {key:'interviews',label:'Interviews'},
]

export function PeopleHRWorkspace({initialWindow,onToast,onNavigate}:Props) {
  const {user}=useAuth()
  const isAdmin = user?.role==='owner'||user?.role==='admin'
  const canViewOwnEmployeeRecords = user?.role==='teacher'
  const [windowKey,setWindowKey]=useState<WindowKey>(() => (['admissions','recruitment','contracts','performance','alumni'].includes(initialWindow??'') ? initialWindow as WindowKey : 'admissions'))
  const [recruitTab,setRecruitTab]=useState<RecruitTab>('vacancies')
  const [data,setData]=useState<Record<string,RecordRow[]>>({})
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [query,setQuery]=useState('')
  const [page,setPage]=useState(1)
  const [sortKey,setSortKey]=useState('')
  const [sortDirection,setSortDirection]=useState<'asc'|'desc'>('asc')
  const pageSize=25
  const [formOpen,setFormOpen]=useState(false)
  const [editing,setEditing]=useState<RecordRow|null>(null)
  const [values,setValues]=useState<Record<string,string>>({})
  const [referenceCodes,setReferenceCodes]=useState<Record<string,unknown>[]>([])
  const [referenceModal,setReferenceModal]=useState(false)
  const [referenceBusy,setReferenceBusy]=useState(false)
  const [referenceForm,setReferenceForm]=useState({classAppliedFor:'',academicSession:'',intendedEmail:'',intendedPhone:'',expiresInDays:'14'})
  const [issuedReference,setIssuedReference]=useState('')
  const [selectedApplication,setSelectedApplication]=useState<RecordRow|null>(null)
  const [signedDocuments,setSignedDocuments]=useState<Record<string,string>>({})

  const tableRows=(key:string)=>data[key]??[]
  const employees=tableRows('teachers')
  const students=tableRows('students')
  const vacancies=tableRows('hr_job_postings')
  const candidates=tableRows('hr_candidates')
  const interviews=tableRows('hr_interviews')
  const enquiries=tableRows('admission_enquiries')
  const contracts=tableRows('employee_contracts')
  const appraisals=tableRows('employee_appraisals')
  const alumni=tableRows('alumni_records')
  const documents=tableRows('staff_documents')
  const departments=tableRows('departments')
  const designations=tableRows('designations')

  const loadTables = useMemo(() => {
    if(windowKey==='admissions') return ['admission_enquiries','students']
    if(windowKey==='recruitment') return ['hr_job_postings','hr_candidates','hr_interviews','departments','designations']
    if(windowKey==='contracts') return ['employee_contracts','teachers','staff_documents']
    if(windowKey==='performance') return ['employee_appraisals','teachers']
    return ['alumni_records','students']
  },[windowKey])

  async function load(silent=false) {
    if(!supabase||!user?.institutionId){setLoading(false);return}
    if(!silent)setLoading(true)
    try {
      const results=await Promise.all(loadTables.map(async table=>{
        const collected:RecordRow[]=[]
        let offset=0
        while(true){
          const {data:batch,error}=await supabase!.from(table).select('*').eq('institution_id',user!.institutionId).order('created_at',{ascending:false}).range(offset,offset+499)
          if(error)throw error
          const chunk=(batch??[]) as RecordRow[]
          collected.push(...chunk)
          if(chunk.length<500)break
          offset+=chunk.length
        }
        return [table,collected] as const
      }))
      setData(old=>({...old,...Object.fromEntries(results)}))
      if(windowKey==='admissions'&&isAdmin){
        const {data:codes,error:codesError}=await supabase.functions.invoke('admission-application',{
          body:{action:'list_codes',institutionId:user.institutionId},
        })
        if(codesError)onToast('Application references could not be refreshed.',true)
        else setReferenceCodes(Array.isArray(codes?.references)?codes.references:[])
      }
    } catch(error) {
      onToast(userFacingError(error,'People and HR records could not be loaded. Check your role access and refresh.'),true)
    } finally {setLoading(false)}
  }
  useEffect(()=>{void load()},[user?.id,user?.institutionId,user?.role,loadTables])
  useEffect(()=>{setPage(1);setSortKey('');setSortDirection('asc')},[windowKey,recruitTab])

  const config = useMemo<{table:string;heading:string;description:string;columns:[string,string][];fields:Field[]}>(() => {
    if(windowKey==='admissions') return {
      table:'admission_enquiries',heading:'Enquiry register',description:'Capture a prospective learner and guardian before creating a formal student application.',
      columns:[['enquiry_no','Enquiry ID'],['student_name','Prospective student'],['class_applied_for','Class / programme'],['guardian_name','Guardian'],['guardian_phone','Phone'],['follow_up_date','Follow-up'],['status','Stage']],
      fields:[
        {name:'enquiry_no',label:'Enquiry number',required:true,help:'Use a unique reference, for example ENQ-2026-001.'},
        {name:'student_name',label:'Student full name',required:true},
        {name:'date_of_birth',label:'Date of birth',type:'date'},
        {name:'class_applied_for',label:'Class / programme applied for',required:true},
        {name:'academic_session',label:'Academic session'},
        {name:'guardian_name',label:'Parent / guardian name',required:true},
        {name:'guardian_relationship',label:'Relationship'},
        {name:'guardian_phone',label:'Guardian phone',type:'tel',required:true},
        {name:'guardian_email',label:'Guardian email',type:'email'},
        {name:'source',label:'Enquiry source',options:[{value:'direct',label:'Walk-in / direct'},{value:'website',label:'Website'},{value:'referral',label:'Referral'},{value:'campaign',label:'Campaign'},{value:'other',label:'Other'}]},
        {name:'follow_up_date',label:'Follow-up date',type:'date'},
        {name:'status',label:'Enquiry stage',options:[{value:'new',label:'New'},{value:'contacted',label:'Contacted'},{value:'follow_up',label:'Follow-up required'},{value:'application_started',label:'Application started'},{value:'not_interested',label:'Not interested'}]},
        {name:'notes',label:'Enquiry notes',type:'textarea'},
      ] as Field[],
    }
    if(windowKey==='recruitment'&&recruitTab==='vacancies') return {
      table:'hr_job_postings',heading:'Vacancies',description:'Define the role, hiring requirements, employment type and application window.',
      columns:[['job_code','Job code'],['title','Position'],['department','Department'],['employee_type','Category'],['openings','Openings'],['closing_date','Closing date'],['status','Status']],
      fields:[
        {name:'job_code',label:'Job code',required:true},
        {name:'title',label:'Position title',required:true},
        {name:'department',label:'Department'},
        {name:'department_id',label:'Institution department',type:'select',options:departments.map(row=>({value:String(row.id),label:String(row.name??row.department_name??'Department')}))},
        {name:'designation_id',label:'Designation',type:'select',options:designations.map(row=>({value:String(row.id),label:String(row.name??row.title??'Designation')}))},
        {name:'employee_type',label:'Employee category',options:[{value:'teaching',label:'Teaching'},{value:'non_teaching',label:'Non-teaching'}]},
        {name:'employment_type',label:'Employment type',options:[{value:'full_time',label:'Full-time'},{value:'part_time',label:'Part-time'},{value:'contract',label:'Contract'},{value:'temporary',label:'Temporary'}]},
        {name:'openings',label:'Number of openings',type:'number',required:true},
        {name:'work_location',label:'Work location'},
        {name:'closing_date',label:'Application closing date',type:'date'},
        {name:'salary_range_min',label:'Salary range minimum (PKR)',type:'number'},
        {name:'salary_range_max',label:'Salary range maximum (PKR)',type:'number'},
        {name:'qualifications',label:'Required qualifications',type:'textarea'},
        {name:'experience_required',label:'Experience required'},
        {name:'job_description',label:'Job description and responsibilities',type:'textarea',required:true},
        {name:'status',label:'Vacancy status',options:[{value:'draft',label:'Draft'},{value:'open',label:'Open'},{value:'paused',label:'Paused'},{value:'closed',label:'Closed'}]},
      ] as Field[],
    }
    if(windowKey==='recruitment'&&recruitTab==='candidates') return {
      table:'hr_candidates',heading:'Candidate pipeline',description:'Track applications from screening through shortlisting, interviews, offer and hiring.',
      columns:[['full_name','Candidate'],['email','Email'],['phone','Phone'],['job_posting_id','Vacancy'],['years_experience','Experience (years)'],['stage','Stage'],['application_date','Applied']],
      fields:[
        {name:'full_name',label:'Candidate full name',required:true},
        {name:'email',label:'Email',type:'email',required:true},
        {name:'phone',label:'Phone',type:'tel'},
        {name:'job_posting_id',label:'Vacancy',type:'select',options:vacancies.map(row=>({value:String(row.id),label:String(row.title)+' · '+String(row.job_code)}))},
        {name:'source',label:'Candidate source',options:[{value:'direct',label:'Direct'},{value:'website',label:'Website'},{value:'referral',label:'Referral'},{value:'job_board',label:'Job board'},{value:'other',label:'Other'}]},
        {name:'years_experience',label:'Experience (years)',type:'number'},
        {name:'current_employer',label:'Current employer'},
        {name:'expected_salary',label:'Expected salary (PKR)',type:'number'},
        {name:'notice_period_days',label:'Notice period (days)',type:'number'},
        {name:'available_from',label:'Available from',type:'date'},
        {name:'application_date',label:'Application date',type:'date',required:true},
        {name:'stage',label:'Candidate stage',options:['new','screening','shortlisted','interview','offer','rejected','withdrawn'].map(value=>({value,label:title(value)}))},
        {name:'notes',label:'Recruitment notes',type:'textarea'},
      ] as Field[],
    }
    if(windowKey==='recruitment') return {
      table:'hr_interviews',heading:'Interview schedule',description:'Schedule candidate interviews, assign interviewers and record the panel outcome.',
      columns:[['candidate_id','Candidate'],['scheduled_at','Date and time'],['interview_type','Round'],['mode','Mode'],['interviewer_name','Interviewer'],['status','Status'],['score','Score']],
      fields:[
        {name:'candidate_id',label:'Candidate',type:'select',required:true,options:candidates.filter(row=>!['rejected','withdrawn'].includes(String(row.stage))).map(row=>({value:String(row.id),label:String(row.full_name)+' · '+String(row.email)}))},
        {name:'scheduled_at',label:'Interview date and time',type:'datetime-local',required:true},
        {name:'interview_type',label:'Interview round',options:[{value:'screening',label:'Screening'},{value:'first_round',label:'First round'},{value:'technical',label:'Technical'},{value:'final',label:'Final'},{value:'other',label:'Other'}]},
        {name:'mode',label:'Interview mode',options:[{value:'in_person',label:'In person'},{value:'video',label:'Video call'},{value:'phone',label:'Phone'}]},
        {name:'location_or_link',label:'Location or meeting link'},
        {name:'interviewer_name',label:'Interviewer / panel'},
        {name:'status',label:'Interview status',options:[{value:'scheduled',label:'Scheduled'},{value:'completed',label:'Completed'},{value:'rescheduled',label:'Rescheduled'},{value:'cancelled',label:'Cancelled'},{value:'no_show',label:'No show'}]},
        {name:'score',label:'Panel score (0–100)',type:'number'},
        {name:'feedback',label:'Panel feedback',type:'textarea'},
      ] as Field[],
    }
    if(windowKey==='contracts') return {
      table:'employee_contracts',heading:'Contract register',description:'Versioned employment agreements with approval, signing, effective dates and expiry status.',
      columns:[['contract_no','Contract no.'],['teacher_id','Employee'],['contract_type','Contract type'],['staff_document_id','Supporting document'],['start_date','Start'],['end_date','End'],['status','Status'],['signed_at','Signed']],
      fields:[
        {name:'teacher_id',label:'Employee',type:'select',required:true,options:employees.map(row=>({value:String(row.id),label:String(row.full_name)+' · '+String(row.employee_no)}))},
        {name:'contract_no',label:'Contract reference',required:true},
        {name:'contract_type',label:'Contract type',options:['employment','fixed_term','probation','part_time','consultancy','temporary','renewal'].map(value=>({value,label:title(value)}))},
        {name:'staff_document_id',label:'Supporting private staff document',type:'select',options:documents.filter(doc=>doc.teacher_id===values.teacher_id).map(doc=>({value:String(doc.id),label:String(doc.title??doc.file_name??doc.document_type??'Staff document')}))},
        {name:'start_date',label:'Start date',type:'date',required:true},
        {name:'end_date',label:'End date',type:'date'},
        {name:'probation_end_date',label:'Probation end date',type:'date'},
        {name:'notice_period_days',label:'Notice period (days)',type:'number'},
        {name:'issued_at',label:'Issued date',type:'date'},
        {name:'signed_at',label:'Signed date',type:'date'},
        {name:'status',label:'Contract status',options:['draft','pending_approval','active','expired','terminated','superseded'].map(value=>({value,label:title(value)}))},
        {name:'termination_reason',label:'Termination reason (when applicable)',type:'textarea'},
        {name:'notes',label:'Contract notes',type:'textarea'},
      ] as Field[],
    }
    if(windowKey==='performance') return {
      table:'employee_appraisals',heading:'Performance reviews',description:'Record structured reviews, goals, strengths, improvement areas, development plans and review outcomes.',
      columns:[['teacher_id','Employee'],['review_period_start','Review start'],['review_period_end','Review end'],['overall_rating','Rating / 5'],['status','Review status'],['next_review_date','Next review']],
      fields:[
        {name:'teacher_id',label:'Employee',type:'select',required:true,options:employees.map(row=>({value:String(row.id),label:String(row.full_name)+' · '+String(row.employee_no)}))},
        {name:'review_period_start',label:'Review period start',type:'date',required:true},
        {name:'review_period_end',label:'Review period end',type:'date',required:true},
        {name:'overall_rating',label:'Overall rating (1–5)',type:'number'},
        {name:'goals',label:'Agreed goals',type:'textarea'},
        {name:'strengths',label:'Strengths and achievements',type:'textarea'},
        {name:'improvement_areas',label:'Areas for improvement',type:'textarea'},
        {name:'development_plan',label:'Professional development plan',type:'textarea'},
        {name:'reviewer_summary',label:'Reviewer summary',type:'textarea'},
        {name:'next_review_date',label:'Next review date',type:'date'},
        {name:'status',label:'Review status',options:[{value:'draft',label:'Draft'},{value:'submitted',label:'Submitted'},{value:'reviewed',label:'Reviewed'}]},
      ] as Field[],
    }
    return {
      table:'alumni_records',heading:'Alumni directory',description:'Preserve graduation outcomes, verified contact details and consent-based alumni communication.',
      columns:[['student_id','Graduate'],['graduation_date','Graduation'],['graduating_class','Class'],['qualification_or_award','Award / qualification'],['current_organization','Organization'],['current_occupation','Occupation'],['communication_consent','Contact consent'],['status','Status']],
      fields:[
        {name:'student_id',label:'Graduated student',type:'select',required:true,options:students.filter(row=>String(row.status)==='graduated').map(row=>({value:String(row.id),label:String(row.full_name)+' · '+String(row.admission_no)}))},
        {name:'graduation_date',label:'Graduation date',type:'date',required:true},
        {name:'graduating_class',label:'Graduating class / programme'},
        {name:'qualification_or_award',label:'Qualification / award'},
        {name:'final_grade',label:'Final grade'},
        {name:'contact_email',label:'Contact email',type:'email'},
        {name:'contact_phone',label:'Contact phone',type:'tel'},
        {name:'current_organization',label:'Current organization'},
        {name:'current_occupation',label:'Current occupation'},
        {name:'city',label:'City'},
        {name:'communication_consent',label:'Consent to alumni communications',type:'checkbox'},
        {name:'status',label:'Alumni status',options:[{value:'active',label:'Active'},{value:'do_not_contact',label:'Do not contact'},{value:'archived',label:'Archived'}]},
        {name:'notes',label:'Notes',type:'textarea'},
      ] as Field[],
    }
  },[windowKey,recruitTab,employees,students,vacancies,candidates,departments,designations,documents,values.teacher_id])

  const currentRows = windowKey==='admissions' ? enquiries
    : windowKey==='recruitment' ? (recruitTab==='vacancies'?vacancies:recruitTab==='candidates'?candidates:interviews)
    : windowKey==='contracts' ? contracts
    : windowKey==='performance' ? appraisals
    : alumni
  const tableColumns: [string,string][] = windowKey==='performance'&&!isAdmin ? [...config.columns,['employee_response','Your response']] : config.columns
  const filteredRows=useMemo(()=>currentRows.filter(row=>tableColumns.some(([key])=>{
    const value=row[key]
    const employee=employees.find(item=>item.id===row.teacher_id)
    const student=students.find(item=>item.id===row.student_id)
    const candidate=candidates.find(item=>item.id===row.candidate_id)
    const job=vacancies.find(item=>item.id===row.job_posting_id)
    return [value,employee?.full_name,student?.full_name,candidate?.full_name,job?.title].some(v=>String(v??'').toLowerCase().includes(query.trim().toLowerCase()))
  })),[currentRows,tableColumns,query,employees,students,candidates,vacancies])

  const activeSortKey=tableColumns.some(([key])=>key===sortKey)?sortKey:(tableColumns[0]?.[0]??'created_at')
  const sortedRows=useMemo(()=>[...filteredRows].sort((left,right)=>{
    const leftRaw=left[activeSortKey],rightRaw=right[activeSortKey]
    let comparison=0
    if(typeof leftRaw==='number'&&typeof rightRaw==='number')comparison=leftRaw-rightRaw
    else if(activeSortKey.includes('date')||activeSortKey.endsWith('_at'))comparison=(Date.parse(String(leftRaw??''))||0)-(Date.parse(String(rightRaw??''))||0)
    else comparison=displayValue(left,activeSortKey).localeCompare(displayValue(right,activeSortKey),undefined,{numeric:true,sensitivity:'base'})
    return sortDirection==='asc'?comparison:-comparison
  }),[filteredRows,activeSortKey,sortDirection,employees,students,candidates,vacancies,documents])
  const pageCount=Math.max(1,Math.ceil(sortedRows.length/pageSize))
  const currentPage=Math.min(page,pageCount)
  const pageRows=sortedRows.slice((currentPage-1)*pageSize,currentPage*pageSize)
  function toggleSort(key:string){if(activeSortKey===key)setSortDirection(current=>current==='asc'?'desc':'asc');else{setSortKey(key);setSortDirection('asc')}setPage(1)}

  function displayValue(row:RecordRow,key:string) {
    if(key==='teacher_id') return textValue(employees.find(item=>item.id===row.teacher_id)?.full_name)
    if(key==='student_id') return textValue(students.find(item=>item.id===row.student_id)?.full_name)
    if(key==='candidate_id') return textValue(candidates.find(item=>item.id===row.candidate_id)?.full_name)
    if(key==='job_posting_id') return textValue(vacancies.find(item=>item.id===row.job_posting_id)?.title)
    if(key==='staff_document_id') return textValue(documents.find(item=>item.id===row.staff_document_id)?.title??documents.find(item=>item.id===row.staff_document_id)?.file_name)
    if(key==='employee_response') return textValue(row.employee_response)
    if(key.includes('date')||key.endsWith('_at')) return dateLabel(row[key])
    if(typeof row[key]==='boolean') return row[key]?'Yes':'No'
    return textValue(row[key]).replaceAll('_',' ')
  }

  function exportCurrent(format:'csv'|'xlsx'|'docx'|'print'){
    if(!filteredRows.length){onToast('There are no records in this People and HR view to export.',true);return}
    const columns:OfficeColumn[]=tableColumns.map(([key,label])=>({key,label}))
    const rows=filteredRows.map(row=>Object.fromEntries(tableColumns.map(([key])=>[key,displayValue(row,key)])))
    const filename='edusphere-'+windowKey+(windowKey==='recruitment'?'-'+recruitTab:'')+'-'+dateToday(),reportTitle=viewLabels[windowKey]+(windowKey==='recruitment'?' · '+title(recruitTab):'')
    if(format==='csv')downloadCsv(filename+'.csv',rows,columns)
    else if(format==='xlsx')exportXlsx(filename+'.xlsx',reportTitle,rows,columns)
    else if(format==='docx')exportDocx(filename+'.docx',reportTitle,rows,columns)
    else{try{printOfficeReport(reportTitle,rows,columns,user?.institutionName??'Institution name not set')}catch(error){onToast(error instanceof Error?error.message:'Print view could not be opened.',true)}}
  }

  function openForm(row?:RecordRow) {
    setEditing(row??null)
    const initial:Record<string,string>={}
    for(const field of config.fields) {
      const source=row?.[field.name]
      initial[field.name]=source===null||source===undefined?'':field.type==='checkbox'?(source?'true':'false'):String(source)
    }
    if(!row) {
      initial.status=config.fields.find(f=>f.name==='status')?.options?.[0]?.value??''
      initial.openings='1'
      initial.application_date=dateToday()
      initial.start_date=dateToday()
      initial.review_period_start=dateToday()
      initial.status=initial.status||'draft'
    }
    if(windowKey==='admissions'&&!row) initial.enquiry_no=makeId('ENQ')
    if(windowKey==='recruitment'&&recruitTab==='vacancies'&&!row) initial.job_code=makeId('JOB')
    if(windowKey==='contracts'&&!row) initial.contract_no=makeId('CON')
    if(windowKey==='performance'&&!row) initial.reviewer_id=user!.id
    setValues(initial)
    setFormOpen(true)
  }

  async function save(event:FormEvent) {
    event.preventDefault()
    if(!isAdmin||!supabase||!user?.institutionId)return
    const payload:Record<string,unknown>={institution_id:user.institutionId,...values,updated_at:new Date().toISOString()}
    for(const field of config.fields) {
      if(field.type==='checkbox') payload[field.name]=values[field.name]==='true'
      else if(field.type==='datetime-local') payload[field.name]=values[field.name]?new Date(values[field.name]).toISOString():null
      else if(field.type==='number') payload[field.name]=values[field.name]===''?null:Number(values[field.name])
      else if(values[field.name]==='') payload[field.name]=null
    }
    if(windowKey==='performance') payload.reviewer_id=user.id
    if(windowKey==='alumni') payload.consent_captured_at=payload.communication_consent===true?(editing?.consent_captured_at??new Date().toISOString()):null
    if(!editing) payload.created_by=user.id
    setSaving(true)
    try {
      const rangeChecks:[string,string,string,string][]=[
        ['start_date','end_date','Contract start date','Contract end date'],
        ['start_date','probation_end_date','Contract start date','Probation end date'],
        ['review_period_start','review_period_end','Review period start','Review period end'],
        ['review_period_end','next_review_date','Review period end','Next review date'],
      ]
      for(const [startKey,endKey,startLabel,endLabel] of rangeChecks){
        const start=String(payload[startKey]??'')
        const end=String(payload[endKey]??'')
        if(start&&end&&end<start)throw new Error(endLabel+' cannot be earlier than '+startLabel.toLowerCase()+'.')
      }
      const nonNegativeKeys=['salary_range_min','salary_range_max','years_experience','expected_salary','notice_period_days','openings','score','overall_rating']
      for(const key of nonNegativeKeys){
        if(payload[key]!==null&&payload[key]!==undefined&&(!Number.isFinite(Number(payload[key]))||Number(payload[key])<0))throw new Error(title(key)+' must be a valid non-negative number.')
      }
      if(windowKey==='recruitment'&&recruitTab==='vacancies'){
        const openings=Number(payload.openings)
        if(!Number.isInteger(openings)||openings<1||openings>500)throw new Error('Number of openings must be a whole number between 1 and 500.')
        if(payload.salary_range_min!==null&&payload.salary_range_min!==undefined&&payload.salary_range_max!==null&&payload.salary_range_max!==undefined&&Number(payload.salary_range_max)<Number(payload.salary_range_min))throw new Error('The maximum salary cannot be below the minimum salary.')
      }
      if(windowKey==='recruitment'&&recruitTab==='candidates'&&payload.notice_period_days!==null&&payload.notice_period_days!==undefined&&!Number.isInteger(Number(payload.notice_period_days)))throw new Error('Notice period must be a whole number of days.')
      if(windowKey==='recruitment'&&recruitTab==='interviews'&&payload.score!==null&&payload.score!==undefined&&(Number(payload.score)<0||Number(payload.score)>100))throw new Error('Interview score must be between 0 and 100.')
      if(windowKey==='contracts'){
        if(payload.notice_period_days!==null&&payload.notice_period_days!==undefined&&!Number.isInteger(Number(payload.notice_period_days)))throw new Error('Notice period must be a whole number of days.')
        if(payload.status==='active'&&contracts.some(row=>row.teacher_id===payload.teacher_id&&row.status==='active'&&row.id!==editing?.id))throw new Error('This employee already has an active contract. End or supersede it before activating another contract.')
      }
      if(windowKey==='performance'&&payload.overall_rating!==null&&payload.overall_rating!==undefined&&(Number(payload.overall_rating)<1||Number(payload.overall_rating)>5))throw new Error('Performance rating must be between 1 and 5.')
      if(windowKey==='admissions'&&payload.date_of_birth&&String(payload.date_of_birth)>dateToday())throw new Error('Date of birth cannot be in the future.')
      if(windowKey==='alumni'&&payload.graduation_date&&String(payload.graduation_date)>dateToday())throw new Error('Graduation date cannot be in the future.')
      if(editing) {
        const {error}=await supabase.from(config.table).update(payload).eq('id',editing.id).eq('institution_id',user.institutionId)
        if(error)throw error
      } else {
        const {error}=await supabase.from(config.table).insert(payload)
        if(error)throw error
      }
      setFormOpen(false);setEditing(null);onToast(editing?'Record updated.':'Record created.')
      await load(true)
    } catch(error) {onToast(userFacingError(error,'The record could not be saved. Check required fields and institution permissions.'),true)}
    finally {setSaving(false)}
  }

  async function updateStatus(row:RecordRow,field:string,value:string) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    setSaving(true)
    const patch:Record<string,unknown>={[field]:value,updated_at:new Date().toISOString()}
    const {error}=await supabase.from(config.table).update(patch).eq('id',row.id).eq('institution_id',user.institutionId)
    if(error)onToast(userFacingError(error,'The stage could not be updated.'),true)
    else {onToast('Workflow stage updated.');await load(true)}
    setSaving(false)
  }

  async function acknowledgeAppraisal(row:RecordRow) {
    if(!canViewOwnEmployeeRecords||isAdmin||!supabase||!user?.institutionId||row.status!=='reviewed')return
    const response=window.prompt('Optional response to your performance review. Leave blank to acknowledge without a comment.','')
    if(response===null)return
    setSaving(true)
    const {error}=await supabase.rpc('acknowledge_employee_appraisal',{
      p_institution_id:user.institutionId,p_appraisal_id:row.id,p_response:response.trim()||null,
    })
    if(error)onToast(userFacingError(error,'The performance review could not be acknowledged.'),true)
    else{onToast('Performance review acknowledged and your response saved.');await load(true)}
    setSaving(false)
  }


  async function issueAdmissionReference(event:FormEvent) {
    event.preventDefault()
    if(!isAdmin||!supabase||!user?.institutionId)return
    setReferenceBusy(true)
    try{
      const {data,error}=await supabase.functions.invoke('admission-application',{
        body:{
          action:'issue_code',
          institutionId:user.institutionId,
          classAppliedFor:referenceForm.classAppliedFor,
          academicSession:referenceForm.academicSession,
          intendedEmail:referenceForm.intendedEmail,
          intendedPhone:referenceForm.intendedPhone,
          expiresInDays:Number(referenceForm.expiresInDays)||14,
        },
      })
      if(error)throw error
      if(data?.error)throw new Error(String(data.error))
      setIssuedReference(String(data?.code??''))
      onToast('A college-only application reference has been issued.')
      const {data:codes}=await supabase.functions.invoke('admission-application',{body:{action:'list_codes',institutionId:user.institutionId}})
      setReferenceCodes(Array.isArray(codes?.references)?codes.references:[])
    }catch(error){
      onToast(userFacingError(error,'The application reference could not be issued.'),true)
    }finally{setReferenceBusy(false)}
  }

  async function revokeAdmissionReference(id:string) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    if(!window.confirm('Revoke this unused application reference? It will no longer be accepted.'))return
    setReferenceBusy(true)
    try{
      const {data,error}=await supabase.functions.invoke('admission-application',{
        body:{action:'revoke_code',institutionId:user.institutionId,id},
      })
      if(error)throw error
      if(data?.error)throw new Error(String(data.error))
      onToast('Application reference revoked.')
      const {data:codes}=await supabase.functions.invoke('admission-application',{body:{action:'list_codes',institutionId:user.institutionId}})
      setReferenceCodes(Array.isArray(codes?.references)?codes.references:[])
    }catch(error){onToast(userFacingError(error,'The reference could not be revoked.'),true)}
    finally{setReferenceBusy(false)}
  }

  async function copyAdmissionReference(value:string) {
    try{await navigator.clipboard.writeText(value);onToast('Reference copied to clipboard.')}
    catch{onToast('Clipboard access was blocked. Select and copy the reference manually.',true)}
  }

  async function openAdmissionDocument(path:string) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    setReferenceBusy(true)
    try{
      const {data,error}=await supabase.functions.invoke('admission-application',{
        body:{action:'get_document_url',institutionId:user.institutionId,path},
      })
      if(error)throw error
      if(data?.error)throw new Error(String(data.error))
      setSignedDocuments(old=>({...old,[path]:String(data?.signedUrl??'')}))
    }catch(error){onToast(userFacingError(error,'This private application document could not be opened.'),true)}
    finally{setReferenceBusy(false)}
  }

  async function convertEnquiry(row:RecordRow) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    setSaving(true)
    try{
      if(row.source==='website'){
        const {data,error}=await supabase.functions.invoke('admission-application',{
          body:{action:'convert_application',institutionId:user.institutionId,enquiryId:row.id},
        })
        if(error)throw error
        if(data?.error)throw new Error(String(data.error))
        onToast(data?.alreadyConverted?'This website application has already been converted.':String(data?.message??'Student and guardian records created from the reviewed application.'))
      }else{
        const admissionNo=makeId('ES')
        const {error}=await supabase.rpc('convert_admission_enquiry',{
          p_institution_id:user.institutionId,p_enquiry_id:row.id,p_admission_no:admissionNo,
          p_full_name:String(row.student_name??''),p_email:null,p_class_name:String(row.class_applied_for??''),
        })
        if(error)throw error
        onToast('Student application created and linked to the original enquiry.')
      }
      await load(true)
      onNavigate('students:admissions')
    }catch(error){
      onToast(userFacingError(error,'The enquiry could not be converted to a student application.'),true)
    }finally{setSaving(false)}
  }

  async function hireCandidate(row:RecordRow) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    const employeeNo=makeId('EMP')
    setSaving(true)
    const {error}=await supabase.rpc('hire_hr_candidate',{
      p_institution_id:user.institutionId,p_candidate_id:row.id,p_employee_no:employeeNo,p_joining_date:dateToday(),
    })
    if(error)onToast(userFacingError(error,'The candidate could not be hired into the employee register.'),true)
    else {onToast('Candidate hired and employee record created in Faculty & Staff.');await load(true);onNavigate('employees:directory')}
    setSaving(false)
  }

  async function remove(row:RecordRow) {
    if(!isAdmin||!supabase||!user?.institutionId)return
    if(!window.confirm('Delete this record? This action cannot be undone.'))return
    setSaving(true)
    const {error}=await supabase.from(config.table).delete().eq('id',row.id).eq('institution_id',user.institutionId)
    if(error)onToast(userFacingError(error,'The record could not be deleted.'),true)
    else {onToast('Record deleted.');await load(true)}
    setSaving(false)
  }

  const titleText=viewLabels[windowKey]
  const statusField=windowKey==='admissions'?'status':windowKey==='recruitment'&&recruitTab==='candidates'?'stage':null
  const statusOptions=windowKey==='admissions'
    ? ['new','contacted','follow_up','application_started','not_interested']
    : windowKey==='recruitment'&&recruitTab==='candidates'
      ? ['new','screening','shortlisted','interview','offer','rejected','withdrawn']
      : []
  const totalEnrolledApplications=students.filter(row=>['submitted','under_review','documents_required','approved'].includes(String(row.application_status))).length

  if(!isAdmin&&!canViewOwnEmployeeRecords) return <main className="page-content people-hr-workspace"><section className="staff-panel"><h2>Access restricted</h2><p>People and HR administration records are available only to the institution owner and authorised administrators.</p></section></main>
  if(canViewOwnEmployeeRecords&&!['contracts','performance'].includes(windowKey)) return <main className="page-content people-hr-workspace"><section className="staff-panel"><h2>Access restricted</h2><p>Your employee role does not include institution-wide People and HR records.</p></section></main>

  return <main className="page-content people-hr-workspace">
    <header className="staff-workspace-heading">
      <div><span className="staff-kicker">{(user?.institutionName?.trim()||'GOVERNMENT ISLAMIA DEGREE COLLEGE').toUpperCase()} / PEOPLE &amp; HUMAN RESOURCES / {titleText.toUpperCase()}</span><h1>{titleText}</h1></div>
      <button type="button" className="staff-button staff-button-primary" onClick={()=>void load()} disabled={loading}><RefreshCw size={15}/>{loading?'Refreshing…':'Refresh'}</button>
    </header>

    {(isAdmin||canViewOwnEmployeeRecords)&&<nav className="people-hr-subnav" aria-label="People management workspaces">
      {(isAdmin?(['admissions','recruitment','contracts','performance','alumni'] as WindowKey[]):(['contracts','performance'] as WindowKey[])).map(key=><button type="button" key={key} className={windowKey===key?'active':''} onClick={()=>{setWindowKey(key);setQuery('');setPage(1);setSortKey('')}}>{key==='admissions'?<Users size={15}/>:key==='recruitment'?<ClipboardList size={15}/>:key==='contracts'?<FileText size={15}/>:key==='performance'?<ShieldCheck size={15}/>:<CalendarDays size={15}/>}<span>{viewLabels[key]}</span></button>)}
    </nav>}

    {windowKey==='admissions'&&<section className="people-hr-metric-row">
      <article><small>Open enquiries</small><strong>{enquiries.filter(row=>!['converted','not_interested'].includes(String(row.status))).length}</strong><span>Prospective learners in progress</span></article>
      <article><small>Follow-ups due</small><strong>{enquiries.filter(row=>row.follow_up_date&&String(row.follow_up_date)<=dateToday()&&!['converted','not_interested'].includes(String(row.status))).length}</strong><span>Due today or earlier</span></article>
      <article><small>Applications in review</small><strong>{totalEnrolledApplications}</strong><span>Existing student application workflow</span></article>
    </section>}
    {windowKey==='admissions'&&isAdmin&&<section className="people-hr-reference-panel">
      <div className="people-hr-reference-heading">
        <div><span className="staff-kicker">COLLEGE-ISSUED ACCESS</span><h2>Application references</h2><p>Issue a one-use reference to a prospective student. It is required before an online application can be submitted.</p></div>
        <button type="button" className="staff-button staff-button-primary" onClick={()=>{setIssuedReference('');setReferenceForm({classAppliedFor:'',academicSession:'',intendedEmail:'',intendedPhone:'',expiresInDays:'14'});setReferenceModal(true)}}><KeyRound size={15}/> Issue reference</button>
      </div>
      {referenceCodes.length>0&&<div className="people-hr-reference-list">
        {referenceCodes.slice(0,6).map(code=>{
          const used=Boolean(code.used_at),revoked=Boolean(code.revoked_at),expired=Date.parse(String(code.expires_at??''))<Date.now()
          return <article key={String(code.id)} className="people-hr-reference-row">
            <div><strong>•••• {String(code.code_last4??'')}</strong><span>{String(code.class_applied_for??'')}{code.academic_session?' · '+String(code.academic_session):''}</span></div>
            <div><small>{code.intended_email?String(code.intended_email):'No email restriction'}</small><small>Expires {dateLabel(code.expires_at)}</small></div>
            <span className={'staff-status '+(used?'staff-status-converted':revoked?'staff-status-not_interested':expired?'staff-status-follow_up':'staff-status-new')}>{used?'Used':revoked?'Revoked':expired?'Expired':'Available'}</span>
            {!used&&!revoked&&!expired&&<button type="button" className="people-hr-icon-button danger" disabled={referenceBusy} title="Revoke reference" onClick={()=>void revokeAdmissionReference(String(code.id))}><X size={14}/></button>}
          </article>
        })}
      </div>}
    </section>}
    {windowKey==='recruitment'&&<nav className="people-hr-secondary-nav" aria-label="Recruitment workflow">{recruitTabs.map(item=><button type="button" className={recruitTab===item.key?'active':''} key={item.key} onClick={()=>{setRecruitTab(item.key);setQuery('');setPage(1);setSortKey('')}}>{item.label}{item.key==='vacancies'?' · '+vacancies.length:item.key==='candidates'?' · '+candidates.length:' · '+interviews.length}</button>)}</nav>}
    {windowKey==='contracts'&&<div className="people-hr-inline-note"><ShieldCheck size={16}/> Signed contract metadata is restricted to the employee and authorised administrators. Private contract files are managed in the existing staff document vault.</div>}
    {windowKey==='performance'&&canViewOwnEmployeeRecords&&!isAdmin&&<div className="people-hr-inline-note"><ShieldCheck size={16}/> Only your own reviewed appraisals are shown. Acknowledge a review and optionally record your response.</div>}

    <section className="staff-panel people-hr-data-panel">
      <header><div><h2>{config.heading}</h2><p>{config.description}</p></div><div className="people-hr-header-actions">{windowKey==='contracts'&&<button type="button" className="staff-button staff-button-outline" onClick={()=>onNavigate('employees:documents')}><FileText size={14}/> Open private document vault</button>}{isAdmin&&<button type="button" className="staff-button staff-button-primary" onClick={()=>openForm()}><Plus size={15}/> {windowKey==='admissions'?'New enquiry':windowKey==='recruitment'?'New '+(recruitTab==='vacancies'?'vacancy':recruitTab==='candidates'?'candidate':'interview'):windowKey==='contracts'?'New contract':windowKey==='performance'?'New review':'Register graduate'}</button>}</div></header>
       <div className="people-hr-toolbar"><label><Search size={16}/><input value={query} onChange={event=>{setQuery(event.target.value);setPage(1)}} placeholder="Search this register…"/></label><span>{filteredRows.length} records</span><div className="people-hr-export-actions"><button type="button" className="staff-button staff-button-outline" onClick={()=>exportCurrent('csv')} disabled={!filteredRows.length}>CSV</button><button type="button" className="staff-button staff-button-outline" onClick={()=>exportCurrent('xlsx')} disabled={!filteredRows.length}>Excel</button><button type="button" className="staff-button staff-button-outline" onClick={()=>exportCurrent('docx')} disabled={!filteredRows.length}>Word</button><button type="button" className="staff-button staff-button-outline" onClick={()=>exportCurrent('print')} disabled={!filteredRows.length}><Printer size={14}/> Print / PDF</button></div></div>
      {loading?<div className="staff-empty"><RefreshCw size={18}/> Loading institution records…</div>:filteredRows.length===0?<div className="staff-empty"><span><Users size={22}/></span><strong>No records in this register yet</strong><p>{config.description}</p></div>:<div className="staff-table-wrap people-hr-table-wrap"><table className="staff-table"><thead><tr>{tableColumns.map(([key,label])=><th key={key} aria-sort={activeSortKey===key?(sortDirection==='asc'?'ascending':'descending'):'none'}><button type="button" className="people-hr-sort" onClick={()=>toggleSort(key)}>{label}<span aria-hidden="true">{activeSortKey===key?(sortDirection==='asc'?'↑':'↓'):'↕'}</span></button></th>)}{(isAdmin||(windowKey==='performance'&&canViewOwnEmployeeRecords))&&<th>Workflow / Actions</th>}</tr></thead><tbody>{pageRows.map(row=><tr key={row.id}>{tableColumns.map(([key])=><td key={key}>{key==='status'||key==='stage'?<span className={'staff-status staff-status-'+String(row[key]??'draft')}>{title(row[key])}</span>:displayValue(row,key)}</td>)}{(isAdmin||(windowKey==='performance'&&canViewOwnEmployeeRecords))&&<td className="people-hr-row-actions">
        {!isAdmin&&windowKey==='performance'&&row.status==='reviewed'&&<button type="button" className="staff-button staff-button-primary" disabled={saving} onClick={()=>void acknowledgeAppraisal(row)}>Acknowledge review</button>}
        {!isAdmin&&windowKey==='performance'&&row.status==='acknowledged'&&<span className="staff-status staff-status-acknowledged">Acknowledged</span>}
        {statusField&&<select aria-label={'Update '+String(row.id)+' workflow stage'} value={String(row[statusField]??statusOptions[0])} disabled={saving||['converted','hired'].includes(String(row.status??row.stage))} onChange={event=>void updateStatus(row,statusField,event.target.value)}>{statusOptions.map(option=><option key={option} value={option}>{title(option)}</option>)}</select>}
        {windowKey==='admissions'&&Boolean(row.application_details)&&Object.keys(row.application_details as Record<string,unknown>).length>0&&<button type="button" className="staff-button staff-button-outline" onClick={()=>{setSelectedApplication(row);setSignedDocuments({})}}><FileText size={14}/> Details</button>}
        {windowKey==='admissions'&&row.status!=='converted'&&row.status!=='not_interested'&&<button type="button" className="staff-button staff-button-primary" disabled={saving} onClick={()=>void convertEnquiry(row)}>Convert to application</button>}
        {windowKey==='recruitment'&&recruitTab==='candidates'&&row.stage!=='hired'&&row.stage!=='rejected'&&row.stage!=='withdrawn'&&<button type="button" className="staff-button staff-button-primary" disabled={saving||!row.job_posting_id} onClick={()=>void hireCandidate(row)}>Hire</button>}
         {isAdmin&&<button type="button" className="people-hr-icon-button" title="Edit record" onClick={()=>openForm(row)}><FileText size={14}/></button>}
         {isAdmin&&['admissions','recruitment','contracts','performance','alumni'].includes(windowKey)&&<button type="button" className="people-hr-icon-button danger" title="Delete record" onClick={()=>void remove(row)}><X size={14}/></button>}
      </td>}</tr>)}</tbody></table></div>}
       {filteredRows.length>pageSize&&<nav className="people-hr-pagination" aria-label="People and HR record pages"><span>Showing <b>{(currentPage-1)*pageSize+1}–{Math.min(currentPage*pageSize,sortedRows.length)}</b> of <b>{sortedRows.length}</b> matching records</span><div><button type="button" disabled={currentPage<=1} onClick={()=>setPage(currentPage-1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button type="button" disabled={currentPage>=pageCount} onClick={()=>setPage(currentPage+1)}>Next</button></div></nav>}
      {windowKey==='admissions'&&<footer className="people-hr-panel-footer"><span>Formal admission applications, document review, approval and enrolment remain in the existing Student Admissions workspace.</span><button type="button" className="staff-button staff-button-outline" onClick={()=>onNavigate('students:admissions')}>Open applications <ArrowRight size={14}/></button></footer>}
      {windowKey==='recruitment'&&recruitTab==='interviews'&&<footer className="people-hr-panel-footer"><span>Candidate pipeline: New → Screening → Shortlisted → Interview → Offer → Hired.</span><button type="button" className="staff-button staff-button-outline" onClick={()=>setRecruitTab('candidates')}>Review candidates <ArrowRight size={14}/></button></footer>}
      {windowKey==='contracts'&&<footer className="people-hr-panel-footer"><span>{documents.length} private employee documents are already registered in the institution vault.</span><span>Contract renewals create a new history row; they do not overwrite signed agreements.</span></footer>}
    </section>

    {referenceModal&&<div className="modal-backdrop"><section className="modal-card people-hr-modal people-hr-reference-modal" role="dialog" aria-modal="true" aria-labelledby="admission-reference-title">
      <header className="people-hr-modal-heading"><div><span className="staff-kicker">ADMISSIONS OFFICE</span><h2 id="admission-reference-title">{issuedReference?'Application reference issued':'Issue a college reference'}</h2><p>{issuedReference?'This code is shown once. Copy it and send it to the intended applicant.':'A reference can be used once and expires automatically.'}</p></div><button type="button" className="icon-button" onClick={()=>setReferenceModal(false)} aria-label="Close reference window"><X size={18}/></button></header>
      {issuedReference?<div className="people-hr-issued-reference">
        <span>COLLEGE APPLICATION REFERENCE</span><code>{issuedReference}</code>
        <button type="button" className="staff-button staff-button-primary" onClick={()=>void copyAdmissionReference(issuedReference)}><Copy size={15}/> Copy reference</button>
        <p>Send this code to one prospective student. It will be accepted once, before its expiry date.</p>
        <button type="button" className="staff-button staff-button-outline" onClick={()=>{setReferenceModal(false);setIssuedReference('')}}>Done</button>
      </div>:<form className="people-hr-form" onSubmit={issueAdmissionReference}>
        <div className="people-hr-field-grid">
          <label><span>Class or programme *</span><input required maxLength={120} value={referenceForm.classAppliedFor} onChange={event=>setReferenceForm(old=>({...old,classAppliedFor:event.target.value}))} placeholder="Enter the approved class or programme"/></label>
          <label><span>Academic session</span><input maxLength={40} value={referenceForm.academicSession} onChange={event=>setReferenceForm(old=>({...old,academicSession:event.target.value}))} placeholder="For example, 2026–27"/></label>
          <label><span>Applicant email (optional)</span><input type="email" value={referenceForm.intendedEmail} onChange={event=>setReferenceForm(old=>({...old,intendedEmail:event.target.value}))} placeholder="Lock this reference to an email"/></label>
          <label><span>Applicant phone (optional)</span><input type="tel" value={referenceForm.intendedPhone} onChange={event=>setReferenceForm(old=>({...old,intendedPhone:event.target.value}))} placeholder="Lock this reference to a phone"/></label>
          <label><span>Expiry</span><select value={referenceForm.expiresInDays} onChange={event=>setReferenceForm(old=>({...old,expiresInDays:event.target.value}))}><option value="7">7 days</option><option value="14">14 days</option><option value="21">21 days</option><option value="30">30 days</option></select></label>
        </div>
        <div className="modal-actions"><button type="button" className="staff-button staff-button-outline" onClick={()=>setReferenceModal(false)}>Cancel</button><button type="submit" className="staff-button staff-button-primary" disabled={referenceBusy}>{referenceBusy?'Issuing…':'Issue reference'}</button></div>
      </form>}
    </section></div>}

    {selectedApplication&&<div className="modal-backdrop"><section className="modal-card people-hr-modal people-hr-application-modal" role="dialog" aria-modal="true" aria-labelledby="application-details-title">
      <header className="people-hr-modal-heading"><div><span className="staff-kicker">WEBSITE APPLICATION · {String(selectedApplication.enquiry_no??'')}</span><h2 id="application-details-title">{String(selectedApplication.student_name??'Applicant details')}</h2><p>{String(selectedApplication.class_applied_for??'')} · {String(selectedApplication.academic_session??'')}</p></div><button type="button" className="icon-button" onClick={()=>setSelectedApplication(null)} aria-label="Close application details"><X size={18}/></button></header>
      <div className="people-hr-application-details">
        <div className="people-hr-detail-grid">
          {Object.entries((selectedApplication.application_details??{}) as Record<string,unknown>).filter(([key,value])=>key!=='document_labels'&&value!==null&&value!==undefined&&String(value)!=='').map(([key,value])=><div key={key}><small>{title(key)}</small><strong>{String(value)}</strong></div>)}
          <div><small>Father / guardian</small><strong>{String(selectedApplication.guardian_name??'—')}</strong></div>
          <div><small>Guardian phone</small><strong>{String(selectedApplication.guardian_phone??'—')}</strong></div>
          <div><small>Applicant email</small><strong>{String(selectedApplication.submitted_by_email??'—')}</strong></div>
          <div><small>Applicant phone</small><strong>{String(selectedApplication.submitted_by_phone??'—')}</strong></div>
        </div>
        {Array.isArray((selectedApplication.application_details as Record<string,unknown>|undefined)?.document_labels)&&<div className="people-hr-private-documents"><h3>Supporting documents</h3>{((selectedApplication.application_details as Record<string,unknown>).document_labels as {path:string;label:string}[]).map(doc=><div key={doc.path}><span>{title(doc.label.replaceAll('-',' '))}</span>{signedDocuments[doc.path]?<a href={signedDocuments[doc.path]} target="_blank" rel="noreferrer">Open secure document <ExternalLink size={14}/></a>:<button type="button" className="staff-button staff-button-outline" disabled={referenceBusy} onClick={()=>void openAdmissionDocument(doc.path)}>Create secure view link</button>}</div>)}</div>}
      </div>
      <div className="modal-actions"><button type="button" className="staff-button staff-button-outline" onClick={()=>setSelectedApplication(null)}>Close</button><button type="button" className="staff-button staff-button-primary" onClick={()=>{setSelectedApplication(null);void convertEnquiry(selectedApplication)}} disabled={saving||selectedApplication.status==='converted'}>Convert to student application</button></div>
    </section></div>}
    {formOpen&&<div className="modal-backdrop"><section className="modal-card people-hr-modal" role="dialog" aria-modal="true" aria-labelledby="people-hr-form-title">
      <header className="people-hr-modal-heading"><div><span className="staff-kicker">{viewLabels[windowKey]}</span><h2 id="people-hr-form-title">{editing?'Edit':'Create'} {config.heading.replace(/s$/,'').toLowerCase()}</h2><p>Complete the required details. Institution and audit fields are assigned automatically.</p></div><button type="button" className="icon-button" onClick={()=>setFormOpen(false)} aria-label="Close form"><X size={18}/></button></header>
      <form className="people-hr-form" onSubmit={save}><div className="people-hr-field-grid">{config.fields.map(field=><label key={field.name} className={field.type==='textarea'?'wide':''}><span>{field.label}{field.required?' *':''}</span>
        {field.type==='textarea'?<textarea rows={3} required={field.required} value={values[field.name]??''} onChange={event=>setValues(old=>({...old,[field.name]:event.target.value}))}/>:
        field.type==='select'?<select required={field.required} value={values[field.name]??field.options?.[0]?.value??''} onChange={event=>setValues(old=>({...old,[field.name]:event.target.value}))}><option value="">Select…</option>{(field.options??[]).map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select>:
        field.type==='checkbox'?<input type="checkbox" checked={values[field.name]==='true'} onChange={event=>setValues(old=>({...old,[field.name]:event.target.checked?'true':'false'}))}/>:
        <input type={field.type??'text'} required={field.required} min={field.type==='number'?0:undefined} step={field.type==='number'?'0.01':undefined} value={values[field.name]??''} onChange={event=>setValues(old=>({...old,[field.name]:event.target.value}))}/>}
        {field.help&&<small>{field.help}</small>}
      </label>)}</div><div className="modal-actions"><button type="button" className="staff-button staff-button-outline" onClick={()=>setFormOpen(false)}>Cancel</button><button type="submit" className="staff-button staff-button-primary" disabled={saving}>{saving?'Saving…':editing?'Save changes':'Create record'}</button></div></form>
    </section></div>}
  </main>
}
