import { useCallback, useEffect, useRef } from 'react'
import '../styles/gidc-approved-interface.css'
import { CollegeHomePage, type PublicContentSnapshot } from './CollegeHomePage'

const APP_ROUTES: Record<string, string> = {
  login: '#/login',
  register: '#/admission-application',
  reset: '#/login',
  verify: '#/login',
}

const noopNavigate = () => undefined

function safePublicUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value, window.location.origin)
    return url.protocol === 'https:' || url.origin === window.location.origin ? url.href : ''
  } catch {
    return ''
  }
}

function setText(root: Document, selector: string, value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return
  const element = root.querySelector<HTMLElement>(selector)
  if (element) element.textContent = value
}

function makeElement<T extends keyof HTMLElementTagNameMap>(
  root: Document,
  tag: T,
  className: string,
  text?: string,
): HTMLElementTagNameMap[T] {
  const element = root.createElement(tag)
  if (className) element.className = className
  if (text) element.textContent = text
  return element
}

function addCmsSection(root: Document, parent: Element, key: string, className: string) {
  let section = parent.querySelector<HTMLElement>(`[data-cms-section="${key}"]`)
  if (!section) {
    section = makeElement(root, 'section', className)
    section.dataset.cmsSection = key
    parent.append(section)
  }
  section.replaceChildren()
  return section
}

const CMS_DYNAMIC_STYLES = `
.cms-news-grid,.cms-programme-grid,.cms-publication-grid,.cms-faculty-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:18px;margin:20px 0}
.cms-news-card,.cms-faculty-card,.cms-principal-profile,.cms-programme-grid .resource-card,.cms-publication-grid .resource-card{min-width:0;padding:22px;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--white);box-shadow:var(--shadow-sm)}
.cms-news-card h3,.cms-faculty-card h3,.cms-principal-profile h2{color:var(--forest);font-size:19px;line-height:1.3}
.cms-news-card p,.cms-faculty-card p,.cms-principal-profile p{color:var(--muted)}
.cms-faculty-photo,.cms-principal-photo,.cms-news-image,.cms-publication-cover{display:block;width:100%;max-height:260px;object-fit:cover;border-radius:var(--radius-md);margin-bottom:14px}
.cms-faculty-photo,.cms-principal-photo{width:100px;height:100px;border-radius:50%}
.cms-principal-profile .people-panel-header{display:flex;align-items:center;gap:22px}
.cms-muted{font-size:13px;color:var(--muted)}
.cms-department-list{display:grid;gap:24px;margin-top:24px}
.cms-department-group{padding:22px;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--cream-light)}
.cms-department-group>h2,.cms-campus-content h2,.cms-publications h2,.cms-live-notices h2,.cms-programme-section h2{color:var(--forest)}
.cms-campus-content{margin-top:30px;padding:24px;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--cream-light)}
.cms-facility-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 28px;padding-left:22px;color:var(--ink)}
.cms-live-notices,.cms-publications,.cms-programme-section{margin-top:34px}
.cms-contact-details{margin-top:20px;padding:16px;border-radius:var(--radius-md);background:var(--cream-light);color:var(--ink)}
.cms-contact-details p{margin:7px 0}
.cms-contact-details a{color:var(--forest);font-weight:700}
.cms-additional-photos{margin-top:34px}
@media(max-width:640px){.cms-news-card,.cms-faculty-card,.cms-principal-profile{padding:16px}.cms-campus-content{padding:17px}.cms-principal-profile .people-panel-header{align-items:flex-start;flex-direction:column}}
`

