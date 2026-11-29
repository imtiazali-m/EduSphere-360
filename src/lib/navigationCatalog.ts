import type { WorkspaceMenuGroup } from './institutionalCatalog'
import { institutionalMenu } from './institutionalCatalog'

export interface NavigationCatalogGroup { key:string; label:string; icon:string; items:string[]; description?:string; theme?:string }

const nestedAdministrationGroups=new Set(['institution-config','academic-sessions','classes-sections','subjects'])
const nestedAcademicGroups=new Set(['curriculum','timetable','teaching'])
const navigationMenuOrder=[
  'dashboard','administration','academic-management','people-hr','attendance','behaviour',
  'question-bank','examinations','class-tests','library','certificates','fees','receivables',
  'payments','receipts','accounts-finance','reconciliation','communication','transport',
  'inventory','facilities','visitors','reports','ai','backup',
]
const navigationMenuRank=new Map(navigationMenuOrder.map((key,index)=>[key,index] as const))
export const navigationCatalog:NavigationCatalogGroup[]=institutionalMenu
  .filter(group=>!nestedAdministrationGroups.has(group.key)&&!nestedAcademicGroups.has(group.key))
  .map(group=>({key:group.key,label:group.label,icon:group.icon,description:group.description,theme:group.theme,items:group.items.map(item=>item.label)}))
  .sort((left,right)=>(navigationMenuRank.get(left.key)??Number.MAX_SAFE_INTEGER)-(navigationMenuRank.get(right.key)??Number.MAX_SAFE_INTEGER))

