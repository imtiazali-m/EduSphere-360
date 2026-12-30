import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH ?? 'playwright')
const host = '127.0.0.1'
const port = Number(process.env.EDUSPHERE_PREVIEW_PORT ?? 4173)
const baseUrl = `http://${host}:${port}`
const artifactDir = process.env.EDUSPHERE_SCREENSHOT_DIR ?? 'artifacts/responsive-public'
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const server = spawn(npmCommand, ['run', 'preview', '--', '--host', host, '--port', String(port), '--strictPort'], {
  stdio: 'ignore', shell: process.platform === 'win32',
})
let browser

async function waitForPreview() {
  const deadline = Date.now() + 30_000
  let lastError
  while (Date.now() < deadline) {
    try {
      const response = await fetch(baseUrl)
      if (response.ok) return
      lastError = new Error(`Preview returned HTTP ${response.status}`)
    } catch (error) { lastError = error }
    await new Promise(resolve => setTimeout(resolve, 300))
  }
  throw new Error(`Vite preview did not become ready: ${String(lastError)}`)
}

async function noOverflow(frame, label) {
  const size = await frame.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }))
  assert.ok(size.document <= size.viewport + 1 && size.body <= size.viewport + 1,
    `${label}: horizontal overflow (viewport=${size.viewport}, document=${size.document}, body=${size.body})`)
}

async function publicFrame(page) {
  await page.locator('iframe.gidc-public-design-frame').waitFor({ state: 'visible' })
  await page.waitForFunction(() => Array.from(document.querySelectorAll('iframe')).some(frame =>
    frame.title === 'Government Islamia Degree College Badin public website' &&
    frame.contentDocument?.querySelector('#app .hero h1')))
  const frame = page.frames().find(item => item.url().includes('/gidc-public-design.html'))
  assert.ok(frame, 'Approved public HTML did not load.')
  return frame
}

const pages = [
  ['home', /Government Islamia Degree College Badin/i],
  ['about', /About the college/i],
  ['academics', /Academic information/i],
  ['principal', /Principal/i],
  ['faculty', /Faculty directory/i],
  ['departments', /Departments/i],
  ['campus', /Campus and facilities/i],
  ['student-entry', /Student entry point/i],
  ['student-life', /Student life/i],
  ['events', /Events and activities/i],
  ['gallery', /Photo gallery/i],
  ['notices', /News and announcements/i],
  ['publications', /E-magazine and publications/i],
  ['admissions', /Admissions/i],
  ['contact', /Contact and feedback/i],
]

