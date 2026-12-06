import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const migration = fs.readFileSync(path.join(root, 'supabase/migrations/20261203195944_restrict_anonymous_attendance_register_rpc_execution.sql'), 'utf8').toLowerCase().replace(/\\s+/g, ' ')

const functions = [
  ['save_employee_attendance_register', 'uuid,date,text,uuid,uuid,jsonb'],
  ['save_student_attendance_register', 'uuid,date,text,text,uuid,text,jsonb,time without time zone'],
]

for (const [name, signature] of functions) {
  const revoke = `revoke all on function public.${name}(${signature}) from public, anon;`
  const grantStart = migration.indexOf(`grant execute on function public.${name}(${signature})`)
  assert.ok(migration.includes(revoke), `${name} must revoke PUBLIC and anon execution`)
  assert.ok(grantStart >= 0, `${name} must retain a signed-in execution grant`)
  assert.ok(migration.slice(grantStart, grantStart + 220).includes('to authenticated, service_role;'),
    `${name} must remain callable only through authenticated/service roles`)
}

console.log('PASS: student and employee attendance register RPCs revoke anonymous execution and retain authenticated access')
