import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const require=createRequire(import.meta.url)
const ts=require('typescript')
require.extensions['.ts']=(module,filename)=>{
  const source=fs.readFileSync(filename,'utf8')
  const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText
  module._compile(output,filename)
}

const {institutionalMenu}=require(path.join(root,'src/lib/institutionalCatalog.ts'))
const {navigationSectionDefinitions,roleNavigationSections,roleNavigationGroups,getFunctionalGroupKey}=require(path.join(root,'src/lib/navigationCatalog.ts'))
const {getNavigationRoute}=require(path.join(root,'src/lib/navigationRoutes.ts'))
const roles=['owner','admin','teacher','student','parent','accountant','exam_officer']

const functional=roleNavigationSections('owner').flatMap(section=>section.groups)
assert.equal(functional.length,15,'There must be Dashboard plus exactly 14 functional groups')
assert.equal(functional.filter(group=>group.key!=='dashboard').length,14,'Exactly 14 functional parent groups must be present')
assert.equal(navigationSectionDefinitions.length,15,'The approved display catalogue must contain 15 parent entries including Dashboard')

const originalGroups=institutionalMenu.length
const originalDestinations=institutionalMenu.reduce((total,group)=>total+group.items.length,0)
assert.equal(originalGroups,32,'All 25 original parent catalogues and 7 nested catalogues must be represented')
assert.equal(originalDestinations,449,'The source catalogue should retain every original submenu destination plus the new Attendance Alerts board')
const sourceIds=functional.flatMap(group=>group.sourceItems??[]).map(item=>item.key)
assert.equal(sourceIds.length,449,'Every source submenu item must appear exactly once in the reorganized owner menu')
assert.equal(new Set(sourceIds).size,449,'Source menu IDs must remain unique after the reorganization')
assert.ok(functional.every(group=>group.key==='dashboard'||(group.sourceItems??[]).length>0),'Every functional group should contain at least one source destination')