function applyCmsContent(root: Document, snapshot: PublicContentSnapshot | null) {
  if (!root.getElementById('gidc-cms-dynamic-styles')) {
    const style = root.createElement('style')
    style.id = 'gidc-cms-dynamic-styles'
    style.textContent = CMS_DYNAMIC_STYLES
    root.head.append(style)
  }
  if (!snapshot || snapshot.loading) return
  const { content, faculty, internalNews, principal } = snapshot
  const route = root.body?.dataset.route || (root.defaultView?.location.hash || '#/home').replace(/^#\//, '').split(/[?#]/)[0]
  const gallery = (content.gallery || []).filter(item => item.published !== false && safePublicUrl(item.imageUrl))
  const news = [
    ...internalNews,
    ...(content.news || []).filter(item => item.published !== false),
  ]
  const magazines = (content.magazines || []).filter(item => item.published !== false && safePublicUrl(item.pdfUrl))

  if (route === 'home') {
    setText(root, '.hero-copy h1', content.heroHeading)
    setText(root, '.hero-intro', content.heroText)
    const heroPhoto = safePublicUrl(content.heroPhotoUrl)
    const heroImage = root.querySelector<HTMLImageElement>('.hero-photo-frame img')
    if (heroPhoto && heroImage) heroImage.src = heroPhoto

    const aboutParagraphs = root.querySelectorAll('.section-white .about-copy p')
    if (content.aboutText && aboutParagraphs[0]) aboutParagraphs[0].textContent = content.aboutText
    if (content.aboutMission && aboutParagraphs[1]) aboutParagraphs[1].textContent = content.aboutMission

    const main = root.querySelector('#app main') || root.querySelector('#app')
    if (main && news.length) {
      const section = addCmsSection(root, main, 'home-news', 'section section-paper')
      const wrap = makeElement(root, 'div', 'wrap')
      const heading = makeElement(root, 'div', 'section-heading')
      const headingCopy = makeElement(root, 'div', '')
      headingCopy.append(makeElement(root, 'p', 'eyebrow', 'COLLEGE CMS'))
      headingCopy.append(makeElement(root, 'h2', '', 'Latest college notices'))
      heading.append(headingCopy)
      heading.append(makeElement(root, 'p', '', 'Announcements published through the college website manager.'))
      wrap.append(heading)
      const grid = makeElement(root, 'div', 'cms-news-grid')
      news.slice(0, 3).forEach(item => grid.append(createNewsCard(root, item)))
      wrap.append(grid)
      section.append(wrap)
    }
    if (main && gallery.length) {
      const section = addCmsSection(root, main, 'home-gallery', 'section section-white')
      const wrap = makeElement(root, 'div', 'wrap')
      const heading = makeElement(root, 'div', 'section-heading')
      heading.append(makeElement(root, 'h2', '', 'Published college photographs'))
      wrap.append(heading)
      const grid = makeElement(root, 'div', 'gallery-grid')
      gallery.slice(0, 3).forEach(item => grid.append(createGalleryCard(root, item)))
      wrap.append(grid)
      section.append(wrap)
    }
  }

  if (route === 'about') {
    const paragraphs = root.querySelectorAll('.about-copy p')
    if (content.aboutText && paragraphs[0]) paragraphs[0].textContent = content.aboutText
    if (content.aboutMission && paragraphs[1]) paragraphs[1].textContent = content.aboutMission
  }

  if (route === 'principal' && principal) {
    const profile = root.querySelector('.profile-grid')
    if (profile) {
      const card = makeElement(root, 'article', 'people-panel cms-principal-profile')
      const header = makeElement(root, 'div', 'people-panel-header')
      if (principal.public_photo_url) {
        const image = makeElement(root, 'img', 'cms-principal-photo')
        const photoUrl = safePublicUrl(principal.public_photo_url)
        if (photoUrl) image.src = photoUrl
        image.alt = principal.full_name
        header.append(image)
      }
      const copy = makeElement(root, 'div', '')
      copy.append(makeElement(root, 'h2', '', principal.full_name))
      copy.append(makeElement(root, 'p', '', principal.public_designation || 'Principal'))
      if (principal.public_qualification) copy.append(makeElement(root, 'p', '', principal.public_qualification))
      header.append(copy)
      card.append(header)
      const message = content.principalMessage || principal.public_bio
      if (message) card.append(makeElement(root, 'p', 'cms-principal-message', message))
      profile.replaceChildren(card)
    }
  }

  if ((route === 'faculty' || route === 'departments') && faculty.length) {
    const wrap = root.querySelector('.page-content .wrap')
    if (wrap) {
      const existingEmpty = wrap.querySelector('.empty-page')
      const grid = makeElement(root, 'div', route === 'departments' ? 'cms-department-list' : 'cms-faculty-grid')
      const groups = new Map<string, typeof faculty>()
      faculty.forEach(person => {
        const department = String(person.department || 'Department not entered').trim()
        groups.set(department, [...(groups.get(department) || []), person])
      })
      const renderPerson = (person: (typeof faculty)[number]) => {
        const card = makeElement(root, 'article', 'people-panel cms-faculty-card')
        if (person.public_photo_url) {
          const image = makeElement(root, 'img', 'cms-faculty-photo')
          const url = safePublicUrl(person.public_photo_url)
          if (url) image.src = url
          image.alt = person.full_name
          card.append(image)
        }
        card.append(makeElement(root, 'h3', '', person.full_name))
        card.append(makeElement(root, 'p', '', person.public_designation || person.subject || 'Faculty member'))
        if (person.public_qualification) card.append(makeElement(root, 'p', 'cms-muted', person.public_qualification))
        if (person.public_bio) card.append(makeElement(root, 'p', '', person.public_bio))
        return card
      }
      if (route === 'faculty') {
        faculty.forEach(person => grid.append(renderPerson(person)))
      } else {
        Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b)).forEach(([department, people]) => {
          const group = makeElement(root, 'section', 'cms-department-group')
          group.append(makeElement(root, 'h2', '', department))
          const peopleGrid = makeElement(root, 'div', 'cms-faculty-grid')
          people.forEach(person => peopleGrid.append(renderPerson(person)))
          group.append(peopleGrid)
          grid.append(group)
        })
      }
      if (existingEmpty) existingEmpty.replaceWith(grid)
      else if (!wrap.querySelector('.cms-faculty-grid,.cms-department-list')) wrap.append(grid)
    }
  }

  if (route === 'academics' && content.programs?.length) {
    const wrap = root.querySelector('.page-content .wrap')
    const academicLayout = wrap?.querySelector('.academic-layout')
    if (wrap && academicLayout) {
      const section = addCmsSection(root, wrap, 'academic-programmes', 'cms-programme-section')
      section.append(makeElement(root, 'h2', '', 'Published academic programmes'))
      const grid = makeElement(root, 'div', 'cms-programme-grid')
      content.programs.forEach(program => {
        const card = makeElement(root, 'article', 'resource-card')
        card.append(makeElement(root, 'h3', '', program.title))
        if (program.detail) card.append(makeElement(root, 'p', '', program.detail))
        const url = safePublicUrl(program.officialUrl)
        if (url) {
          const link = makeElement(root, 'a', 'text-link', 'Official information')
          link.href = url
          link.target = '_blank'
          link.rel = 'noopener noreferrer'
          card.append(link)
        }
        grid.append(card)
      })
      section.append(grid)
    }
  }

  if (route === 'campus' && (content.campusIntro || content.facilities?.length || gallery.length)) {
    const wrap = root.querySelector('.page-content .wrap')
    if (wrap) {
      const section = addCmsSection(root, wrap, 'campus-cms', 'cms-campus-content')
      if (content.campusIntro) section.append(makeElement(root, 'p', '', content.campusIntro))
      if (content.facilities?.length) {
        section.append(makeElement(root, 'h2', '', 'Published campus facilities'))
        const list = makeElement(root, 'ul', 'cms-facility-list')
        content.facilities.forEach(item => list.append(makeElement(root, 'li', '', item)))
        section.append(list)
      }
      const campusPhotos = gallery.filter(item => /campus|facilit|student-life/i.test(item.category))
      if (campusPhotos.length) {
        const grid = makeElement(root, 'div', 'gallery-grid')
        campusPhotos.forEach(item => grid.append(createGalleryCard(root, item)))
        section.append(grid)
      }
    }
  }

  if ((route === 'gallery' || route === 'events' || route === 'student-life') && gallery.length) {
    const selector = route === 'gallery' ? '.gallery-grid' : route === 'events' ? '.event-grid' : '.student-band'
    const parent = root.querySelector(selector)
    if (parent) {
      const section = addCmsSection(root, parent.parentElement || parent, 'additional-' + route + '-photos', 'cms-additional-photos')
      const grid = makeElement(root, 'div', route === 'events' ? 'event-grid' : 'gallery-grid')
      const items = route === 'events'
        ? gallery.filter(item => /event|activity/i.test(item.category))
        : route === 'student-life'
          ? gallery.filter(item => /student|activity|event/i.test(item.category))
          : gallery
      items.forEach(item => grid.append(createGalleryCard(root, item)))
      section.append(grid)
      if (route === 'student-life') parent.after(section)
    }
  }

  if (route === 'notices' && news.length) {
    const wrap = root.querySelector('.page-content .wrap')
    if (wrap) {
      const section = addCmsSection(root, wrap, 'live-notices', 'cms-live-notices')
      section.append(makeElement(root, 'h2', '', 'Published college announcements'))
      const grid = makeElement(root, 'div', 'cms-news-grid')
      news.forEach(item => grid.append(createNewsCard(root, item)))
      section.append(grid)
    }
  }

  if (route === 'publications' && magazines.length) {
    const wrap = root.querySelector('.page-content .wrap')
    if (wrap) {
      const section = addCmsSection(root, wrap, 'live-publications', 'cms-publications')
      section.append(makeElement(root, 'h2', '', 'Published college publications'))
      const grid = makeElement(root, 'div', 'cms-publication-grid')
      magazines.forEach(item => {
        const card = makeElement(root, 'article', 'resource-card')
        if (item.coverUrl) {
          const cover = makeElement(root, 'img', 'cms-publication-cover')
          const url = safePublicUrl(item.coverUrl)
          if (url) cover.src = url
          cover.alt = item.title
          card.append(cover)
        }
        card.append(makeElement(root, 'h3', '', item.title))
        if (item.issue || item.year) card.append(makeElement(root, 'p', '', [item.issue, item.year].filter(Boolean).join(' · ')))
        const link = makeElement(root, 'a', 'text-link', 'Open publication PDF')
        link.href = safePublicUrl(item.pdfUrl)
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        card.append(link)
        grid.append(card)
      })
      section.append(grid)
    }
  }

  if (route === 'contact') {
    const info = root.querySelector('.contact-info')
    if (info) {
      const lines = info.querySelectorAll('.contact-line')
      if (content.contactAddress && lines[0]) {
        const locationValue = lines[0].querySelector('div > span')
        if (locationValue?.firstChild?.nodeType === 3) locationValue.firstChild.textContent = content.contactAddress
      }
      const extra = makeElement(root, 'div', 'cms-contact-details')
      if (content.contactPhone) extra.append(makeElement(root, 'p', '', 'Phone: ' + content.contactPhone))
      if (content.contactEmail) {
        const p = makeElement(root, 'p', '')
        p.append(root.createTextNode('Email: '))
        const link = makeElement(root, 'a', '', content.contactEmail)
        link.href = 'mailto:' + content.contactEmail
        p.append(link)
        extra.append(p)
      }
      if (content.contactWebsite) {
        const url = safePublicUrl(content.contactWebsite)
        if (url) {
          const p = makeElement(root, 'p', '')
          const link = makeElement(root, 'a', '', 'Official college website')
          link.href = url
          link.target = '_blank'
          link.rel = 'noopener noreferrer'
          p.append(link)
          extra.append(p)
        }
      }
      const old = info.querySelector('[data-cms-contact-details]')
      if (old) old.remove()
      extra.dataset.cmsContactDetails = 'true'
      info.append(extra)
    }
  }
}