const roleItemAllow:Record<string,Partial<Record<string,string[]>>>={
  'ai':{
    teacher:['AI Assistant','Smart Reports','Student Performance Prediction','Student Analysis','Examination Analysis','AI Timetable Suggestions','AI Question Generation','AI Document Assistant','AI Learning Recommendations','Academic Performance Insights','Attendance and Behaviour Insights'],
    accountant:['AI Assistant','Smart Reports','Fee Collection Prediction','Institutional Intelligence'],
    exam_officer:['AI Assistant','Smart Reports','Student Performance Prediction','Examination Analysis','AI Question Generation','Academic Performance Insights','Institutional Intelligence'],
  },
  'communication':{
    teacher:['Communication Dashboard','Individual Messages','Class-wise Messaging','Employee Notifications','Assignment Notifications','Email Notifications','Delivery History','Communication Logs','Notification Centre','Communication Reports','Parent Communication','Internal Messages','Circulars & Notices','Events & Activities','Complaints & Helpdesk','Sports & Extracurricular Activities','Sports & Clubs','Teams & Members','Coaches & Supervisors','Activity Schedules','Participation Records','Competitions & Results','Achievements','Activity Reports'],
    student:['Communication Dashboard','Assignment Notifications','Notification Centre','Circulars & Notices','Events & Activities','Complaints & Helpdesk','Sports & Extracurricular Activities','Sports & Clubs','Activity Schedules','Participation Records','Competitions & Results','Achievements'],
    parent:['Communication Dashboard','Assignment Notifications','Notification Centre','Parent Communication','Circulars & Notices','Events & Activities','Complaints & Helpdesk','Sports & Extracurricular Activities','Sports & Clubs','Activity Schedules','Participation Records','Competitions & Results','Achievements'],
    accountant:['Communication Dashboard','Employee Notifications','Notification Centre','Communication Reports','Circulars & Notices','Complaints & Helpdesk'],
    exam_officer:['Communication Dashboard','Notification Centre','Circulars & Notices','Events & Activities'],
  },
  'certificates':{
    teacher:['Certificate Dashboard','Character Certificate','Enrollment Certificate','Bonafide Certificate','Achievement Certificate','Experience Certificate','Certificate Verification','Document Records','Letters & Applications','Form Submissions','Document Verification','Certificate History'],
    student:['Certificate Dashboard','Letters & Applications','Form Submissions','Certificate Verification','Document Verification','Certificate History'],
    parent:['Certificate Dashboard','Letters & Applications','Form Submissions','Certificate Verification','Document Verification','Certificate History'],
  },
  'people-hr':{
    teacher:['Students','Teachers'],
    student:['Students'],
    parent:['Students','Parents & Guardians'],
    accountant:['Payroll & Salary Records'],
    exam_officer:[],
  },
  'academic-management': {
    student:['Academic Sessions','Classes & Sections','Subjects','Curriculum','Lesson Plans','Timetable','Homework','Learning Materials','Online Learning','Classroom Activities','Academic Calendar','Learning Progress'],
    parent:['Academic Sessions','Classes & Sections','Subjects & Courses','Curriculum & Syllabus','Lesson Planning','Timetable','Homework & Assignments','Study Materials','Online Learning','Classwork & Classroom Activities','Academic Calendar','Learning Progress'],
    teacher:['Academic Sessions','Classes & Sections','Subjects & Courses','Curriculum & Syllabus','Lesson Planning','Timetable','Homework & Assignments','Study Materials','Online Learning','Classwork & Classroom Activities','Academic Calendar','Learning Progress'],
    exam_officer:['Academic Sessions','Classes & Sections','Subjects & Courses','Timetable','Academic Calendar','Learning Progress'],
  },
  'question-bank':{
    teacher:['Question Bank Dashboard','Question Categories','Subject-wise Questions','Chapter-wise Questions','Multiple-Choice Questions','Short Questions','Long Questions','Difficulty Levels','Question Builder','Question Review','Question Paper Designer','Paper Templates','Marks Distribution','Random Question Selection','Question Paper Version History'],
    student:[],
    parent:[],
  },
  examinations:{
    student:['Examination Timetable','Online Tests and Quizzes','Report Cards'],
    parent:['Examination Timetable','Report Cards'],
    teacher:['Examination Programs','Examination Timetable','Question Bank','Online Tests and Quizzes','Marks Entry','Results and Result Approval','Report Cards','Examination Reports'],
    accountant:[],
  },

  'class-tests':{
    teacher:['Class Test Dashboard','Create Class Tests','Test Schedule','Test Questions','Online Tests','Written Tests','Marks Entry','Test Results','Student-wise Test History','Performance Analysis','Test Reports'],
    student:['Class Test Dashboard','Test Schedule','Online Tests','Written Tests','Test Results','Student-wise Test History'],
    parent:['Class Test Dashboard','Test Schedule','Test Results','Student-wise Test History'],
  },
  students:{
    student:['Student Profiles','Class and Section Assignments','Student ID Cards','Student Performance Charts','Student Reports'],
    parent:['Student Profiles','Class and Section Assignments','Student ID Cards','Student Performance Charts','Student Reports'],
    teacher:['Student Directory','Student Profiles','Class and Section Assignments','Student History','Student Performance Charts','Student Reports'],
  },
  employees:{
    teacher:['Employee Profiles','Employee Attendance','Employee Leave Management'],
  },
  fees:{
    student:['Fees Dashboard','Fee Invoices','Outstanding Dues','Fee Receipts'],
    parent:['Fees Dashboard','Fee Invoices','Outstanding Dues','Fee Receipts'],
  },
  attendance:{
    student:['Student Attendance','Leave Applications','Student Counselling & Wellbeing','Health & Emergency Records'],
    parent:['Student Attendance','Leave Applications','Student Counselling & Wellbeing','Health & Emergency Records'],
    teacher:['Student Attendance','Teacher Attendance','QR / Barcode Check-in','Leave Applications','Leave Balances','Leave Reports','Attendance Reports'],
  },
  timetable:{
    student:['Timetable Dashboard','Class Timetable','Period Timetable','Timetable History'],
    parent:['Timetable Dashboard','Class Timetable','Period Timetable','Timetable History'],
    teacher:['Timetable Dashboard','Master Timetable','Class Timetable','Teacher Timetable','Period Timetable','Teacher Availability','Substitution Management','Timetable History','Class Coverage','Engaged Classes'],
  },
  teaching:{
    student:['Teaching Dashboard','Homework','Student Submissions','Marks and Feedback','Teaching Materials','Homework Calendar','Pending Assignments','Assignment History','Downloadable Attachments'],
    parent:['Teaching Dashboard','Homework','Marks and Feedback','Homework Calendar','Pending Assignments','Assignment History','Downloadable Attachments'],
    teacher:['Teaching Dashboard','Homework','Create Assignment','Assignment Design and Management','Student Submissions','Teacher Review','Marks and Feedback','Teaching Materials','Lesson Plans','Homework Calendar','Pending Assignments','Pending Reviews','Assignment History','Assignment Reports','Downloadable Attachments'],
  },
  behaviour:{
    student:['Behaviour Dashboard','Positive Behaviour','Rewards and Recognition','Student Skills','Co-curricular Activities','Competency Tracking','Student Progress History'],
    parent:['Behaviour Dashboard','Positive Behaviour','Rewards and Recognition','Student Skills','Co-curricular Activities','Student Progress History'],
  },
  library:{
    student:['Library Dashboard','Digital Library','Book Catalogue','Book Categories','Reading Records','Reading Cards','Student Reading History','Book Issue and Returns','Learning Materials','Resource Downloads','Library Reports'],
    parent:['Library Dashboard','Digital Library','Book Catalogue','Reading Records','Student Reading History','Book Issue and Returns','Library Reports'],
    teacher:['Library Dashboard','Digital Library','Book Catalogue','Book Categories','Reading Records','Book Issue and Returns','Learning Materials','Resource Downloads','Library Reports'],
  },
  transport:{
    student:['Transport Dashboard','Student Transport Allocation','Transport History'],
    parent:['Transport Dashboard','Student Transport Allocation','Transport Fees','Transport History'],
    teacher:['Transport Dashboard','Transport Routes','Route Stops','Transport Attendance','Transport History'],
    accountant:['Transport Dashboard','Transport Fees','Transport Reports'],
  },
  facilities:{
    teacher:['Facilities Dashboard','Classroom Management','Laboratories','Library Rooms','Room Availability','Room Reservations','Facility Maintenance','Facility History','Facilities Reports'],
  },
  visitors:{
    teacher:['Visitor Dashboard','Visitor Registration','Visitor Information','Entry and Exit Records','Visit History'],
  },
  reports:{
    teacher:['Reports Dashboard','Student Reports','Attendance Reports','Examination Reports','Academic Reports','Class Reports','Comparative Analytics','Report Templates','Form Templates','Report History'],
    accountant:['Reports Dashboard','Fee Reports','Payroll Reports','Financial Reports','Comparative Analytics','Report Templates','Report History'],
    exam_officer:['Reports Dashboard','Examination Reports','Academic Reports','Class Reports','Comparative Analytics','Report Templates','Report History'],
  }
}

