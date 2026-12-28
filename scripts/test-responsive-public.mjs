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
const server = spawn(npmCommand, ['run','preview','--','--host',host,'--port',String(port),'--strictPort'], {
  stdio:'ignore', shell:process.platform==='win32',
})
let browser

async function waitForPreview() {
  const deadline=Date.now()+30_000
  let lastError
  while(Date.now()<deadline){
    try{
      const response=await fetch(baseUrl)
      if(response.ok)return
      lastError=new Error(`Preview returned HTTP ${response.status}`)
    }catch(error){lastError=error}
    await new Promise(resolve=>setTimeout(resolve,300))
  }
  throw new Error(`Vite preview did not become ready: ${String(lastError)}`)
}

async function assertNoHorizontalOverflow(page,label) {
  const size=await page.evaluate(()=>({
    viewport:document.documentElement.clientWidth,
    document:document.documentElement.scrollWidth,
    body:document.body.scrollWidth,
  }))
  assert.ok(
    size.document<=size.viewport+1 && size.body<=size.viewport+1,
    `${label}: horizontal overflow (viewport=${size.viewport}, document=${size.document}, body=${size.body})`,
  )
}

const publicPages = [
  ['home','Government Islamia Degree College Badin'],
  ['about','About the college'],
  ['academics','Academics'],
  ['principal','Principal'],
  ['faculty','Faculty directory'],
  ['departments','Departments'],
  ['campus','Campus & facilities'],
  ['student-life','Student life'],
  ['events','Events & achievements'],
  ['content','News & announcements'],
  ['gallery','College gallery'],
  ['emagazine','E-magazine'],
  ['contact','Contact & location'],
]

