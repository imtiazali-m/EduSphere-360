import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'
import { mkdir, writeFile, stat } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const backupRoot = path.resolve(process.env.RUNNER_TEMP || '/tmp', 'gidc-full-backup')
const storageRoot = path.join(backupRoot, 'storage')
const manifestPath = path.join(backupRoot, 'backup-manifest.json')

function requireEnv(name) {
  const value = process.env[name]
  if (!value || !value.trim()) throw new Error('Required backup environment variable is missing: ' + name)
  return value.trim()
}

function redactSensitive(text) {
  let safe = String(text || '')
  const databaseUrl = process.env.SUPABASE_DB_URL
  if (databaseUrl) {
    safe = safe.replaceAll(databaseUrl, '[REDACTED_DATABASE_URL]')
    try {
      const parsed = new URL(databaseUrl)
      if (parsed.password) safe = safe.replaceAll(decodeURIComponent(parsed.password), '[REDACTED_DATABASE_PASSWORD]')
    } catch {
      safe = safe.replaceAll(databaseUrl, '[REDACTED_DATABASE_URL]')
    }
  }
  for (const name of ['SUPABASE_SERVICE_ROLE_KEY', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']) {
    const secret = process.env[name]
    if (secret) safe = safe.replaceAll(secret, '[REDACTED_' + name + ']')
  }
  return safe
}

function run(command, args, label, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PGCONNECT_TIMEOUT: '20' },
    maxBuffer: 20 * 1024 * 1024,
  })
  if (result.error) throw new Error(label + ' could not start: ' + result.error.message)
  if (result.status !== 0) {
    const diagnostic = redactSensitive(result.stderr || result.stdout || '').slice(-6000)
    throw new Error(label + ' failed (exit ' + result.status + '):\n' + diagnostic)
  }
  if (!options.silent && result.stdout?.trim()) process.stdout.write(redactSensitive(result.stdout))
  if (result.stderr?.trim()) {
    process.stderr.write(redactSensitive(result.stderr))
  }
  return result.stdout || ''
}

function safeObjectPath(bucketId, objectName) {
  const segments = objectName.split('/')
  if (!bucketId || !segments.length || segments.some(s => !s || s === '.' || s === '..' || s.includes('\0'))) {
    throw new Error('Storage returned an unsafe object path; backup stopped.')
  }
  const destination = path.resolve(storageRoot, bucketId, ...segments)
  const allowedRoot = path.resolve(storageRoot) + path.sep
  if (!destination.startsWith(allowedRoot)) throw new Error('Storage object path escapes the backup directory.')
  return destination
}

async function sha256File(filePath) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(filePath)) hash.update(chunk)
  return hash.digest('hex')
}

