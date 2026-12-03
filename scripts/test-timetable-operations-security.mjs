import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8')
const timetable=read('src/components/TimetableOperationsWorkspace.tsx')
const alerts=read('src/components/AttendanceAlertsWorkspace.tsx')
const dashboard=read('src/components/Dashboard.tsx')
const assessment=read('src/components/AssessmentWorkspace.tsx')
const inventory=read('src/components/InventoryManagementWorkspace.tsx')
const library=read('src/components/LibraryManagementWorkspace.tsx')
const transport=read('src/components/TransportManagementWorkspace.tsx')
const linked=read('src/components/LinkedOperationsWorkspace.tsx')
const institutional=read('src/components/InstitutionalWorkspace.tsx')
const backup=read('src/components/BackupDataWorkspace.tsx')
const navigation=read('src/lib/navigationCatalog.ts')
const publicationMigration=read('supabase/migrations/20261203171353_guard_timetable_publication_status_by_role.sql')

const checks=[]
function check(name,fn){try{fn();checks.push('PASS '+name)}catch(error){checks.push('FAIL '+name+': '+error.message);process.exitCode=1}}

check('Timetable publication status is enforced by a server-side role guard',()=>{
 assert.ok(publicationMigration.includes('private.guard_timetable_publication_status_by_role()'))
 assert.ok(publicationMigration.includes('security invoker'))
 assert.ok(publicationMigration.includes("if tg_op = 'INSERT'"))
 assert.ok(publicationMigration.includes("new.status := 'draft'"),'Non-administrator timetable inserts must be saved as drafts')
 assert.ok(publicationMigration.includes('new.status is distinct from old.status'),'Non-administrator status changes must be rejected')
 assert.ok(publicationMigration.includes("has_institution_role(old.institution_id, array['owner','admin']::text[])"),'Status changes require an active owner/administrator membership')
 assert.ok(publicationMigration.includes('before insert or update of status on public.timetable_entries'))
 assert.ok(publicationMigration.includes('from public, anon'),'The trigger function must not be exposed to anonymous callers')
})
check('Teacher timetable queries are narrowed to the authenticated teacher record',()=>{
 assert.ok(timetable.includes("if(isTeacher)teacherQuery=teacherQuery.eq('user_id',user.id)"))
 assert.ok(timetable.includes(".eq('teacher_id',ownTeacherId||emptyId)"))
})
check('Student and parent timetable queries are narrowed to the linked student class and section',()=>{
 assert.ok(timetable.includes("user.linkedStudentId"))
 assert.ok(timetable.includes(".eq('name',linkedClassName).eq('section',sectionName)"))
 assert.ok(timetable.includes(".eq('class_id',linkedClassId||emptyId)"))
})
check('Substitute assignment is restricted to administrators and prevents timetable conflicts',()=>{
 assert.ok(timetable.includes("const canAssignSubstitute=Boolean(isAdmin)"))
 assert.ok(timetable.includes("if(!supabase||!user||!canAssignSubstitute||saving||!selectedEntry||!substituteId)return"))
 assert.ok(timetable.includes("overlaps(row,selectedEntry)"))
 assert.ok(timetable.includes("row.timetable_entry_id===selectedEntry.id"))
})
check('Timetable publication and status changes are administrator-only',()=>{
 assert.ok(timetable.includes("const canPublish=Boolean(isAdmin)"))
 assert.ok(timetable.includes("if(!supabase||!user||!canPublish||saving)return"))
 assert.ok(timetable.includes("async function updateCoverageStatus"))
 assert.ok(timetable.includes("if(!supabase||!user||!canAssignSubstitute||saving)return"))
})
check('Teacher coverage and approved leave queries are filtered to the assigned teacher',()=>{
 assert.ok(timetable.includes("coverageQuery.or('original_teacher_id.eq.'+(ownTeacherId||emptyId)+',substitute_teacher_id.eq.'+(ownTeacherId||emptyId))"))
 assert.ok(timetable.includes("leaveQuery=leaveQuery.eq('teacher_id',ownTeacherId||emptyId)"))
})
check('Attendance Alerts is a read-only owner/admin board with a fixed recent-date window',()=>{
 assert.ok(alerts.includes("const authorised=user?.role==='owner'||user?.role==='admin'"))
 assert.ok(alerts.includes(".eq('institution_id',user.institutionId)"))
 assert.ok(alerts.includes(".gte('attendance_date',daysAgo(7))"))
 assert.ok(alerts.includes(".lte('attendance_date',today())"))
 assert.ok(alerts.includes(".range(offset,offset+999)"),'Attendance Alerts must page through the full seven-day result set instead of truncating high-volume attendance')
 assert.ok(alerts.includes("let offset=0")&&alerts.includes("while(true)")&&alerts.includes("offset+=batch.length"),'Attendance Alerts must fetch every page until the final short batch')
 assert.ok(!alerts.includes(".limit(1500)"),'Attendance Alerts must not silently cap the reporting window at 1,500 rows')
 assert.ok(!/\.from\('attendance'\)\.(insert|update|delete)/.test(alerts))
})
check('Backup recovery is owner-only while administrative exports remain available',()=>{
 assert.ok(navigation.includes("if (role==='admin')"))
 assert.ok(navigation.includes("if (group.key==='backup') return group.items.filter(item=>!['restore-data','data-recovery'].includes(item.key))"))
 assert.ok(backup.includes("const owner=user?.role==='owner'"))
 assert.ok(backup.includes("if(!user||user.role!=='owner'||!recoveryRows.length){onToast('Only the institution owner can recover records.',true);return}"))
 assert.ok(backup.includes("view==='recovery'&&!owner"))
})
check('Dashboard mounts the dedicated timetable and attendance alert components',()=>{
 assert.ok(dashboard.includes("import { TimetableOperationsWorkspace } from './TimetableOperationsWorkspace'"))
 assert.ok(dashboard.includes("import { AttendanceAlertsWorkspace } from './AttendanceAlertsWorkspace'"))
 assert.ok(dashboard.includes("<TimetableOperationsWorkspace "))
 assert.ok(dashboard.includes("<AttendanceAlertsWorkspace "))
})
check('Examination deletion remains permission-gated',()=>{
 assert.ok(assessment.includes("async function deleteExam"))
 assert.ok(assessment.includes("if(!supabase||!user||!canApprove"))
})
check('Inventory deletion preserves stock movement history and assigned categories',()=>{
 assert.ok(inventory.includes("async function deleteRecord"))
 assert.ok(inventory.includes("movementMap.get(row.id)?.length"))
 assert.ok(inventory.includes("category is assigned to inventory items")||inventory.includes("This category is assigned to inventory items"))
})
check('Library deletion preserves active loans and category references',()=>{
 assert.ok(library.includes("async function deleteRecord"))
 assert.ok(library.includes("loans.some(loan=>loan.book_record_id===row.id)"))
 assert.ok(library.includes("books.some(book=>book.payload?.category_id===row.id)"))
})
check('Transport deletion preserves vehicle, driver, route and stop dependencies',()=>{
 assert.ok(transport.includes("async function deleteFleetRecord"))
 assert.ok(transport.includes("allocations.some(a=>a.vehicle_record_id===row.id)"))
 assert.ok(transport.includes("vehicles.some(v=>v.payload?.driver_record_id===row.id)"))
 assert.ok(transport.includes("allocations.some(a=>a.route_record_id===row.id)"))
})
check('Campus and generic institutional record deletion are admin-gated and dependency-aware',()=>{
 assert.ok(linked.includes("async function deleteCampus"))
 assert.ok(linked.includes("Records linked to this campus prevent deletion"))
 assert.ok(institutional.includes("async function remove(row:OperationalRow)"))
 assert.ok(institutional.includes("!canAdmin||readOnlyPage"))
})

for(const item of checks)console.log(item)
console.log('Timetable, attendance alert and legacy lifecycle guard checks: '+checks.filter(x=>x.startsWith('PASS')).length+'/'+checks.length+' passed.')