function allowedItems(group:WorkspaceMenuGroup,role:WorkspaceMenuGroup['roles'][number],careAreas:ReadonlySet<string>=new Set()){
  const selected=roleItemAllow[group.key]?.[role]
  let roleFiltered = selected ? group.items.filter(item=>selected.includes(item.label)) : group.items
  if(group.key==='attendance'&&role==='teacher'){
    const grantLabels:Record<string,string>={discipline:'Student Discipline',counselling:'Student Counselling & Wellbeing',health:'Health & Emergency Records'}
    const visible=new Set(roleFiltered.map(item=>item.label))
    roleFiltered=[...roleFiltered,...group.items.filter(item=>Object.entries(grantLabels).some(([area,label])=>label===item.label&&careAreas.has(area)&&!visible.has(label)))]
  }
  if (group.key === 'dashboard') {
    const hidden: Partial<Record<WorkspaceMenuGroup['roles'][number], string[]>> = {
      teacher: ['Financial Overview', 'Institutional Alerts'],
      student: ['Employee Performance', 'Student Behaviour', 'Institutional Alerts', 'Pending Approvals', 'Tasks and Reminders'],
      parent: ['Employee Performance', 'Student Behaviour', 'Institutional Alerts', 'Pending Approvals', 'Tasks and Reminders'],
      accountant: ['Attendance Overview', 'Student Behaviour', 'Employee Performance', 'Institutional Alerts', 'Pending Approvals'],
      exam_officer: ['Financial Overview', 'Employee Performance', 'Institutional Alerts', 'Pending Approvals'],
    }
    const excluded = new Set(hidden[role] ?? [])
    return roleFiltered.filter(item => !excluded.has(item.label))
  }
  return roleFiltered
}

