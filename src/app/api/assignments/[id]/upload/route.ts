import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findStudentAssignment, submissionFolder } from '@/lib/assignment-submission'
import { safeFileName } from '@/lib/files'
import { isUuid } from '@/lib/ids'
import { uploadRequestSchema } from '@/lib/schemas/assignment'
import { StorageNotConfigured, createUploadUrl } from '@/lib/storage'

/**
 * Meminta alamat unggah untuk berkas tugas (FR-SIS-04). Browser mengunggah langsung ke `uploadUrl`, lalu
 * mengirim `filePath` lewat POST /api/assignments/[id]/submit. Jenis dan ukuran berkas tidak dibatasi (KT-09).
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Assignment not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = uploadRequestSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const { student, assignment } = await findStudentAssignment(user.id, id)
    if (!student) return jsonError(404, 'Student profile not found')
    if (!assignment) return jsonError(404, 'Assignment not found')
    if (assignment.submissionType === 'TEXT') {
      return jsonError(422, 'This assignment only accepts a text answer', { code: 'text_only' })
    }
    const existing = await prisma.submission.findUnique({
      where: { studentId_assignmentId: { studentId: student.id, assignmentId: assignment.id } },
      select: { score: true },
    })
    if (existing && existing.score !== null) {
      return jsonError(409, 'This assignment has already been graded', { code: 'graded' })
    }

    const filePath = `${submissionFolder(assignment.id, student.id)}${randomUUID()}/${safeFileName(parsed.data.fileName)}`
    return NextResponse.json({ uploadUrl: await createUploadUrl(filePath), filePath }, { status: 201 })
  } catch (error) {
    console.error('Error preparing assignment upload:', error)
    if (error instanceof StorageNotConfigured) {
      return jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })
    }
    return jsonError(500, 'Internal Server Error')
  }
}