async function inspectViewport({name,width,height}) {
  const context=await browser.newContext({
    viewport:{width,height},
    deviceScaleFactor:1,
    isMobile:width<=430,
    hasTouch:width<=768,
  })
  const page=await context.newPage()
  const pageErrors=[]
  page.on('pageerror',error=>pageErrors.push(error.message))
  try {
    const response=await page.goto(`${baseUrl}/#/`,{waitUntil:'domcontentloaded'})
    assert.equal(response?.status(),200,`${name}: public homepage did not return HTTP 200`)
    await page.locator('.gidc-public-site').waitFor({state:'visible'})
    await page.locator('.gidc-public-hero h1').waitFor({state:'visible'})

    const brand=(await page.locator('.gidc-public-brand').innerText()).replace(/\s+/g,' ').trim()
    assert.match(brand,/Government Islamia.*Degree College Badin/i,`${name}: college identity is missing`)
    assert.equal(
      await page.locator('.gidc-public-brand img').getAttribute('src'),
      '/gidc-badin-official-logo.svg',
      `${name}: official college crest is missing from the header`,
    )
    const headline=(await page.locator('.gidc-public-hero h1').innerText()).replace(/\s+/g,' ').trim()
    assert.match(headline,/Government Islamia Degree College Badin/i,`${name}: homepage heading is missing`)

    for(const [id] of publicPages) {
      assert.equal(
        await page.locator(`.gidc-public-nav a[href="#/public/${id}"]`).count(),
        1,
        `${name}: navigation link for ${id} is missing`,
      )
    }
    assert.equal(await page.locator('.gidc-public-footer-links a').count(),publicPages.length,
      `${name}: footer does not include all dedicated public pages`)
    await assertNoHorizontalOverflow(page,`${name} homepage`)
    await mkdir(artifactDir,{recursive:true})
    await page.screenshot({path:`${artifactDir}/${name}-college-home.png`,fullPage:true,animations:'disabled'})

    if(width>1180) {
      const desktopNavigation=page.locator('.gidc-public-nav')
      await desktopNavigation.waitFor({state:'visible'})
      assert.equal(await desktopNavigation.evaluate(element=>getComputedStyle(element).flexDirection),'row',
        `${name} desktop primary navigation is not displayed horizontally`)
      assert.equal(await page.locator('.gidc-public-menu-toggle').isVisible(),false,
        `${name} desktop layout should not show the compact menu toggle`)
      await desktopNavigation.getByRole('button',{name:/Campus life/}).click()
      await desktopNavigation.locator('a[href="#/public/events"]').click()
      await page.waitForFunction(()=>location.hash==='#/public/events')
      await assertNoHorizontalOverflow(page,`${name} desktop navigation`)
    } else {
      const menu=page.locator('.gidc-public-menu-toggle')
      await menu.waitFor({state:'visible'})
      await menu.click()
      const verticalMenu=page.locator('.gidc-public-nav.is-open')
      await verticalMenu.waitFor({state:'visible'})
      assert.equal(await verticalMenu.evaluate(element=>getComputedStyle(element).flexDirection),'column',
        `${name} compact public navigation is not displayed vertically`)
      await verticalMenu.getByRole('button',{name:/Campus life/}).click()
      await verticalMenu.locator('a[href="#/public/events"]').click()
      await page.waitForFunction(()=>location.hash==='#/public/events')
      await assertNoHorizontalOverflow(page,`${name} compact navigation`)
    }

    for(const [id,expectedTitle] of publicPages.filter(([id])=>id!=='home')) {
      await page.goto(`${baseUrl}/#/public/${id}`,{waitUntil:'domcontentloaded'})
      await page.locator('.gidc-public-site').waitFor({state:'visible'})
      await page.locator('.gidc-public-page').waitFor({state:'visible'})
      const title=(await page.locator('.gidc-public-page-hero h1').innerText()).replace(/\s+/g,' ').trim()
      assert.equal(title,expectedTitle,`${name}: incorrect heading on /public/${id}`)
      await assertNoHorizontalOverflow(page,`${name} /public/${id}`)
      if(id==='events') {
        assert.ok(await page.locator('.gidc-photo-card').count()>=1,
          `${name}: the approved student-guidance photograph is not included in the Events page`)
        const guidancePhotoCard=page.locator('.gidc-photo-card').filter({hasText:'Student guidance session'})
        assert.equal(await guidancePhotoCard.count(),1,
          `${name}: the Student Guidance Session photo is not assigned to Events`)
        assert.equal(await guidancePhotoCard.locator('img').count(),1,
          `${name}: the Student Guidance Session card does not display its photograph`)
      }
      await page.screenshot({path:`${artifactDir}/${name}-${id}.png`,fullPage:true,animations:'disabled'})
    }

    const imageResponse=await page.request.get(`${baseUrl}/gidc-badin/events/student-guidance-session-event-05.webp`)
    assert.equal(imageResponse.status(),200,`${name}: the approved Events image asset is unavailable`)
    assert.match(imageResponse.headers()['content-type']??'',/image\/webp/i,`${name}: the Events image asset is not served as WebP`)

    await page.locator('.gidc-public-login').click()
    await page.locator('.gidc-login-page').waitFor({state:'visible'})
    await page.locator('.es-auth-form').first().waitFor({state:'visible'})
    assert.equal(await page.locator('.gidc-login-page .gidc-login-avatar img').getAttribute('src'),'/gidc-badin-official-logo.svg',
      `${name} centred login form does not use the official GIDC crest`)
    assert.equal(await page.locator('.gidc-login-page .gidc-login-avatar img').count(),1,
      `${name} login form does not display one official GIDC crest`)
    assert.equal(await page.locator('.gidc-login-page .es-account-type button').count(),0,
      `${name} login still exposes a role selector`)
    assert.equal(await page.locator('.gidc-login-page .es-auth-visual').count(),0,
      `${name} login still renders the right-side image panel`)
    assert.equal(await page.locator('.gidc-login-page .es-auth-form-wrap').count(),1,
      `${name} login does not use one centred form composition`)
    await page.getByRole('button',{name:'Student / Parent registration'}).waitFor({state:'visible'})
    await assertNoHorizontalOverflow(page,`${name} centred login`)

    const rolePaths=['owner','admin','teacher','accountant','exam_officer','student','parent']
    for(const role of rolePaths) {
      await page.goto(`${baseUrl}/#/login/${role}`,{waitUntil:'domcontentloaded'})
      await page.locator('.es-auth-page').waitFor({state:'visible'})
      await page.locator('.es-auth-form').first().waitFor({state:'visible'})
      assert.equal(await page.locator('.es-account-type button').count(),0,
        `${name}: ${role} route exposed a selectable account category`)
      assert.equal(await page.locator('.es-auth-visual').count(),0,
        `${name}: ${role} route rendered an image panel`)
      await assertNoHorizontalOverflow(page,`${name} ${role} route`)
      if(width<=430 && role==='student') {
        await page.screenshot({path:`${artifactDir}/${name}-student-login.png`,fullPage:true,animations:'disabled'})
      }
    }

    await page.goto(`${baseUrl}/#/login`,{waitUntil:'domcontentloaded'})
    await page.locator('.es-auth-page').waitFor({state:'visible'})
    await page.getByRole('heading', { name: 'Welcome back', exact: true }).waitFor({state:'visible'})
    await page.getByRole('button',{name:'Forgot your password?'}).click()
    await page.getByRole('heading',{name:'Reset your password'}).waitFor({state:'visible'})
    await page.getByRole('button',{name:'Send password-reset link'}).waitFor({state:'visible'})
    await assertNoHorizontalOverflow(page,`${name} password-reset screen`)

    assert.deepEqual(pageErrors,[],`${name}: uncaught browser errors: ${pageErrors.join('; ')}`)
    console.log(`PASS ${name} (${width}x${height}): 13 public pages, Events image, mobile navigation, membership-based login and responsive overflow`)
  } finally {
    await context.close()
  }
}

try {
  await waitForPreview()
  browser=await chromium.launch({
    headless:true,
    executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH??(process.platform==='linux'?'/usr/bin/google-chrome':undefined),
    args:['--no-sandbox'],
  })
  for(const viewport of [
    {name:'desktop',width:1440,height:1000},
    {name:'small-desktop',width:1024,height:900},
    {name:'tablet',width:768,height:1024},
    {name:'mobile',width:390,height:844},
    {name:'small-mobile',width:360,height:800},
  ]) await inspectViewport(viewport)
  console.log('Government Islamia Degree College Badin responsive browser checks passed.')
} finally {
  if(browser)await browser.close()
  server.kill('SIGTERM')
}
