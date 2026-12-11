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

/** Folder berkas satu siswa untuk satu tugas. Siswa hanya boleh menyerahkan berkas dari folder ini. */
export const submissionFolder = (assignmentId: string, studentId: string) => `tugas/${assignmentId}/${studentId}/`

/** Folder lampiran tugas milik satu guru. Tidak memakai id tugas, karena berkas diunggah sebelum tugasnya dibuat. */
export const attachmentFolder = (userId: string) => `tugas/lampiran/${userId}/`