function createGalleryCard(root: Document, item: NonNullable<PublicContentSnapshot['content']['gallery']>[number]): HTMLElement {
  const button = makeElement(root, 'button', 'gallery-item gallery-open')
  button.type = 'button'
  button.dataset.image = safePublicUrl(item.imageUrl)
  button.dataset.caption = item.title
  button.dataset.category = /event|activity/i.test(item.category) ? 'events'
    : /student/i.test(item.category) ? 'student-life'
      : /academic|classroom/i.test(item.category) ? 'academics' : 'campus'
  const image = makeElement(root, 'img', '')
  image.src = safePublicUrl(item.imageUrl)
  image.alt = item.alt || item.title
  image.loading = 'lazy'
  button.append(image)
  button.append(makeElement(root, 'span', '', item.title))
  return button
}

function createNewsCard(root: Document, item: PublicContentSnapshot['internalNews'][number]): HTMLElement {
  const card = makeElement(root, 'article', 'resource-card cms-news-card')
  if (item.imageUrl) {
    const image = makeElement(root, 'img', 'cms-news-image')
    const url = safePublicUrl(item.imageUrl)
    if (url) image.src = url
    image.alt = item.title
    card.append(image)
  }
  card.append(makeElement(root, 'p', 'eyebrow', item.date || 'College notice'))
  card.append(makeElement(root, 'h3', '', item.title))
  card.append(makeElement(root, 'p', '', item.body))
  const url = safePublicUrl(item.url)
  if (url) {
    const link = makeElement(root, 'a', 'text-link', 'Open official notice')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    card.append(link)
  }
  return card
}

