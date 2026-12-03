import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'

const home = readFileSync('src/components/CollegeHomePage.tsx', 'utf8')
const manager = readFileSync('src/components/CollegeWebsiteManager.tsx', 'utf8')
const pageStyles = readFileSync('src/styles/college-home-page.css', 'utf8')
const managerStyles = readFileSync('src/styles/college-website-manager.css', 'utf8')
const saveMigration = readFileSync('supabase/migrations/20261203190705_gidc_website_content_atomic_save.sql', 'utf8')
const versionMigration = readFileSync('supabase/migrations/20261203190304_gidc_website_content_version_history.sql', 'utf8')
const unpublishMigration = readFileSync('supabase/migrations/20261203191205_gidc_website_content_unpublish_action.sql', 'utf8')

const routes = [
  'home', 'about', 'academics', 'admissions', 'principal', 'faculty', 'departments',
  'campus', 'facilities', 'student-life', 'events', 'content', 'gallery', 'emagazine',
  'contact', 'student-registration', 'portal-login', 'privacy',
]

test('every registered GIDC public page has a dedicated renderer', () => {
  for (const route of routes) {
    assert.ok(home.includes("id: '" + route + "'"), 'missing route registration: ' + route)
    assert.ok(home.includes("page === '" + route + "'"), 'missing page renderer: ' + route)
  }
})

test('admissions and student registration send applicants to the official SECCAP portal', () => {
  assert.ok(home.includes('https://seccap.dgcs.gos.pk/'))
  assert.match(home, /Admission dates, eligibility, required documents/)
  assert.match(home, /does not collect a self-registration form/)
})

test('public portal entry points use the existing role-aware login route', () => {
  for (const role of ['student', 'parent', 'teacher', 'accountant', 'exam_officer', 'admin']) {
    assert.ok(home.includes("role: '" + role + "' as AppRole"), 'missing role route: ' + role)
  }
  assert.match(home, /navigate\('login', item\.role\)/)
})

test('hero resolves to the approved college entrance image rather than an unrelated generated image', () => {
  assert.match(home, /gidc-college-entrance-and-assembly/)
  assert.match(home, /Approved photograph of the Government Islamia Degree College Badin entrance/)
  assert.doesNotMatch(home, /placehold\.co|unsplash\.com/)
})

test('public information fetches have a finite timeout, cancellation and retry action', () => {
  assert.match(home, /new AbortController\(\)/)
  assert.match(home, /setTimeout\(\(\) => controller\.abort\(\), 15000\)/)
  assert.equal((home.match(/abortSignal\(controller\.signal\)/g) ?? []).length, 3)
  assert.match(home, /did not respond within 15 seconds/)
  assert.match(home, /onClick=\{\(\) => setLoadAttempt/)
})

test('public route metadata and reduced-motion preferences are provided', () => {
  assert.match(home, /document\.title = page === 'home'/)
  assert.match(home, /meta\[name="description"\]/)
  assert.match(pageStyles, /prefers-reduced-motion:\s*reduce/)
  assert.match(pageStyles, /gidc-public-nav-dropdown/)
})

test('website editor uses an authenticated atomic persistence operation', () => {
  assert.match(manager, /supabase\.rpc\('persist_gidc_website_content'/)
  assert.match(saveMigration, /security definer/i)
  assert.match(saveMigration, /has_institution_role\(p_institution_id, array\['owner','admin'\]/)
  assert.match(saveMigration, /pg_advisory_xact_lock/)
  assert.match(saveMigration, /if p_make_public then/)
})

test('saving a private draft does not update the public institution settings row', () => {
  assert.match(saveMigration, /insert into public\.website_content_versions/)
  assert.match(saveMigration, /if p_make_public then[\s\S]*?update public\.institution_settings/)
  assert.match(manager, /Save draft privately/)
  assert.match(manager, /The current public website remains unchanged/)
  assert.match(manager, /function unpublishWebsite/)
  assert.match(manager, /persistWebsiteContent\(content, false, 'unpublish'\)/)
  assert.match(unpublishMigration, /unpublish/)

})

test('version history supports version comparison and confirmed restoration', () => {
  assert.match(versionMigration, /create table if not exists public\.website_content_versions/)
  assert.match(versionMigration, /enable row level security/i)
  assert.match(manager, /Website version history/)
  assert.match(manager, /Restore & publish/)
  assert.match(manager, /window\.confirm\(/)
  assert.match(managerStyles, /cwm-version-card/)
})

test('public photo and PDF upload surfaces remain available in the website editor', () => {
  assert.match(manager, /gidc-public-media/)
  assert.match(manager, /handleMagazinePdfUpload/)
  assert.match(manager, /handleBulkPhotoUpload/)
  assert.match(manager, /Replace poster image/)
})
