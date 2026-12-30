import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { ChangeEvent } from 'react'
import {
  AlertCircle, BookMarked, Building2, Check, CheckCircle2, ExternalLink, Facebook, Globe2,
  ImagePlus, Megaphone, Plus, Save, ShieldCheck, Sparkles, Trash2, Upload, Users, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import '../styles/college-website-manager.css'

const GIDC_IDS = [
  '20b0493c-1e73-421f-91f0-6868eeadd838',
  '1df694ac-22c1-4b5c-a2c3-a176382511bf',
]
type PhotoCategory = 'main-campus' | 'academic-learning' | 'campus-activities' | 'college-events' | 'student-life' | 'campus-facility'
type Program = { id: string; title: string; detail: string; officialUrl: string }
type Photo = { id: string; title: string; category: PhotoCategory; imageUrl: string; sourceUrl: string; published: boolean; alt: string }
type Notice = { id: string; title: string; body: string; date: string; url: string; imageUrl: string; published: boolean }
type Magazine = { id: string; title: string; issue: string; year: string; pdfUrl: string; coverUrl: string; published: boolean }
type SiteContent = {
  heroHeading: string
  heroText: string
  heroPhotoUrl: string
  heroPhotoSource: string
  aboutText: string
  aboutMission: string
  principalMessage: string
  campusIntro: string
  facilities: string[]
  contactPhone: string
  contactEmail: string
  contactAddress: string
  contactWebsite: string
  accentColor: string
  programs: Program[]
  gallery: Photo[]
  news: Notice[]
  magazines: Magazine[]
  approvedFacebookPhotoIds: string[]
}
type InternalAnnouncement = {
  id: string
  title: string
  body: string
  audience: string
  created_at: string
  is_public: boolean
  published_at: string | null
  image_url: string | null
}
type WebsiteTextField = 'heroHeading' | 'heroText' | 'aboutText' | 'aboutMission' | 'principalMessage' | 'campusIntro'
type Teacher = {
  id: string
  full_name: string
  department: string | null
  subject: string | null
  employment_status: string
  is_public_profile: boolean
  is_principal: boolean
  public_designation: string | null
  public_qualification: string | null
  public_bio: string | null
  public_photo_url: string | null
  public_profile_order: number
}

const coverChoices = [
  { id: 'gidc-facebook-photo-1', title: 'Choice 1 · Facebook photo', url: 'https://www.facebook.com/photo.php?fbid=1563832945546004&set=pb.100057579394832.-2207520000&type=3' },
  { id: 'gidc-facebook-photo-2', title: 'Choice 2 · Facebook photo', url: 'https://www.facebook.com/photo.php?fbid=1560229795906319&set=pb.100057579394832.-2207520000&type=3' },
  { id: 'gidc-facebook-photo-3', title: 'Choice 3 · Facebook photo', url: 'https://www.facebook.com/photo.php?fbid=1560219495907349&set=pb.100057579394832.-2207520000&type=3' },
  { id: 'gidc-facebook-photo-4', title: 'Choice 4 · Facebook photo', url: 'https://www.facebook.com/photo.php?fbid=1557434519519180&set=pb.100057579394832.-2207520000&type=3' },
]
const emptyContent: SiteContent = {
  heroHeading: 'Government Islamia Degree College Badin',
  heroText: 'A government degree college serving the Badin community.',
  heroPhotoUrl: '',
  heroPhotoSource: '',
  aboutText: 'Government Islamia Degree College Badin is a public higher-education institution serving the Badin community. The Government of Sindh district-wise directory of government colleges includes the college and lists Science as its stream. This website brings together institutional information, academic references, leadership and faculty details, approved photographs, public notices and college publications.',
  aboutMission: 'To support accessible, purposeful learning through a respectful academic environment, clear guidance and opportunities for continued study.',
  principalMessage: '',
  campusIntro: '',
  facilities: [],
  contactPhone: '',
  contactEmail: '',
  contactAddress: 'Badin, Sindh, Pakistan',
  contactWebsite: '',
  accentColor: '#176342',
  programs: [{ id: 'science', title: 'Science', detail: 'Listed in the Government of Sindh college directory.', officialUrl: 'https://college.sindh.gov.pk/government-colleges' }],
  gallery: [
    { id: 'gidc-event-guidance-05', title: 'Student guidance session', category: 'college-events', imageUrl: '/gidc-badin/events/student-guidance-session-event-05.webp', sourceUrl: '', alt: 'Teacher guiding students during a college session', published: true }
  ],
  news: [],
  magazines: [],
  approvedFacebookPhotoIds: [],
}

const categories: { value: PhotoCategory; label: string }[] = [
  { value: 'main-campus', label: 'Main campus' },
  { value: 'academic-learning', label: 'Academics & classrooms' },
  { value: 'campus-activities', label: 'Campus activities' },
  { value: 'college-events', label: 'College events' },
  { value: 'student-life', label: 'Student life' },
  { value: 'campus-facility', label: 'Campus facilities' },
]

function makeId(prefix: string) {
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)
}

function TextInput({ label, value, onChange, placeholder = '', type = 'text' }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: 'text' | 'email' | 'date' | 'number' | 'tel' | 'url' }) {
  return <label className="cwm-field"><span>{label}</span><input type={type} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder}/></label>
}
function TextArea({ label, value, onChange, placeholder = '', rows = 4 }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows?: number }) {
  return <label className="cwm-field"><span>{label}</span><textarea rows={rows} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder}/></label>
}
function AdminSection({ icon: Icon, title, description, children }: { icon: typeof Globe2; title: string; description: string; children: ReactNode }) {
  return <section className="cwm-section"><div className="cwm-section-heading"><span><Icon size={21}/></span><div><h2>{title}</h2><p>{description}</p></div></div><div className="cwm-section-body">{children}</div></section>
}


async function extractImageFilesFromZip(archive: File): Promise<File[]> {
  const bytes = await archive.arrayBuffer()
  const view = new DataView(bytes)
  const minOffset = Math.max(0, bytes.byteLength - 65_557)
  let endOffset = -1
  for (let offset = bytes.byteLength - 22; offset >= minOffset; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      endOffset = offset
      break
    }
  }
  if (endOffset < 0) throw new Error('This ZIP archive could not be read. Please use the supplied GIDC image ZIP.')
  const entryCount = view.getUint16(endOffset + 10, true)
  let centralOffset = view.getUint32(endOffset + 16, true)
  const decoder = new TextDecoder()
  const output: File[] = []
  const supported = /\.(jpe?g|png|webp)$/i

  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(centralOffset, true) !== 0x02014b50) {
      throw new Error('The ZIP directory is incomplete. Please re-select the supplied archive.')
    }
    const flags = view.getUint16(centralOffset + 8, true)
    const method = view.getUint16(centralOffset + 10, true)
    const compressedSize = view.getUint32(centralOffset + 20, true)
    const uncompressedSize = view.getUint32(centralOffset + 24, true)
    const nameLength = view.getUint16(centralOffset + 28, true)
    const extraLength = view.getUint16(centralOffset + 30, true)
    const commentLength = view.getUint16(centralOffset + 32, true)
    const localHeaderOffset = view.getUint32(centralOffset + 42, true)
    const relativePath = decoder.decode(new Uint8Array(bytes, centralOffset + 46, nameLength)).replace(/\\/g, '/')
    centralOffset += 46 + nameLength + extraLength + commentLength

    if (!supported.test(relativePath) || relativePath.startsWith('__MACOSX/')) continue
    if (uncompressedSize > 20 * 1024 * 1024) throw new Error('An image in the archive exceeds the 20 MB import limit.')
    if ((flags & 1) !== 0) throw new Error('The ZIP archive is password-protected. Use an unencrypted ZIP.')
    if (method !== 0 && method !== 8) throw new Error('The ZIP contains an unsupported compression method.')

    if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
      throw new Error('An image entry in the ZIP could not be read.')
    }
    const localNameLength = view.getUint16(localHeaderOffset + 26, true)
    const localExtraLength = view.getUint16(localHeaderOffset + 28, true)
    const dataOffset = localHeaderOffset + 30 + localNameLength + localExtraLength
    const compressedBytes = bytes.slice(dataOffset, dataOffset + compressedSize)
    let imageBlob: Blob
    if (method === 0) {
      imageBlob = new Blob([compressedBytes])
    } else {
      const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      imageBlob = await new Response(stream).blob()
    }

    const filename = relativePath.split('/').pop() || 'college-image.jpg'
    const extension = filename.split('.').pop()?.toLowerCase()
    const mime = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg'
    const imageFile = new File([imageBlob], filename, { type: mime })
    Object.defineProperty(imageFile, 'webkitRelativePath', { value: relativePath })
    output.push(imageFile)
  }
  return output
}

