type UploadResult = 'ok' | 'tooLarge' | 'failed'

/**
 * Mengunggah berkas dari browser langsung ke alamat penyimpanan. Memakai XMLHttpRequest karena fetch tidak
 * memberi tahu kemajuan unggah, sedangkan berkas besar di koneksi lambat bisa butuh beberapa menit.
 */
function putFile(url: string, file: File, onProgress: (percent: number) => void): Promise<UploadResult> {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest()
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.floor((event.loaded / event.total) * 100))
    }
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) return resolve('ok')
      // Supabase membalas 400 dengan statusCode "413" di badan respons untuk berkas yang melewati batas paket.
      const tooLarge = request.status === 413 || /"statusCode"\s*:\s*"413"/.test(request.responseText)
      resolve(tooLarge ? 'tooLarge' : 'failed')
    }
    request.onerror = () => resolve('failed')
    request.onabort = () => resolve('failed')
    request.send(file)
  })
}

/** Berkas pilihan pengguna. `path` terisi setelah terunggah, jadi tidak diunggah dua kali bila pengiriman diulang. */
export interface PickedFile {
  file: File
  path?: string
}

type StoreResult =
  | { status: 'ok'; filePath: string }
  | { status: 'rejected'; response: Response }
  | { status: 'tooLarge' | 'failed' }

/** Meminta alamat unggah ke `endpoint` milik portal, lalu mengunggah berkasnya ke penyimpanan. */
export async function storeFile(
  endpoint: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<StoreResult> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName: file.name }),
  })
  if (!response.ok) return { status: 'rejected', response }
  const { uploadUrl, filePath } = (await response.json()) as { uploadUrl: string; filePath: string }
  const result = await putFile(uploadUrl, file, onProgress)
  return result === 'ok' ? { status: 'ok', filePath } : { status: result }
}
