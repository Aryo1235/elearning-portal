import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { lockWritableSubject } from '@/lib/ownership'
import { materialFileTypes, materialFolder, materialInclude, planMaterialFile } from '@/lib/materials'
import { createMaterialSchema } from '@/lib/schemas/material'
import { StorageNotConfigured, checkUploadedFile } from '@/lib/storage'

export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER', 'ADMIN'])
  if (response) return response

  try {
    const materials = await prisma.material.findMany({
      where: user.role === 'TEACHER' ? { teacherId: user.id } : {},
      include: materialInclude,
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(materials)
  } catch (error) {
    console.error('Error fetching materials:', error)
    return jsonError(500, 'Failed to fetch materials')
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(['TEACHER', 'ADMIN'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response

  const parsed = createMaterialSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data
  const plan = planMaterialFile({ fileType: null, fileUrl: null }, input)
  if (!plan.ok) return jsonError(400, 'Validation failed', { fields: { [plan.field]: plan.message } })

  try {
    // Berkas Dokumen dan Gambar harus sudah terunggah ke folder materi milik pengirim (POST /api/materials/upload).
    let fileUrl = plan.data.fileUrl
    if (plan.upload && input.filePath) {
      const checked = await checkUploadedFile(
        input.filePath,
        materialFolder(user.id),
        materialFileTypes(plan.data.fileType),
      )
      if ('error' in checked) return jsonError(400, 'Validation failed', { fields: { filePath: checked.error } })
      fileUrl = checked.url
    }

    // Mapel dibaca dan materi disimpan dalam satu transaksi dengan baris mapel terkunci (lockWritableSubject).
    const material = await prisma.$transaction(async (tx) => {
      const subject = await lockWritableSubject(tx, user, input.subjectId)
      if (!subject) return null
      return tx.material.create({
        data: {
          title: input.title,
          description: input.description,
          content: input.content,
          fileUrl,
          fileType: plan.data.fileType,
          status: input.status,
          subjectId: subject.id,
          classId: subject.classId,
          teacherId: user.id,
        },
        include: materialInclude,
      })
    })
    if (!material) {
      return jsonError(403, 'You do not have permission to create materials for this subject')
    }

    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    console.error('Error creating material:', error)
    if (error instanceof StorageNotConfigured) {
      return jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })
    }
    return jsonError(500, 'Failed to create material')
  }
}
