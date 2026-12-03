import type { WorkspaceMenuGroup, WorkspaceRole, WorkspaceMenuItem } from './institutionalCatalog'
import { institutionalMenu } from './institutionalCatalog'

export interface NavigationCatalogGroup { key:string; label:string; icon:string; items:string[]; description?:string; theme?:string }
export interface NavigationSourceItem {
  key:string
  label:string
  sourceLabel:string
  groupKey:string
  itemKey:string
  category:string
  accessModules:string[]
}
export type RoleNavigationGroup = Omit<WorkspaceMenuGroup,'items'> & {
  items:string[]
  sourceItems?:NavigationSourceItem[]
}
export interface RoleNavigationSection { key:string; label:string; groups:RoleNavigationGroup[] }

const nestedAdministrationGroups=new Set(['institution-config','academic-sessions','classes-sections','subjects'])
const nestedAcademicGroups=new Set(['curriculum','timetable','teaching'])
const nestedGroups=new Set([...nestedAdministrationGroups,...nestedAcademicGroups])
const roleOrder:WorkspaceRole[]=['owner','admin','teacher','student','parent','accountant','exam_officer']

const sourcePermissionModules:Record<string,string[]> = {
  dashboard:[],
  administration:['administration','departments','campuses','settings','approvals','work_tasks','announcements'],
  'institution-config':['administration','settings','approvals'],
  'academic-sessions':['academic_setup','programs'],
  'classes-sections':['academic_setup','programs','students'],
  subjects:['academic_setup','subjects'],
  'people-hr':['students','employees','hr','payroll','certificates'],
  'academic-management':['academic_setup','programs','subjects','assignments','timetable'],
  curriculum:['academic_setup','subjects','assignments'],
  timetable:['timetable','academic_setup'],
  teaching:['assignments','academic_setup'],
  attendance:['attendance','employee_attendance'],
  behaviour:['behaviour'],
  'question-bank':['examinations'],
  examinations:['examinations'],
  'class-tests':['examinations','assignments'],
  library:['library'],
  certificates:['certificates','students','employees'],
  fees:['fees'],
  receivables:['fees'],
  payments:['fees'],
  receipts:['fees'],
  'accounts-finance':['fees','payroll'],
  reconciliation:['fees','payroll'],
  communication:['announcements'],
  transport:['transport'],
  inventory:['inventory'],
  facilities:['facilities','inventory'],
  visitors:['visitors'],
  reports:['students','attendance','examinations','fees','payroll'],
  ai:['ai'],
  backup:['institutional_records','backup'],
}

const sourceCategory:Record<string,string> = {
  administration:'Institute identity & governance',
  'institution-config':'System configuration & access',
  'academic-sessions':'Academic sessions',
  'classes-sections':'Classes & sections',
  subjects:'Subjects & allocation',
  'people-hr':'People & workforce',
  'academic-management':'Academic workspace',
  curriculum:'Curriculum & learning resources',
  timetable:'Timetable & scheduling',
  teaching:'Teaching & assignments',
  attendance:'Attendance registers & devices',
  behaviour:'Student care, behaviour & skills',
  'question-bank':'Question bank & paper design',
  examinations:'Examinations & results',
  'class-tests':'Class tests & quizzes',
  library:'Library catalogue & circulation',
  certificates:'Certificates & official documents',
  fees:'Fee structure & invoices',
  receivables:'Receivables & follow-up',
  payments:'Payment collection & refunds',
  receipts:'Receipts & numbering',
  'accounts-finance':'Accounting & payroll',
  reconciliation:'Reconciliation & audit',
  communication:'Messages, notices & notifications',
  transport:'Transport operations',
  inventory:'Inventory, procurement & cafeteria',
  facilities:'Facilities, hostels & assets',
  visitors:'Visitor management',
  reports:'Reports, templates & schedules',
  ai:'AI assistant & intelligence tools',
  backup:'Backup, import, export & recovery',
}

