import { prisma } from '@/lib/prisma'
import type { ApiUser } from '@/lib/api-guard'

/**
 * Mapel yang boleh dipakai user untuk membuat materi, tugas, atau kuis.
 *
 * Subject.teacherId merujuk TeacherProfile.id, sedangkan sesi menyimpan User.id (B3),
 * jadi kepemilikan dicek lewat relasi teacher.userId. Guru hanya mendapat mapel yang
 * diampunya; admin boleh memakai mapel mana pun. Mapel atau kelas nonaktif tidak bisa dipakai.
 * Mengembalikan null bila tidak berhak. classId selalu diambil dari sini, bukan dari body.
 */
export async function findWritableSubject(user: ApiUser, subjectId: string) {
  return prisma.subject.findFirst({
    where: {
      id: subjectId,
      isActive: true,
      class: { isActive: true },
      ...(user.role === 'ADMIN' ? {} : { teacher: { userId: user.id } }),
    },
    select: { id: true, classId: true },
  })
}