const projectUrl = requireEnv('SUPABASE_URL').replace(/\/+$/, '')
const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY')
const databaseUrl = requireEnv('SUPABASE_DB_URL')
const client = createClient(projectUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

await mkdir(storageRoot, { recursive: true })

// Export application roles, schema and data through Supabase's supported dump.
// Supabase CLI deliberately omits managed auth/storage/extension schemas.
run('npx', ['--yes', 'supabase@latest', 'db', 'dump', '--remote=' + databaseUrl, '-f', path.join(backupRoot, 'roles.sql'), '--role-only'], 'Supabase roles export')
run('npx', ['--yes', 'supabase@latest', 'db', 'dump', '--remote=' + databaseUrl, '-f', path.join(backupRoot, 'schema.sql')], 'Supabase application schema export')
run('npx', ['--yes', 'supabase@latest', 'db', 'dump', '--remote=' + databaseUrl, '-f', path.join(backupRoot, 'data.sql'), '--use-copy', '--data-only', '-x', 'storage.buckets_vectors', '-x', 'storage.vector_indexes'], 'Supabase application data export')

// Auth user, identity and provider data is highly sensitive. It is kept
// separate inside the encrypted bundle and never uploaded unencrypted.
const pg17BinDir = process.env.PG17_BIN_DIR || '/usr/lib/postgresql/17/bin'
run(path.join(pg17BinDir, 'pg_dump'), [
  '--schema=auth',
  '--data-only',
  '--no-owner',
  '--no-acl',
  '--file', path.join(backupRoot, 'auth-data.sql'),
  databaseUrl,
], 'Supabase Auth data export')

const runtimeQuery = String.raw`select json_build_object(
  'server_version', current_setting('server_version'),
  'server_version_num', current_setting('server_version_num'),
  'extensions', coalesce((
    select json_agg(json_build_object(
      'name', e.extname,
      'version', e.extversion,
      'schema', n.nspname
    ) order by e.extname)
    from pg_extension e
    join pg_namespace n on n.oid = e.extnamespace
  ), '[]'::json)
)::text;`
const runtimeInventory = run(path.join(pg17BinDir, 'psql'), [
  '-X', '-v', 'ON_ERROR_STOP=1', '-A', '-t', '-c', runtimeQuery, databaseUrl,
], 'PostgreSQL extension inventory export', { silent: true })
if (!runtimeInventory.trim()) throw new Error('PostgreSQL runtime inventory export is empty.')
await writeFile(path.join(backupRoot, 'runtime-inventory.json'), runtimeInventory.trim() + String.fromCharCode(10), { flag: 'wx' })

// Supabase CLI excludes the managed auth/storage schemas. Preserve the
// institution-added access policies and custom triggers that live inside
// those schemas as a reviewed inventory for a compatible platform restore.
const managedCustomizationsQuery = [
  "select json_build_object(",
  "  'managed_schema_policies', coalesce((select json_agg(json_build_object('schema',schemaname,'table',tablename,'policy_name',policyname,'roles',roles,'command',cmd,'using_expression',qual,'check_expression',with_check) order by schemaname,tablename,policyname) from pg_policies where schemaname in ('auth','storage')), '[]'::json),",
  "  'managed_schema_triggers', coalesce((select json_agg(json_build_object('schema',ns.nspname,'table',cls.relname,'trigger_name',tr.tgname,'definition',pg_get_triggerdef(tr.oid,true)) order by ns.nspname,cls.relname,tr.tgname) from pg_trigger tr join pg_class cls on cls.oid=tr.tgrelid join pg_namespace ns on ns.oid=cls.relnamespace where ns.nspname in ('auth','storage') and not tr.tgisinternal), '[]'::json)",
  ")::text;"
].join(String.fromCharCode(10))
const managedCustomizations = run(path.join(pg17BinDir, 'psql'), [
  '-X', '-v', 'ON_ERROR_STOP=1', '-A', '-t', '-c', managedCustomizationsQuery, databaseUrl,
], 'Managed schema policy and trigger inventory export', { silent: true })
if (!managedCustomizations.trim()) throw new Error('Managed schema customization inventory export is empty.')
await writeFile(
  path.join(backupRoot, 'managed-schema-customizations.json'),
  managedCustomizations.trim() + String.fromCharCode(10),
  { flag: 'wx' },
)

const { data: buckets, error: bucketsError } = await client.storage.listBuckets()
if (bucketsError) throw new Error('Could not enumerate Storage buckets: ' + bucketsError.message)
if (!Array.isArray(buckets)) throw new Error('Storage bucket enumeration returned an invalid response.')

const bucketManifest = []
const objectManifest = []
let totalObjects = 0
let totalBytes = 0

async function exportFolder(bucketId, prefix, seenPrefixes) {
  if (seenPrefixes.has(prefix)) return
  seenPrefixes.add(prefix)
  let offset = 0
  const limit = 100

  for (;;) {
    const { data: entries, error } = await client.storage.from(bucketId).list(prefix, {
      limit,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    })
    if (error) throw new Error('Could not list objects for configured Storage bucket ' + bucketId + ' (Storage API error: ' + (error.statusCode || 'unknown') + ')')
    if (!Array.isArray(entries)) throw new Error('Invalid Storage listing for ' + bucketId + '/' + prefix)

    for (const entry of entries) {
      if (!entry || typeof entry.name !== 'string' || !entry.name || entry.name === '.' || entry.name === '..' || entry.name.includes('\0')) {
        throw new Error('Storage returned an invalid object name in bucket ' + bucketId)
      }
      const objectName = prefix ? prefix + '/' + entry.name : entry.name
      const isFolder = entry.id === null && !entry.metadata
      if (isFolder) {
        await exportFolder(bucketId, objectName, seenPrefixes)
        continue
      }

      const destination = safeObjectPath(bucketId, objectName)
      await mkdir(path.dirname(destination), { recursive: true })
      const { data: blob, error: downloadError } = await client.storage.from(bucketId).download(objectName)
      if (downloadError || !blob) {
        throw new Error('Could not download an object from configured Storage bucket ' + bucketId + ' (Storage API error: ' + (downloadError?.statusCode || 'unknown') + ')')
      }
      const bytes = Buffer.from(await blob.arrayBuffer())
      await writeFile(destination, bytes, { flag: 'wx' })
      const digest = createHash('sha256').update(bytes).digest('hex')
      const metadataSize = Number(entry.metadata?.size)
      if (Number.isFinite(metadataSize) && metadataSize >= 0 && metadataSize !== bytes.byteLength) {
        throw new Error('Storage object size changed while backing up configured bucket ' + bucketId)
      }

      objectManifest.push({
        bucket_id: bucketId,
        object_path: objectName,
        size_bytes: bytes.byteLength,
        sha256: digest,
        owner_id: entry.owner_id || entry.owner || null,
        content_type: entry.metadata?.mimetype || entry.metadata?.contentType || null,
        cache_control: entry.metadata?.cacheControl || null,
        object_metadata: entry.metadata ?? null,
        user_metadata: entry.user_metadata || entry.userMetadata || null,
        created_at: entry.created_at || null,
        updated_at: entry.updated_at || null,
        last_accessed_at: entry.last_accessed_at || null,
      })
      totalObjects += 1
      totalBytes += bytes.byteLength
    }

    if (entries.length < limit) break
    offset += entries.length
  }
}

for (const bucket of buckets) {
  const bucketId = bucket.id || bucket.name
  const { data: config, error: configError } = await client.storage.getBucket(bucketId)
  if (configError || !config) throw new Error('Could not read configuration for Storage bucket ' + bucketId + ': ' + (configError?.message || 'empty response'))
  bucketManifest.push({
    id: config.id || bucketId,
    name: config.name || bucket.name || bucketId,
    public: Boolean(config.public),
    file_size_limit: config.file_size_limit ?? null,
    allowed_mime_types: config.allowed_mime_types ?? null,
  })
  await exportFolder(bucketId, '', new Set())
}

const fileList = []
for (const name of ['roles.sql', 'schema.sql', 'data.sql', 'auth-data.sql', 'runtime-inventory.json', 'managed-schema-customizations.json']) {
  const filePath = path.join(backupRoot, name)
  const info = await stat(filePath)
  if (!info.isFile() || info.size === 0) throw new Error('Database export file is missing or empty: ' + name)
  fileList.push({ name, size_bytes: info.size, sha256: await sha256File(filePath) })
}

const manifest = {
  format_version: 1,
  created_at: new Date().toISOString(),
  supabase_project_ref: projectUrl.match(/^https:\/\/([^.]+)\.supabase\.co/i)?.[1] || null,
  postgres_database_export: 'Supabase CLI roles/schema/data dumps; managed schemas omitted by CLI',
  auth_export: 'Separate pg_dump --schema=auth --data-only; contains highly sensitive identity/password hash data',
  runtime_inventory: 'PostgreSQL server version and installed extension names/versions/schemas',
  managed_schema_customizations: 'Institution-added policies and non-internal triggers on managed auth/storage schemas, for review before restore',
  storage_export: 'Supabase Storage API downloads; binaries + per-object SHA-256, owner and metadata manifest',
  database_files: fileList,
  storage_buckets: bucketManifest,
  storage_object_count: totalObjects,
  storage_total_bytes: totalBytes,
  storage_objects: objectManifest,
  restore_note: 'Restore is not verified by creation of this bundle alone. Use the documented isolated restore procedure and reconcile auth/storage identities and object paths.',
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
console.log(JSON.stringify({
  database_export_files: fileList.length,
  storage_buckets: bucketManifest.length,
  storage_object_count: totalObjects,
  storage_total_bytes: totalBytes,
  manifest_sha256: await sha256File(manifestPath),
}, null, 2))
