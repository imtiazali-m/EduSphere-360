import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const ts = require('typescript')

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText
  module._compile(output, filename)
}

const { getNavigationRoute } = require(path.join(root, 'src/lib/navigationRoutes.ts'))
const { roleNavigationSections } = require(path.join(root, 'src/lib/navigationCatalog.ts'))

const roles = [
  ['owner', 'Owner'],
  ['admin', 'Administrator'],
  ['teacher', 'Teacher / employee'],
  ['student', 'Student'],
  ['parent', 'Parent / guardian'],
  ['accountant', 'Accountant'],
  ['exam_officer', 'Examination officer'],
]

const classify = (route) => {
  if (route.startsWith('unavailable:')) return 'Explicitly unavailable'
  if (route.startsWith('institutional:')) return 'Linked institutional workspace · acceptance pending'
  const workspace = route.split(':')[0]
  const rootRoute = route === workspace
  const intentionalRootRoutes = new Set(['overview', 'notifications', 'files', 'assistant'])
  const known = new Set([
    'admin', 'assignments', 'assignment_submissions', 'attendance', 'announcements',
    'employees', 'exam_results', 'exams', 'fees', 'finance', 'files', 'governance',
    'academic', 'care', 'peoplehr', 'notifications', 'operations', 'overview', 'payroll', 'reports', 'students', 'voice',
    'timetable', 'work_tasks', 'personal', 'assistant', 'frontoffice', 'backup', 'integration', 'behaviour',
    'data-management',
    'custom-reports',
    'messaging',
    'hostel',
    'procurement',
    'cafeteria',
    'library-reading',
    'receipt-operations',
    'payment-operations',
    'asset-lifecycle',
    'scheduled-reports',
    'helpdesk',
    'duplicate-detection',
    'certificate-forms',
    'transport-attendance',
    'timetable-ops',
    'attendance-alerts',
  ])
  if (!known.has(workspace)) return 'Unexpected route family · investigate'
  if (rootRoute && !intentionalRootRoutes.has(route)) return 'Bare module root · confirm the intended default window'
  return 'Workspace route resolved · acceptance pending'
}

const dashboardSource = fs.readFileSync(path.join(root, 'src/components/Dashboard.tsx'), 'utf8')
const linkedWorkspaceKeys = [
  'administration:campus-and-branch-management',
  'library:book-issue-and-returns',
  'library:digital-library',
  'library:book-management',
  'library:book-catalogue',
  'library:book-categories',
  'library:book-registration',
  'library:reading-records',
  'library:reading-cards',
  'library:student-reading-history',
  'library:learning-materials',
  'library:resource-downloads',
  'library:library-reports',
  'inventory:items-management',
  'inventory:item-catalogue',
  'inventory:item-categories',
  'inventory:suppliers',
  'inventory:purchase-records',
  'inventory:stock-in',
  'inventory:stock-out',
  'inventory:stock-allocation',
  'inventory:stock-adjustments',
  'inventory:inventory-history',
  'inventory:stock-reports',
  'transport:vehicle-management',
  'transport:drivers-management',
  'transport:transport-routes',
  'transport:route-stops',
  'transport:student-transport-allocation',
  'transport:transport-fees',
  'transport:transport-assignments',
  'transport:vehicle-maintenance',
  'transport:transport-history',
  'transport:transport-reports'
]
for (const key of linkedWorkspaceKeys) {
  if (!dashboardSource.includes("'" + key + "'")) {
    throw new Error('Workspace dispatch allow-list is out of sync for ' + key)
  }
}
for (const token of [
  '<PersonalWorkspace ',
  '<AIAssistantWorkspace',
  '<RoleDashboard ', '<NotificationCenter ', '<WorkspaceUnavailable ', '<AttendanceWorkspace ',
  '<AdministrationModule ', '<AccountsModule ', '<FilesModule ', '<ReportsModule ',
  '<FinanceWorkspace ', '<PayrollWorkspace ', '<PeopleHRWorkspace ', '<GovernanceWorkspace ',
  '<InstitutionOperationsWorkspace ', '<LinkedOperationsWorkspace ',
  '<InstitutionalWorkspace ',
  '<DataManagementWorkspace ',
  '<CustomReportsWorkspace ',
  '<CommunicationWorkspace ',
  '<HostelWorkspace ',
  '<ProcurementWorkspace ',
  '<CafeteriaWorkspace ',
  '<LibraryReadingWorkspace ',
  '<ReceiptWorkspace ',
  '<PaymentOperationsWorkspace ',
  '<AssetLifecycleWorkspace ',
  '<ScheduledReportsWorkspace ',
  '<HelpdeskWorkspace ',
  '<DuplicateDetectionWorkspace ',
  '<CertificateFormsWorkspace ',
  '<TransportAttendanceWorkspace ',
  '<TimetableOperationsWorkspace ', '<AttendanceAlertsWorkspace ',
  '<BackupDataWorkspace ', '<IntegrationManagementWorkspace ', '<BehaviourSkillsWorkspace ', '<AssessmentWorkspace ', '<AcademicManagementWorkspace ', '<NativeCallingWorkspace ', '<FacultyWorkspace ', '<RecordModule ',
]) {
  if (!dashboardSource.includes(token)) throw new Error('Dashboard dispatcher no longer contains ' + token)
}