const roleItemAllow:Record<string,Partial<Record<WorkspaceRole,string[]>>> = {
  'people-hr':{
    teacher:['Students','Teachers','Employee Contracts & Documents','Employee Performance','Payroll & Salary Records'],
    student:['Students'],
    parent:['Students','Parents & Guardians'],
    accountant:['Payroll & Salary Records'],
  },
  'academic-management':{
    teacher:['Classes & Sections','Subjects','Curriculum','Lesson Plans','Timetable','Homework','Learning Materials','Online Learning','Live Online Classes','Classroom Activities','Academic Calendar','Learning Progress'],
    student:['Curriculum','Lesson Plans','Timetable','Homework','Learning Materials','Online Learning','Live Online Classes','Classroom Activities','Academic Calendar','Learning Progress'],
    parent:['Curriculum','Lesson Plans','Timetable','Homework','Learning Materials','Online Learning','Live Online Classes','Classroom Activities','Academic Calendar','Learning Progress'],
    exam_officer:['Academic Sessions','Classes & Sections','Subjects','Curriculum','Timetable','Academic Calendar','Learning Progress'],
  },
  'curriculum':{
    teacher:['Curriculum Dashboard','Curriculum Map','Syllabus Management','Subject-wise Curriculum','Chapter-wise Learning Resources','Learning Outcomes','Teaching Resources','Learning Materials','Resource Downloads','Lesson Plans','Curriculum Coverage','Learning Progress Tracking','Curriculum Reports'],
    student:['Curriculum Dashboard','Curriculum Map','Syllabus Management','Subject-wise Curriculum','Chapter-wise Learning Resources','Learning Outcomes','Learning Materials','Resource Downloads','Lesson Plans','Learning Progress Tracking'],
    parent:['Curriculum Dashboard','Curriculum Map','Syllabus Management','Subject-wise Curriculum','Chapter-wise Learning Resources','Learning Outcomes','Learning Materials','Resource Downloads','Lesson Plans','Learning Progress Tracking'],
    exam_officer:['Curriculum Dashboard','Curriculum Map','Syllabus Management','Subject-wise Curriculum','Learning Outcomes','Curriculum Coverage','Curriculum Reports'],
  },
  'timetable':{
    teacher:['Timetable Dashboard','Class Timetable','Teacher Timetable','Period Timetable','Teacher Availability','Timetable History','Class Coverage','Engaged Classes'],
    student:['Timetable Dashboard','Class Timetable','Period Timetable'],
    parent:['Timetable Dashboard','Class Timetable','Period Timetable'],
    exam_officer:['Timetable Dashboard','Master Timetable','Class Timetable','Room Timetable','Period Timetable','Timetable Conflicts','Timetable History'],
  },
  'teaching':{
    teacher:['Teaching Dashboard','Lesson Plans','Create Assignment','Assignment Design and Management','Homework','Homework Calendar','Teaching Materials','Downloadable Attachments','Student Submissions','Teacher Review','Marks and Feedback','Pending Assignments','Pending Reviews','Assignment History','Assignment Reports'],
    student:['Teaching Dashboard','Homework','Homework Calendar','Downloadable Attachments','Student Submissions','Marks and Feedback','Pending Assignments','Assignment History'],
    parent:['Teaching Dashboard','Homework','Homework Calendar','Downloadable Attachments','Marks and Feedback','Pending Assignments','Assignment History'],
  },
  attendance:{
    teacher:['Student Attendance','Attendance History','Leave Applications','Leave Balances','Leave Reports','Attendance Reports','Student Attendance Reports'],
    student:['Student Attendance','Leave Applications','Attendance History'],
    parent:['Student Attendance','Leave Applications','Attendance History','Student Counselling & Wellbeing'],
  },
  behaviour:{
    teacher:['Behaviour Dashboard','Behaviour Records','Positive Behaviour','Disciplinary Incidents','Warnings','Rewards and Recognition','Student Skills','Co-curricular Activities','Competency Tracking','Student Progress History','Behaviour Analytics','Downloadable Behaviour Reports'],
    student:['Behaviour Dashboard','Positive Behaviour','Rewards and Recognition','Student Skills','Co-curricular Activities','Competency Tracking','Student Progress History'],
    parent:['Behaviour Dashboard','Positive Behaviour','Rewards and Recognition','Student Skills','Co-curricular Activities','Student Progress History'],
  },
  'question-bank':{
    teacher:['Question Bank Dashboard','Question Categories','Subject-wise Questions','Chapter-wise Questions','Multiple-Choice Questions','Short Questions','Long Questions','Difficulty Levels','Question Builder','Question Review','Question Paper Designer','Paper Templates','Marks Distribution','Random Question Selection','Question Bank Import and Export','Question Paper Download','Question Paper Version History'],
    exam_officer:['Question Bank Dashboard','Question Categories','Subject-wise Questions','Chapter-wise Questions','Multiple-Choice Questions','Short Questions','Long Questions','Difficulty Levels','Question Builder','Question Review','Question Paper Designer','Paper Templates','Marks Distribution','Random Question Selection','Question Bank Import and Export','Question Paper Download','Question Paper Version History'],
  },
  examinations:{
    teacher:['Examination Programs','Examination Timetable','Question Bank','Online Tests and Quizzes','Marks Entry','Grades and Grading System','Results and Result Approval','Report Cards','Examination Reports'],
    exam_officer:['Examination Programs','Examination Timetable','Question Bank','Online Tests and Quizzes','Marks Entry','Grades and Grading System','Results and Result Approval','Report Cards','Examination Reports'],
    student:['Examination Timetable','Online Tests and Quizzes','Report Cards'],
    parent:['Examination Timetable','Report Cards'],
  },
  'class-tests':{
    teacher:['Class Test Dashboard','Create Class Tests','Test Schedule','Test Questions','Online Tests','Written Tests','Marks Entry','Test Results','Student-wise Test History','Performance Analysis','Test Reports'],
    exam_officer:['Class Test Dashboard','Create Class Tests','Test Schedule','Test Questions','Online Tests','Written Tests','Marks Entry','Test Results','Student-wise Test History','Performance Analysis','Test Reports'],
    student:['Test Schedule','Online Tests','Written Tests','Test Results','Student-wise Test History'],
    parent:['Test Schedule','Test Results','Student-wise Test History'],
  },
  library:{
    teacher:['Library Dashboard','Book Catalogue','Book Categories','Digital Library','Learning Materials','Resource Downloads','Book Issue and Returns','Reading Records','Library Reports'],
    student:['Library Dashboard','Book Catalogue','Digital Library','Learning Materials','Resource Downloads','Book Issue and Returns','Reading Records','Reading Cards','Student Reading History'],
    parent:['Library Dashboard','Book Catalogue','Digital Library','Learning Materials','Resource Downloads','Book Issue and Returns','Student Reading History'],
  },
  certificates:{
    teacher:['Certificate Dashboard','Character Certificate','Enrollment Certificate','Bonafide Certificate','Achievement Certificate','Certificate Verification','Document Records','Letters & Applications','Form Submissions','Document Verification','Certificate History'],
    student:['Certificate Dashboard','Character Certificate','Enrollment Certificate','Bonafide Certificate','Leaving Certificate','Achievement Certificate','Certificate Verification','Document Records','Letters & Applications','Form Submissions','Document Verification','Certificate History'],
    parent:['Certificate Dashboard','Character Certificate','Enrollment Certificate','Bonafide Certificate','Leaving Certificate','Achievement Certificate','Certificate Verification','Document Records','Letters & Applications','Form Submissions','Document Verification','Certificate History'],
  },
  fees:{
    student:['Fees Dashboard','Fee Invoices','Payment Collection','Partial Payments','Online Payments','Outstanding Dues','Fee Receipts'],
    parent:['Fees Dashboard','Fee Invoices','Payment Collection','Partial Payments','Online Payments','Outstanding Dues','Fee Receipts'],
  },
  communication:{
    teacher:['Communication Dashboard','Parent Communication','Internal Messages','Individual Messages','Class-wise Messaging','Assignment Notifications','Circulars & Notices','Events & Activities','Internet Calling','Complaints & Helpdesk','Delivery History','Notification Centre','Sports & Extracurricular Activities','Sports & Clubs','Teams & Members','Coaches & Supervisors','Activity Schedules','Participation Records','Competitions & Results','Achievements','Activity Reports'],
    student:['Communication Dashboard','Parent Communication','Assignment Notifications','Circulars & Notices','Events & Activities','Complaints & Helpdesk','Notification Centre','Sports & Extracurricular Activities','Sports & Clubs','Activity Schedules','Participation Records','Competitions & Results','Achievements'],
    parent:['Communication Dashboard','Parent Communication','Assignment Notifications','Circulars & Notices','Events & Activities','Complaints & Helpdesk','Notification Centre','Sports & Extracurricular Activities','Sports & Clubs','Activity Schedules','Participation Records','Competitions & Results','Achievements'],
    accountant:['Communication Dashboard','Internal Messages','Employee Notifications','Circulars & Notices','Complaints & Helpdesk','Delivery History','Notification Centre','Communication Reports'],
    exam_officer:['Communication Dashboard','Internal Messages','Employee Notifications','Circulars & Notices','Events & Activities','Delivery History','Notification Centre','Communication Reports'],
  },
  transport:{
    student:['Transport Dashboard','Student Transport Allocation','Transport History'],
    parent:['Transport Dashboard','Student Transport Allocation','Transport Fees','Transport History'],
    teacher:['Transport Dashboard','Transport Routes','Route Stops','Transport Attendance','Transport History'],
    accountant:['Transport Dashboard','Transport Fees','Transport Reports'],
  },
  inventory:{
    accountant:['Supplier Directory','Suppliers','Purchase Requests','Quotation Comparison','Purchase Approvals','Purchase Records','Purchase Orders','Goods Receipt','Supplier Invoices','Procurement Reports'],
  },
  reports:{
    teacher:['Reports Dashboard','Student Reports','Attendance Reports','Examination Reports','Academic Reports','Class Reports','Comparative Analytics','Report History'],
    accountant:['Reports Dashboard','Fee Reports','Payroll Reports','Financial Reports','Comparative Analytics','Report Templates','Report History'],
    exam_officer:['Reports Dashboard','Examination Reports','Academic Reports','Class Reports','Comparative Analytics','Report Templates','Report History'],
    student:['Student Reports'],
    parent:['Student Reports'],
  },
  ai:{
    teacher:['AI Assistant','Smart Reports','Student Performance Prediction','Student Analysis','Examination Analysis','AI Timetable Suggestions','AI Question Generation','AI Document Assistant','AI Learning Recommendations','Academic Performance Insights','Attendance and Behaviour Insights'],
    accountant:['AI Assistant','Smart Reports','Fee Collection Prediction','Institutional Intelligence'],
    exam_officer:['AI Assistant','Smart Reports','Student Performance Prediction','Examination Analysis','AI Question Generation','Academic Performance Insights'],
    student:['AI Learning Recommendations'],
    parent:['AI Learning Recommendations'],
  },
}

