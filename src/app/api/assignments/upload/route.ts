import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { attachmentFolder } from '@/lib/assignment-submission'
import { safeFileName } from '@/lib/files'
import { uploadRequestSchema } from '@/lib/schemas/assignment'
import { StorageNotConfigured, createUploadUrl } from '@/lib/storage'

/**
 * Meminta alamat unggah untuk lampiran tugas (FR-GRU-03). Browser mengunggah langsung ke `uploadUrl`, lalu
 * mengirim `filePath` sebagai `attachmentPath` lewat POST /api/assignments.
 */
export async function POST(request: Request) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = uploadRequestSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const filePath = `${attachmentFolder(user.id)}${randomUUID()}/${safeFileName(parsed.data.fileName)}`
    return NextResponse.json({ uploadUrl: await createUploadUrl(filePath), filePath }, { status: 201 })
  } catch (error) {
    console.error('Error preparing attachment upload:', error)
    if (error instanceof StorageNotConfigured) {
      return jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })
    }
    return jsonError(500, 'Internal Server Error')
  }
}
