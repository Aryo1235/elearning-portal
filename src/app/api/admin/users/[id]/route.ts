import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  ALREADY_LINKED_MESSAGE,
  AlreadyLinked,
  BCRYPT_COST,
  DUPLICATE_EMAIL_MESSAGE,
  DuplicateEmail,
  StudentNotFound,
  adminUserSelect,
  changeChildren,
  findDuplicateEmail,
  lockEmail,
  lockStudents,
  lockUserRow,
  toAdminUser,
  userInUse,
} from '@/lib/admin-users'
import { InvalidReference, lockTargetClass } from '@/lib/admin-subjects'
import { isDeleteBlocked, isUniqueViolation } from '@/lib/delete-guard'
import { isUuid } from '@/lib/ids'
import { updateUserSchema } from '@/lib/schemas/user'
import type { AdminUser } from '@/types/api'

class UserGone extends Error {}

class UserInUse extends Error {
  constructor(readonly counts: AdminUser['counts']) {
    super('User in use')
  }
}

class NotAStudent extends Error {}

class NotAParent extends Error {
  constructor(readonly field: 'linkStudentIds' | 'unlinkStudentIds') {
    super(NOT_A_PARENT_MESSAGE)
  }
}

const IN_USE_MESSAGE = 'This account already has learning data; deactivate it instead of deleting it'
const NOT_A_STUDENT_MESSAGE = 'Only student accounts have a class'
const NOT_A_PARENT_MESSAGE = 'Only parent accounts have linked children'

/**
 * Ubah nama, email, password (reset oleh admin), status aktif, kelas siswa, atau anak yang terhubung ke orang tua
 * (FR-ADM-02 sampai FR-ADM-04; UJ-07, UJ-10, UJ-12, UJ-13, UJ-44). Akun nonaktif langsung kehilangan sesinya karena
 * status akun dicek setiap kali sesi dibaca (B8). Memindah kelas mengganti seluruh kelas siswa dengan satu kelas
 * aktif (KT-07); pengumpulan dan nilai lama tetap. Menghubungkan pasangan yang sudah ada ditolak 409 dan tidak ada
 * perubahan lain yang tersimpan; tautan yang diputus langsung menutup akses orang tua ke data anak itu.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'User not found')

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateUserSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const { password, classId, linkStudentIds, unlinkStudentIds, ...input } = parsed.data

  try {
    const hashed = password === undefined ? undefined : await bcrypt.hash(password, BCRYPT_COST)
    const updated = await prisma.$transaction(async (tx) => {
      const current = await lockUserRow(tx, id)
      if (!current) throw new UserGone()
      if (classId !== undefined) {
        if (current.role !== 'STUDENT') throw new NotAStudent()
        const row = await tx.studentProfile.findUniqueOrThrow({
          where: { userId: id },
          select: { classes: { select: { id: true } } },
        })
        // Kelas yang sama tidak diperiksa ulang, supaya siswa di kelas yang kini nonaktif tetap bisa diubah datanya.
        const unchanged = row.classes.length === 1 && row.classes[0].id === classId
        if (!unchanged) await lockTargetClass(tx, classId)
      }
      if (linkStudentIds !== undefined || unlinkStudentIds !== undefined) {
        if (current.role !== 'PARENT') throw new NotAParent(linkStudentIds ? 'linkStudentIds' : 'unlinkStudentIds')
        const children = await lockStudents(tx, 'linkStudentIds', linkStudentIds ?? [])
        // Akun orang tua lama tanpa profil tetap bisa dihubungkan: profilnya dibuat saat itu juga.
        const profile = await tx.parentProfile.upsert({
          where: { userId: id },
          create: { userId: id },
          update: {},
          select: { id: true },
        })
        await changeChildren(tx, profile.id, children, unlinkStudentIds ?? [])
      }
      if (input.email !== undefined) {
        await lockEmail(tx, input.email)
        if (await findDuplicateEmail(tx, input.email, id)) throw new DuplicateEmail()
      }
      return tx.user.update({
        where: { id },
        data: {
          ...input,
          ...(hashed !== undefined && { password: hashed }),
          ...(classId !== undefined && { studentProfile: { update: { classes: { set: [{ id: classId }] } } } }),
        },
        select: adminUserSelect,
      })
    })
    return NextResponse.json(toAdminUser(updated))
  } catch (error) {
    if (error instanceof UserGone) return jsonError(404, 'User not found')
    if (error instanceof NotAStudent) {
      return jsonError(400, 'Validation failed', { fields: { classId: NOT_A_STUDENT_MESSAGE } })
    }
    if (error instanceof NotAParent) {
      return jsonError(400, 'Validation failed', { fields: { [error.field]: error.message } })
    }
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
    if (error instanceof AlreadyLinked) {
      return jsonError(409, ALREADY_LINKED_MESSAGE, {
        code: 'already_linked',
        studentIds: error.studentIds,
        fields: { linkStudentIds: ALREADY_LINKED_MESSAGE },
      })
    }
    // Cadangan bila kunci akun terlewati: tautan ganda tetap dijawab "Sudah terhubung", bukan pesan email kembar.
    if (isUniqueViolation(error, 'ParentStudent')) {
      return jsonError(409, ALREADY_LINKED_MESSAGE, {
        code: 'already_linked',
        studentIds: [],
        fields: { linkStudentIds: ALREADY_LINKED_MESSAGE },
      })
    }
    if (error instanceof DuplicateEmail || isUniqueViolation(error, 'User')) {
      return jsonError(409, DUPLICATE_EMAIL_MESSAGE, { code: 'duplicate', fields: { email: DUPLICATE_EMAIL_MESSAGE } })
    }
    console.error('Error updating user:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus akun yang belum punya data belajar (KT-26). Guru yang masih mengampu mapel, membuat materi, tugas, atau
 * kuis, atau sudah menilai, dan siswa yang sudah mengumpulkan atau punya nilai, ditolak 409; akun seperti itu
 * dinonaktifkan saja. Jumlahnya dihitung setelah baris akun dikunci, dan penolakan basis data (P2003) dibalas 409
 * yang sama.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'User not found')

  try {
    await prisma.$transaction(async (tx) => {
      if (!(await lockUserRow(tx, id))) throw new UserGone()
      const user = toAdminUser(await tx.user.findUniqueOrThrow({ where: { id }, select: adminUserSelect }))
      if (userInUse(user)) throw new UserInUse(user.counts)
      await tx.user.delete({ where: { id } })
    })
    return NextResponse.json({ deleted: true })
  } catch (error) {
    if (error instanceof UserGone) return jsonError(404, 'User not found')
    if (error instanceof UserInUse) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use', counts: error.counts })
    if (isDeleteBlocked(error)) return jsonError(409, IN_USE_MESSAGE, { code: 'in_use' })
    console.error('Error deleting user:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