function displayItemLabel(groupKey:string,item:WorkspaceMenuItem,role:WorkspaceRole):string {
  const key=groupKey+':'+item.key
  const common:Record<string,string> = {
    'people-hr:students':'Student Directory',
    'people-hr:admissions-enrollment':'Admissions & Enrollment',
    'people-hr:family-portal-access':'Family Portal Access',
    'people-hr:faculty-staff':'Faculty & Staff Directory',
    'classes-sections:add-class':'Create Class',
    'subjects:add-subject':'Create Subject',
    'fees:payment-collection':'Make a Payment',
    'communication:notification-centre':'Notification Centre',
    'class-tests:student-wise-test-history':role==='parent'?'Child Test History':role==='student'?'My Test History':'Student Test History',
  }
  if (role==='student'||role==='parent') {
    if (key==='examinations:results-and-result-approval') return 'Published Results'
    if (key==='fees:fee-invoices') return role==='parent'?'Child Fee Invoices':'My Fee Invoices'
    if (key==='fees:fee-receipts') return role==='parent'?'Child Fee Receipts':'My Fee Receipts'
    if (key==='attendance:student-attendance') return role==='parent'?'Child Attendance':'My Attendance'
    if (key==='academic-management:learning-progress') return role==='parent'?'Child Learning Progress':'My Learning Progress'
  }
  return common[key] ?? item.label
}