export interface NavigationSectionDefinition {
  key:string
  label:string
  groupKeys:string[]
  groupLabels?:Record<string,string>
  itemIncludes?:Record<string,string[]>
  itemExcludes?:Record<string,Partial<Record<WorkspaceMenuGroup['roles'][number],string[]>>>
  itemLabels?:Record<string,Record<string,string>>
}
export type RoleNavigationGroup = Omit<WorkspaceMenuGroup,'items'> & { items:string[] }
export interface NavigationMenuItem { key:string; label:string; sourceLabel:string }
export type RoleNavigationMenuGroup = Omit<WorkspaceMenuGroup,'items'> & {
  /** Unique sidebar key; the source group key remains stable for route resolution. */
  sourceGroupKey:string
  items:NavigationMenuItem[]
}
export interface RoleNavigationSection { key:string; label:string; groups:RoleNavigationMenuGroup[] }

/** Dashboard plus the accepted fourteen functional parent groups. */
export const navigationSectionDefinitions:NavigationSectionDefinition[]=[
  { key:'dashboard', label:'', groupKeys:['dashboard'] },
  {
    key:'administration', label:'Administration',
    groupKeys:['administration','institution-config'],
    groupLabels:{administration:'Institute Structure & Governance','institution-config':'Settings, Access & Security'},
  },
  {
    key:'students', label:'Students & Admissions',
    groupKeys:['people-hr'],
    groupLabels:{'people-hr':'Admissions & Student Records'},
    itemIncludes:{'people-hr':['Admissions & Enrollment','Students','Parents & Guardians']},
  },
  {
    key:'people', label:'People & HR',
    groupKeys:['people-hr'],
    groupLabels:{'people-hr':'Faculty, Staff & Workforce'},
    itemIncludes:{'people-hr':['Teachers','Faculty & Staff','HR & Recruitment','Employee Contracts & Documents','Employee Performance','Payroll & Salary Records','Alumni']},
  },
  {
    key:'academic', label:'Academic Management',
    groupKeys:['academic-management','academic-sessions','classes-sections','subjects','curriculum','timetable','teaching'],
    itemExcludes:{timetable:{exam_officer:['Teacher Availability','Class Coverage','Engaged Classes']}},
    groupLabels:{
      'academic-management':'Academic Overview & Digital Learning',
      'academic-sessions':'Academic Sessions & Calendar',
      'classes-sections':'Classes & Sections Setup',
      subjects:'Subject Catalogue & Allocation',
      curriculum:'Curriculum & Learning Resources',
      timetable:'Timetable & Scheduling',
      teaching:'Teaching, Homework & Assignments',
    },
  },
  {
    key:'attendance', label:'Attendance & Student Care',
    groupKeys:['attendance','behaviour'],
    groupLabels:{attendance:'Attendance Registers, Devices & Leave',behaviour:'Behaviour, Skills & Student Support'},
  },
  {
    key:'examinations', label:'Examinations & Assessment',
    groupKeys:['question-bank','examinations','class-tests'],
    groupLabels:{'question-bank':'Question Bank & Paper Design',examinations:'Examination Programs & Results','class-tests':'Class Tests & Quizzes'},
  },
  {
    key:'finance', label:'Finance & Payments',
    groupKeys:['fees','receivables','payments','receipts','accounts-finance','reconciliation'],
    groupLabels:{
      fees:'Fee Setup & Student Accounts',
      receivables:'Outstanding Balances & Follow-up',
      payments:'Payment Collection & Verification',
      receipts:'Receipts & Numbering',
      'accounts-finance':'Accounting & General Ledger',
      reconciliation:'Financial Reconciliation & Audit',
    },
  },
  {
    key:'communication', label:'Communication & Engagement',
    groupKeys:['communication'],
    groupLabels:{communication:'Notices, Messages, Helpdesk & Activities'},
  },
  {
    key:'library', label:'Library & Learning Resources',
    groupKeys:['library'],
    groupLabels:{library:'Library Catalogue, Circulation & Reading'},
  },
  {
    key:'campus', label:'Campus Operations',
    groupKeys:['transport','inventory','facilities','visitors'],
    groupLabels:{
      transport:'Transport & Fleet',
      inventory:'Inventory, Procurement & Cafeteria',
      facilities:'Facilities, Hostel & Assets',
      visitors:'Visitor Register & Passes',
    },
  },
  {
    key:'certificates', label:'Certificates & Documents',
    groupKeys:['certificates'],
    groupLabels:{certificates:'Certificates, Forms & Verification'},
  },
  { key:'reports', label:'Reports & Analytics', groupKeys:['reports'] },
  {
    key:'ai', label:'AI Assistant',
    groupKeys:['ai'],
    groupLabels:{ai:'AI Tools & Institutional Insights'},
  },
  {
    key:'data', label:'Data Management & Integrations',
    groupKeys:['backup'],
    groupLabels:{backup:'Backup, Restore, Import & Integrations'},
  },
]

