import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  DUPLICATE_SUBJECT_MESSAGE,
  DuplicateSubject,
  InvalidReference,
  adminSubjectSelect,
  findDuplicateSubject,
  lockSubjectName,
  lockTargetClass,
  lockTargetTeacher,
  toAdminSubject,
} from '@/lib/admin-subjects'
import { SUBJECT_LIMITS } from '@/lib/schemas/limits'
import { createSubjectSchema } from '@/lib/schemas/subject'
import type { AdminSubjectsData } from '@/types/api'

/** Semua mapel, aktif dan nonaktif, beserta pilihan kelas dan guru pengampu untuk form admin (FR-ADM-05). */
export async function GET() {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  try {
    const [subjects, classes, teachers] = await Promise.all([
      prisma.subject.findMany({ select: adminSubjectSelect, orderBy: [{ name: 'asc' }, { id: 'asc' }] }),
      prisma.class.findMany({
        select: { id: true, name: true, gradeLevel: true, academicYear: true, isActive: true },
        orderBy: [{ academicYear: 'desc' }, { gradeLevel: 'asc' }, { name: 'asc' }],
      }),
      prisma.teacherProfile.findMany({
        where: { user: { role: 'TEACHER' } },
        select: { id: true, user: { select: { name: true, email: true, isActive: true } } },
        orderBy: { user: { name: 'asc' } },
      }),
    ])
    const data: AdminSubjectsData = {
      subjects: subjects.map(toAdminSubject),
      classes,
      teachers: teachers.map((t) => ({ id: t.id, name: t.user.name, email: t.user.email, isActive: t.user.isActive })),
    }
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching subjects:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Tambah mapel di satu kelas aktif (UJ-14, UJ-15), dengan atau tanpa guru pengampu. Nama yang sama di kelas yang
 * sama ditolak 409.
 */
export async function POST(request: Request) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = createSubjectSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const created = await prisma.$transaction(async (tx) => {
      await lockTargetClass(tx, input.classId)
      if (input.teacherId) await lockTargetTeacher(tx, input.teacherId)
      await lockSubjectName(tx, input.name, input.classId)
      if (await findDuplicateSubject(tx, input.name, input.classId)) throw new DuplicateSubject()
      return tx.subject.create({
        data: {
          name: input.name,
          description: input.description ?? null,
          classId: input.classId,
          teacherId: input.teacherId ?? null,
          kkm: input.kkm ?? SUBJECT_LIMITS.defaultKkm,
        },
        select: adminSubjectSelect,
      })
    })
    return NextResponse.json(toAdminSubject(created), { status: 201 })
  } catch (error) {
    if (error instanceof InvalidReference) {
      return jsonError(400, 'Validation failed', { fields: { [error.field]: error.message } })
    }
    if (error instanceof DuplicateSubject) {
      return jsonError(409, DUPLICATE_SUBJECT_MESSAGE, { code: 'duplicate', fields: { name: DUPLICATE_SUBJECT_MESSAGE } })
    }
    console.error('Error creating subject:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