function allowedItems(group:WorkspaceMenuGroup,role:WorkspaceRole,careAreas:ReadonlySet<string>=new Set()):WorkspaceMenuItem[] {
  if (role==='owner') return group.items
  if (role==='admin') {
    if (group.key==='backup') return group.items.filter(item=>!['restore-data','data-recovery'].includes(item.key))
    return group.items
  }
  if (!group.roles.includes(role)) return []
  if (role==='accountant' && ['fees','receivables','payments','receipts','accounts-finance','reconciliation'].includes(group.key)) return group.items
  const selected=roleItemAllow[group.key]?.[role] ?? []
  let filtered=group.items.filter(item=>selected.includes(item.label))
  if (group.key==='attendance'&&role==='teacher') {
    const care:Record<string,string>={discipline:'Student Discipline',counselling:'Student Counselling & Wellbeing',health:'Health & Emergency Records'}
    const visible=new Set(filtered.map(item=>item.label))
    filtered=[...filtered,...group.items.filter(item=>Object.entries(care).some(([area,label])=>label===item.label&&careAreas.has(area)&&!visible.has(label)))]
  }
  return filtered
}

interface FunctionalSourceDefinition { groupKey:string; onlyItemKeys?:string[]; excludeItemKeys?:string[] }
export interface NavigationSectionDefinition {
  key:string
  label:string
  icon:string
  description:string
  theme:string
  sources:FunctionalSourceDefinition[]
}
export const navigationSectionDefinitions:NavigationSectionDefinition[]=[
  {key:'dashboard',label:'Dashboard',icon:'LayoutDashboard',description:'Your role-specific institutional overview.',theme:'blue',sources:[{groupKey:'dashboard'}]},
  {key:'administration',label:'Administration',icon:'Building2',description:'Institution identity, academic setup, users, access, policies and approvals.',theme:'slate',sources:[{groupKey:'administration'},{groupKey:'institution-config'},{groupKey:'academic-sessions'},{groupKey:'classes-sections'},{groupKey:'subjects'}]},
  {key:'students',label:'Students & Admissions',icon:'GraduationCap',description:'Admissions, student records and family links.',theme:'blue',sources:[{groupKey:'people-hr',onlyItemKeys:['admissions-enrollment','students','parents-guardians','family-portal-access']}]},
  {key:'people-hr',label:'People & HR',icon:'Users',description:'Faculty, staff, recruitment, service history and payroll access.',theme:'emerald',sources:[{groupKey:'people-hr',excludeItemKeys:['admissions-enrollment','students','parents-guardians','family-portal-access']}]},
  {key:'academics',label:'Academic Management',icon:'BookOpen',description:'Academic structure, curriculum, schedules, lessons and coursework.',theme:'blue',sources:[{groupKey:'academic-management'},{groupKey:'curriculum'},{groupKey:'timetable'},{groupKey:'teaching'}]},
  {key:'attendance-care',label:'Attendance & Student Care',icon:'CalendarCheck',description:'Student and staff registers, leave, wellbeing, behaviour and skills.',theme:'rose',sources:[{groupKey:'attendance'},{groupKey:'behaviour'}]},
  {key:'examinations',label:'Examinations & Assessment',icon:'ClipboardCheck',description:'Question banks, papers, examinations, class tests and results.',theme:'violet',sources:[{groupKey:'question-bank'},{groupKey:'examinations'},{groupKey:'class-tests'}]},
  {key:'finance',label:'Finance & Payments',icon:'Wallet',description:'Fee setup, invoices, collections, receipts, accounts and audit.',theme:'amber',sources:[{groupKey:'fees'},{groupKey:'receivables'},{groupKey:'payments'},{groupKey:'receipts'},{groupKey:'accounts-finance'},{groupKey:'reconciliation'}]},
  {key:'communication',label:'Communication & Engagement',icon:'MessageSquare',description:'Messages, announcements, events, notifications, clubs and helpdesk.',theme:'cyan',sources:[{groupKey:'communication'}]},
  {key:'library',label:'Library & Learning Resources',icon:'Library',description:'Library catalogue, circulation, digital materials and reading history.',theme:'indigo',sources:[{groupKey:'library'}]},
  {key:'campus-operations',label:'Campus Operations',icon:'Wrench',description:'Transport, procurement, inventory, facilities, hostels and visitors.',theme:'teal',sources:[{groupKey:'transport'},{groupKey:'inventory'},{groupKey:'facilities'},{groupKey:'visitors'}]},
  {key:'certificates',label:'Certificates & Documents',icon:'Award',description:'Official certificates, document templates, forms and verification.',theme:'gold',sources:[{groupKey:'certificates'}]},
  {key:'reports',label:'Reports & Analytics',icon:'BarChart3',description:'Role-based reports, templates, schedules and histories.',theme:'blue',sources:[{groupKey:'reports'}]},
  {key:'ai',label:'AI Assistant',icon:'BrainCircuit',description:'AI-supported learning, academic, examination and finance insights.',theme:'violet',sources:[{groupKey:'ai'}]},
  {key:'data',label:'Data Management & Integrations',icon:'Database',description:'Backup, recovery, data validation and external connections.',theme:'slate',sources:[{groupKey:'backup'}]},
]

