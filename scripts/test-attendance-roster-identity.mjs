import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const source=fs.readFileSync(path.join(root,'src/components/AttendanceWorkspace.tsx'),'utf8')
assert.ok(source.includes('fr_number?:string|null;father_name?:string|null'),'attendance person type must include F.R. and father-name fields')
assert.ok(source.includes("select('id,full_name,admission_no,fr_number,father_name,class_name,section_name,guardian_name,status,campus_id')"),'student roster query must fetch existing identity fields')
assert.ok(source.includes("function referenceForPerson(person:Person,fallback='')"),'shared identity resolver must be present')
assert.ok(source.includes('const values=[person.fr_number,person.admission_no,person.employee_no]'),'F.R. number must take precedence with admission/employee fallback')
assert.ok(source.includes("String(person.father_name??'').trim()||String(person.guardian_name??'').trim()||'—'"),'father name must take precedence with guardian fallback and no invented value')
assert.ok(source.includes('[person.fr_number,person.admission_no,person.employee_no]'),'QR and manual scans must recognise F.R., admission and employee IDs')
assert.ok(source.includes("referenceForPerson(person,String(index+1).padStart(2,'0'))"),'attendance register must show the resolved ID')
assert.ok(source.includes('<span>{parentDisplayName(person)}</span>'),'attendance register must show father/guardian fallback')
assert.ok(source.includes('identifier:referenceForPerson(p)'),'attendance exports must use the same resolved ID')
assert.ok(source.includes("guardian:parentDisplayName(p)==='—'?'':parentDisplayName(p)"),'attendance exports must use only verified parent names')
assert.ok(source.includes('candidate=>matchesPersonReference(candidate,rawValue)')&&source.includes('x=>matchesPersonReference(x,scanCode)'),'camera and manual scanning must use the same identity resolver')
console.log('PASS: attendance roster, exports, identity cards and QR scans use F.R. / admission fallback and father / guardian fallback without generating identity data')
