import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

/** Tugas aktif untuk kelas siswa ini. Tugas kelas lain sama dengan tidak ada (FR-SIS-04 f). */
export async function findStudentAssignment(userId: string, assignmentId: string) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true, classes: { select: { id: true } } },
  })
  if (!student) return { student: null, assignment: null }
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, isActive: true, classId: { in: student.classes.map((c) => c.id) } },
    select: { id: true, deadline: true, submissionType: true },
  })
  return { student, assignment }
}

/**
 * Membaca tugas sambil menahannya sampai transaksi selesai. Guru yang mengubah atau menghapus tugas memakai
 * `lockAssignmentForChange`, yang menunggu kunci ini, jadi tenggat dan jenis yang dibaca di sini tetap berlaku.
 * Urutan kunci di semua route: tugas dulu, baru pengumpulan, supaya tidak saling menunggu.
 */
export async function holdAssignment(tx: Prisma.TransactionClient, assignmentId: string) {
  await tx.$queryRaw`SELECT id FROM "Assignment" WHERE id = ${assignmentId} FOR SHARE`
  return tx.assignment.findUnique({
    where: { id: assignmentId },
    select: { deadline: true, submissionType: true, isActive: true, maxScore: true },
  })
}

/** Persentase nilai tugas untuk `Grade.percentage`: nilai / nilai maksimal x 100, 2 desimal (KT-03). */
export const scorePercentage = (score: number, maxScore: number) => Math.round((score / maxScore) * 10000) / 100

/** Mengunci tugas untuk diubah atau dihapus. Mengembalikan keadaan terbaru beserta jumlah pengumpulannya. */
export async function lockAssignmentForChange(tx: Prisma.TransactionClient, assignmentId: string) {
  await tx.$queryRaw`SELECT id FROM "Assignment" WHERE id = ${assignmentId} FOR UPDATE`
  return tx.assignment.findUnique({
    where: { id: assignmentId },
    select: {
      deadline: true,
      maxScore: true,
      attachmentUrl: true,
      _count: { select: { submissions: true } },
    },
  })
}

/** Folder berkas satu siswa untuk satu tugas. Siswa hanya boleh menyerahkan berkas dari folder ini. */
export const submissionFolder = (assignmentId: string, studentId: string) => `tugas/${assignmentId}/${studentId}/`

/** Folder lampiran tugas milik satu guru. Tidak memakai id tugas, karena berkas diunggah sebelum tugasnya dibuat. */
export const attachmentFolder = (userId: string) => `tugas/lampiran/${userId}/`
