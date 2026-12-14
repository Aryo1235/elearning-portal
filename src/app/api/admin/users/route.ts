import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  BCRYPT_COST,
  DUPLICATE_EMAIL_MESSAGE,
  DuplicateEmail,
  MANAGED_ROLES,
  StudentNotFound,
  adminUserSelect,
  findDuplicateEmail,
  isManagedRole,
  lockEmail,
  lockStudents,
  toAdminUser,
} from '@/lib/admin-users'
import { InvalidReference, lockTargetClass } from '@/lib/admin-subjects'
import { isUniqueViolation } from '@/lib/delete-guard'
import { createUserSchema } from '@/lib/schemas/user'
import type { AdminUsersData } from '@/types/api'

/**
 * Akun guru, siswa, dan orang tua, aktif dan nonaktif, beserta pilihan kelas untuk form siswa (FR-ADM-02,
 * FR-ADM-03). `?role=TEACHER|STUDENT|PARENT` membatasi ke satu role; tanpa itu semua role dikirim sekaligus.
 */
export async function GET(request: Request) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  const role = new URL(request.url).searchParams.get('role')
  if (role !== null && !isManagedRole(role)) {
    return jsonError(400, 'Validation failed', { fields: { role: 'Role must be TEACHER, STUDENT, or PARENT' } })
  }

  try {
    const [users, classes] = await Promise.all([
      prisma.user.findMany({
        where: { role: role ?? { in: [...MANAGED_ROLES] } },
        select: adminUserSelect,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      }),
      prisma.class.findMany({
        select: { id: true, name: true, gradeLevel: true, academicYear: true, isActive: true },
        orderBy: [{ academicYear: 'desc' }, { gradeLevel: 'asc' }, { name: 'asc' }],
      }),
    ])
    const data: AdminUsersData = { users: users.map(toAdminUser), classes }
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching users:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Tambah akun guru, siswa, atau orang tua (UJ-05, UJ-06, UJ-08, UJ-09, UJ-11). Password disimpan sebagai hash bcrypt
 * (NFR-01). Email yang sudah dipakai akun mana pun ditolak 409. Siswa langsung masuk ke satu kelas aktif (KT-18 a).
 * Orang tua langsung terhubung ke anak di `studentIds` (boleh kosong, KT-29 a); id yang bukan akun siswa ditolak 400.
 */
export async function POST(request: Request) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = createUserSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    // Hash dibuat di luar transaksi: bcrypt sengaja lambat dan tidak perlu menahan kunci.
    const password = await bcrypt.hash(input.password, BCRYPT_COST)
    const created = await prisma.$transaction(async (tx) => {
      // Rujukan dikunci sebelum email, dengan urutan yang sama seperti PATCH (akun, rujukan, lalu email).
      if (input.role === 'STUDENT') await lockTargetClass(tx, input.classId)
      const children = input.role === 'PARENT' ? await lockStudents(tx, 'studentIds', input.studentIds ?? []) : []
      await lockEmail(tx, input.email)
      if (await findDuplicateEmail(tx, input.email)) throw new DuplicateEmail()
      return tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          password,
          role: input.role,
          ...(input.role === 'TEACHER' && { teacherProfile: { create: {} } }),
          ...(input.role === 'STUDENT' && {
            studentProfile: { create: { classes: { connect: [{ id: input.classId }] } } },
          }),
          ...(input.role === 'PARENT' && {
            parentProfile: {
              create: { studentLinks: { create: children.map((child) => ({ studentId: child.profileId })) } },
            },
          }),
        },
        select: adminUserSelect,
      })
    })
    return NextResponse.json(toAdminUser(created), { status: 201 })
  } catch (error) {
    if (error instanceof InvalidReference) {
      return jsonError(400, 'Validation failed', { fields: { [error.field]: error.message } })
    }
    if (error instanceof StudentNotFound) {
      return jsonError(400, 'Validation failed', {
        code: 'student_not_found',
        studentIds: error.studentIds,
        fields: { [error.field]: error.message },
      })
    }
    if (error instanceof DuplicateEmail || isUniqueViolation(error, 'User')) {
      return jsonError(409, DUPLICATE_EMAIL_MESSAGE, { code: 'duplicate', fields: { email: DUPLICATE_EMAIL_MESSAGE } })
    }
    console.error('Error creating user:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