/**
 * Hosts the approved HTML in an isolated document while keeping the original
 * college CMS data service mounted and its published records visible on each
 * matching public page.
 */
export function GidcPublicDesign() {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const cmsSnapshotRef = useRef<PublicContentSnapshot | null>(null)
  const applyRef = useRef<((doc: Document, snapshot: PublicContentSnapshot | null) => void) | null>(null)
  applyRef.current = applyCmsContent

  const onContentReady = useCallback((snapshot: PublicContentSnapshot) => {
    cmsSnapshotRef.current = snapshot
    const doc = frameRef.current?.contentDocument
    if (doc) applyRef.current?.(doc, snapshot)
  }, [])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    let detach: (() => void) | undefined

    const attach = () => {
      detach?.()
      const childWindow = frame.contentWindow
      const childDocument = frame.contentDocument
      if (!childWindow || !childDocument) return

      // Keep portal and student-registration entry points visible on tablet
      // and phone. The approved static page hides both header links at smaller
      // breakpoints, so provide a compact two-action row below the nav bar.
      const siteHeader = childDocument.querySelector<HTMLElement>('.site-header')
      if (siteHeader && !siteHeader.querySelector('.mobile-access-actions')) {
        const accessRow = childDocument.createElement('div')
        accessRow.className = 'wrap mobile-access-actions'

        const registrationLink = childDocument.createElement('a')
        registrationLink.className = 'btn btn-secondary mobile-register-link'
        registrationLink.href = '#/register'
        registrationLink.textContent = 'Student registration'
        registrationLink.setAttribute('aria-label', 'Open student registration')

        const portalLink = childDocument.createElement('a')
        portalLink.className = 'btn btn-primary mobile-portal-link'
        portalLink.href = '#/login'
        portalLink.textContent = 'Portal access'
        portalLink.setAttribute('aria-label', 'Open the college portal login')

        accessRow.append(registrationLink, portalLink)
        siteHeader.append(accessRow)
      }

      if (!childDocument.getElementById('gidc-mobile-access-overrides')) {
        const accessStyles = childDocument.createElement('style')
        accessStyles.id = 'gidc-mobile-access-overrides'
        accessStyles.textContent = `
          .mobile-access-actions { display: none !important; }
          @media (max-width: 1180px) {
            .site-header .nav-actions > .register-link,
            .site-header .nav-actions > .portal-button { display: none !important; }
            .site-header > .mobile-access-actions {
              display: flex !important;
              align-items: center;
              justify-content: center;
              gap: 10px;
              padding-top: 0;
              padding-bottom: 12px;
            }
            .mobile-access-actions a {
              min-width: 0;
              min-height: 42px;
              flex: 1 1 0;
              padding-inline: 12px;
              white-space: nowrap;
              text-align: center;
            }
          }
          @media (max-width: 380px) {
            .site-header > .mobile-access-actions { gap: 7px; padding-bottom: 10px; }
            .mobile-access-actions a { padding-inline: 7px; font-size: 12px; }
          }
        `
        childDocument.head.append(accessStyles)
      }

      const goToApplication = (route: string) => {
        const target = APP_ROUTES[route]
        if (target) window.location.hash = target
      }

      const onClick = (event: MouseEvent) => {
        const target = event.target
        if (!target || typeof (target as Element).closest !== 'function') return
        const anchor = (target as Element).closest<HTMLAnchorElement>('a[href^="#/"]')
        if (!anchor) return
        const href = anchor.getAttribute('href') || ''
        const route = href.replace(/^#\//, '').split(/[?#]/)[0]
        if (!APP_ROUTES[route]) return
        event.preventDefault()
        event.stopPropagation()
        goToApplication(route)
      }

      const onHashChange = () => {
        const route = childWindow.location.hash.replace(/^#\//, '').split(/[?#]/)[0]
        if (APP_ROUTES[route]) {
          goToApplication(route)
          return
        }
        childWindow.requestAnimationFrame(() => applyRef.current?.(childDocument, cmsSnapshotRef.current))
      }

      childDocument.addEventListener('click', onClick, true)
      childWindow.addEventListener('hashchange', onHashChange)
      childWindow.requestAnimationFrame(() => applyRef.current?.(childDocument, cmsSnapshotRef.current))
      detach = () => {
        childDocument.removeEventListener('click', onClick, true)
        childWindow.removeEventListener('hashchange', onHashChange)
      }
    }

    frame.addEventListener('load', attach)
    if (frame.contentDocument?.readyState === 'complete') attach()
    return () => {
      frame.removeEventListener('load', attach)
      detach?.()
    }
  }, [])

  return (
    <>
      <div hidden className="gidc-cms-data-provider" aria-hidden="true">
        <CollegeHomePage navigate={noopNavigate} initialSection="home" onContentReady={onContentReady}/>
      </div>
      <main className="gidc-public-frame-shell" aria-label="Government Islamia Degree College Badin public website">
        <iframe
          ref={frameRef}
          className="gidc-public-design-frame"
          src="/gidc-public-design.html#/home"
          title="Government Islamia Degree College Badin public website"
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </main>
    </>
  )
}
