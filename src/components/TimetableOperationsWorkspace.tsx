import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Activity, CalendarDays, Check, Clock3, GraduationCap, RefreshCw, Search, ShieldCheck, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { RecordRow } from '../lib/types'
import '../styles/timetable-operations.css'

type ScheduleRow = RecordRow & {
  academic_session_id?: string | null
  class_id?: string | null
  class_name?: string | null
  teacher_id?: string | null
  teacher_name?: string | null
  subject?: string | null
  room?: string | null
  weekday?: string | null
  period_label?: string | null
  period_order?: number | null
  start_time?: string | null
  end_time?: string | null
  status?: string | null
}
type TeacherRow = { id:string; full_name:string; employee_no?:string|null; user_id?:string|null; employment_status?:string|null }
type CoverageRow = RecordRow & {
  timetable_entry_id?:string|null
  original_teacher_id?:string|null
  substitute_teacher_id?:string|null
  coverage_date?:string|null
  period_label?:string|null
  class_name?:string|null
  subject?:string|null
  status?:string|null
  notes?:string|null
  published_at?:string|null
}
type LeaveRow = { id:string; teacher_id:string; start_date:string; end_date:string; status:string; leave_type?:string|null }
type ViewKey = 'overview'|'master'|'classes'|'teachers'|'rooms'|'periods'|'conflicts'|'substitutions'|'publishing'|'history'|'availability'|'coverage'|'engaged'

type Props = { initialWindow?:string; onToast:(message:string,error?:boolean)=>void }

const today = () => new Date().toLocaleDateString('en-CA')
const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const dayForDate = (value:string) => weekdays[new Date(value+'T12:00:00').getDay()]
const cleanTime = (value:unknown) => String(value??'').slice(0,5)
const display = (value:unknown) => String(value??'').trim() || '—'
const labelStatus = (value:unknown) => String(value??'draft').replaceAll('_',' ').replace(/\b\w/g,letter=>letter.toUpperCase())
const sameDay = (left:unknown,right:unknown) => String(left??'').toLowerCase()===String(right??'').toLowerCase()
const overlaps = (a:ScheduleRow,b:ScheduleRow) => {
  const startA=cleanTime(a.start_time),endA=cleanTime(a.end_time),startB=cleanTime(b.start_time),endB=cleanTime(b.end_time)
  return Boolean(startA&&endA&&startB&&endB&&startA<endB&&startB<endA)
}
const initialViews:Record<string,ViewKey> = {
  'timetable-dashboard':'overview','master-timetable':'master','class-timetable':'classes','teacher-timetable':'teachers',
  'room-timetable':'rooms','period-timetable':'periods','timetable-conflicts':'conflicts','substitution-management':'substitutions',
  'timetable-publishing':'publishing','timetable-history':'history','teacher-availability':'availability',
  'class-coverage':'coverage','engaged-classes':'engaged',
}
const viewLabels:Record<ViewKey,string> = {
  overview:'Timetable overview',master:'Master timetable',classes:'Class timetables',teachers:'Teacher timetables',
  rooms:'Room timetables',periods:'Period schedule',conflicts:'Schedule conflicts',substitutions:'Substitution desk',
  publishing:'Timetable publishing',history:'Timetable history',availability:'Teacher availability',
  coverage:'Class coverage',engaged:'Engaged classes',
}