async function inspect({ name, width, height }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: width <= 430, hasTouch: width <= 768 })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    const response = await page.goto(`${baseUrl}/#/`, { waitUntil: 'domcontentloaded' })
    assert.equal(response?.status(), 200, `${name}: application entry did not load`)
    const frame = await publicFrame(page)
    await frame.locator('.site-header').waitFor({ state: 'visible' })
    await frame.locator('#app .hero h1').waitFor({ state: 'visible' })
    assert.match(await frame.locator('.brand').getAttribute('aria-label'), /Government Islamia Degree College Badin/i)
    if (width <= 1180) {
      const entryActions = frame.locator('.mobile-entry-actions')
      await entryActions.waitFor({ state: 'visible' })
      assert.equal(await entryActions.locator('a[href="#/register"]:visible').count(), 1, `${name}: mobile Student Registration CTA is not visible`)
      assert.equal(await entryActions.locator('a[href="#/login"]:visible').count(), 1, `${name}: mobile Portal Access CTA is not visible`)
    } else {
      assert.equal(await frame.locator('.nav-actions .register-link:visible').count(), 1, `${name}: desktop Student Registration CTA is not visible`)
      assert.equal(await frame.locator('.nav-actions .portal-button:visible').count(), 1, `${name}: desktop Portal Access CTA is not visible`)
    }
    await noOverflow(frame, `${name} home`)
    await mkdir(artifactDir, { recursive: true })
    await page.screenshot({ path: `${artifactDir}/${name}-home.png`, fullPage: true, animations: 'disabled' })

    const mobileToggle = frame.locator('#menuToggle')
    if (await mobileToggle.isVisible()) {
      await mobileToggle.click()
      await frame.locator('#mainNav.mobile-open').waitFor({ state: 'visible' })
      await frame.locator('#mainNav').getByRole('button', { name: /Campus life/ }).click()
      await frame.locator('#mainNav a[href="#/events"]').click()
    } else {
      await frame.locator('#mainNav').getByRole('button', { name: /Campus life/ }).click()
      await frame.locator('#mainNav a[href="#/events"]').click()
    }
    await frame.waitForFunction(() => location.hash === '#/events')
    for (const [route, headingPattern] of pages) {
      await frame.evaluate(routeName => { location.hash = '#/' + routeName }, route)
      await frame.waitForFunction(routeName => location.hash === '#/' + routeName, route)
      if (route !== 'home') await frame.locator('#app .page-hero-inner.in-view').waitFor({ state: 'visible' })
      const selector = route === 'home' ? '#app .hero h1' : '#app .page-hero h1'
      const heading = (await frame.locator(selector).innerText()).replace(/\s+/g, ' ').trim()
      assert.match(heading, headingPattern, `${name}: wrong heading for /${route}`)
      await noOverflow(frame, `${name} /${route}`)
      if (route === 'about' || route === 'publications') {
        assert.equal(await frame.locator('.site-footer:visible').count(), 0, `${name}: footer should be hidden on /${route}`)
      }
      await page.screenshot({ path: `${artifactDir}/${name}-${route}.png`, fullPage: true, animations: 'disabled' })
    }

    const portalLink = frame.locator('a.portal-button')
    if (await portalLink.isVisible()) await portalLink.click()
    else await frame.locator('a[href="#/login"]').last().evaluate(element => element.click())
    await page.waitForFunction(() => location.hash === '#/login')
    await page.locator('.es-auth-page').waitFor({ state: 'visible' })
    await page.getByRole('heading', { name: 'Welcome back', exact: true }).waitFor({ state: 'visible' })
    await page.locator('.es-auth-form').first().waitFor({ state: 'visible' })
    assert.equal(await page.locator('.es-auth-visual:visible').count(), 0, `${name}: obsolete right-side login panel remains`)
    await noOverflow(page.mainFrame(), `${name} login`)

    const roleCases = [
      ['owner', 'Management'], ['admin', 'Management'], ['teacher', 'Faculty / Staff'],
      ['accountant', 'Faculty / Staff'], ['exam_officer', 'Faculty / Staff'],
      ['student', 'Student'], ['parent', 'Parent'],
    ]
    for (const [role, category] of roleCases) {
      await page.goto(`${baseUrl}/#/login/${role}`, { waitUntil: 'domcontentloaded' })
      await page.locator('.es-auth-page').waitFor({ state: 'visible' })
      const selected = page.locator('.es-account-type button[aria-pressed="true"] b')
      await page.waitForFunction(expected => document.querySelector('.es-account-type button[aria-pressed="true"] b')?.textContent?.trim() === expected, category)
      assert.equal((await selected.innerText()).trim(), category, `${name}: wrong account category for ${role}`)
      await noOverflow(page.mainFrame(), `${name} ${role} login`)
    }

    await page.goto(`${baseUrl}/#/`, { waitUntil: 'domcontentloaded' })
    const registerFrame = await publicFrame(page)
    const headerRegistrationLink = registerFrame.locator('.register-link')
    if (await headerRegistrationLink.isVisible()) await headerRegistrationLink.click()
    else await registerFrame.locator('a[href="#/register"]').last().evaluate(element => element.click())
    await page.waitForFunction(() => location.hash === '#/admission-application')
    await page.locator('.gidc-application-form').waitFor({ state: 'visible' })
    for (const field of ['applicationReference', 'studentName', 'dateOfBirth', 'guardianPhone', 'studentEmail', 'declaration']) {
      assert.equal(await page.locator(`[name="${field}"]`).count(), 1, `${name}: missing functional application field ${field}`)
    }
    assert.equal(await page.getByText(/Interface preview only/i).count(), 0, `${name}: preview-only admission form remains`)
    await noOverflow(page.mainFrame(), `${name} admission application`)
    assert.deepEqual(errors, [], `${name}: browser errors: ${errors.join('; ')}`)
    console.log(`PASS ${name} (${width}x${height}): public pages, navigation, role login and connected admission form`)
  } finally {
    await context.close()
  }
}

try {
  await waitForPreview()
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH ?? (process.platform === 'linux' ? '/usr/bin/google-chrome' : undefined),
    args: ['--no-sandbox'],
  })
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'small-desktop', width: 1024, height: 900 },
    { name: 'mobile-desktop-site', width: 980, height: 900 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 390, height: 844 },
    { name: 'small-mobile', width: 360, height: 800 },
  ]) await inspect(viewport)
  console.log('Government Islamia Degree College Badin responsive checks passed.')
} finally {
  if (browser) await browser.close()
  server.kill('SIGTERM')
}