export function getFunctionalGroupKey(groupKey:string,itemKey?:string):string {
  if (groupKey==='people-hr') return itemKey && ['admissions-enrollment','students','parents-guardians','family-portal-access'].includes(itemKey) ? 'students' : 'people-hr'
  return navigationSectionDefinitions.find(definition=>definition.sources.some(source=>source.groupKey===groupKey))?.key ?? 'data'
}

const originalMenuOrder=['dashboard','administration','academic-management','people-hr','attendance','behaviour','question-bank','examinations','class-tests','library','certificates','fees','receivables','payments','receipts','accounts-finance','reconciliation','communication','transport','inventory','facilities','visitors','reports','ai','backup']
const originalMenuRank=new Map(originalMenuOrder.map((key,index)=>[key,index] as const))
export const navigationCatalog:NavigationCatalogGroup[]=institutionalMenu
  .filter(group=>!nestedGroups.has(group.key))
  .map(group=>({key:group.key,label:group.label,icon:group.icon,description:group.description,theme:group.theme,items:group.items.map(item=>item.label)}))
  .sort((left,right)=>(originalMenuRank.get(left.key)??Number.MAX_SAFE_INTEGER)-(originalMenuRank.get(right.key)??Number.MAX_SAFE_INTEGER))

export function roleNavigationGroups(role:WorkspaceRole,careAreas:ReadonlySet<string>=new Set()):RoleNavigationGroup[] {
  return institutionalMenu
    .filter(group=>!nestedGroups.has(group.key)&&group.roles.includes(role))
    .map(group=>({...group,items:allowedItems(group,role,careAreas).map(item=>item.label)}))
    .filter(group=>group.key==='dashboard'||group.items.length>0)
    .sort((left,right)=>(originalMenuRank.get(left.key)??Number.MAX_SAFE_INTEGER)-(originalMenuRank.get(right.key)??Number.MAX_SAFE_INTEGER))
}