const resolveDispatcher = (route) => {
  if (route === 'overview') return 'Overview'
  if (route === 'notifications') return 'NotificationCenter'
  if (route === 'accounts') return 'AccountsModule'
  if (route === 'files') return 'FilesModule'
  if (route === 'profile') return 'ProfileModule'
  if (route.startsWith('personal:')) return 'PersonalWorkspace'
  if (route.startsWith('data-management:')) return 'DataManagementWorkspace'
  if (route.startsWith('custom-reports:')) return 'CustomReportsWorkspace'
  if (route.startsWith('messaging:')) return 'CommunicationWorkspace'
  if (route.startsWith('hostel:')) return 'HostelWorkspace'
  if (route.startsWith('procurement:')) return 'ProcurementWorkspace'
  if (route.startsWith('cafeteria:')) return 'CafeteriaWorkspace'
  if (route.startsWith('library-reading:')) return 'LibraryReadingWorkspace'
  if (route.startsWith('receipt-operations:')) return 'ReceiptWorkspace'
  if (route.startsWith('payment-operations:')) return 'PaymentOperationsWorkspace'
  if (route.startsWith('asset-lifecycle:')) return 'AssetLifecycleWorkspace'
  if (route.startsWith('scheduled-reports:')) return 'ScheduledReportsWorkspace'
  if (route.startsWith('helpdesk:')) return 'HelpdeskWorkspace'
  if (route.startsWith('duplicate-detection:')) return 'DuplicateDetectionWorkspace'
  if (route.startsWith('certificate-forms:')) return 'CertificateFormsWorkspace'
  if (route.startsWith('transport-attendance:')) return 'TransportAttendanceWorkspace'
  if (route.startsWith('timetable-ops:')) return 'TimetableOperationsWorkspace'
  if (route.startsWith('attendance-alerts:')) return 'AttendanceAlertsWorkspace'
  if (route.startsWith('frontoffice:')) return 'FrontOfficeWorkspace'
  if (route.startsWith('assistant:')) return 'AIAssistantWorkspace'
  if (route === 'assistant') return 'AIAssistantWorkspace'
  if (route === 'teachers') return 'FacultyWorkspace'
  if (route === 'academic:live-online-classes' || route.startsWith('voice:')) return 'NativeCallingWorkspace'
  if (route.startsWith('academic:')) return 'AcademicManagementWorkspace'
  if (route.startsWith('unavailable:')) return 'WorkspaceUnavailable'
  if (route.startsWith('students:')) return 'RecordModule · students'
  if (route.startsWith('attendance:')) return 'AttendanceWorkspace'
  if (route.startsWith('care:')) return 'Stage7CareWorkspace'
  if (route.startsWith('institutional:')) {
    const key = route.slice('institutional:'.length)
    if (key.startsWith('examinations:')) return 'AssessmentWorkspace'
    return linkedWorkspaceKeys.includes(key) ? 'LinkedOperationsWorkspace' : 'InstitutionalWorkspace'
  }
  if (route.startsWith('employees:')) return 'FacultyWorkspace'
  if (route.startsWith('reports:')) return 'ReportsModule'
  if (route.startsWith('finance:')) return 'FinanceWorkspace'
  if (route.startsWith('payroll:')) return 'PayrollWorkspace'
  if (route.startsWith('peoplehr:')) return 'PeopleHRWorkspace'
  if (route.startsWith('governance:')) return 'GovernanceWorkspace'
  if (route.startsWith('operations:')) return 'InstitutionOperationsWorkspace'
  if (route.startsWith('backup:')) return 'BackupDataWorkspace'
  if (route.startsWith('integration:')) return 'IntegrationManagementWorkspace'
  if (route.startsWith('behaviour:')) return 'BehaviourSkillsWorkspace'
  if (route.startsWith('admin:')) return 'AdministrationModule'
  const moduleKey = route.split(':')[0]
  if (route.split(':').length === 2 && [
    'fees', 'exams', 'exam_results', 'assignments', 'assignment_submissions',
    'timetable', 'announcements', 'work_tasks',
  ].includes(moduleKey)) return 'RecordModule · ' + moduleKey
  return 'Unmapped'
}
const rows = []
const summaries = {}
const totals = { groups: 0, destinations: 0, unavailable: 0, linked: 0, workspace: 0, root: 0, unexpected: 0, unmapped: 0 }
const groupTotals = new Map()