const navigationGroupOrder=new Map<string,number>(
  navigationSectionDefinitions.flatMap(section=>section.groupKeys).map((key,index)=>[key,index] as const)
)

export function roleNavigationGroups(role:WorkspaceMenuGroup['roles'][number],careAreas:ReadonlySet<string>=new Set()):RoleNavigationGroup[]{
  return institutionalMenu
    .filter(group=>group.roles.includes(role) && !nestedAdministrationGroups.has(group.key) && !nestedAcademicGroups.has(group.key))
    .map(group=>({...group,items:allowedItems(group,role,careAreas).map(item=>item.label)}))
    .filter(group=>group.key==='dashboard'||group.items.length>0)
    .sort((left,right)=>(navigationGroupOrder.get(left.key)??Number.MAX_SAFE_INTEGER)-(navigationGroupOrder.get(right.key)??Number.MAX_SAFE_INTEGER))
}

/** Build role-filtered child workspaces for the new Dashboard + 14-section menu. */
export function roleNavigationSections(role:WorkspaceMenuGroup['roles'][number],careAreas:ReadonlySet<string>=new Set()):RoleNavigationSection[]{
  return navigationSectionDefinitions.flatMap(section=>{
    const groups=section.groupKeys.flatMap(sourceGroupKey=>{
      const source=institutionalMenu.find(group=>group.key===sourceGroupKey)
      if(!source||!source.roles.includes(role))return[]
      const included=section.itemIncludes?.[sourceGroupKey]
      const excluded=new Set(section.itemExcludes?.[sourceGroupKey]?.[role]??[])
      const selected=allowedItems(source,role,careAreas).filter(item=>
        (!included||included.includes(item.label))&&!excluded.has(item.label)
      )
      if(sourceGroupKey!=='dashboard'&&selected.length===0)return[]
      return [{
        ...source,
        key:sourceGroupKey==='dashboard'?'dashboard':section.key+':'+sourceGroupKey,
        sourceGroupKey,
        label:section.groupLabels?.[sourceGroupKey]??source.label,
        items:selected.map(item=>({
          key:item.key,
          label:section.itemLabels?.[sourceGroupKey]?.[item.key]??item.label,
          sourceLabel:item.label,
        })),
      }]
    })
    return groups.length?[{key:section.key,label:section.label,groups}]:[]
  })
}
