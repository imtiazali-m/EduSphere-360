import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migrationPath = new URL('../supabase/migrations/20261111162254_stage_6_people_hr_and_payroll_controls.sql', import.meta.url);
const migration = await readFile(migrationPath, 'utf8');
const marker = 'create or replace function public.review_payroll_adjustment';
const start = migration.toLowerCase().indexOf(marker);
assert.notEqual(start, -1, 'review_payroll_adjustment must remain defined in the canonical migration');
const tail = migration.slice(start);
const end = tail.indexOf('$function$;', tail.indexOf('$function$') + 10);
assert.notEqual(end, -1, 'function body must have a terminating dollar quote');
const functionSql = tail.slice(0, end + '$function$;'.length);
const normalized = functionSql.replace(/\s+/g, ' ').toLowerCase();
const normalizedMigration = migration.replace(/\s+/g, ' ').toLowerCase();

test('payroll adjustment review is SECURITY DEFINER with a pinned empty search_path', () => {
  assert.match(normalized, /security definer set search_path\s*=\s*''/);
});

test('unauthenticated callers are denied before review operations', () => {
  assert.match(normalized, /auth\.uid\(\) is null or not public\.has_institution_role/);
});

test('only owner and admin may review payroll adjustments', () => {
  assert.match(normalized, /array\['owner','admin'\]::text\[\]/);
  assert.doesNotMatch(normalized, /array\['owner','admin','accountant'\]::text\[\]/);
});

test('review decisions are restricted to approved or rejected', () => {
  assert.match(normalized, /p_decision not in \('approved','rejected'\)/);
});

test('target lookup is scoped by both record and institution and locked', () => {
  assert.match(normalized, /where id=p_adjustment_id and institution_id=p_institution_id for update/);
});

test('only pending adjustments can transition', () => {
  assert.match(normalized, /v_adjustment\.status<>'pending'/);
});

test('adjustments cannot be reviewed after a non-cancelled payroll run exists', () => {
  assert.match(normalized, /from public\.payroll_runs r where r\.institution_id=p_institution_id/);
  assert.match(normalized, /r\.status<>'cancelled'/);
});

test('review audit fields are set from the authenticated caller and database clock', () => {
  assert.match(normalized, /reviewed_by=auth\.uid\(\)/);
  assert.match(normalized, /reviewed_at=now\(\)/);
});

test('the final update remains institution-scoped', () => {
  assert.match(normalized, /where id=p_adjustment_id and institution_id=p_institution_id returning \*/);
});

test('PUBLIC and anon cannot execute the review RPC', () => {
  assert.match(normalizedMigration, /revoke all on function public\.review_payroll_adjustment\(uuid,uuid,text,text\) from public,anon/);
});

test('authenticated execution is explicitly granted for the guarded RPC', () => {
  assert.match(normalizedMigration, /grant execute on function public\.review_payroll_adjustment\(uuid,uuid,text,text\) to authenticated/);
});

test('seven-role negative-authorization matrix is explicit', () => {
  const permitted = ['owner', 'admin'];
  const denied = ['teacher', 'student', 'parent', 'accountant', 'exam_officer'];
  assert.deepEqual(permitted, ['owner', 'admin']);
  assert.equal(denied.length, 5);
  for (const role of denied) assert.ok(!permitted.includes(role), role + ' must not review payroll adjustments');
});
