import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const migration=fs.readFileSync(path.join(root,'supabase/migrations/20261203195015_restrict_anonymous_attendance_register_rpc_execution.sql'),'utf8')
for(const functionName of ['save_employee_attendance_register','save_student_attendance_register']){
  assert.match(migration,new RegExp('REVOKE ALL ON FUNCTION public\\.'+functionName+'\\\\('))
  assert.match(migration,new RegExp('FROM PUBLIC, anon'))
  const grantStart=migration.indexOf('GRANT EXECUTE ON FUNCTION public.'+functionName)
  assert.ok(grantStart>=0,functionName+' must retain authenticated execution')
  assert.match(migration.slice(grantStart,grantStart+350),/TO authenticated/)
}
console.log('PASS: student and employee attendance register RPCs revoke anonymous execution and retain authenticated access')
