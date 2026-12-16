import { FILE_TYPE_MESSAGE, UPLOAD_TYPES, hasAllowedType } from '@/lib/files'

/**
 * Penyimpanan berkas di Supabase Storage (KT-09 b). Hanya untuk server: memakai SUPABASE_SECRET_KEY.
 * Semua berkas ada di satu bucket publik `berkas`, dipisah folder (`tugas/` dan `materi/`).
 */
const BUCKET = 'berkas'
const TIMEOUT = 15_000

/** SUPABASE_URL atau SUPABASE_SECRET_KEY belum diisi. Route menjawab 503, bukan 500. */
export class StorageNotConfigured extends Error {
  constructor() {
    super('SUPABASE_URL or SUPABASE_SECRET_KEY is not set')
  }
}

function config() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '')
  const key = process.env.SUPABASE_SECRET_KEY?.trim()
  if (!url || !key) throw new StorageNotConfigured()
  return { base: `${url}/storage/v1`, key }
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/')

async function call(path: string, init: { method: string; body?: unknown }) {
  const { base, key } = config()
  return fetch(`${base}${path}`, {
    method: init.method,
    headers: {
      apikey: key,
      // Kunci lama (`service_role`, berupa JWT) juga butuh Authorization; kunci `sb_secret_` cukup apikey.
      ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}),
      'Content-Type': 'application/json',
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT),
  })
}

async function fail(action: string, response: Response): Promise<never> {
  throw new Error(`Storage ${action} failed: ${response.status} ${(await response.text()).slice(0, 300)}`)
}

/**
 * Alamat sekali pakai untuk mengunggah langsung dari browser ke penyimpanan. Berkas tidak lewat server
 * aplikasi, karena Vercel menolak body lebih dari 4,5 MB.
 */
export async function createUploadUrl(path: string) {
  const response = await call(`/object/upload/sign/${BUCKET}/${encodePath(path)}`, { method: 'POST', body: {} })
  if (!response.ok) return fail('sign', response)
  const { url } = (await response.json()) as { url: string }
  return `${config().base}${url}`
}

/** Ukuran berkas dalam byte, atau null bila berkasnya tidak ada. */
async function storedFileSize(path: string) {
  const response = await call(`/object/info/${BUCKET}/${encodePath(path)}`, { method: 'GET' })
  if (response.status === 400 || response.status === 404) return null
  if (!response.ok) return fail('info', response)
  const info = (await response.json()) as { size?: number; metadata?: { size?: number } }
  return info.size ?? info.metadata?.size ?? 0
}

const publicPrefix = () => `${config().base}/object/public/${BUCKET}/`

const publicFileUrl = (path: string) => `${publicPrefix()}${encodePath(path)}`

/**
 * Memeriksa berkas yang diserahkan browser: harus berada di `folder` milik pengirim, berjenis `types`, sudah
 * terunggah, dan tidak kosong. Mengembalikan alamat publiknya, atau pesan penolakan untuk field itu.
 */
export async function checkUploadedFile(
  path: string,
  folder: string,
  types: readonly string[] = UPLOAD_TYPES,
): Promise<{ url: string } | { error: string }> {
  const inFolder = path.startsWith(folder) && !path.split('/').includes('..')
  if (inFolder && !hasAllowedType(path.slice(path.lastIndexOf('/') + 1), types)) return { error: FILE_TYPE_MESSAGE }
  const size = inFolder ? await storedFileSize(path) : null
  if (size === null) return { error: 'File was not uploaded' }
  if (size === 0) return { error: 'File is empty' }
  return { url: publicFileUrl(path) }
}

/**
 * Menghapus berkas yang sudah tidak dipakai. Alamat di luar bucket ini dilewati, begitu juga alamat di luar `folder`
 * bila diberikan: tautan video materi boleh berisi alamat apa pun, termasuk berkas orang lain di bucket ini.
 * Kegagalan hanya dicatat, karena data di database sudah benar dan pengguna tidak perlu mengulang.
 */
export async function removeFileByUrl(url: string, folder?: string) {
  try {
    const prefix = publicPrefix()
    if (!url.startsWith(prefix)) return
    const path = decodeURIComponent(url.slice(prefix.length))
    if (folder !== undefined && (!path.startsWith(folder) || path.split('/').includes('..'))) return
    const response = await call(`/object/${BUCKET}`, { method: 'DELETE', body: { prefixes: [path] } })
    if (!response.ok) await fail('delete', response)
  } catch (error) {
    console.error('Error removing stored file:', error)
  }
}
