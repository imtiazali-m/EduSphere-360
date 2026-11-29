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
const { roleNavigationSections, navigationSectionDefinitions } = require(path.join(root, 'src/lib/navigationCatalog.ts'))
const { institutionalMenu } = require(path.join(root, 'src/lib/institutionalCatalog.ts'))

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
const totals = { categories: 0, groups: 0, destinations: 0, unavailable: 0, linked: 0, workspace: 0, root: 0, unexpected: 0, unmapped: 0 }
const groupTotals = new Map()
const categoryTotals = new Set()

const functionalSections = navigationSectionDefinitions.filter(section => section.key !== 'dashboard')
if (functionalSections.length !== 14) {
  throw new Error(`Expected Dashboard plus 14 functional categories; found ${functionalSections.length + 1} sections.`)
}
const allAssignedSourceKeys = functionalSections.flatMap(section => section.groupKeys)
const allCatalogSourceKeys = institutionalMenu.filter(group => group.key !== 'dashboard').map(group => group.key)
const missingCatalogues = allCatalogSourceKeys.filter(key => !allAssignedSourceKeys.includes(key))
if (missingCatalogues.length) throw new Error('Functional menu has unassigned catalogues: ' + missingCatalogues.join(', '))

// Owner sees the full source catalogue. Verify that every original submenu is
// placed exactly once across the reorganized hierarchy, including nested groups.
const ownerItems = roleNavigationSections('owner').flatMap(section => section.groups.flatMap(group =>
  group.items.map(item => group.sourceGroupKey + ':' + item.key)
))
const expectedOwnerItems = institutionalMenu.flatMap(group => group.items.map(item => group.key + ':' + item.key))
const ownerItemCounts = ownerItems.reduce((map, key) => map.set(key, (map.get(key) ?? 0) + 1), new Map())
const missingOwnerItems = expectedOwnerItems.filter(key => !ownerItemCounts.has(key))
const duplicatedOwnerItems = [...ownerItemCounts.entries()].filter(([,count]) => count !== 1).map(([key]) => key)
if (missingOwnerItems.length || duplicatedOwnerItems.length) {
  throw new Error('Menu inventory mapping failed. Missing: ' + missingOwnerItems.join(', ') + '; duplicated: ' + duplicatedOwnerItems.join(', '))
}

