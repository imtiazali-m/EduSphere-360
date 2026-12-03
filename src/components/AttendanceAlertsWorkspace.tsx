import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CalendarDays, RefreshCw, Search, ShieldAlert, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { RecordRow } from '../lib/types'
import '../styles/attendance-alerts.css'

type AttendanceAlertRow=RecordRow&{
  student_id?:string|null
  student_name?:string|null
  class_name?:string|null
  attendance_date?:string|null
  status?:string|null
  notes?:string|null
}
type Props={onToast?:(message:string,error?:boolean)=>void}
const today=()=>new Date().toLocaleDateString('en-CA')
const daysAgo=(days:number)=>{const date=new Date();date.setDate(date.getDate()-days);return date.toLocaleDateString('en-CA')}
const clean=(value:unknown)=>String(value??'').trim()||'—'

export function AttendanceAlertsWorkspace({onToast}:Props){
 const {user}=useAuth()
 const [rows,setRows]=useState<AttendanceAlertRow[]>([])
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [search,setSearch]=useState('')
 const [date,setDate]=useState(today())
 const [filter,setFilter]=useState<'all'|'absent'|'late'>('all')
 const [lastUpdated,setLastUpdated]=useState('')

 const authorised=user?.role==='owner'||user?.role==='admin'

 const reload=useCallback(async()=>{
  if(!supabase||!user){setLoading(false);setError('Sign in with an active institution account to view attendance alerts.');return}
  if(!authorised){setLoading(false);setRows([]);setError('Attendance alert review is restricted to the institution owner and administrator.');return}
  setLoading(true);setError('')
  try{
   const collected:AttendanceAlertRow[]=[]
   let offset=0
   while(true){
    const {data,error:queryError}=await (supabase as any).from('attendance')
     .select('id,student_id,student_name,class_name,attendance_date,status,notes,created_at')
     .eq('institution_id',user.institutionId)
     .gte('attendance_date',daysAgo(7))
     .lte('attendance_date',today())
     .order('attendance_date',{ascending:false})
     .order('id',{ascending:false})
     .range(offset,offset+999)
    if(queryError)throw queryError
    const batch=(data??[]) as AttendanceAlertRow[]
    collected.push(...batch)
    if(batch.length<1000)break
    offset+=batch.length
   }
   setRows(collected)
   setLastUpdated(new Date().toLocaleTimeString())
  }catch(e){
   const message=e instanceof Error?e.message:'Attendance alerts could not be loaded.'
   setError(message);setRows([]);onToast?.(message,true)
  }finally{setLoading(false)}
 },[user?.id,user?.institutionId,user?.role,authorised,onToast])

 useEffect(()=>{void reload()},[reload])

 const todayRows=useMemo(()=>rows.filter(row=>row.attendance_date===date&&['absent','late'].includes(String(row.status))),[rows,date])
 const repeatedAbsences=useMemo(()=>{
  const counts=new Map<string,{studentId:string;name:string;className:string;dates:Set<string>}>()
  for(const row of rows){
   if(row.status!=='absent'||!row.student_id)continue
   const item=counts.get(row.student_id)??{studentId:row.student_id,name:clean(row.student_name),className:clean(row.class_name),dates:new Set<string>()}
   if(row.attendance_date)item.dates.add(row.attendance_date)
   counts.set(row.student_id,item)
  }
  return [...counts.values()].filter(item=>item.dates.size>=3).sort((a,b)=>b.dates.size-a.dates.size)
 },[rows])
 const visibleToday=todayRows.filter(row=>{
  const query=search.trim().toLowerCase()
  const statusOK=filter==='all'||row.status===filter
  const textOK=!query||[row.student_name,row.class_name,row.student_id,row.notes].some(value=>String(value??'').toLowerCase().includes(query))
  return statusOK&&textOK
 })
 const absentCount=todayRows.filter(row=>row.status==='absent').length
 const lateCount=todayRows.filter(row=>row.status==='late').length

 if(!authorised)return <section className="ed360-attendance-alerts"><div className="ed360-attendance-alerts-denied"><ShieldAlert size={24}/><h2>Restricted attendance alerts</h2><p>Only the institution owner and administrator can review institution-wide attendance exceptions.</p></div></section>

 return <section className="ed360-attendance-alerts">
  <header className="ed360-attendance-alerts-header"><div><span>ATTENDANCE & STUDENT CARE</span><h1>Attendance Alerts</h1><p>Review saved absence and late-arrival records, then identify repeated absences across the last seven days.</p></div><button type="button" onClick={()=>void reload()} disabled={loading}><RefreshCw size={15}/>{loading?'Refreshing…':'Refresh'}</button></header>
  {error&&<div className="ed360-attendance-alerts-error" role="alert">{error}</div>}
  <div className="ed360-attendance-alerts-metrics">
   <article><CalendarDays/><span>Exceptions on selected date</span><strong>{todayRows.length}</strong></article>
   <article><AlertTriangle/><span>Absence records</span><strong>{absentCount}</strong></article>
   <article><UserRound/><span>Late arrivals</span><strong>{lateCount}</strong></article>
   <article><ShieldAlert/><span>Repeated absence patterns</span><strong>{repeatedAbsences.length}</strong></article>
  </div>
  <section className="ed360-attendance-alerts-card">
   <div className="ed360-attendance-alerts-card-head"><div><span>DAILY EXCEPTIONS</span><h2>Absence and late-arrival follow-up</h2><p>Only saved attendance entries are shown. No missing attendance is guessed.</p></div><label>Date<input type="date" value={date} onChange={event=>setDate(event.target.value)}/></label></div>
   <div className="ed360-attendance-alerts-filter"><div className="search"><Search size={15}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search student, class or note"/></div><div className="segmented">{(['all','absent','late'] as const).map(value=><button type="button" key={value} className={filter===value?'active':''} onClick={()=>setFilter(value)}>{value==='all'?'All':value==='absent'?'Absent':'Late'}</button>)}</div></div>
   <div className="ed360-attendance-alerts-table-wrap"><table><thead><tr><th>Student</th><th>Class</th><th>Attendance status</th><th>Notes</th></tr></thead><tbody>
    {visibleToday.map(row=><tr key={row.id}><td><strong>{clean(row.student_name)}</strong><small>{row.student_id??''}</small></td><td>{clean(row.class_name)}</td><td><span className={'status '+(row.status==='absent'?'absent':'late')}>{row.status==='absent'?'Absent':'Late arrival'}</span></td><td>{clean(row.notes)}</td></tr>)}
    {!visibleToday.length&&<tr><td colSpan={4} className="empty">{loading?'Loading attendance records…':'No saved absence or late-arrival entries match this date and filter.'}</td></tr>}
   </tbody></table></div>
  </section>
  <section className="ed360-attendance-alerts-card">
   <div className="ed360-attendance-alerts-card-head"><div><span>SEVEN-DAY REVIEW</span><h2>Repeated absence patterns</h2><p>Students with three or more distinct dates marked absent in the selected seven-day window.</p></div><strong className="range">Last 7 days</strong></div>
   <div className="ed360-attendance-alerts-table-wrap"><table><thead><tr><th>Student</th><th>Class</th><th>Absent dates</th><th>Pattern</th></tr></thead><tbody>
    {repeatedAbsences.map(row=><tr key={row.studentId}><td><strong>{row.name}</strong></td><td>{row.className}</td><td>{[...row.dates].sort().join(', ')}</td><td><span className="status absent">{row.dates.size} absence days</span></td></tr>)}
    {!repeatedAbsences.length&&<tr><td colSpan={4} className="empty">No repeated-absence pattern met the three-day review threshold during the last seven days.</td></tr>}
   </tbody></table></div>
   <footer>Refreshed {lastUpdated||'not yet checked'} · Source: institution attendance register</footer>
  </section>
  <p className="ed360-attendance-alerts-note"><ShieldAlert size={15}/> This page is an internal review board. It does not send SMS, WhatsApp or email notifications and does not replace staff follow-up or an approved safeguarding process.</p>
 </section>
}
