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

const {roleNavigationSections,navigationSectionDefinitions}=require(path.join(root,'src/lib/navigationCatalog.ts'))
const {getNavigationRoute}=require(path.join(root,'src/lib/navigationRoutes.ts'))
const {institutionalMenu}=require(path.join(root,'src/lib/institutionalCatalog.ts'))
const roles=[
 ['owner','Owner'],['admin','Administrator'],['teacher','Teacher / employee'],
 ['student','Student'],['parent','Parent / guardian'],['accountant','Accountant'],
 ['exam_officer','Examination officer'],
]
const escapeCell=value=>String(value??'').replaceAll('|','\\|').replaceAll('\n',' ')
const records=[]
const report=[]
const totals={catalogues:institutionalMenu.length,sourceDestinations:institutionalMenu.reduce((n,g)=>n+g.items.length,0),roles:0,groups:0,destinations:0,unavailable:0,linked:0,workspace:0}
report.push('# Functional navigation and seven-role submenu audit')
report.push('')
report.push('**Generated:** from the exact branch source during GitHub Actions')
report.push('**Implementation branch:** `menu-reorganization-audit-20261129`')
report.push('**Visible structure:** Dashboard plus 14 functional groups')
report.push('')
report.push('## Audit scope and evidence boundary')
report.push('')
report.push('This report enumerates the exact displayed functional parent groups and every submenu for each of the seven roles. Each submenu retains its original source group and item key; the resolver output below is obtained from the same function used by the Dashboard. This is source-level navigation evidence, not an authenticated live-data, RLS, persistence or external-delivery test.')
report.push('')
report.push(`Original catalogue preserved: **${totals.catalogues} source groups / ${totals.sourceDestinations} submenu entries** (including nested catalogues).`)
report.push('')
report.push('The user-facing sidebar displays one parent menu for each functional area; source group names remain internal routing identifiers.')
report.push('')
report.push('## Approved parent structure')
report.push('')
for(const def of navigationSectionDefinitions){
 report.push(`- **${def.label}** — ${def.description}`)
}
report.push('')
report.push('## Seven-role counts')
report.push('')
report.push('| Role | Functional parent groups (including Dashboard) | Visible submenu links | Explicitly unavailable routes | Linked workspace routes |')
report.push('|---|---:|---:|---:|---:|')
const roleSections=new Map()
for(const [role,label] of roles){
 const sections=roleNavigationSections(role)
 const groups=sections.flatMap(section=>section.groups)
 const items=groups.flatMap(group=>(group.sourceItems??[]).map(item=>({group,item})))
 const stats={groups:groups.length,destinations:items.length,unavailable:0,linked:0,workspace:0}
 for(const {item} of items){
  const route=getNavigationRoute(item.groupKey,item.sourceLabel,role)
  if(route.startsWith('unavailable:'))stats.unavailable++
  else if(route.startsWith('institutional:'))stats.linked++
  else stats.workspace++
  records.push({role,roleLabel:label,groupLabel:navigationSectionDefinitions.find(d=>d.key===item.groupKey)?.label??item.category,item,route})
 }
 roleSections.set(role,{label,groups,stats})
 totals.roles++
 totals.groups=Math.max(totals.groups,stats.groups)
 totals.destinations+=stats.destinations
 totals.unavailable+=stats.unavailable
 totals.linked+=stats.linked
 totals.workspace+=stats.workspace
 report.push(`| ${label} | ${stats.groups} | ${stats.destinations} | ${stats.unavailable} | ${stats.linked} |`)
}
report.push('')
report.push(`**Role-visible submenu links:** ${totals.destinations} across seven role menus. **Explicitly unavailable:** ${totals.unavailable}. **Linked workspace routes requiring operational acceptance:** ${totals.linked}.`)
report.push('')
for(const [role,label] of roles){
 const {groups,stats}=roleSections.get(role)
 report.push(`## ${label} (${role})`)
 report.push('')
 report.push(`**${stats.groups} functional parent groups · ${stats.destinations} submenu links**`)
 report.push('')
 for(const group of groups){
  report.push(`### ${group.label}`)
  report.push('')
  if(group.key==='dashboard'){
   report.push('Direct role-specific dashboard landing page.')
   report.push('')
   continue
  }
  const sources=group.sourceItems??[]
  const categories=[...new Set(sources.map(item=>item.category))]
  for(const category of categories){
   report.push(`**${category}**`)
   report.push('')
   for(const item of sources.filter(source=>source.category===category)){
    const route=getNavigationRoute(item.groupKey,item.sourceLabel,role)
    const state=route.startsWith('unavailable:')?' — **Unavailable**':route.startsWith('institutional:')?' — linked workspace; acceptance pending':' — route mapped; end-to-end acceptance pending'
    report.push(`- ${escapeCell(item.label)} (${item.groupKey}:${item.itemKey}) — \`${escapeCell(route)}\`${state}`)
   }
   report.push('')
  }
 }
}
report.push('## Release acceptance requirements')
report.push('')
report.push('- Test each displayed link in a signed-in browser using the matching role.')
report.push('- Verify the database action permissions and tenant/guardian scope for every page; menu visibility is not an authorization control.')
report.push('- Test each relevant create, edit, archive, delete, approve, reject, publish, cancel and restore lifecycle with controlled test data.')
report.push('- Keep any unavailable route visibly marked and do not describe it as connected until a real workflow has passed its test.')
report.push('- Keep Google, Zoom, WhatsApp and Canva marked not connected until server-side credentials, OAuth/webhook verification and a successful delivery test exist.')
report.push('')

const output=path.join(root,'docs/PHASE_1_FUNCTIONAL_ROLE_MENU_AUDIT.md')
fs.writeFileSync(output,report.join('\n'),'utf8')
console.log(`Generated ${path.relative(root,output)}: ${totals.roles} roles, ${totals.groups} max functional parents, ${totals.destinations} role-visible submenu links, ${totals.unavailable} unavailable, ${totals.linked} linked workspace routes pending acceptance.`)