export function CollegeWebsiteManager({ onToast }: { onToast: (message: string, error?: boolean) => void }) {
  const { user } = useAuth()
  const [content, setContent] = useState<SiteContent>(emptyContent)
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [internalAnnouncements, setInternalAnnouncements] = useState<InternalAnnouncement[]>([])
  const [recordId, setRecordId] = useState<string | null>(null)
  const [draftRecordId, setDraftRecordId] = useState<string | null>(null)
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [loadError, setLoadError] = useState('')
  const [newFacility, setNewFacility] = useState('')
  const [activeStudioSection, setActiveStudioSection] = useState('overview')
  const [aiStatus, setAiStatus] = useState<'checking' | 'ready' | 'not-configured' | 'error'>('checking')
  const [aiTarget, setAiTarget] = useState<WebsiteTextField>('aboutText')
  const [aiInstruction, setAiInstruction] = useState('Improve the wording while preserving every fact. Do not add unverified claims.')
  const [aiDraft, setAiDraft] = useState('')
  const [aiWorking, setAiWorking] = useState(false)

  const allowedInstitution = Boolean(user?.institutionId && GIDC_IDS.includes(user.institutionId))
  const canManage = Boolean(user && ['owner', 'admin'].includes(user.role))

  useEffect(() => {
    let live = true
    async function loadManagerData() {
      if (!user || !canManage || !allowedInstitution || !supabase) {
        setLoading(false)
        if (user && !allowedInstitution) setLoadError('This account is not connected to either GIDC Badin institution record. Sign in to the GIDC Badin owner account to manage this public website.')
        return
      }
      setLoading(true)
      setLoadError('')
      try {
        const [publishedResult, draftResult, teachersResult, announcementsResult] = await Promise.all([
          supabase.from('institution_settings')
            .select('id,setting_value,is_public')
            .eq('institution_id', user.institutionId)
            .eq('category', 'website')
            .eq('setting_key', 'public_site')
            .maybeSingle(),
          supabase.from('institution_settings')
            .select('id,setting_value,is_public')
            .eq('institution_id', user.institutionId)
            .eq('category', 'website')
            .eq('setting_key', 'public_site_draft')
            .maybeSingle(),
          supabase.from('teachers')
            .select('id,full_name,department,subject,employment_status,is_public_profile,is_principal,public_designation,public_qualification,public_bio,public_photo_url,public_profile_order')
            .eq('institution_id', user.institutionId)
            .order('full_name', { ascending: true }),
          supabase.from('announcements')
            .select('id,title,body,audience,created_at,is_public,published_at,image_url')
            .eq('institution_id', user.institutionId)
            .order('created_at', { ascending: false })
            .limit(50),
        ])
        if (publishedResult.error) throw publishedResult.error
        if (draftResult.error) throw draftResult.error
        if (teachersResult.error) throw teachersResult.error
        if (announcementsResult.error) throw announcementsResult.error
        if (publishedResult.data) setRecordId(String(publishedResult.data.id))
        if (draftResult.data) setDraftRecordId(String(draftResult.data.id))
        const contentSource = draftResult.data ?? publishedResult.data
        if (contentSource) {
          const savedContent = contentSource.setting_value as Partial<SiteContent>
          const savedGallery = Array.isArray(savedContent.gallery) ? savedContent.gallery : []
          setContent({
            ...emptyContent,
            ...savedContent,
            gallery: [
              ...savedGallery.map(item => {
                const seed = emptyContent.gallery.find(candidate => candidate.id === item.id)
                return seed ? { ...item, imageUrl: item.imageUrl || seed.imageUrl, alt: item.alt || seed.alt } : item
              }),
              ...emptyContent.gallery.filter(seed => !savedGallery.some(item => item.id === seed.id)),
            ],
          })
        }
        setPublished(Boolean(publishedResult.data?.is_public))
        setTeachers((teachersResult.data ?? []) as Teacher[])
        setInternalAnnouncements((announcementsResult.data ?? []) as InternalAnnouncement[])
      } catch (error) {
        if (live) setLoadError(error instanceof Error ? error.message : 'The website editor could not load its records.')
      } finally {
        if (live) setLoading(false)
      }
    }
    void loadManagerData()
    return () => { live = false }
  }, [user?.id, user?.institutionId, user?.role, canManage, allowedInstitution])

  useEffect(() => {
    let live = true
    async function checkWebsiteAI() {
      if (!user || !canManage || !allowedInstitution || !supabase) {
        setAiStatus('not-configured')
        return
      }
      setAiStatus('checking')
      const { data, error } = await supabase.functions.invoke('ai-assistant', {
        body: { action: 'status', institutionId: user.institutionId },
      })
      if (!live) return
      if (error) {
        setAiStatus('error')
        return
      }
      setAiStatus(data?.providers?.openai?.configured ? 'ready' : 'not-configured')
    }
    void checkWebsiteAI()
    return () => { live = false }
  }, [user?.id, user?.institutionId, user?.role, canManage, allowedInstitution])


  const approvedCount = content.approvedFacebookPhotoIds.length
  const principalCount = teachers.filter(person => person.is_public_profile && person.is_principal).length
  const publicFacultyCount = teachers.filter(person => person.is_public_profile && !person.is_principal && person.employment_status === 'active').length
  const publicAnnouncementCount = internalAnnouncements.filter(item => item.is_public).length

  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => setContent(current => ({ ...current, [key]: value }))

  async function uploadImage(file: File, folder: string) {
    if (!supabase || !user) throw new Error('The college media service is not available.')
    if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
    const safeName = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 48) || 'college-image'
    const path = user.institutionId + '/website/' + folder + '/' + Date.now() + '-' + safeName + '.' + extension
    const { error } = await supabase.storage.from('gidc-public-media').upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
    if (error) throw error
    return supabase.storage.from('gidc-public-media').getPublicUrl(path).data.publicUrl
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>, folder: string, onUploaded: (url: string) => void) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setStatusMessage('')
    try {
      const url = await uploadImage(file, folder)
      onUploaded(url)
      setStatusMessage('Image uploaded. Save and publish the website to display it publicly.')
      onToast('Image uploaded successfully.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Image upload failed.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function importImageFiles(files: File[], uploadAlreadyActive = false) {
    if (!files.length) return
    if (!uploadAlreadyActive) setUploading(true)
    setStatusMessage('Importing approved college photographs and poster…')
    const photoItems: Photo[] = []
    const failures: string[] = []
    let skipped = 0
    let importedPoster = false
    let approvedHeroImage = ''
    try {
      for (const file of files) {
        const fileName = file.name.toLowerCase()
        const relativePath = (file.webkitRelativePath || file.name).toLowerCase()
        if (/office-holder|identity-unconfirmed|principal-portrait|college-logo|logo-reference/.test(fileName)) {
          skipped += 1
          continue
        }
        try {
          if (/pakistan-navy-recruitment-awareness-poster|announcement-poster/.test(fileName)) {
            if (!supabase || !user) throw new Error('Sign in to the GIDC owner or administrator account before importing college images.')
            const imageUrl = await uploadImage(file, 'news')
            const title = 'Pakistan Navy Recruitment & Awareness Session'
            const body = 'Awareness session regarding induction in the Pakistan Navy, led by Commander Asif Raza (Keynote Speaker & Guest of Honour), hosted at Government Islamia Degree College Badin. Please refer to the official poster for the session details.'
            const existing = await supabase.from('announcements')
              .select('id')
              .eq('institution_id', user.institutionId)
              .eq('title', title)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle()
            if (existing.error) throw existing.error
            const values = {
              institution_id: user.institutionId,
              title,
              body,
              audience: 'all',
              image_url: imageUrl,
              is_public: true,
              published_at: new Date().toISOString(),
              created_by: user.id,
              updated_at: new Date().toISOString(),
            }
            const saved = existing.data?.id
              ? await supabase.from('announcements').update(values).eq('id', existing.data.id).select('id,title,body,audience,created_at,is_public,published_at,image_url').single()
              : await supabase.from('announcements').insert(values).select('id,title,body,audience,created_at,is_public,published_at,image_url').single()
            if (saved.error) throw saved.error
            const notice = saved.data as InternalAnnouncement
            setInternalAnnouncements(current => [notice, ...current.filter(item => item.id !== notice.id)])
            importedPoster = true
            continue
          }

          let category: PhotoCategory = 'academic-learning'
          if (relativePath.includes('03_facilities') || /book-shelves|study-room/.test(fileName)) category = 'campus-facility'
          else if (/student-assembly/.test(fileName)) category = 'student-life'
          else if (relativePath.includes('04_campus') || /college-entrance/.test(fileName)) category = 'main-campus'
          else if (relativePath.includes('05_events') || /student-guidance|recognition|meeting|flag-event|navy-awareness|staff-|student-staff/.test(fileName)) category = 'college-events'
          const isFeaturedFifth = fileName.includes('student-guidance-session-event-05')
          const imageUrl = await uploadImage(file, 'gallery')
          if (fileName.includes('college-entrance-and-assembly')) approvedHeroImage = imageUrl
          const titleMap: Record<string, string> = {
            'classroom-board-03.jpg': 'Classroom board lesson',
            'classroom-lecture-02.jpg': 'Classroom lecture',
            'classroom-teaching-01.jpg': 'Classroom teaching',
            'large-classroom-session-05.jpg': 'Classroom session',
            'book-shelves-study-room.jpg': 'Students studying beside bookshelves',
            'college-entrance-and-assembly.jpg': 'College entrance and assembly',
            'student-assembly-outdoors.jpg': 'Outdoor student assembly',
            'academic-recognition-session.jpg': 'Academic recognition session',
            'campus-flag-event-collage.jpg': 'College flag and campus activities',
            'college-meeting-or-guest-session.jpg': 'College meeting or guest session',
            'indoor-staff-meeting.jpg': 'Indoor staff meeting',
            'navy-awareness-session-photo.jpg': 'Pakistan Navy awareness session',
            'staff-recognition-presentation.jpg': 'Staff recognition presentation',
            'student-guidance-session-event-05.jpg': 'Student guidance session',
            'student-staff-group-photo.jpg': 'Student and staff group photo',
          }
          const title = titleMap[fileName] || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
          const stableId = isFeaturedFifth ? 'gidc-event-guidance-05' : 'gidc-' + fileName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-')
          photoItems.push({
            id: stableId,
            title,
            category,
            imageUrl,
            sourceUrl: '',
            published: true,
            alt: title,
          })
        } catch (error) {
          failures.push(file.name + ': ' + (error instanceof Error ? error.message : 'upload failed'))
        }
      }
      const gallery = [...content.gallery]
      photoItems.forEach(item => {
        const index = gallery.findIndex(existing => existing.id === item.id || existing.title === item.title)
        if (index >= 0) gallery[index] = { ...gallery[index], ...item }
        else gallery.push(item)
      })
      const nextContent = {
        ...content,
        gallery,
        ...(approvedHeroImage ? { heroPhotoUrl: approvedHeroImage } : {}),
      }
      setContent(nextContent)
      const doneCount = photoItems.length + (importedPoster ? 1 : 0)
      const summary = `Imported ${doneCount} approved college image(s). ${skipped} logo/identity reference image(s) were skipped. The fifth teacher-guidance photograph was placed under Events.`
      if (doneCount > 0) {
        await saveWebsiteDraft(nextContent)
        setStatusMessage(failures.length ? summary + ' Some files failed: ' + failures.join('; ') : summary + ' The import is saved as a draft; the live website was not changed.')
        onToast(failures.length ? 'Images imported; some files need attention.' : 'College photographs and the approved poster are saved as a draft.', failures.length > 0)
      } else {
        setStatusMessage(failures.length ? summary + ' ' + failures.join('; ') : summary)
        onToast(failures.length ? 'No images were imported.' : summary, failures.length > 0)
      }
    } finally {
      if (!uploadAlreadyActive) setUploading(false)
    }
  }

  async function handleBulkPhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    try {
      await importImageFiles(files)
    } finally {
      event.target.value = ''
    }
  }

  async function handleArchiveUpload(event: ChangeEvent<HTMLInputElement>) {
    const archive = event.target.files?.[0]
    if (!archive) return
    setUploading(true)
    setStatusMessage('Reading the approved GIDC image archive…')
    try {
      const files = await extractImageFilesFromZip(archive)
      if (!files.length) throw new Error('No supported photographs were found inside this ZIP archive.')
      await importImageFiles(files, true)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The image archive could not be imported.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function uploadMagazinePdf(file: File) {
    if (!supabase || !user) throw new Error('The college media service is not available.')
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) throw new Error('Choose a PDF magazine issue.')
    if (file.size > 30 * 1024 * 1024) throw new Error('The PDF must be 30 MB or smaller.')
    const safeName = file.name.replace(/\.pdf$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 48) || 'college-magazine'
    const storagePath = user.institutionId + '/website/magazines/' + Date.now() + '-' + safeName + '.pdf'
    const { error } = await supabase.storage.from('gidc-public-media').upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: 'application/pdf',
    })
    if (error) throw error
    return supabase.storage.from('gidc-public-media').getPublicUrl(storagePath).data.publicUrl
  }

  async function handleMagazinePdfUpload(event: ChangeEvent<HTMLInputElement>, issue: Magazine) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const pdfUrl = await uploadMagazinePdf(file)
      updateMagazine(issue.id, { pdfUrl })
      setStatusMessage('PDF uploaded. Save and publish the website to make this magazine issue public.')
      onToast('Magazine PDF uploaded.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The magazine PDF could not be uploaded.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function handleAnnouncementImageUpload(event: ChangeEvent<HTMLInputElement>, item: InternalAnnouncement) {
    const file = event.target.files?.[0]
    if (!file || !supabase || !user) return
    setUploading(true)
    try {
      const imageUrl = await uploadImage(file, 'news')
      const { error } = await supabase.from('announcements')
        .update({ image_url: imageUrl, updated_at: new Date().toISOString() })
        .eq('id', item.id)
        .eq('institution_id', user.institutionId)
      if (error) throw error
      setInternalAnnouncements(current => current.map(row => row.id === item.id ? { ...row, image_url: imageUrl } : row))
      setStatusMessage('Announcement poster updated. It will refresh on the public website.')
      onToast('Announcement poster updated.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The announcement image could not be updated.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  async function saveWebsiteDraft(nextContent: SiteContent = content) {
    if (!supabase || !user) throw new Error('The public website service is not available.')
    const payload = {
      institution_id: user.institutionId,
      category: 'website',
      setting_key: 'public_site_draft',
      setting_value: nextContent,
      is_public: false,
      updated_by: user.id,
    }
    if (draftRecordId) {
      const { error } = await supabase.from('institution_settings').update(payload).eq('id', draftRecordId)
      if (error) throw error
    } else {
      const { data, error } = await supabase.from('institution_settings').insert(payload).select('id').single()
      if (error) throw error
      setDraftRecordId(String(data.id))
    }
  }

  async function publishWebsite() {
    if (!supabase || !user) throw new Error('The public website service is not available.')
    const payload = {
      institution_id: user.institutionId,
      category: 'website',
      setting_key: 'public_site',
      setting_value: content,
      is_public: true,
      updated_by: user.id,
    }
    if (recordId) {
      const { error } = await supabase.from('institution_settings').update(payload).eq('id', recordId)
      if (error) throw error
    } else {
      const { data, error } = await supabase.from('institution_settings').insert(payload).select('id').single()
      if (error) throw error
      setRecordId(String(data.id))
    }
    if (draftRecordId) {
      const { error } = await supabase.from('institution_settings').update({
        setting_value: content,
        is_public: false,
        updated_by: user.id,
      }).eq('id', draftRecordId)
      if (error) throw error
    }
    setPublished(true)
  }

  async function saveWebsite() {
    setSaving(true)
    setStatusMessage('')
    try {
      await saveWebsiteDraft()
      setStatusMessage('Draft saved. The currently published website is unchanged.')
      onToast('Website draft saved. The live website was not changed.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Website draft could not be saved.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setSaving(false)
    }
  }

  async function publishWebsiteChanges() {
    setSaving(true)
    setStatusMessage('')
    try {
      await publishWebsite()
      setStatusMessage('Website content saved and published.')
      onToast('Public website updated.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Website changes could not be published.'
      setStatusMessage(message)
      onToast(message, true)
    } finally {
      setSaving(false)
    }
  }

  async function generateWebsiteDraft() {
    if (!supabase || !user || aiStatus !== 'ready' || !aiInstruction.trim()) return
    setAiWorking(true)
    setAiDraft('')
    try {
      const targetLabels: Record<WebsiteTextField, string> = {
        heroHeading: 'Welcome page headline',
        heroText: 'Welcome page introduction',
        aboutText: 'About the college',
        aboutMission: 'College mission or institutional statement',
        principalMessage: 'Principal message',
        campusIntro: 'Campus introduction',
      }
      const currentText = String(content[aiTarget] ?? '')
      const request = [
        'Prepare a proposed public-website text update for Government Islamia Degree College Badin.',
        'Target field: ' + targetLabels[aiTarget],
        'Administrator instruction: ' + aiInstruction.trim(),
        'Existing text: ' + (currentText || '[No existing text]'),
        'Use only facts present in the existing text or supplied website content. Do not invent people, dates, history, qualifications, facilities, achievements, statistics, or official claims. If required facts are missing, keep them out and mention the missing information separately. Return only the proposed replacement text, followed by a short "Verification needed" note only if necessary.',
      ].join('\n\n')
      const { data, error } = await supabase.functions.invoke('ai-assistant', {
        body: {
          action: 'generate',
          institutionId: user.institutionId,
          provider: 'openai',
          page: 'chat',
          messages: [{ role: 'user', content: request }],
          context: {
            institution: 'Government Islamia Degree College Badin',
            currentText: String(content[aiTarget] ?? ''),
            relatedAcademicStreams: aiTarget === 'aboutText' || aiTarget === 'aboutMission' ? content.programs.map(item => ({ title: item.title, detail: item.detail })) : [],
            targetField: aiTarget,
          },
        },
      })
      if (error) throw error
      const result = String(data?.text ?? '').trim()
      if (!result) throw new Error('The AI service returned no draft text.')
      setAiDraft(result)
      onToast('AI draft prepared. Review it before applying.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI writing assistance is unavailable.'
      onToast(message, true)
    } finally {
      setAiWorking(false)
    }
  }

  function applyWebsiteAIDraft() {
    if (!aiDraft.trim()) return
    const cleanDraft = aiDraft.replace(/\n\nVerification needed:[\s\S]*$/i, '').trim()
    if (!cleanDraft) return
    set(aiTarget, cleanDraft)
    setAiDraft('')
    onToast('AI draft applied to the selected field. Save it when ready.')
  }

  function toggleApprovedCover(id: string, approve: boolean) {
    setContent(current => {
      const nextIds = approve
        ? Array.from(new Set([...current.approvedFacebookPhotoIds, id]))
        : current.approvedFacebookPhotoIds.filter(item => item !== id)
      return { ...current, approvedFacebookPhotoIds: nextIds }
    })
  }

  function updateFacultyDraft(id: string, changes: Partial<Teacher>) {
    setTeachers(current => current.map(item => item.id === id ? { ...item, ...changes } : item))
  }

  async function saveFaculty(person: Teacher) {
    if (!supabase || !user) return
    try {
      if (person.is_principal && person.is_public_profile) {
        const { error: clearError } = await supabase.from('teachers')
          .update({ is_principal: false })
          .eq('institution_id', user.institutionId)
          .neq('id', person.id)
        if (clearError) throw clearError
      }
      const { error } = await supabase.from('teachers').update({
        is_public_profile: person.is_public_profile,
        is_principal: person.is_public_profile && person.is_principal,
        public_designation: person.public_designation,
        public_qualification: person.public_qualification,
        public_bio: person.public_bio,
        public_photo_url: person.public_photo_url,
        public_profile_order: person.public_profile_order,
      }).eq('id', person.id).eq('institution_id', user.institutionId)
      if (error) throw error
      setStatusMessage(person.is_public_profile ? 'Faculty profile saved. It will appear on the public directory.' : 'Faculty profile hidden from the public directory.')
      onToast('Faculty website profile saved.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Faculty profile could not be saved.'
      setStatusMessage(message)
      onToast(message, true)
    }
  }

  async function setInternalAnnouncementPublic(item: InternalAnnouncement, isPublic: boolean) {
    if (!supabase || !user) return
    try {
      const { data, error } = await supabase.from('announcements')
        .update({ is_public: isPublic, published_at: isPublic ? new Date().toISOString() : null })
        .eq('id', item.id)
        .eq('institution_id', user.institutionId)
        .select('id,is_public,published_at')
        .single()
      if (error) throw error
      setInternalAnnouncements(current => current.map(row => row.id === item.id ? { ...row, is_public: Boolean(data.is_public), published_at: data.published_at } : row))
      setStatusMessage(isPublic ? 'Internal announcement is now visible on the public website.' : 'Announcement removed from the public website; it remains in the internal portal.')
      onToast(isPublic ? 'Announcement published externally.' : 'Announcement hidden from the public website.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Announcement publication status could not be updated.'
      setStatusMessage(message)
      onToast(message, true)
    }
  }

  function addProgram() {
    set('programs', [...content.programs, { id: makeId('program'), title: '', detail: '', officialUrl: '' }])
  }
  function updateProgram(id: string, changes: Partial<Program>) {
    set('programs', content.programs.map(item => item.id === id ? { ...item, ...changes } : item))
  }
  function addPhoto() {
    set('gallery', [...content.gallery, { id: makeId('photo'), title: '', category: 'main-campus', imageUrl: '', sourceUrl: '', published: false, alt: '' }])
  }
  function updatePhoto(id: string, changes: Partial<Photo>) {
    set('gallery', content.gallery.map(item => item.id === id ? { ...item, ...changes } : item))
  }
  function addNotice() {
    set('news', [...content.news, { id: makeId('notice'), title: '', body: '', date: '', url: '', imageUrl: '', published: false }])
  }
  function updateNotice(id: string, changes: Partial<Notice>) {
    set('news', content.news.map(item => item.id === id ? { ...item, ...changes } : item))
  }
  function addMagazine() {
    set('magazines', [...content.magazines, { id: makeId('magazine'), title: '', issue: '', year: '', pdfUrl: '', coverUrl: '', published: false }])
  }
  function updateMagazine(id: string, changes: Partial<Magazine>) {
    set('magazines', content.magazines.map(item => item.id === id ? { ...item, ...changes } : item))
  }

  if (!user || !canManage) return <div className="cwm-page"><div className="cwm-access-error"><ShieldCheck size={34}/><h2>Website management access required</h2><p>Only the college owner or an authorised administrator can manage public content.</p></div></div>
  if (!allowedInstitution) return <div className="cwm-page"><div className="cwm-access-error"><AlertCircle size={34}/><h2>GIDC Badin account required</h2><p>{loadError || 'Sign in to the Government Islamia Degree College Badin owner account to manage its public website.'}</p></div></div>

  return (
    <div className="cwm-page">
      <div className="cwm-header">
        <div><span className="cwm-eyebrow"><Globe2 size={15}/> PUBLIC WEBSITE STUDIO</span><h1>Public Website Studio</h1><p>Manage information that appears on the college's external website.</p></div>
        <div className="cwm-header-actions"><span className={published ? 'cwm-publish-status is-live' : 'cwm-publish-status'}>{published ? 'Live website' : 'Not published'}</span><button type="button" className="cwm-save cwm-save-draft" onClick={() => void saveWebsite()} disabled={saving || loading || uploading}><Save size={16}/>{saving ? 'Saving…' : 'Save draft'}</button><button type="button" className="cwm-save" onClick={() => void publishWebsiteChanges()} disabled={saving || loading || uploading}><Globe2 size={16}/>{saving ? 'Working…' : 'Publish changes'}</button></div>
      </div>
      {loadError && <div className="cwm-alert"><AlertCircle size={17}/>{loadError}</div>}
      {statusMessage && <div className="cwm-status" role="status"><CheckCircle2 size={16}/>{statusMessage}</div>}
      <div className="cwm-studio-layout">
        <aside className="cwm-studio-sidebar" aria-label="Public website editing windows">
          <div className="cwm-studio-sidebar-heading"><Globe2 size={18}/><span>Website pages</span></div>
          {[
            { key: 'overview', label: 'Overview', icon: Globe2, hint: 'Content status' },
            { key: 'welcome', label: 'Welcome page', icon: ImagePlus, hint: 'Hero & photographs' },
            { key: 'about', label: 'About the college', icon: BookMarked, hint: 'Profile & mission' },
            { key: 'academics', label: 'Academics', icon: BookMarked, hint: 'Programmes & streams' },
            { key: 'principal', label: 'Principal profile', icon: ShieldCheck, hint: 'Leadership details' },
            { key: 'faculty', label: 'Faculty directory', icon: Users, hint: 'Public staff profiles' },
            { key: 'campus', label: 'Campus', icon: Building2, hint: 'Facilities & location' },
            { key: 'gallery', label: 'Gallery', icon: ImagePlus, hint: 'Photos & categories' },
            { key: 'news', label: 'News & notices', icon: Megaphone, hint: 'Announcements' },
            { key: 'publications', label: 'Publications', icon: BookMarked, hint: 'E-magazine PDFs' },
            { key: 'contact', label: 'Contact', icon: ExternalLink, hint: 'Official details' },
          ].map(item => { const Icon = item.icon; return <button type="button" key={item.key} className={activeStudioSection === item.key ? 'cwm-studio-nav is-active' : 'cwm-studio-nav'} aria-current={activeStudioSection === item.key ? 'page' : undefined} onClick={() => setActiveStudioSection(item.key)}><Icon size={17}/><span><b>{item.label}</b><small>{item.hint}</small></span></button> })}
          <div className="cwm-studio-sidebar-foot"><ShieldCheck size={15}/><span>Changes are saved to GIDC cloud records.</span></div>
        </aside>
        <main className="cwm-studio-content">
      {loading ? <div className="cwm-loading">Loading website settings and faculty records…</div> : <>
        {activeStudioSection === 'overview' && <>
          <section className="cwm-studio-welcome">
            <span className="cwm-eyebrow">GIDC 360 · CONTENT WORKSPACE</span>
            <h2>Manage your public website without editing code.</h2>
            <p>Choose a page from the left. Update its content, save a draft, and publish only when it is ready. Existing academic and financial records are kept separate.</p>
            <div className="cwm-studio-welcome-actions"><button type="button" onClick={() => setActiveStudioSection('welcome')}>Edit welcome page <ExternalLink size={15}/></button><button type="button" className="is-secondary" onClick={() => window.open('/','_blank','noopener,noreferrer')}>Open public website <ExternalLink size={15}/></button></div>
          </section>
                  <section className="cwm-ai-helper">
            <div className="cwm-ai-helper-heading"><span><Sparkles size={18}/></span><div><h3>AI writing assistant</h3><p>Use the existing OpenAI connection, if its key is configured, to improve draft wording. Review every suggestion before applying or publishing it.</p></div><span className={aiStatus === 'ready' ? 'cwm-ai-state is-ready' : 'cwm-ai-state'}>{aiStatus === 'ready' ? 'OpenAI key found' : aiStatus === 'checking' ? 'Checking connection…' : aiStatus === 'error' ? 'Connection unavailable' : 'Not configured'}</span></div>
            {aiStatus === 'ready' ? <>
              <div className="cwm-fields-two">
                <label className="cwm-field"><span>Content field to improve</span><select value={aiTarget} onChange={event => { setAiTarget(event.target.value as WebsiteTextField); setAiDraft('') }}><option value="heroHeading">Welcome page headline</option><option value="heroText">Welcome page introduction</option><option value="aboutText">About the college</option><option value="aboutMission">Mission statement</option><option value="principalMessage">Principal message</option><option value="campusIntro">Campus introduction</option></select></label>
                <TextArea label="Instruction for AI" value={aiInstruction} onChange={setAiInstruction} rows={2} placeholder="Describe the improvement you want"/>
              </div>
              <div className="cwm-ai-actions"><button type="button" className="cwm-add" onClick={() => void generateWebsiteDraft()} disabled={aiWorking || !aiInstruction.trim()}><Sparkles size={15}/>{aiWorking ? 'Preparing draft…' : 'Generate suggested text'}</button><span>AI suggestions do not publish automatically.</span></div>
              {aiDraft && <div className="cwm-ai-result"><b>Review suggested text</b><p>{aiDraft}</p><div><button type="button" className="cwm-save" onClick={applyWebsiteAIDraft}>Apply to selected field</button><button type="button" className="cwm-ai-discard" onClick={() => setAiDraft('')}>Discard</button></div></div>}
            </> : <p className="cwm-ai-unavailable">{aiStatus === 'checking' ? 'Checking the existing GIDC AI connection securely…' : aiStatus === 'error' ? 'The AI status check could not be completed. You can still edit and save every page manually.' : 'An OpenAI API key has not been confirmed for this account. Manual editing remains fully available; no API key is exposed here.'}</p>}
          </section>
          <div className="cwm-summary-grid">
          <div><span><Users size={20}/></span><strong>{teachers.length}</strong><small>Internal faculty records</small></div>
          <div><span><CheckCircle2 size={20}/></span><strong>{publicFacultyCount}</strong><small>Published faculty profiles</small></div>
          <div><span><ShieldCheck size={20}/></span><strong>{principalCount}</strong><small>Published principal profiles</small></div>
          <div><span><ImagePlus size={20}/></span><strong>{approvedCount}</strong><small>Approved Facebook sources</small></div>
          <div><span><Megaphone size={20}/></span><strong>{publicAnnouncementCount}</strong><small>Internal notices published publicly</small></div>
        </div>
        </>}


        {activeStudioSection === 'welcome' && (
        <AdminSection icon={ImagePlus} title="Homepage photographs — approval required" description="Four exact photo posts listed by the official GIDC Badin Facebook Photos tab. Open each original to inspect it, then mark Yes or No. The image is published only after you upload the same approved photo.">
          <div className="cwm-source-line"><Facebook size={17}/><span>Source: <a href="https://www.facebook.com/GIDCBadin/photos" target="_blank" rel="noreferrer">GIDC Badin official Facebook Photos</a> → public photo stream</span></div>
          <div className="cwm-cover-grid">
            {coverChoices.map((photo, index) => {
              const approved = content.approvedFacebookPhotoIds.includes(photo.id)
              return <article className={approved ? 'cwm-cover-card is-approved' : 'cwm-cover-card'} key={photo.id}>
                <div className="cwm-cover-image cwm-cover-image-link"><span>CHOICE {index + 1}</span><b>Open the original Facebook photo to inspect its actual contents</b></div>
                <div className="cwm-cover-copy"><b>{photo.title}</b><a href={photo.url} target="_blank" rel="noreferrer">Open original Facebook photo <ExternalLink size={13}/></a>
                  <div className="cwm-yes-no" role="group" aria-label={'Approve photo choice ' + (index + 1)}>
                    <button type="button" className={approved ? 'is-yes selected' : 'is-yes'} aria-pressed={approved} onClick={() => toggleApprovedCover(photo.id, true)}><Check size={14}/> Yes</button>
                    <button type="button" className={!approved ? 'is-no selected' : 'is-no'} aria-pressed={!approved} onClick={() => toggleApprovedCover(photo.id, false)}><X size={14}/> No</button>
                  </div>
                </div>
              </article>
            })}
          </div>
          <p className="cwm-help">Yes records your approval of that Facebook source. To publish it, download that exact image from Facebook, upload it below in the gallery editor, and choose its correct category. No Facebook photo becomes the homepage image automatically.</p>
          <TextInput label="Homepage image URL (optional override)" value={content.heroPhotoUrl} onChange={value => set('heroPhotoUrl', value)} placeholder="Paste a college-owned or approved image URL"/>
          <TextInput label="Source link for homepage image" value={content.heroPhotoSource} onChange={value => set('heroPhotoSource', value)} placeholder="Original Facebook post or album link"/>
          <label className="cwm-upload"><Upload size={17}/><span>{uploading ? 'Uploading…' : 'Upload an approved campus image'}</span><input type="file" accept="image/*" disabled={uploading} onChange={event => void handleImageUpload(event, 'homepage', url => set('heroPhotoUrl', url))}/></label>
        </AdminSection>
      )}

        {activeStudioSection === 'about' && (
        <AdminSection icon={Globe2} title="Homepage, identity & college introduction" description="The official crest is already installed. It is displayed as a horizontal logo lockup without a square badge.">
          <div className="cwm-logo-preview"><img src="/gidc-badin-official-logo.svg" alt="GIDC Badin official logo"/><div><strong>GOVERNMENT ISLAMIA</strong><b>DEGREE COLLEGE BADIN</b><small>BADIN · SINDH · PAKISTAN</small></div><span>HORIZONTAL LOGO</span></div>
          <div className="cwm-fields-two">
            <TextInput label="Homepage headline" value={content.heroHeading} onChange={value => set('heroHeading', value)}/>
            <TextInput label="Short homepage introduction" value={content.heroText} onChange={value => set('heroText', value)}/>
          </div>
          <TextArea label="About the college" value={content.aboutText} onChange={value => set('aboutText', value)} rows={5} placeholder="College overview approved for publication"/>
          <TextArea label="Mission or institutional statement (optional)" value={content.aboutMission} onChange={value => set('aboutMission', value)} rows={3}/>
          <div className="cwm-fields-two">
            <label className="cwm-field"><span>Website accent colour</span><div className="cwm-color-field"><input type="color" value={content.accentColor} onChange={event => set('accentColor', event.target.value)}/><code>{content.accentColor}</code></div></label>
          </div>
        </AdminSection>
      )}

        {activeStudioSection === 'academics' && (
        <AdminSection icon={BookMarked} title="Academic information" description="Add or update academic streams and programme information.">
          {content.programs.map((program, index) => <div className="cwm-repeat-card" key={program.id}>
            <div className="cwm-repeat-top"><b>Academic item {index + 1}</b><button type="button" aria-label="Remove academic item" onClick={() => set('programs', content.programs.filter(item => item.id !== program.id))}><Trash2 size={15}/></button></div>
            <div className="cwm-fields-two"><TextInput label="Programme or stream" value={program.title} onChange={value => updateProgram(program.id, { title: value })}/><TextInput label="Official information link" value={program.officialUrl} onChange={value => updateProgram(program.id, { officialUrl: value })}/></div>
            <TextArea label="Description" value={program.detail} onChange={value => updateProgram(program.id, { detail: value })} rows={2}/>
          </div>)}
          <button type="button" className="cwm-add" onClick={addProgram}><Plus size={16}/> Add academic programme</button>
        </AdminSection>
      )}

        {activeStudioSection === 'principal' && (
        <AdminSection icon={ShieldCheck} title="Principal profile" description="Manage the public Principal profile and message. Select the correct principal from the internal Faculty & Staff register; only approved public fields are displayed.">
          <div className="cwm-notice-inline"><ShieldCheck size={17}/><span>Private employee email, phone, employee ID and internal records are never displayed publicly.</span></div>
          <TextArea label="Principal's message" value={content.principalMessage} onChange={value => set('principalMessage', value)} rows={4} placeholder="Enter an approved message from the Principal"/>
          {teachers.filter(person => person.is_principal).length === 0 ? <div className="cwm-empty"><ShieldCheck size={25}/><b>No principal record is assigned yet</b><span>Add or designate the Principal in the internal Faculty & Staff register. The profile will appear here for public approval.</span></div> :
            <div className="cwm-teacher-list">{teachers.filter(person => person.is_principal).map(person => <FacultyEditor key={person.id} person={person} onChange={changes => updateFacultyDraft(person.id, changes)} onSave={() => void saveFaculty(person)} onUpload={event => void handleImageUpload(event, 'faculty', url => updateFacultyDraft(person.id, { public_photo_url: url }))}/>)}</div>}
        </AdminSection>
      )}
        {activeStudioSection === 'faculty' && (
        <AdminSection icon={Users} title="Faculty directory" description="Select which active faculty profiles are approved for the public website. Profiles remain linked to the internal Faculty & Staff records.">
          <div className="cwm-notice-inline"><ShieldCheck size={17}/><span>Only public profile fields are shown. Internal employee email, phone, employee ID and private records stay protected.</span></div>
          {teachers.filter(person => !person.is_principal).length === 0 ? <div className="cwm-empty"><Users size={25}/><b>No faculty records found</b><span>Add faculty in the internal Faculty & Staff register. They will appear here for publication settings.</span></div> :
            <div className="cwm-teacher-list">{teachers.filter(person => !person.is_principal).map(person => <FacultyEditor key={person.id} person={person} onChange={changes => updateFacultyDraft(person.id, changes)} onSave={() => void saveFaculty(person)} onUpload={event => void handleImageUpload(event, 'faculty', url => updateFacultyDraft(person.id, { public_photo_url: url }))}/>)}</div>}
        </AdminSection>
      )}

        {activeStudioSection === 'news' && (
        <AdminSection icon={Megaphone} title="Internal announcements → public website" description="Notices created in the internal Announcements module are listed here. Turn on public display only after the college approves them; edits to the internal record are reflected on the website automatically.">
          {internalAnnouncements.length === 0 ? <div className="cwm-empty"><Megaphone size={25}/><b>No internal announcements yet</b><span>Create a notice in the internal Announcements module. It will appear here for public-release approval.</span></div> :
            <div className="cwm-internal-announcement-list">{internalAnnouncements.map(item => (
              <article className={item.is_public ? 'cwm-internal-announcement is-public' : 'cwm-internal-announcement'} key={item.id}>
                <div className="cwm-internal-announcement-copy">
                  <div className="cwm-internal-announcement-meta"><span>{item.audience.replaceAll('_', ' ')}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div>
                  <h3>{item.title}</h3><p>{item.body}</p>
                  {item.image_url && <img className="cwm-announcement-image" src={item.image_url} alt={item.title + ' poster'}/>}
                  <label className="cwm-upload cwm-upload-small"><Upload size={14}/><span>{item.image_url ? 'Replace poster image' : 'Add poster image'}</span><input type="file" accept="image/*" disabled={uploading} onChange={event => void handleAnnouncementImageUpload(event, item)}/></label>
                  <small>{item.is_public ? 'Visible on the external website' : 'Internal only'}</small>
                </div>
                <button type="button" className={item.is_public ? 'cwm-publish-toggle is-public' : 'cwm-publish-toggle'} onClick={() => void setInternalAnnouncementPublic(item, !item.is_public)}>{item.is_public ? 'Remove from website' : 'Publish on website'}</button>
              </article>
            ))}</div>}
          <p className="cwm-help">The external News & Announcements page reads these same records from the database. Internal changes to a published title or message flow through on the next automatic refresh.</p>
        </AdminSection>
      )}

        {activeStudioSection === 'campus' && (
        <AdminSection icon={Building2} title="Campus, location & facilities" description="Use the college's verified location and add each facility only after the college confirms it.">
          <TextArea label="Campus introduction" value={content.campusIntro} onChange={value => set('campusIntro', value)} rows={3}/>
          <TextInput label="Campus address for the website" value={content.contactAddress} onChange={value => set('contactAddress', value)} placeholder="Badin, Sindh, Pakistan"/>
          <div className="cwm-facility-editor"><div className="cwm-facility-add"><input value={newFacility} onChange={event => setNewFacility(event.target.value)} placeholder="Add a verified campus facility"/><button type="button" onClick={() => { if (newFacility.trim()) { set('facilities', [...content.facilities, newFacility.trim()]); setNewFacility('') } }}><Plus size={16}/> Add</button></div>
            <div className="cwm-facility-chips">{content.facilities.map(item => <span key={item}>{item}<button type="button" aria-label={'Remove ' + item} onClick={() => set('facilities', content.facilities.filter(value => value !== item))}><X size={12}/></button></span>)}</div>
          </div>
        </AdminSection>
      )}

        {activeStudioSection === 'gallery' && (
        <AdminSection icon={ImagePlus} title="Campus photographs & gallery" description="Upload or link authentic college photographs and assign each one to its correct gallery category.">
          <div className="cwm-bulk-upload">
            <div><b>Import the approved GIDC image ZIP</b><span>One archive upload imports classrooms, campus, student-life, facilities, Events and the Pakistan Navy poster. The poster becomes a public internal announcement. The unidentified office portrait and logo reference are skipped automatically.</span></div>
            <div className="cwm-bulk-upload-actions">
              <label className="cwm-upload"><Upload size={17}/><span>{uploading ? 'Importing archive…' : 'Import ZIP archive'}</span><input type="file" accept=".zip,application/zip" disabled={uploading} onChange={event => void handleArchiveUpload(event)}/></label>
              <label className="cwm-upload cwm-upload-secondary"><ImagePlus size={16}/><span>Or select images</span><input type="file" accept="image/*" multiple disabled={uploading} onChange={event => void handleBulkPhotoUpload(event)}/></label>
            </div>
          </div>
          <p className="cwm-help">Placement guide: campus/building views go under Main campus; classroom photos under Academics & classrooms; room and shelf photographs under Campus facilities; student-only assemblies under Student life; staff presentations, mixed student-and-teacher group photographs, guest visits and sessions under College events. The fifth image is classified as an Event, not Student life.</p>
          {content.gallery.map((photo, index) => <div className="cwm-repeat-card" key={photo.id}>
            <div className="cwm-repeat-top"><b>Photograph {index + 1}</b><button type="button" aria-label="Remove photograph" onClick={() => set('gallery', content.gallery.filter(item => item.id !== photo.id))}><Trash2 size={15}/></button></div>
            <div className="cwm-fields-two"><TextInput label="Photo title" value={photo.title} onChange={value => updatePhoto(photo.id, { title: value })}/><label className="cwm-field"><span>Category</span><select value={photo.category} onChange={event => updatePhoto(photo.id, { category: event.target.value as PhotoCategory })}>{categories.map(item => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label></div>
            <div className="cwm-fields-two"><TextInput label="Image URL" value={photo.imageUrl} onChange={value => updatePhoto(photo.id, { imageUrl: value })}/><TextInput label="Original source link" value={photo.sourceUrl} onChange={value => updatePhoto(photo.id, { sourceUrl: value })}/></div>
            <div className="cwm-fields-two"><TextInput label="Image description" value={photo.alt} onChange={value => updatePhoto(photo.id, { alt: value })}/><label className="cwm-upload cwm-upload-small"><Upload size={15}/><span>Upload photo</span><input type="file" accept="image/*" disabled={uploading} onChange={event => void handleImageUpload(event, 'gallery', url => updatePhoto(photo.id, { imageUrl: url }))}/></label></div>
            <label className="cwm-check"><input type="checkbox" checked={photo.published} onChange={event => updatePhoto(photo.id, { published: event.target.checked })}/> Publish this photograph in the public gallery</label>
          </div>)}
          <button type="button" className="cwm-add" onClick={addPhoto}><Plus size={16}/> Add gallery photograph</button>
        </AdminSection>
      )}

        {activeStudioSection === 'news' && (
        <AdminSection icon={Megaphone} title="Additional website notices" description="Use this for special website-only posts or image-led notices that are not created in the internal Announcements module.">
          {content.news.map((notice, index) => <div className="cwm-repeat-card" key={notice.id}>
            <div className="cwm-repeat-top"><b>Announcement {index + 1}</b><button type="button" aria-label="Remove announcement" onClick={() => set('news', content.news.filter(item => item.id !== notice.id))}><Trash2 size={15}/></button></div>
            <div className="cwm-fields-two"><TextInput label="Title" value={notice.title} onChange={value => updateNotice(notice.id, { title: value })}/><TextInput label="Publication date" type="date" value={notice.date} onChange={value => updateNotice(notice.id, { date: value })}/></div>
            <TextArea label="Announcement details" value={notice.body} onChange={value => updateNotice(notice.id, { body: value })} rows={3}/>
            <TextInput label="Official notice / source link (optional)" value={notice.url} onChange={value => updateNotice(notice.id, { url: value })}/>
            <div className="cwm-fields-two"><TextInput label="Announcement image URL (optional)" value={notice.imageUrl || ''} onChange={value => updateNotice(notice.id, { imageUrl: value })}/><label className="cwm-upload cwm-upload-small"><Upload size={15}/><span>Upload notice image</span><input type="file" accept="image/*" disabled={uploading} onChange={event => void handleImageUpload(event, 'news', url => updateNotice(notice.id, { imageUrl: url }))}/></label></div>
            <label className="cwm-check"><input type="checkbox" checked={notice.published} onChange={event => updateNotice(notice.id, { published: event.target.checked })}/> Publish this announcement</label>
          </div>)}
          <button type="button" className="cwm-add" onClick={addNotice}><Plus size={16}/> Add college announcement</button>
        </AdminSection>
      )}

        {activeStudioSection === 'publications' && (
        <AdminSection icon={BookMarked} title="E-magazine" description="Prepare the e-magazine section now. Add PDF issues and cover artwork when each issue is ready.">
          {content.magazines.map((issue, index) => <div className="cwm-repeat-card" key={issue.id}>
            <div className="cwm-repeat-top"><b>Magazine issue {index + 1}</b><button type="button" aria-label="Remove magazine issue" onClick={() => set('magazines', content.magazines.filter(item => item.id !== issue.id))}><Trash2 size={15}/></button></div>
            <div className="cwm-fields-two"><TextInput label="Magazine title" value={issue.title} onChange={value => updateMagazine(issue.id, { title: value })}/><TextInput label="Issue / volume" value={issue.issue} onChange={value => updateMagazine(issue.id, { issue: value })}/></div>
            <div className="cwm-fields-two"><TextInput label="Year" value={issue.year} onChange={value => updateMagazine(issue.id, { year: value })}/><TextInput label="PDF issue URL" value={issue.pdfUrl} onChange={value => updateMagazine(issue.id, { pdfUrl: value })}/></div>
            <label className="cwm-upload cwm-upload-small"><Upload size={15}/><span>{uploading ? 'Uploading PDF…' : 'Upload PDF issue'}</span><input type="file" accept="application/pdf,.pdf" disabled={uploading} onChange={event => void handleMagazinePdfUpload(event, issue)}/></label>
            <div className="cwm-fields-two"><TextInput label="Cover image URL" value={issue.coverUrl} onChange={value => updateMagazine(issue.id, { coverUrl: value })}/><label className="cwm-upload cwm-upload-small"><Upload size={15}/><span>Upload cover</span><input type="file" accept="image/*" disabled={uploading} onChange={event => void handleImageUpload(event, 'magazine-covers', url => updateMagazine(issue.id, { coverUrl: url }))}/></label></div>
            <label className="cwm-check"><input type="checkbox" checked={issue.published} onChange={event => updateMagazine(issue.id, { published: event.target.checked })}/> Publish this magazine issue</label>
          </div>)}
          <button type="button" className="cwm-add" onClick={addMagazine}><Plus size={16}/> Add e-magazine issue</button>
        </AdminSection>
      )}

        {activeStudioSection === 'contact' && (
        <AdminSection icon={ShieldCheck} title="Official contact details" description="Enter the correct college phone number and email. Only publish the details after the college confirms them.">
          <div className="cwm-fields-two"><TextInput label="Official telephone" value={content.contactPhone} onChange={value => set('contactPhone', value)} placeholder="Add verified phone number"/><TextInput label="Official email" value={content.contactEmail} onChange={value => set('contactEmail', value)} placeholder="Add verified college email" type="email"/></div>
          <TextInput label="Official website (optional)" value={content.contactWebsite} onChange={value => set('contactWebsite', value)} placeholder="https://"/>
          <p className="cwm-help">The public Contact page displays phone and email only when you enter and publish them here. The address field is managed in the Campus section above.</p>
        </AdminSection>
      )}

        <div className="cwm-bottom-save"><div><b>{published ? 'The live website is protected until you publish changes' : 'Draft changes are private'}</b><span>Save a draft without changing the public site, or publish explicitly when content is approved.</span></div><div className="cwm-bottom-save-actions"><button type="button" className="cwm-save cwm-save-draft" onClick={() => void saveWebsite()} disabled={saving || uploading}><Save size={16}/>{saving ? 'Saving…' : 'Save draft'}</button><button type="button" className="cwm-save" onClick={() => void publishWebsiteChanges()} disabled={saving || uploading}><Globe2 size={16}/>{saving ? 'Working…' : 'Publish changes'}</button></div></div>
      </>}
        </main>
      </div>
    </div>
  )
}

function FacultyEditor({ person, onChange, onSave, onUpload }: { person: Teacher; onChange: (changes: Partial<Teacher>) => void; onSave: () => void; onUpload: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <article className="cwm-faculty-card">
    <div className="cwm-faculty-overview">
      <div className="cwm-faculty-avatar">{person.public_photo_url ? <img src={person.public_photo_url} alt={person.full_name}/> : <Users size={23}/>}</div>
      <div><b>{person.full_name}</b><small>{person.department || person.subject || 'Faculty / staff record'}</small><em>{person.employment_status.replaceAll('_', ' ')}</em></div>
      <label className="cwm-check"><input type="checkbox" checked={person.is_public_profile} onChange={event => onChange({ is_public_profile: event.target.checked, is_principal: event.target.checked ? person.is_principal : false })}/> Publish profile</label>
    </div>
    <div className="cwm-fields-two"><TextInput label="Public designation" value={person.public_designation || ''} onChange={value => onChange({ public_designation: value })} placeholder="Principal / Lecturer / Assistant Professor"/><TextInput label="Public qualification" value={person.public_qualification || ''} onChange={value => onChange({ public_qualification: value })}/></div>
    <div className="cwm-fields-two"><TextInput label="Public photograph URL" value={person.public_photo_url || ''} onChange={value => onChange({ public_photo_url: value })}/><label className="cwm-upload cwm-upload-small"><Upload size={15}/><span>Upload portrait</span><input type="file" accept="image/*" onChange={onUpload}/></label></div>
    <TextArea label="Public profile / biography" value={person.public_bio || ''} onChange={value => onChange({ public_bio: value })} rows={2}/>
    <div className="cwm-faculty-actions"><label className="cwm-check"><input type="checkbox" checked={person.is_principal} disabled={!person.is_public_profile} onChange={event => onChange({ is_principal: event.target.checked })}/> Use as principal profile</label><button type="button" onClick={onSave}><Check size={15}/> Save profile</button></div>
  </article>
}
