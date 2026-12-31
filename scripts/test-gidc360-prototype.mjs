import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH ?? 'playwright')
const host = '127.0.0.1'
const port = Number(process.env.GIDC_PROTOTYPE_PORT ?? 4181)
const baseUrl = 'http://' + host + ':' + port
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const server = spawn(npmCommand, ['run', 'preview', '--', '--host', host, '--port', String(port), '--strictPort'], {
  stdio: 'ignore',
  shell: process.platform === 'win32',
})
let browser

async function waitForServer() {
  const deadline = Date.now() + 30_000
  let lastError
  while (Date.now() < deadline) {
    try {
      const response = await fetch(baseUrl)
      if (response.ok) return
      lastError = new Error('Preview returned HTTP ' + response.status)
    } catch (error) { lastError = error }
    await new Promise(resolve => setTimeout(resolve, 300))
  }
  throw new Error('Prototype preview did not start: ' + String(lastError))
}

async function assertNoHorizontalOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }))
  assert.ok(
    dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1,
    label + ': horizontal overflow (viewport=' + dimensions.viewport + ', document=' + dimensions.document + ', body=' + dimensions.body + ')',
  )
}

async function inspectDesktop() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 980 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    const response = await page.goto(baseUrl + '/#/prototype', { waitUntil: 'domcontentloaded' })
    assert.equal(response?.status(), 200, 'Prototype route must load')
    await page.locator('.gidc-prototype').waitFor({ state: 'visible' })
    await page.getByText('DESIGN PREVIEW', { exact: true }).waitFor({ state: 'visible' })
    assert.match(await page.locator('.gp-hero h2').innerText(), /One campus/i)
    assert.equal(await page.locator('.gp-area-card').count(), 14, 'Owner preview must show the 14 functional areas')
    assert.equal(await page.locator('.gp-overview-metrics > div').nth(2).locator('strong').innerText(), '—', 'Prototype must not invent live record counts')
    assert.equal(await page.locator('.gp-overview-metrics > div').nth(3).locator('strong').innerText(), 'Off', 'Prototype must be disconnected from production writes')

    const roleSelect = page.getByLabel('Preview role')
    for (const role of ['admin','teacher','student','parent','accountant','exam_officer','owner']) {
      await roleSelect.selectOption(role)
      await page.locator('.gp-overview').waitFor({ state: 'visible' })
      assert.ok((await page.locator('.gp-area-card').count()) > 0, 'Role ' + role + ' must have its filtered workspaces')
      assert.equal(await page.locator('.gp-overview-metrics > div').nth(2).locator('strong').innerText(), '—')
    }

    await roleSelect.selectOption('owner')
    const search = page.getByLabel('Search pages and workspaces')
    await search.fill('Payment Collection')
    const searchResult = page.locator('.gp-search-results').getByRole('button', { name: /^Payment Collection/ })
    await searchResult.waitFor({ state: 'visible' })
    await searchResult.click()
    await page.locator('.gp-page-heading h1').waitFor({ state: 'visible' })
    assert.match(await page.locator('.gp-page-heading h1').innerText(), /Payment Collection/i)
    await page.locator('.gp-workbench-heading').waitFor({ state: 'visible' })
    await page.locator('.gp-field-preview').waitFor({ state: 'visible' })
    assert.ok(await page.locator('.gp-field').count() >= 5, 'Payment workspace must show its task-specific form field definitions')
    const statValues = await page.locator('.gp-workbench-statrow strong').allInnerTexts()
    assert.deepEqual(statValues, ['—','—','—'], 'Operational prototype must not fabricate financial values')
    assert.equal(await page.getByRole('button', { name: 'Save record' }).isDisabled(), true, 'Prototype must not write records')
    await assertNoHorizontalOverflow(page, 'Desktop prototype')
    assert.deepEqual(errors, [], 'Desktop browser errors: ' + errors.join('; '))
    console.log('PASS desktop: 14 areas, seven role views, real finance fields, no fabricated data or writes')
  } finally {
    await context.close()
  }
}

async function inspectMobile() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    const response = await page.goto(baseUrl + '/#/prototype', { waitUntil: 'domcontentloaded' })
    assert.equal(response?.status(), 200)
    await page.locator('.gidc-prototype').waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await page.locator('.gidc-prototype.mobile-open .gp-sidebar').waitFor({ state: 'visible' })
    await page.locator('.gp-nav').getByRole('button', { name: /Finance & Payments/ }).click()
    await page.locator('.gp-submenu-grid').waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Mobile prototype')
    await page.getByLabel('Search pages and workspaces').fill('Payment Collection')
    await page.locator('.gp-search-results').getByRole('button', { name: /^Payment Collection/ }).click()
    await page.locator('.gp-page-heading h1').waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page, 'Mobile finance workspace')
    assert.deepEqual(errors, [], 'Mobile browser errors: ' + errors.join('; '))
    console.log('PASS mobile: navigation drawer, finance workspace, search and overflow')
  } finally {
    await context.close()
  }
}

try {
  await waitForServer()
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH ?? (process.platform === 'linux' ? '/usr/bin/google-chrome' : undefined),
    args: ['--no-sandbox'],
  })
  await inspectDesktop()
  await inspectMobile()
  console.log('GIDC 360 integrated prototype checks passed.')
} finally {
  if (browser) await browser.close()
  server.kill('SIGTERM')
}