const idsByRole={}
for(const role of roles){
  const groups=roleNavigationSections(role).flatMap(section=>section.groups)
  idsByRole[role]=new Set(groups.flatMap(group=>(group.sourceItems??[]).map(item=>item.key)))
  assert.ok(groups.some(group=>group.key==='dashboard'),role+' must retain Dashboard')
  for(const group of groups){
    for(const item of group.sourceItems??[]){
      assert.ok(item.category,'Every displayed destination must have a category label')
      assert.ok(item.accessModules.length>0,'Every non-dashboard destination needs a module permission mapping')
      const route=getNavigationRoute(item.groupKey,item.sourceLabel,role)
      assert.equal(typeof route,'string',role+'/'+item.key+' must retain its legacy route resolver')
      assert.ok(route.length>0,role+'/'+item.key+' must not resolve to an empty route')
    }
  }
}
const has=(role,groupKey,itemKey)=>idsByRole[role].has(groupKey+':'+itemKey)
const forbiddenForStudentParent=[
  ['question-bank','question-bank-dashboard'],['question-bank','question-builder'],['question-bank','question-paper-designer'],['attendance','attendance-alerts'],
  ['examinations','marks-entry'],['examinations','results-and-result-approval'],
  ['attendance','biometric-verification'],['attendance','teacher-attendance'],['attendance','staff-attendance'],
  ['fees','fee-structure'],['fees','fee-categories'],['fees','student-fee-assignment'],
  ['receivables','receivables-dashboard'],['payments','payment-verification'],['receipts','receipt-templates'],
  ['transport','vehicle-management'],['transport','vehicle-maintenance'],
]
for(const role of ['student','parent']){
  for(const [groupKey,itemKey] of forbiddenForStudentParent){
    assert.equal(has(role,groupKey,itemKey),false,role+' must not see '+groupKey+'/'+itemKey)
  }
}
for(const role of ['student','parent']){
  assert.equal(has(role,'fees','fee-invoices'),true,role+' must be able to review linked fee invoices')
  assert.equal(has(role,'fees','fee-receipts'),true,role+' must be able to view linked receipts')
  assert.equal(has(role,'question-bank','question-bank-dashboard'),false,role+' must not access question authoring')
}
assert.equal(has('teacher','question-bank','question-builder'),true,'Teachers may prepare instructional questions')
assert.equal(has('teacher','attendance','student-attendance'),true,'Teachers need assigned-class attendance')
assert.equal(has('teacher','accounts-finance','chart-of-accounts'),false,'Teachers must not see accounting control')
assert.equal(has('teacher','transport','vehicle-management'),false,'Teachers must not administer the transport fleet')
assert.equal(has('teacher','inventory','items-management'),false,'Teachers must not administer inventory')
assert.equal(has('accountant','fees','fee-structure'),true,'Accountants need fee setup')
assert.equal(has('accountant','payments','payment-verification'),true,'Accountants need payment verification')
assert.equal(has('accountant','accounts-finance','general-ledger'),true,'Accountants need the general ledger')
assert.equal(has('accountant','examinations','marks-entry'),false,'Accountants must not see marks entry')
assert.equal(has('accountant','attendance','student-attendance'),false,'Accountants must not see student attendance')
assert.equal(has('exam_officer','question-bank','question-paper-designer'),true,'Examination officers need question paper tools')
assert.equal(has('exam_officer','examinations','marks-entry'),true,'Examination officers need marks processing')
assert.equal(has('exam_officer','fees','fee-structure'),false,'Examination officers must not see financial controls')
assert.equal(has('exam_officer','people-hr','payroll-salary-records'),false,'Examination officers must not see payroll')
assert.equal(getFunctionalGroupKey('people-hr','students'),'students','Student-facing people links belong in Students & Admissions')
assert.equal(getFunctionalGroupKey('people-hr','family-portal-access'),'students','Family portal access belongs in Students & Admissions')
assert.equal(has('owner','people-hr','family-portal-access'),true,'Owners must see Family Portal Access')
assert.equal(has('admin','people-hr','family-portal-access'),true,'Administrators must see Family Portal Access')
for(const role of ['teacher','student','parent','accountant','exam_officer']) assert.equal(has(role,'people-hr','family-portal-access'),false,role+' must not see Family Portal Access')
assert.equal(getNavigationRoute('people-hr','Family Portal Access','owner'),'peoplehr:portal-access','Family Portal Access must resolve to the owner/admin portal workspace')
assert.equal(getFunctionalGroupKey('people-hr','teachers'),'people-hr','Staff-facing people links belong in People & HR')
assert.equal(getNavigationRoute('timetable','Teacher Availability','teacher'),'timetable-ops:availability','Teacher Availability must resolve to the dedicated timetable operations workspace')
assert.equal(getNavigationRoute('timetable','Substitution Management','owner'),'timetable-ops:substitutions','Substitution Management must resolve to the dedicated substitution desk')
assert.equal(getNavigationRoute('timetable','Timetable Publishing','owner'),'timetable-ops:publishing','Timetable Publishing must resolve to the publishing controls')
assert.equal(getNavigationRoute('timetable','Class Coverage','teacher'),'timetable-ops:coverage','Class Coverage must resolve to the teacher-scoped coverage register')
assert.equal(getNavigationRoute('timetable','Engaged Classes','teacher'),'timetable-ops:engaged','Engaged Classes must resolve to the teacher-scoped engagement summary')
assert.equal(getNavigationRoute('attendance','Attendance Alerts','owner'),'attendance-alerts:board','Attendance Alerts must resolve to the saved attendance exception board')
assert.equal(getNavigationRoute('attendance','Attendance Alerts','teacher'),'unavailable:attendance:attendance-alerts','Attendance Alerts must remain institution-admin-only')
const adminBackupItems=roleNavigationSections('admin').flatMap(section=>section.groups).flatMap(group=>group.sourceItems??[]).filter(item=>item.groupKey==='backup')
assert.equal(adminBackupItems.some(item=>['restore-data','data-recovery'].includes(item.itemKey)),false,'Administrators must not see owner-only backup restore and data recovery links')
assert.equal(getNavigationRoute('backup','Restore Data','admin'),'unavailable:backup:restore-data','Administrators must not resolve the restore route')
assert.equal(getNavigationRoute('backup','Data Recovery','admin'),'unavailable:backup:data-recovery','Administrators must not resolve the data recovery route')
assert.equal(getNavigationRoute('backup','Restore Data','owner'),'data-management:restore-data','The owner must retain the restore route')

const visibleRoleMenus={}
for(const role of roles){
  visibleRoleMenus[role]=roleNavigationGroups(role).reduce((total,group)=>total+group.items.length,0)
}
console.log('Navigation reorganization source coverage: '+originalGroups+' catalogues / '+originalDestinations+' submenu items preserved')
console.log('Functional parents: Dashboard + '+(functional.length-1)+' approved functional groups')
console.log('Role-visible first-level source destinations: '+JSON.stringify(visibleRoleMenus))
console.log('PASS navigation grouping, stable route IDs, and role-specific menu boundaries')