export function TimetableOperationsWorkspace({initialWindow='timetable-dashboard',onToast}:Props) {
  const {user}=useAuth()
  const [activeView,setActiveView]=useState<ViewKey>(initialViews[initialWindow]??'overview')
  const [schedule,setSchedule]=useState<ScheduleRow[]>([])
  const [teachers,setTeachers]=useState<TeacherRow[]>([])
  const [coverage,setCoverage]=useState<CoverageRow[]>([])
  const [leaveRequests,setLeaveRequests]=useState<LeaveRow[]>([])
  const [studentClass,setStudentClass]=useState('')
  const [selfTeacherId,setSelfTeacherId]=useState('')
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [selectedDate,setSelectedDate]=useState(today())
  const [search,setSearch]=useState('')
  const [selectedEntryId,setSelectedEntryId]=useState('')
  const [substituteId,setSubstituteId]=useState('')
  const [coverageNotes,setCoverageNotes]=useState('')
  const [filterDay,setFilterDay]=useState('All days')
  const [lastUpdated,setLastUpdated]=useState('')

  const isAdmin=user?.role==='owner'||user?.role==='admin'
  const isTeacher=user?.role==='teacher'
  const isStudent=user?.role==='student'||user?.role==='parent'
  const canPublish=Boolean(isAdmin)
  const canAssignSubstitute=Boolean(isAdmin)
  const isExamOfficer=user?.role==='exam_officer'

  useEffect(()=>{setActiveView(initialViews[initialWindow]??'overview')},[initialWindow])

  const reload=useCallback(async()=>{
    if(!supabase||!user){setLoading(false);setError('Sign in with an active institution account to view timetable records.');return}
    setLoading(true);setError('')
    const db=supabase as any
    const emptyId='00000000-0000-0000-0000-000000000000'
    try{
      let teacherRows:TeacherRow[]=[]
      let ownTeacherId=''
      if(isAdmin||isTeacher){
        let teacherQuery=db.from('teachers').select('id,full_name,employee_no,user_id,employment_status').eq('institution_id',user.institutionId).eq('employment_status','active').order('full_name')
        if(isTeacher)teacherQuery=teacherQuery.eq('user_id',user.id)
        const {data,error:teacherError}=await teacherQuery
        if(teacherError)throw teacherError
        teacherRows=(data??[]) as TeacherRow[]
        if(isTeacher)ownTeacherId=teacherRows.find(row=>row.user_id===user.id)?.id??''
      }

      let linkedClassId=''
      let linkedClassName=''
      if(isStudent&&user.linkedStudentId){
        const {data:student,error:studentError}=await db.from('students').select('class_name,section_name').eq('institution_id',user.institutionId).eq('id',user.linkedStudentId).maybeSingle()
        if(studentError)throw studentError
        linkedClassName=String(student?.class_name??'')
        const sectionName=String(student?.section_name??'')
        if(linkedClassName&&sectionName){
          const {data:classRow,error:classError}=await db.from('classes').select('id').eq('institution_id',user.institutionId).eq('name',linkedClassName).eq('section',sectionName).maybeSingle()
          if(classError)throw classError
          linkedClassId=String(classRow?.id??'')
        }
      }
      setSelfTeacherId(ownTeacherId)
      setStudentClass(linkedClassName)
      setTeachers(teacherRows)

      let scheduleQuery=db.from('timetable_entries').select('*').eq('institution_id',user.institutionId).order('weekday').order('start_time')
      if(isTeacher)scheduleQuery=scheduleQuery.eq('teacher_id',ownTeacherId||emptyId)
      if(isStudent)scheduleQuery=scheduleQuery.eq('class_id',linkedClassId||emptyId)

      let coverageQuery=db.from('class_coverage_assignments').select('*').eq('institution_id',user.institutionId).order('coverage_date',{ascending:false})
      let leaveQuery=db.from('employee_leave_requests').select('id,teacher_id,start_date,end_date,status,leave_type').eq('institution_id',user.institutionId).eq('status','approved')
      if(isTeacher){
        coverageQuery=coverageQuery.or('original_teacher_id.eq.'+(ownTeacherId||emptyId)+',substitute_teacher_id.eq.'+(ownTeacherId||emptyId))
        leaveQuery=leaveQuery.eq('teacher_id',ownTeacherId||emptyId)
      }
      const [scheduleResult,coverageResult,leaveResult]=await Promise.all([
        scheduleQuery,
        (isAdmin||isTeacher)?coverageQuery:Promise.resolve({data:[],error:null}),
        (isAdmin||isTeacher)?leaveQuery:Promise.resolve({data:[],error:null}),
      ])
      if(scheduleResult.error)throw scheduleResult.error
      if(coverageResult.error&&(isAdmin||isTeacher))throw coverageResult.error
      if(leaveResult.error&&(isAdmin||isTeacher))throw leaveResult.error
      setSchedule((scheduleResult.data??[]) as ScheduleRow[])
      setCoverage((coverageResult.data??[]) as CoverageRow[])
      setLeaveRequests((leaveResult.data??[]) as LeaveRow[])
      setLastUpdated(new Date().toLocaleTimeString())
    }catch(e){
      setError(e instanceof Error?e.message:'Timetable records could not be loaded.')
      setSchedule([]);setCoverage([]);setTeachers([]);setLeaveRequests([])
      setSelfTeacherId('');setStudentClass('')
    }finally{setLoading(false)}
  },[user?.id,user?.institutionId,user?.role,user?.linkedStudentId,isAdmin,isTeacher,isStudent])
  },[user?.id,user?.institutionId,user?.role,user?.linkedStudentId,isAdmin,isTeacher,isStudent])

  useEffect(()=>{void reload()},[reload])

  const visibleSchedule=useMemo(()=>{
    return schedule.filter(row=>{
      if(isTeacher)return Boolean(selfTeacherId)&&(row.teacher_id===selfTeacherId||sameDay(row.teacher_name,teachers.find(t=>t.id===selfTeacherId)?.full_name))
      if(isStudent)return Boolean(studentClass)&&sameDay(row.class_name,studentClass)
      return true
    })
  },[schedule,isTeacher,isStudent,selfTeacherId,studentClass,teachers])

  const visibleCoverage=useMemo(()=>coverage.filter(row=>{
    if(!isTeacher)return true
    return Boolean(selfTeacherId)&&(row.original_teacher_id===selfTeacherId||row.substitute_teacher_id===selfTeacherId)
  }),[coverage,isTeacher,selfTeacherId])

  const filteredSchedule=useMemo(()=>{
    const q=search.trim().toLowerCase()
    return visibleSchedule.filter(row=>{
      const dayOK=filterDay==='All days'||sameDay(row.weekday,filterDay)
      const textOK=!q||[row.class_name,row.teacher_name,row.subject,row.room,row.period_label].some(value=>String(value??'').toLowerCase().includes(q))
      if(activeView==='classes'&&!isStudent&&!isAdmin&&!isTeacher)return false
      if(activeView==='teachers'&&isStudent)return false
      if(activeView==='rooms'&&(isStudent||isTeacher))return false
      if(activeView==='periods'&&isStudent&&!sameDay(row.class_name,studentClass))return false
      if(activeView==='classes'&&isStudent&&!sameDay(row.class_name,studentClass))return false
      if(activeView==='teachers'&&isTeacher&&row.teacher_id!==selfTeacherId)return false
      if(activeView==='rooms'&&isAdmin===false&&isExamOfficer===false)return false
      return dayOK&&textOK
    })
  },[visibleSchedule,search,filterDay,activeView,isStudent,isAdmin,isTeacher,isExamOfficer,studentClass,selfTeacherId])

  const activeTeachers=useMemo(()=>teachers.filter(t=>!isTeacher||t.id===selfTeacherId),[teachers,isTeacher,selfTeacherId])
  const scheduleOnDay=useMemo(()=>visibleSchedule.filter(row=>sameDay(row.weekday,dayForDate(selectedDate))),[visibleSchedule,selectedDate])
  const draftEntries=useMemo(()=>visibleSchedule.filter(row=>String(row.status??'draft')==='draft'),[visibleSchedule])
  const publishedEntries=useMemo(()=>visibleSchedule.filter(row=>String(row.status??'')==='published'),[visibleSchedule])
  const conflictRows=useMemo(()=>{
    const conflicts:{first:ScheduleRow;second:ScheduleRow;reason:string}[]=[]
    for(let i=0;i<visibleSchedule.length;i++)for(let j=i+1;j<visibleSchedule.length;j++){
      const a=visibleSchedule[i],b=visibleSchedule[j]
      if(!sameDay(a.weekday,b.weekday)||!overlaps(a,b))continue
      if(a.teacher_id&&a.teacher_id===b.teacher_id)conflicts.push({first:a,second:b,reason:'Teacher double-booked'})
      else if(a.class_id&&a.class_id===b.class_id)conflicts.push({first:a,second:b,reason:'Class double-booked'})
      else if(a.room_id&&a.room_id===b.room_id)conflicts.push({first:a,second:b,reason:'Room double-booked'})
    }
    return conflicts
  },[visibleSchedule])
  const selectedEntry=visibleSchedule.find(row=>row.id===selectedEntryId)
  const substituteOptions=teachers.filter(t=>t.id!==selectedEntry?.teacher_id)
  const engagedSummary=useMemo(()=>{
    const groups=new Map<string,{teacher:string;className:string;slots:number;subjects:Set<string>}>()
    for(const row of visibleSchedule.filter(item=>sameDay(item.weekday,filterDay==='All days'?dayForDate(selectedDate):filterDay))){
      const key=String(row.teacher_id??row.teacher_name??'')+'|'+String(row.class_id??row.class_name??'')
      const item=groups.get(key)??{teacher:display(row.teacher_name),className:display(row.class_name),slots:0,subjects:new Set<string>()}
      item.slots++;if(row.subject)item.subjects.add(row.subject);groups.set(key,item)
    }
    return [...groups.values()].sort((a,b)=>a.teacher.localeCompare(b.teacher)||a.className.localeCompare(b.className))
  },[visibleSchedule,filterDay,selectedDate])

  const availableTeachers=useMemo(()=>activeTeachers.map(teacher=>{
    const busy=scheduleOnDay.filter(row=>row.teacher_id===teacher.id)
    const onLeave=leaveRequests.some(row=>row.teacher_id===teacher.id&&row.start_date<=selectedDate&&row.end_date>=selectedDate)
    return {teacher,busy,onLeave}
  }),[activeTeachers,scheduleOnDay,leaveRequests,selectedDate])

  async function publishEntry(row:ScheduleRow){
    if(!supabase||!user||!canPublish||saving)return
    setSaving(true)
    try{
      const {error:writeError}=await (supabase as any).from('timetable_entries').update({status:'published'}).eq('institution_id',user.institutionId).eq('id',row.id).eq('status','draft')
      if(writeError)throw writeError
      onToast('Timetable slot published.')
      await reload()
    }catch(e){onToast(e instanceof Error?e.message:'The timetable slot could not be published.',true)}
    finally{setSaving(false)}
  }

  async function publishAllDrafts(){
    if(!supabase||!user||!canPublish||saving||!draftEntries.length)return
    setSaving(true)
    try{
      const ids=draftEntries.map(row=>row.id)
      const {error:writeError}=await (supabase as any).from('timetable_entries').update({status:'published'}).eq('institution_id',user.institutionId).in('id',ids).eq('status','draft')
      if(writeError)throw writeError
      onToast(draftEntries.length+' timetable slots published.')
      await reload()
    }catch(e){onToast(e instanceof Error?e.message:'The timetable could not be published.',true)}
    finally{setSaving(false)}
  }

  async function createCoverage(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!supabase||!user||!canAssignSubstitute||saving||!selectedEntry||!substituteId)return
    if(selectedEntry.teacher_id===substituteId){onToast('The substitute teacher must be different from the original teacher.',true);return}
    if(scheduleOnDay.some(row=>row.id!==selectedEntry.id&&row.teacher_id===substituteId&&overlaps(row,selectedEntry))){onToast('This substitute already has a timetable slot during the selected period.',true);return}
    if(visibleCoverage.some(row=>row.timetable_entry_id===selectedEntry.id&&row.coverage_date===selectedDate&&row.status!=='cancelled')){onToast('A coverage assignment already exists for this timetable slot and date.',true);return}
    setSaving(true)
    try{
      const substitute=teachers.find(t=>t.id===substituteId)
      const payload={
        institution_id:user.institutionId,timetable_entry_id:selectedEntry.id,original_teacher_id:selectedEntry.teacher_id,
        substitute_teacher_id:substituteId,coverage_date:selectedDate,period_label:selectedEntry.period_label??'',
        class_name:selectedEntry.class_name??'',subject:selectedEntry.subject??'',status:'assigned',
        notes:coverageNotes.trim()||null,assigned_by:user.id,
      }
      const {error:writeError}=await (supabase as any).from('class_coverage_assignments').insert(payload)
      if(writeError)throw writeError
      onToast('Substitution assigned for '+display(substitute?.full_name)+'.')
      setSubstituteId('');setCoverageNotes('');setSelectedEntryId('')
      await reload()
    }catch(e){onToast(e instanceof Error?e.message:'Substitution could not be assigned.',true)}
    finally{setSaving(false)}
  }

  async function updateCoverageStatus(row:CoverageRow,status:'published'|'completed'|'cancelled'){
    if(!supabase||!user||!canAssignSubstitute||saving)return
    setSaving(true)
    try{
      const patch:Record<string,unknown>={status,updated_at:new Date().toISOString()}
      if(status==='published')patch.published_at=new Date().toISOString()
      const {error:writeError}=await (supabase as any).from('class_coverage_assignments').update(patch).eq('institution_id',user.institutionId).eq('id',row.id)
      if(writeError)throw writeError
      onToast('Coverage assignment marked '+status+'.')
      await reload()
    }catch(e){onToast(e instanceof Error?e.message:'Coverage status could not be updated.',true)}
    finally{setSaving(false)}
  }

  const views:ViewKey[]=isAdmin
    ? ['overview','master','classes','teachers','rooms','periods','conflicts','substitutions','publishing','history','availability','coverage','engaged']
    : isTeacher
      ? ['overview','classes','teachers','periods','availability','history','coverage','engaged']
      : isExamOfficer
        ? ['overview','master','classes','rooms','periods','conflicts','history']
        : ['overview','classes','periods']

  const shownRows=activeView==='publishing'?draftEntries:activeView==='history'?visibleSchedule.filter(row=>String(row.status??'')==='published'):filteredSchedule

  return <div className="ed360-timetable-workspace">
    <header className="ed360-timetable-header">
      <div><span>ACADEMIC MANAGEMENT / TIMETABLE</span><h1>{viewLabels[activeView]}</h1><p>Schedules, teacher availability, substitute coverage and publication are managed in one role-scoped workspace.</p></div>
      <button type="button" className="ed360-timetable-refresh" onClick={()=>void reload()} disabled={loading||saving}><RefreshCw size={16}/>{loading?'Refreshing…':'Refresh'}</button>
    </header>

    <nav className="ed360-timetable-tabs" aria-label="Timetable workspace views">
      {views.map(view=><button type="button" key={view} className={activeView===view?'is-active':''} aria-current={activeView===view?'page':undefined} onClick={()=>setActiveView(view)}>{viewLabels[view]}</button>)}
    </nav>

    {error&&<div className="ed360-timetable-error" role="alert">{error}</div>}
    {loading?<div className="ed360-timetable-loading"><span/>Loading timetable records…</div>:<>
      {activeView==='overview'&&<section className="ed360-timetable-metrics">
        <article><CalendarDays/><span>Scheduled slots</span><strong>{visibleSchedule.length}</strong></article>
        <article><Check/><span>Published</span><strong>{publishedEntries.length}</strong></article>
        <article><Clock3/><span>Draft slots</span><strong>{draftEntries.length}</strong></article>
        <article><Users/><span>Coverage records</span><strong>{visibleCoverage.length}</strong></article>
      </section>}

      {activeView==='availability'&&<section className="ed360-timetable-panel">
        <div className="ed360-timetable-panel-head"><div><span>TEACHER AVAILABILITY</span><h2>Daily teaching load</h2><p>Availability is calculated from saved timetable entries and approved leave. It does not replace an HR attendance or duty roster.</p></div><label>Date<input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></label></div>
        <div className="ed360-timetable-table-wrap"><table><thead><tr><th>Teacher</th><th>Scheduled slots</th><th>Approved leave</th><th>Day status</th></tr></thead><tbody>
          {availableTeachers.map(({teacher,busy,onLeave})=><tr key={teacher.id}><td><strong>{teacher.full_name}</strong><small>{teacher.employee_no||'Faculty member'}</small></td><td>{busy.length} slot(s)</td><td>{onLeave?'Yes':'No'}</td><td><span className={'ed360-timetable-status '+(onLeave?'is-warning':busy.length?'is-busy':'is-available')}>{onLeave?'On approved leave':busy.length?'Teaching scheduled':'No class scheduled'}</span></td></tr>)}
          {!availableTeachers.length&&<tr><td colSpan={4} className="ed360-timetable-empty">No teacher records are visible for this account.</td></tr>}
        </tbody></table></div>
      </section>}

      {(activeView==='substitutions'||activeView==='coverage')&&<section className="ed360-timetable-panel">
        <div className="ed360-timetable-panel-head"><div><span>CLASS COVERAGE</span><h2>{activeView==='substitutions'?'Assign a substitute teacher':'Coverage register'}</h2><p>Coverage assignments remain in the register when cancelled so the institution retains an operational history.</p></div><label>Date<input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></label></div>
        {canAssignSubstitute&&activeView==='substitutions'&&<form className="ed360-timetable-coverage-form" onSubmit={createCoverage}>
          <label>Scheduled class / period<select value={selectedEntryId} onChange={e=>{setSelectedEntryId(e.target.value);setSubstituteId('')}} required><option value="">Select a timetable slot</option>{scheduleOnDay.map(row=><option value={row.id} key={row.id}>{display(row.class_name)} · {display(row.period_label)} · {display(row.teacher_name)} ({cleanTime(row.start_time)}–{cleanTime(row.end_time)})</option>)}</select></label>
          <label>Substitute teacher<select value={substituteId} onChange={e=>setSubstituteId(e.target.value)} required><option value="">Choose teacher</option>{substituteOptions.map(row=><option value={row.id} key={row.id}>{row.full_name}</option>)}</select></label>
          <label>Notes<textarea value={coverageNotes} onChange={e=>setCoverageNotes(e.target.value)} rows={2} placeholder="Reason or instructions for the substitute"/></label>
          <button type="submit" disabled={saving||!selectedEntry||!substituteId}>{saving?'Saving…':'Assign substitute'}</button>
        </form>}
        {!canAssignSubstitute&&<p className="ed360-timetable-readonly">You can view coverage assigned to your timetable. Assignment and cancellation controls are restricted to the institution administrator.</p>}
        <div className="ed360-timetable-table-wrap"><table><thead><tr><th>Date</th><th>Class / subject</th><th>Original teacher</th><th>Substitute</th><th>Status</th>{canAssignSubstitute&&<th>Actions</th>}</tr></thead><tbody>
          {visibleCoverage.map(row=>{
            const original=teachers.find(t=>t.id===row.original_teacher_id)?.full_name??'Assigned teacher'
            const substitute=teachers.find(t=>t.id===row.substitute_teacher_id)?.full_name??'Substitute teacher'
            return <tr key={row.id}><td>{display(row.coverage_date)}<small>{display(row.period_label)}</small></td><td><strong>{display(row.class_name)}</strong><small>{display(row.subject)}</small></td><td>{original}</td><td>{substitute}</td><td><span className="ed360-timetable-status">{labelStatus(row.status)}</span></td>{canAssignSubstitute&&<td><div className="ed360-timetable-actions">{row.status==='assigned'&&<button type="button" onClick={()=>void updateCoverageStatus(row,'published')} disabled={saving}>Publish</button>}{row.status==='published'&&<button type="button" onClick={()=>void updateCoverageStatus(row,'completed')} disabled={saving}>Complete</button>}{['assigned','published'].includes(String(row.status))&&<button type="button" className="is-danger" onClick={()=>void updateCoverageStatus(row,'cancelled')} disabled={saving}>Cancel</button>}</div></td>}</tr>
          })}
          {!visibleCoverage.length&&<tr><td colSpan={canAssignSubstitute?6:5} className="ed360-timetable-empty">No coverage assignments recorded for this institution or your assigned classes.</td></tr>}
        </tbody></table></div>
      </section>}

      {activeView==='publishing'&&<section className="ed360-timetable-panel">
        <div className="ed360-timetable-panel-head"><div><span>PUBLISHING CONTROL</span><h2>Review draft timetable slots</h2><p>Publishing changes the saved timetable status to “published”, making it ready for role-based timetable views.</p></div>{canPublish&&<button type="button" onClick={()=>void publishAllDrafts()} disabled={saving||!draftEntries.length}>{saving?'Publishing…':'Publish all drafts ('+draftEntries.length+')'}</button>}</div>
        <div className="ed360-timetable-table-wrap"><table><thead><tr><th>Day / period</th><th>Class</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Action</th></tr></thead><tbody>
          {draftEntries.map(row=><tr key={row.id}><td>{display(row.weekday)}<small>{display(row.period_label)} · {cleanTime(row.start_time)}–{cleanTime(row.end_time)}</small></td><td>{display(row.class_name)}</td><td>{display(row.subject)}</td><td>{display(row.teacher_name)}</td><td>{display(row.room)}</td><td>{canPublish?<button type="button" onClick={()=>void publishEntry(row)} disabled={saving}>Publish</button>:'Review only'}</td></tr>)}
          {!draftEntries.length&&<tr><td colSpan={6} className="ed360-timetable-empty">There are no draft timetable slots awaiting publication.</td></tr>}
        </tbody></table></div>
      </section>}

      {activeView==='conflicts'&&<section className="ed360-timetable-panel"><div className="ed360-timetable-panel-head"><div><span>SCHEDULE VALIDATION</span><h2>Potential schedule conflicts</h2><p>Overlapping teacher, class or room allocations on the same weekday.</p></div></div><div className="ed360-timetable-table-wrap"><table><thead><tr><th>Conflict</th><th>First slot</th><th>Second slot</th></tr></thead><tbody>
        {conflictRows.map((item,index)=><tr key={index}><td><span className="ed360-timetable-status is-warning">{item.reason}</span></td><td>{display(item.first.weekday)} · {display(item.first.class_name)} · {cleanTime(item.first.start_time)}–{cleanTime(item.first.end_time)}</td><td>{display(item.second.weekday)} · {display(item.second.class_name)} · {cleanTime(item.second.start_time)}–{cleanTime(item.second.end_time)}</td></tr>)}
        {!conflictRows.length&&<tr><td colSpan={3} className="ed360-timetable-empty">No overlapping teacher, class or room allocations were detected.</td></tr>}
      </tbody></table></div></section>}

      {activeView==='engaged'&&<section className="ed360-timetable-panel"><div className="ed360-timetable-panel-head"><div><span>ENGAGED CLASSES</span><h2>Teaching and class engagement</h2><p>Classes and teachers with scheduled teaching slots on the selected weekday.</p></div><label>Day<select value={filterDay} onChange={e=>setFilterDay(e.target.value)}><option>All days</option>{weekdays.slice(1).map(day=><option key={day}>{day}</option>)}</select></label></div><div className="ed360-timetable-metrics compact"><article><GraduationCap/><span>Class / teacher pairs</span><strong>{engagedSummary.length}</strong></article><article><Activity/><span>Teaching slots</span><strong>{engagedSummary.reduce((sum,item)=>sum+item.slots,0)}</strong></article></div><div className="ed360-timetable-table-wrap"><table><thead><tr><th>Teacher</th><th>Class</th><th>Scheduled slots</th><th>Subjects</th></tr></thead><tbody>
        {engagedSummary.map((item,index)=><tr key={index}><td>{item.teacher}</td><td>{item.className}</td><td>{item.slots}</td><td>{[...item.subjects].join(', ')||'—'}</td></tr>)}
        {!engagedSummary.length&&<tr><td colSpan={4} className="ed360-timetable-empty">No timetable activity is recorded for this day.</td></tr>}
      </tbody></table></div></section>}

      {['master','classes','teachers','rooms','periods','history'].includes(activeView)&&<section className="ed360-timetable-panel">
        <div className="ed360-timetable-panel-head"><div><span>WEEKLY SCHEDULE</span><h2>{viewLabels[activeView]}</h2><p>{activeView==='history'?'Published and retained timetable entries.':'Saved timetable entries visible to your role under institution access policies.'}</p></div><div className="ed360-timetable-filter"><label>Day<select value={filterDay} onChange={e=>setFilterDay(e.target.value)}><option>All days</option>{weekdays.slice(1).map(day=><option key={day}>{day}</option>)}</select></label><label className="search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search class, teacher or subject"/></label></div></div>
        <div className="ed360-timetable-table-wrap"><table><thead><tr><th>Day / period</th><th>Class</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Status</th></tr></thead><tbody>
          {shownRows.map(row=><tr key={row.id}><td><strong>{display(row.weekday)}</strong><small>{display(row.period_label)} · {cleanTime(row.start_time)}–{cleanTime(row.end_time)}</small></td><td>{display(row.class_name)}</td><td>{display(row.subject)}</td><td>{display(row.teacher_name)}</td><td>{display(row.room)}</td><td><span className="ed360-timetable-status">{labelStatus(row.status)}</span></td></tr>)}
          {!shownRows.length&&<tr><td colSpan={6} className="ed360-timetable-empty">{loading?'Loading timetable…':'No timetable entries match these filters.'}</td></tr>}
        </tbody></table></div>
        <footer className="ed360-timetable-footer"><span>{shownRows.length} timetable record(s) · {lastUpdated?'Updated '+lastUpdated:'Not refreshed yet'}</span><button type="button" onClick={()=>void reload()} disabled={loading}><RefreshCw size={14}/> Refresh</button></footer>
      </section>}
    </>}
    <p className="ed360-timetable-security"><ShieldCheck size={15}/> Record access is enforced by Supabase Row Level Security. This workspace only adds controls permitted by your institution role; a hidden menu item is not treated as a security boundary.</p>
  </div>
}
