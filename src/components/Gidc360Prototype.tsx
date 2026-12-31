import { useMemo, useState } from 'react'
import {
  Activity, ArrowLeft, ArrowRight, Award, BarChart3, Bell, BookOpen, Building2,
  CalendarCheck, CalendarDays, CheckCircle2, ChevronDown, ChevronRight,
  ClipboardCheck, FileText, GraduationCap, LayoutDashboard, Library, Menu,
  MessageSquare, Search, Settings, ShieldCheck, Users, Wallet, X, Database,
  Bus, Boxes, DoorOpen, BrainCircuit, School, ClipboardList, FileQuestion,
  HeartHandshake, UserRound, BookOpenCheck, Landmark, Sparkles, PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { WorkspaceRole, WorkspaceMenuItem } from '../lib/institutionalCatalog'
import { roleNavigationSections } from '../lib/navigationCatalog'
import { getWorkspaceExperience, getWorkspaceFields } from '../lib/workspaceExperience'
import type { NavigationSourceItem, RoleNavigationGroup } from '../lib/navigationCatalog'
import type { WorkspaceFieldDefinition } from '../lib/workspaceExperience'
import '../styles/gidc360-prototype.css'

type PrototypeRole = WorkspaceRole
type PageMode = 'overview'|'finance'|'attendance'|'assessment'|'people'|'academic'|'library'|'communication'|'campus'|'documents'|'reports'|'governance'|'ai'|'data'|'general'

const roleChoices: {key:PrototypeRole;label:string;description:string}[] = [
  {key:'owner',label:'Owner',description:'Institution-wide governance and oversight'},
  {key:'admin',label:'Administrator',description:'Daily institutional administration'},
  {key:'teacher',label:'Teacher',description:'Teaching, classes and learner support'},
  {key:'student',label:'Student',description:'Personal learning and academic records'},
  {key:'parent',label:'Parent / Guardian',description:'Linked learner progress and communication'},
  {key:'accountant',label:'Accountant',description:'Collections, accounts and reconciliation'},
  {key:'exam_officer',label:'Examination Officer',description:'Examination planning and result control'},
]

const iconMap: Record<string,LucideIcon> = {
  LayoutDashboard, Building2, GraduationCap, Users, BookOpen, CalendarCheck,
  ClipboardCheck, Wallet, MessageSquare, Library, Award, BarChart3, BrainCircuit,
  Database, Settings, School, CalendarDays, ShieldCheck, HeartHandshake,
  FileQuestion, ClipboardList, FileText, DoorOpen, Boxes, Bus, Landmark,
}

function menuIcon(name:string):LucideIcon {
  return iconMap[name] ?? Building2
}

function modeFor(groupKey:string):PageMode {
  if (['fees','receivables','payments','receipts','accounts-finance','reconciliation'].includes(groupKey)) return 'finance'
  if (groupKey === 'attendance' || groupKey === 'behaviour') return 'attendance'
  if (['examinations','class-tests','question-bank'].includes(groupKey)) return 'assessment'
  if (groupKey === 'people-hr' || groupKey === 'students') return 'people'
  if (['academic-management','curriculum','timetable','teaching','academic-sessions','classes-sections','subjects'].includes(groupKey)) return 'academic'
  if (groupKey === 'library') return 'library'
  if (groupKey === 'communication') return 'communication'
  if (['transport','inventory','facilities','visitors'].includes(groupKey)) return 'campus'
  if (groupKey === 'certificates') return 'documents'
  if (groupKey === 'reports') return 'reports'
  if (['administration','institution-config'].includes(groupKey)) return 'governance'
  if (groupKey === 'ai') return 'ai'
  if (groupKey === 'backup') return 'data'
  return 'general'
}

const modeCopy:Record<Exclude<PageMode,'overview'>,{eyebrow:string;title:string;description:string;columns:string[];badge:string}> = {
  finance:{eyebrow:'FINANCIAL OPERATIONS',title:'Transaction workbench',description:'Invoice-linked collections, payment verification, receipts and reconciliation.',columns:['Reference','Account / student','Date','Amount (PKR)','Verification'],badge:'Finance controls'},
  attendance:{eyebrow:'PEOPLE & ATTENDANCE',title:'Register workbench',description:'Date-scoped registers with authorised review, exception handling and an audit trail.',columns:['Person / reference','Class or department','Date / period','Status','Marked by'],badge:'Register controls'},
  assessment:{eyebrow:'ASSESSMENT OPERATIONS',title:'Assessment workbench',description:'Assessment schedules, question sets, marks review and controlled result publication.',columns:['Assessment','Class / subject','Date','Marks / scope','Approval'],badge:'Examination controls'},
  people:{eyebrow:'PEOPLE RECORDS',title:'People directory',description:'Verified profiles, institutional relationships, documents and lifecycle history.',columns:['Reference','Full name','Class / department','Contact','Record status'],badge:'People controls'},
  academic:{eyebrow:'ACADEMIC DELIVERY',title:'Academic planning workbench',description:'Session, class, subject, timetable and learning activity coordination.',columns:['Session / period','Class / subject','Responsible person','Due / date','Progress'],badge:'Academic controls'},
  library:{eyebrow:'LIBRARY SERVICES',title:'Catalogue & circulation',description:'Catalogue records, resource discovery, reader activity and issue / return tracking.',columns:['Book / resource','Author / category','Shelf / URL','Availability','Circulation'],badge:'Library controls'},
  communication:{eyebrow:'INSTITUTION COMMUNICATION',title:'Message & engagement desk',description:'Audience-specific notices, enquiries, messages and provider delivery evidence.',columns:['Message / event','Audience','Channel','Scheduled','Delivery'],badge:'Communication controls'},
  campus:{eyebrow:'CAMPUS OPERATIONS',title:'Operations register',description:'Assets, rooms, vehicles, suppliers, visitors and service status in one work area.',columns:['Asset / reference','Category / location','Responsible person','Condition / status','Next action'],badge:'Campus controls'},
  documents:{eyebrow:'OFFICIAL RECORDS',title:'Document production desk',description:'Controlled templates, issue references, document approvals and verification history.',columns:['Document reference','Recipient','Document type','Issue date','Verification'],badge:'Document controls'},
  reports:{eyebrow:'INSTITUTIONAL INTELLIGENCE',title:'Reporting workbench',description:'Defined data scopes, reporting periods, validated outputs and reusable report history.',columns:['Report','Scope','Period','Generated','Output'],badge:'Reporting controls'},
  governance:{eyebrow:'INSTITUTIONAL GOVERNANCE',title:'Configuration & control',description:'Institution identity, policies, roles, permissions, approvals and audit accountability.',columns:['Setting / policy','Scope','Responsible role','Effective date','Review status'],badge:'Governance controls'},
  ai:{eyebrow:'ASSISTED ANALYSIS',title:'Evidence review workbench',description:'AI-assisted insights remain subject to source review, assumptions and human approval.',columns:['Analysis','Source scope','Period','Provider','Human review'],badge:'Human review required'},
  data:{eyebrow:'DATA LIFECYCLE',title:'Data operations desk',description:'Backup, import, export, validation and recovery jobs with explicit platform status.',columns:['Operation','Scope','Requested','Validation','Job status'],badge:'Data controls'},
  general:{eyebrow:'INSTITUTION WORKSPACE',title:'Task workbench',description:'A focused view for this institutional responsibility.',columns:['Reference','Description','Owner','Updated','Status'],badge:'Task controls'},
}

function EmptyRegister({message}:{message:string}) {
  return <div className="gp-empty-register">
    <div className="gp-empty-symbol"><Activity size={22}/></div>
    <strong>No records loaded in this prototype</strong>
    <p>{message}</p>
    <span>Live records appear here after authenticated application integration.</span>
  </div>
}

function FieldPreview({field}:{field:WorkspaceFieldDefinition}) {
  const common={disabled:true,'aria-label':field.label}
  return <label className="gp-field">
    <span>{field.label}</span>
    {field.type === 'textarea'
      ? <textarea {...common} rows={2} placeholder="Preview only"/>
      : field.type === 'select'
        ? <select {...common}><option>Select {field.label.toLowerCase()}</option>{(field.options??[]).map(option=><option key={option}>{option}</option>)}</select>
        : <input {...common} type={field.type??'text'} placeholder="Preview only"/>}
  </label>
}

function OperationalPreview({item,mode,fields}:{item:NavigationSourceItem;mode:PageMode;fields:WorkspaceFieldDefinition[]}) {
  const copy=modeCopy[mode as Exclude<PageMode,'overview'>] ?? modeCopy.general
  const modeName=mode === 'finance' ? 'Finance' : mode === 'attendance' ? 'Attendance' : mode === 'assessment' ? 'Assessment' : mode === 'people' ? 'People' : mode === 'academic' ? 'Academic' : mode === 'library' ? 'Library' : mode === 'communication' ? 'Communication' : mode === 'campus' ? 'Campus' : mode === 'documents' ? 'Documents' : mode === 'reports' ? 'Reports' : mode === 'governance' ? 'Governance' : mode === 'ai' ? 'AI review' : mode === 'data' ? 'Data management' : 'General'
  return <div className={'gp-operational gp-mode-'+mode}>
    <div className="gp-workbench-heading">
      <div><span>{copy.eyebrow}</span><h3>{copy.title}</h3><p>{copy.description}</p></div>
      <div className="gp-workbench-tags"><span>{copy.badge}</span><span>Preview only</span></div>
    </div>
    <div className="gp-workbench-toolbar">
      <div className="gp-toolbar-left"><span className="gp-toolbar-label">VIEW</span><button className="is-selected" type="button" disabled>Register</button><button type="button" disabled>History</button><button type="button" disabled>Reports</button></div>
      <div className="gp-toolbar-right"><span className="gp-sync-state"><i/> Live data not loaded</span><button type="button" disabled>Export preview</button></div>
    </div>
    <div className="gp-workbench-statrow">
      <div><small>Current records</small><strong>—</strong><span>Not loaded</span></div>
      <div><small>Pending review</small><strong>—</strong><span>Not loaded</span></div>
      <div><small>Last verified update</small><strong>—</strong><span>Not loaded</span></div>
    </div>
    <section className="gp-register-panel">
      <div className="gp-panel-title"><div><span>RECORD REGISTER</span><h4>{item.label}</h4></div><span className="gp-readonly-chip">Read-only design</span></div>
      <div className="gp-register-head">{copy.columns.map(column=><span key={column}>{column}</span>)}</div>
      <EmptyRegister message={'The '+modeName.toLowerCase()+' register layout is designed for '+item.sourceLabel.toLowerCase()+'. No sample records have been invented.'}/>
    </section>
    {fields.length>0 && <section className="gp-field-preview">
      <div className="gp-panel-title"><div><span>FORM STRUCTURE</span><h4>{item.sourceLabel} fields</h4></div><span className="gp-readonly-chip">{fields.length} field definitions</span></div>
      <div className="gp-form-grid">{fields.map(field=><FieldPreview key={field.key} field={field}/>)}</div>
      <div className="gp-form-footer"><span>All controls are disabled in prototype mode. Saving is not available here.</span><button type="button" disabled>Save record</button></div>
    </section>}
  </div>
}

function HomeOverview({groups,onSelect,role}:{groups:RoleNavigationGroup[];onSelect:(key:string)=>void;role:PrototypeRole}) {
  const areas=groups.filter(group=>group.key!=='dashboard')
  const visibleItems=areas.reduce((sum,group)=>sum+(group.sourceItems?.length??0),0)
  const roleName=roleChoices.find(choice=>choice.key===role)?.label ?? 'User'
  return <div className="gp-overview">
    <section className="gp-hero">
      <div className="gp-hero-copy">
        <span className="gp-hero-kicker"><i/> GOVERNMENT ISLAMIA DEGREE COLLEGE · BADIN</span>
        <h2>One campus.<br/><em>Every responsibility.</em></h2>
        <p>GIDC 360 brings institutional administration, learning, attendance, examinations, finance and campus services into one connected workspace.</p>
        <div className="gp-hero-meta"><span><ShieldCheck size={15}/> Role-aware workspace</span><span><Sparkles size={15}/> Task-focused pages</span></div>
      </div>
      <div className="gp-hero-art" aria-hidden="true"><div className="gp-orbit gp-orbit-one"/><div className="gp-orbit gp-orbit-two"/><div className="gp-monogram">G<span>360</span></div><div className="gp-hero-seal">BADIN<br/>SINDH</div></div>
    </section>
    <div className="gp-overview-metrics">
      <div><span>Functional areas</span><strong>{areas.length.toString().padStart(2,'0')}</strong><small>Available to {roleName.toLowerCase()} preview</small></div>
      <div><span>Visible submenu pages</span><strong>{visibleItems.toLocaleString()}</strong><small>Filtered by this preview role</small></div>
      <div><span>Live records</span><strong>—</strong><small>Not loaded in prototype mode</small></div>
      <div><span>Production connection</span><strong>Off</strong><small>This preview cannot change data</small></div>
    </div>
    <section className="gp-area-section">
      <div className="gp-section-heading"><div><span>YOUR WORKSPACES</span><h3>Functional areas</h3><p>Each area opens its own task-oriented pages and controls.</p></div><span className="gp-section-count">{areas.length} areas</span></div>
      <div className="gp-area-grid">{areas.map(group=>{
        const Icon=menuIcon(group.icon)
        return <button type="button" className="gp-area-card" key={group.key} onClick={()=>onSelect(group.key)}>
          <span className="gp-area-icon"><Icon size={19}/></span><span className="gp-area-copy"><strong>{group.label}</strong><small>{group.description}</small></span><span className="gp-area-count">{group.sourceItems?.length??0}<small>pages</small></span><ArrowRight className="gp-area-arrow" size={16}/>
        </button>
      })}</div>
    </section>
    <section className="gp-lower-grid">
      <div className="gp-analytics-placeholder"><div className="gp-panel-title"><div><span>INSTITUTIONAL PULSE</span><h4>Performance overview</h4></div><span className="gp-readonly-chip">Live data pending</span></div>
        <div className="gp-chart-surface"><div className="gp-chart-y"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="gp-chart-lines"><i/><i/><i/><i/><i/><div className="gp-chart-center"><BarChart3 size={22}/><strong>Waiting for verified records</strong><small>Charts will populate from authorised institutional data.</small></div></div></div>
      </div>
      <div className="gp-role-note"><span className="gp-role-note-icon"><UserRound size={20}/></span><span className="gp-eyebrow">ROLE PREVIEW</span><h4>Explore as {roleName}</h4><p>This selector previews role-specific navigation only. It does not sign in, grant access or change permissions.</p><div className="gp-role-note-footer"><CheckCircle2 size={15}/> No database writes in this prototype</div></div>
    </section>
  </div>
}

export function Gidc360Prototype() {
  const [role,setRole]=useState<PrototypeRole>('owner')
  const [activeGroup,setActiveGroup]=useState('dashboard')
  const [activeItemKey,setActiveItemKey]=useState<string|null>(null)
  const [expanded,setExpanded]=useState<string|null>('dashboard')
  const [search,setSearch]=useState('')
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [collapsed,setCollapsed]=useState(false)

  const groups=useMemo(()=>roleNavigationSections(role)[0]?.groups??[],[role])
  const activeGroupData=groups.find(group=>group.key===activeGroup)??groups[0]
  const activeItem=activeGroupData?.sourceItems?.find(item=>item.key===activeItemKey)??null
  const searchResults=useMemo(()=>{
    const q=search.trim().toLowerCase()
    if(!q)return []
    return groups.flatMap(group=>(group.sourceItems??[]).filter(item=>(item.label+' '+group.label+' '+item.category).toLowerCase().includes(q)).map(item=>({group,item}))).slice(0,12)
  },[groups,search])
  const experience=activeItem?getWorkspaceExperience(activeItem.groupKey,activeItem.sourceLabel):null
  const fieldDefinitions=activeItem?getWorkspaceFields(activeItem.groupKey,activeItem.sourceLabel):[]
  const activeMode=activeItem?modeFor(activeItem.groupKey):'general'
  const roleLabel=roleChoices.find(choice=>choice.key===role)?.label??role

  function openGroup(group:RoleNavigationGroup) {
    setActiveGroup(group.key)
    setActiveItemKey(null)
    setExpanded(value=>value===group.key?null:group.key)
    setSidebarOpen(false)
  }
  function openItem(groupKey:string,item:NavigationSourceItem) {
    setActiveGroup(groupKey)
    setActiveItemKey(item.key)
    setExpanded(groupKey)
    setSearch('')
    setSidebarOpen(false)
  }
  function chooseRole(next:PrototypeRole) {
    setRole(next)
    setActiveGroup('dashboard')
    setActiveItemKey(null)
    setExpanded('dashboard')
  }

  return <main className={'gidc-prototype'+(collapsed?' is-collapsed':'')+(sidebarOpen?' mobile-open':'')}>
    <aside className="gp-sidebar">
      <div className="gp-brand"><img src="/gidc-badin-official-logo.svg" alt="Government Islamia Degree College Badin emblem"/><span><strong>GIDC 360</strong><small>INSTITUTIONAL WORKSPACE</small></span><button type="button" className="gp-collapse" onClick={()=>setCollapsed(value=>!value)} aria-label={collapsed?'Expand sidebar':'Collapse sidebar'}>{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button><button type="button" className="gp-mobile-close" onClick={()=>setSidebarOpen(false)} aria-label="Close menu"><X size={20}/></button></div>
      <div className="gp-institution-switch"><span className="gp-institution-mark"><Building2 size={17}/></span><span><strong>Government Islamia</strong><small>Degree College · Badin</small></span><ChevronDown size={14}/></div>
      <div className="gp-nav-label">WORKSPACE</div>
      <nav className="gp-nav">
        {groups.map(group=>{
          const Icon=menuIcon(group.icon)
          const isOpen=expanded===group.key
          const isActive=activeGroup===group.key
          const children=group.sourceItems??[]
          return <div className={'gp-nav-group'+(isActive?' is-active':'')+(isOpen?' is-expanded':'')} key={group.key}>
            <button type="button" className="gp-nav-group-button" onClick={()=>openGroup(group)} aria-expanded={isOpen}>
              <Icon size={17}/><span>{group.label}</span>{children.length>0&&<small>{children.length}</small>}{children.length>0&&<ChevronRight className="gp-nav-chevron" size={14}/>}
            </button>
            {isOpen&&children.length>0&&<div className="gp-nav-children">{children.map(item=><button type="button" key={item.key} className={activeItemKey===item.key?'is-selected':''} onClick={()=>openItem(group.key,item)} title={item.label}><span/>{item.label}</button>)}</div>}
          </div>
        })}
      </nav>
      <div className="gp-sidebar-footer"><span className="gp-status-pip"/><span><strong>Prototype environment</strong><small>Read-only · No live data changes</small></span></div>
    </aside>
    {sidebarOpen&&<button type="button" className="gp-scrim" onClick={()=>setSidebarOpen(false)} aria-label="Close navigation"/>}
    <section className="gp-main">
      <header className="gp-topbar">
        <div className="gp-topbar-left"><button className="gp-menu-button" type="button" onClick={()=>setSidebarOpen(value=>!value)} aria-label="Open navigation"><Menu size={19}/></button><div className="gp-breadcrumb"><span>GIDC 360</span><ChevronRight size={14}/><strong>{activeItem?.label??activeGroupData?.label??'Dashboard'}</strong></div></div>
        <div className="gp-topbar-right"><label className="gp-search"><Search size={16}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search pages and workspaces…" aria-label="Search pages and workspaces"/>{search&&<button type="button" onClick={()=>setSearch('')} aria-label="Clear search"><X size={14}/></button>}</label><label className="gp-role-select"><span>PREVIEW ROLE</span><select value={role} onChange={event=>chooseRole(event.target.value as PrototypeRole)} aria-label="Preview role">{roleChoices.map(choice=><option key={choice.key} value={choice.key}>{choice.label}</option>)}</select></label><button type="button" className="gp-exit" onClick={()=>{window.location.hash='#/'}}><ArrowLeft size={15}/> Exit</button></div>
      </header>
      {search.trim()&&<div className="gp-search-results"><span>SEARCH RESULTS · {searchResults.length}</span>{searchResults.length?searchResults.map(({group,item})=><button type="button" key={item.key} onClick={()=>openItem(group.key,item)}><strong>{item.label}</strong><small>{group.label}</small><ArrowRight size={14}/></button>):<p>No matching pages for this role preview.</p>}</div>}
      <div className="gp-content">
        <div className="gp-preview-banner"><span><Sparkles size={14}/> DESIGN PREVIEW</span><strong>Not connected to production data or account permissions.</strong><span className="gp-preview-banner-right">WHITE · BLACK · BURGUNDY</span></div>
        {activeItem&&experience
          ? <div className="gp-page-preview">
              <div className="gp-page-heading"><div><div className="gp-eyebrow">{activeItem.category} <span>/</span> {activeGroupData?.label}</div><h1>{activeItem.label}</h1><p>{experience.purpose}</p></div><span className="gp-page-status">WORKSPACE PREVIEW</span></div>
              <div className="gp-outcome-strip"><span><CheckCircle2 size={16}/><strong>Expected outcome</strong></span><p>{experience.outcome}</p></div>
              <OperationalPreview item={activeItem} mode={activeMode} fields={fieldDefinitions}/>
              <section className="gp-workflow-strip"><div className="gp-workflow-heading"><span>HOW THIS WORKSPACE OPERATES</span><strong>Task sequence</strong></div><div className="gp-workflow-steps">{experience.workflow.map((step,index)=><div key={step}><span>{String(index+1).padStart(2,'0')}</span><p>{step}</p></div>)}</div></section>
            </div>
          : activeGroupData?.key==='dashboard'
            ? <HomeOverview groups={groups} role={role} onSelect={key=>{setActiveGroup(key);setExpanded(key);setActiveItemKey(null)}}/>
            : <section className="gp-group-overview"><div className="gp-page-heading"><div><span className="gp-eyebrow">FUNCTIONAL AREA</span><h1>{activeGroupData?.label}</h1><p>{activeGroupData?.description}</p></div><span className="gp-page-status">{activeGroupData?.sourceItems?.length??0} WORKSPACES</span></div><div className="gp-submenu-grid">{(activeGroupData?.sourceItems??[]).map(item=>{const Icon=menuIcon(activeGroupData.icon);return <button key={item.key} type="button" onClick={()=>openItem(activeGroupData.key,item)}><span><Icon size={17}/></span><strong>{item.label}</strong><small>{item.category}</small><ArrowRight size={15}/></button>})}</div></section>}
      </div>
      <footer className="gp-footer"><span>GIDC 360 · Government Islamia Degree College, Badin</span><span>Prototype only · No production writes</span></footer>
    </section>
  </main>
}