export function roleNavigationSections(role:WorkspaceRole,careAreas:ReadonlySet<string>=new Set()):RoleNavigationSection[] {
  const roleGroups=new Map(institutionalMenu.map(group=>[group.key,group] as const))
  const groups:RoleNavigationGroup[]=[]
  for (const definition of navigationSectionDefinitions) {
    const sourceItems:NavigationSourceItem[]=[]
    for (const source of definition.sources) {
      const original=roleGroups.get(source.groupKey)
      if (!original) continue
      const selected=allowedItems(original,role,careAreas)
      for (const item of selected) {
        if (source.onlyItemKeys && !source.onlyItemKeys.includes(item.key)) continue
        if (source.excludeItemKeys && source.excludeItemKeys.includes(item.key)) continue
        const id=source.groupKey+':'+item.key
        sourceItems.push({
          key:id,
          label:displayItemLabel(source.groupKey,item,role),
          sourceLabel:item.label,
          groupKey:source.groupKey,
          itemKey:item.key,
          category:sourceCategory[source.groupKey] ?? 'Other',
          accessModules:sourcePermissionModules[source.groupKey] ?? [],
        })
      }
    }
    if (definition.key!=='dashboard'&&!sourceItems.length) continue
    const template=roleGroups.get(definition.sources[0]?.groupKey??'dashboard')!
    groups.push({
      ...template,
      key:definition.key,
      label:definition.label,
      description:definition.description,
      icon:definition.icon,
      theme:definition.theme,
      dataModule:'',
      roles:roleOrder.filter(candidate=>candidate===role),
      items:sourceItems.map(item=>item.label),
      sourceItems,
    })
  }
  return groups.length?[{key:'main',label:'',groups}]:[]
}