for (const [role, roleLabel] of roles) {
  const sections = roleNavigationSections(role)
  const groups = sections.flatMap(section => section.groups.map(group => ({ section, group })))
  const summary = { categories: sections.filter(section => section.key !== 'dashboard').length, groups: groups.length, destinations: 0, unavailable: 0, linked: 0, workspace: 0, root: 0, unexpected: 0 }
  summaries[role] = summary
  for (const { section, group } of groups) {
    if (section.key !== 'dashboard') categoryTotals.add(section.key)
    groupTotals.set(group.sourceGroupKey, group.label)
    for (const item of group.items) {
      const route = getNavigationRoute(group.sourceGroupKey, item.sourceLabel, role)
      if (typeof route !== 'string' || !route.trim()) {
        throw new Error(`Empty route for ${role}/${group.sourceGroupKey}/${item.sourceLabel}`)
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
      rows.push({
        role, roleLabel,
        section: section.label || 'Dashboard',
        sectionKey: section.key,
        group: group.sourceGroupKey,
        groupKey: group.key,
        groupLabel: group.label,
        sourceLabel: item.sourceLabel,
        label: item.label,
        itemKey: item.key,
        route, family, dispatcher, status,
      })
    }
  }
}
totals.categories = categoryTotals.size
totals.groups = groupTotals.size
if (totals.categories !== 14) throw new Error('Expected exactly fourteen populated functional categories, found ' + totals.categories)

const md = []
md.push('# Phase 1 — Exact role-aware route resolution audit')
md.push('')
md.push('**Generated:** by the repository source verifier during GitHub Actions  ')
md.push('**Resolver:** `src/lib/navigationRoutes.ts#getNavigationRoute`  ')
md.push('**Role filter:** `src/lib/navigationCatalog.ts#roleNavigationSections`  ')
md.push('')
md.push('## Evidence boundary')
md.push('')
md.push('Every row below is the exact route string returned by the current TypeScript resolver when called with the reorganized functional category, child catalogue, source submenu label and role. The source audit also verifies that all fourteen categories are populated, all original catalogues are assigned, and every original submenu is represented exactly once for the owner role. This is source-level route verification only; it does not verify rendered destinations, database authorization, RLS, persistence, external integrations or complete user journeys.')
md.push('')
md.push('A route beginning with `unavailable:` is explicitly unavailable. A linked institutional route is mapped to an existing linked workspace but still needs functional acceptance. Bare routes such as `overview`, `notifications` and `files` are treated as intentional roots; other bare module roots are flagged for confirmation of their default sub-view. All remaining workspace routes still require module-level testing.')
md.push('')
md.push('## Resolver totals')
md.push('')
md.push('| Role | Functional categories | Child groups | Destinations | Explicitly unavailable | Linked institutional | Workspace routes | Bare roots to review | Unexpected |')
md.push('|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for (const [role, label] of roles) {
  const s = summaries[role]
  md.push(`| ${label} | ${s.categories} | ${s.groups} | ${s.destinations} | ${s.unavailable} | ${s.linked} | ${s.workspace} | ${s.root} | ${s.unexpected} |`)
}
md.push('')
md.push(`**Functional categories:** ${totals.categories}.  **Source catalogues represented:** ${groupTotals.size}.  **Total resolver evaluations:** ${totals.destinations}.  **Owner inventory entries:** ${expectedOwnerItems.length} (all represented exactly once).  **Bare module roots to review:** ${totals.root}.  **Unexpected route families:** ${totals.unexpected}.  **Unmapped dispatchers:** ${totals.unmapped}.`)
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
  md.push('| Functional category | Child workspace | Submenu destination | Exact resolver output | Dashboard dispatcher | Source status |')
  md.push('|---|---|---|---|---|---|')
  for (const row of rows.filter(item => item.role === role)) {
    md.push(`| ${row.section} | ${row.groupLabel} (${row.group}) | ${row.label.replaceAll('|', '\\|')} | \`${row.route}\` | ${row.dispatcher} | ${row.status} |`)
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

// Publish the full target information architecture for all seven roles.
const target = []
target.push('# Reorganized navigation — exact target menu by role')
target.push('')
target.push('**Target:** Dashboard + fourteen functional parent categories.')
target.push('')
target.push('**Compatibility:** Original source catalogue keys, submenu keys and resolved routes are retained. This is a role-visible navigation specification, not proof that every workflow is fully lifecycle-tested.')
target.push('')
target.push('## Structure summary')
target.push('')
target.push('| Role | Functional categories | Child catalogues | Visible submenu entries |')
target.push('|---|---:|---:|---:|')
for (const [role, roleLabel] of roles) {
  const sections = roleNavigationSections(role)
  const children = sections.flatMap(section => section.groups)
  target.push('| ' + roleLabel + ' | ' + sections.filter(section => section.key !== 'dashboard').length + ' | ' + new Set(children.map(group => group.sourceGroupKey)).size + ' | ' + children.reduce((sum, group) => sum + group.items.length, 0) + ' |')
}
target.push('')
for (const [role, roleLabel] of roles) {
  target.push('## ' + roleLabel + ' (' + role + ')')
  target.push('')
  for (const section of roleNavigationSections(role)) {
    target.push('### ' + (section.key === 'dashboard' ? 'Dashboard' : section.label))
    target.push('')
    for (const group of section.groups) {
      if (group.sourceGroupKey === 'dashboard') {
        target.push('- **Dashboard** — direct landing page')
        continue
      }
      target.push('- **' + group.label + '** (' + group.sourceGroupKey + ')')
      for (const item of group.items) {
        const route = getNavigationRoute(group.sourceGroupKey, item.sourceLabel, role)
        target.push('  - ' + item.label + ' (' + item.key + ') — `' + route + '`')
      }
    }
    target.push('')
  }
}
const targetOutput = path.join(root, 'docs/ROLE_MENU_REORGANIZATION_TARGET.md')
fs.writeFileSync(targetOutput, target.join('\n'), 'utf8')
console.log('Generated ' + path.relative(root, targetOutput) + ': exact parent/child/submenu tree for all seven roles.')
console.log(`Generated ${path.relative(root, output)}: ${totals.destinations} role-aware route evaluations; ${totals.unavailable} unavailable; ${totals.linked} linked; ${totals.root} bare roots; ${totals.unexpected} unexpected; ${totals.unmapped} unmapped dispatchers.`)
if (totals.unexpected > 0 || totals.unmapped > 0) process.exitCode = 1
