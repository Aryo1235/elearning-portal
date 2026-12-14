import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  BCRYPT_COST,
  DUPLICATE_EMAIL_MESSAGE,
  DuplicateEmail,
  adminUserSelect,
  findDuplicateEmail,
  lockEmail,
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

const IN_USE_MESSAGE = 'This account already has learning data; deactivate it instead of deleting it'
const NOT_A_STUDENT_MESSAGE = 'Only student accounts have a class'

/**
 * Ubah nama, email, password (reset oleh admin), status aktif, atau kelas siswa (FR-ADM-02, FR-ADM-03; UJ-07,
 * UJ-10, UJ-44). Akun nonaktif langsung kehilangan sesinya karena status akun dicek setiap kali sesi dibaca (B8).
 * Memindah kelas mengganti seluruh kelas siswa dengan satu kelas aktif (KT-07); pengumpulan dan nilai lama tetap.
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
  const { password, classId, ...input } = parsed.data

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
    if (error instanceof InvalidReference) {
      return jsonError(400, 'Validation failed', { fields: { [error.field]: error.message } })
    }
    if (error instanceof DuplicateEmail || isUniqueViolation(error)) {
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
