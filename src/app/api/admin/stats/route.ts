import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import type { AdminStats, AdminUserRole, CountByStatus } from '@/types/api'

/** Role yang dikelola di halaman Akun pengguna. Akun admin tidak dihitung. */
const ROLES = ['TEACHER', 'STUDENT', 'PARENT'] as const satisfies readonly AdminUserRole[]

function byStatus(rows: { isActive: boolean; _count: { _all: number } }[]): CountByStatus {
  const counts = { active: 0, inactive: 0 }
  for (const row of rows) counts[row.isActive ? 'active' : 'inactive'] += row._count._all
  return counts
}

/**
 * Angka ringkas Beranda admin (KT-15 b): jumlah akun guru, siswa, dan orang tua, jumlah kelas, dan jumlah mapel,
 * masing-masing dipisah aktif dan nonaktif. Semua angka langsung dari database, tanpa cache.
 */
export async function GET() {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  try {
    // Satu snapshot (REPEATABLE READ): kelima angka berasal dari keadaan database yang sama.
    const { users, classes, subjects } = await prisma.$transaction(
      async (tx) => ({
        users: await tx.user.groupBy({
          by: ['role', 'isActive'],
          where: { role: { in: [...ROLES] } },
          _count: { _all: true },
        }),
        classes: await tx.class.groupBy({ by: ['isActive'], _count: { _all: true } }),
        subjects: await tx.subject.groupBy({ by: ['isActive'], _count: { _all: true } }),
      }),
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    )

    const stats: AdminStats = {
      accounts: {
        TEACHER: byStatus(users.filter((row) => row.role === 'TEACHER')),
        STUDENT: byStatus(users.filter((row) => row.role === 'STUDENT')),
        PARENT: byStatus(users.filter((row) => row.role === 'PARENT')),
      },
      classes: byStatus(classes),
      subjects: byStatus(subjects),
    }
    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
