import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'
import { createMaterialSchema } from '@/lib/schemas/material'

const materialInclude = {
  subject: { include: { class: true } },
  teacher: { select: { name: true, email: true } },
} as const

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

  try {
    const subject = await findWritableSubject(user, input.subjectId)
    if (!subject) {
      return jsonError(403, 'You do not have permission to create materials for this subject')
    }

    const material = await prisma.material.create({
      data: {
        title: input.title,
        description: input.description,
        content: input.content,
        fileUrl: input.fileUrl,
        fileType: input.fileType,
        status: input.status,
        subjectId: subject.id,
        classId: subject.classId,
        teacherId: user.id,
      },
      include: materialInclude,
    })

    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    console.error('Error creating material:', error)
    return jsonError(500, 'Failed to create material')
  }
}