for (const [role, roleLabel] of roles) {
  const groups = roleNavigationSections(role).flatMap(section=>section.groups)
  const summary = { groups: groups.length, destinations: 0, unavailable: 0, linked: 0, workspace: 0, root: 0, unexpected: 0 }
  summaries[role] = summary
  for (const group of groups) {
    groupTotals.set(group.key, group.label)
    for (const source of group.sourceItems ?? []) {
      const label=source.label
      const route = getNavigationRoute(source.groupKey, source.sourceLabel, role)
      if (typeof route !== 'string' || !route.trim()) {
        throw new Error(`Empty route for ${role}/${source.groupKey}:${source.itemKey}/${label}`)
      }
      const status = classify(route)
      const family = route.split(':')[0]
      const dispatcher = resolveDispatcher(route)
      summary.destinations += 1
      totals.destinations += 1
      if (status === 'Explicitly unavailable') { summary.unavailable += 1; totals.unavailable += 1 }
      else if (status.startsWith('Linked')) { summary.linked += 1; totals.linked += 1 }
      else if (status.startsWith('Unexpected')) { summary.unexpected += 1; totals.unexpected += 1 }
      else if (status.startsWith('Bare module root')) { summary.root += 1; totals.root += 1 }
      else { summary.workspace += 1; totals.workspace += 1 }
      if (dispatcher === 'Unmapped') totals.unmapped += 1
      rows.push({ role, roleLabel, group: group.key, groupLabel: group.label, label, sourceGroup:source.groupKey, sourceItemKey:source.itemKey, category:source.category, route, family, dispatcher, status })
    }
  }
  totals.groups = Math.max(totals.groups, groups.length)
}

const md = []
md.push('# Phase 1 — Exact role-aware route resolution audit')
md.push('')
md.push('**Generated:** by the repository source verifier during GitHub Actions  ')
md.push('**Resolver:** `src/lib/navigationRoutes.ts#getNavigationRoute`  ')
md.push('**Role filter:** `src/lib/navigationCatalog.ts#roleNavigationSections`  ')
md.push('')
md.push('## Evidence boundary')
md.push('')
md.push('Every row below is an actual submenu surfaced under Dashboard plus the 14 functional groups. Its exact route string is resolved using the preserved original source group and item key for the relevant role. This verifies source-level route resolution only. It does not verify the rendered destination, database authorization, RLS, persistence, external integrations or a successful user journey.')
md.push('')
md.push('A route beginning with `unavailable:` is explicitly unavailable. A linked institutional route is mapped to an existing linked workspace but still needs functional acceptance. Bare routes such as `overview`, `notifications` and `files` are treated as intentional roots; other bare module roots are flagged for confirmation of their default sub-view. All remaining workspace routes still require module-level testing.')
md.push('')
md.push('## Resolver totals')
md.push('')
md.push('| Role | Visible groups | Destinations | Explicitly unavailable | Linked institutional | Workspace routes | Bare roots to review | Unexpected |')
md.push('|---|---:|---:|---:|---:|---:|---:|---:|')
for (const [role, label] of roles) {
  const s = summaries[role]
  md.push(`| ${label} | ${s.groups} | ${s.destinations} | ${s.unavailable} | ${s.linked} | ${s.workspace} | ${s.root} | ${s.unexpected} |`)
}
md.push('')
md.push(`**Total resolver evaluations:** ${totals.destinations}.  **Groups:** ${groupTotals.size}.  **Bare module roots to review:** ${totals.root}.  **Unexpected route families:** ${totals.unexpected}.  **Unmapped dispatchers:** ${totals.unmapped}.`)
md.push('')
md.push('## Dispatcher coverage')
md.push('')
const dispatchCounts = rows.reduce((map, row) => map.set(row.dispatcher, (map.get(row.dispatcher) ?? 0) + 1), new Map())
md.push('| Dashboard dispatcher / component | Role-visible routes |')
md.push('|---|---:|')
for (const [component, count] of [...dispatchCounts.entries()].sort((a, b) => b[1] - a[1])) md.push(`| ${component} | ${count} |`)
md.push('')
md.push(`**Unmapped routes:** ${totals.unmapped}. Every route is expected to match a known Dashboard dispatcher.`)
md.push('')
md.push('## Exact route matrix')
for (const [role, roleLabel] of roles) {
  md.push('')
  md.push(`### ${roleLabel} (${role})`)
  md.push('')
  md.push('| Functional menu group | Submenu destination | Original source key | Exact resolver output | Dashboard dispatcher | Source status |')
  md.push('|---|---|---|---|---|')
  for (const row of rows.filter(item => item.role === role)) {
    md.push(`| ${row.groupLabel} (${row.group}) | ${row.label.replaceAll('|', '\\|')} | \`${row.route}\` | ${row.dispatcher} | ${row.status} |`)
  }
}
md.push('')
md.push('## Release acceptance still required')
md.push('')
md.push('- Open every resolved route and verify the intended workspace and selected sub-view.')
md.push('- Test allowed and denied roles through direct navigation and API/RLS, not just the menu.')
md.push('- Confirm tenant boundaries and parent-to-student relationship scoping.')
md.push('- Test each domain-specific create/edit/approve/post/return/publish lifecycle using controlled test records.')
md.push('- Keep external services marked unavailable until credentials, provider confirmation and delivery evidence exist.')
md.push('- Capture desktop, tablet and mobile screenshots and inspect overflow, contrast, focus, labels, loading, empty and error states.')
md.push('')

const output = path.join(root, 'docs/PHASE_1_EXACT_ROUTE_AUDIT.md')
fs.writeFileSync(output, md.join('\n'), 'utf8')
console.log(`Generated ${path.relative(root, output)}: ${totals.destinations} role-aware route evaluations; ${totals.unavailable} unavailable; ${totals.linked} linked; ${totals.root} bare roots; ${totals.unexpected} unexpected; ${totals.unmapped} unmapped dispatchers.`)
if (totals.unexpected > 0 || totals.unmapped > 0) process.exitCode = 1
