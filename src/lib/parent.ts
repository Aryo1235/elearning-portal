import { prisma } from '@/lib/prisma'
import { isUuid } from '@/lib/ids'
import { gradeExpiredAttempts } from '@/lib/quiz-attempt'
import { averagePercentage, childAssignmentStatus, completionPercentage } from '@/lib/progress'

/**
 * Akses data anak untuk orang tua (FR-ORT-02 s.d. 04, B9). Orang tua hanya membaca data anak yang
 * tertaut lewat ParentStudent. Satu orang tua boleh punya banyak anak dan satu anak boleh punya
 * beberapa akun orang tua (KT-23 a). Semua fungsi di sini hanya membaca.
 */

const classSelect = { id: true, name: true, gradeLevel: true } as const

/** Anak yang tertaut ke akun orang tua ini, urut nama. Daftar kosong bila belum ada tautan. */
export async function listChildren(parentUserId: string) {
  const links = await prisma.parentStudent.findMany({
    where: { parent: { userId: parentUserId } },
    select: {
      student: {
        select: {
          id: true,
          user: { select: { name: true } },
          classes: { select: classSelect, orderBy: { name: 'asc' } },
        },
      },
    },
  })
  return links
    .map(({ student }) => ({ id: student.id, name: student.user.name, classes: student.classes }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Profil anak bila `studentId` tertaut ke orang tua ini, selain itu null (dijawab 403, UJ-63).
 * Id yang bukan UUID atau tidak ada juga null, supaya keberadaan siswa lain tidak bocor.
 */
export async function findChild(parentUserId: string, studentId: string) {
  if (!isUuid(studentId)) return null
  const link = await prisma.parentStudent.findFirst({
    where: { studentId, parent: { userId: parentUserId } },
    select: {
      student: {
        select: {
          id: true,
          user: { select: { name: true } },
          classes: { select: classSelect, orderBy: { name: 'asc' } },
        },
      },
    },
  })
  if (!link) return null
  const { student } = link
  return { id: student.id, name: student.user.name, classes: student.classes }
}

export type Child = NonNullable<Awaited<ReturnType<typeof findChild>>>

/**
 * Nilai anak, sama persis dengan GET /api/grades untuk siswa itu (FR-ORT-04), ditambah umpan balik
 * guru pada tugas yang dinilai (UJ-66). Kuis yang waktunya habis dinilai dulu (KT-20 a).
 */
export async function childGrades(studentId: string) {
  await gradeExpiredAttempts({ studentId })
  const grades = await prisma.grade.findMany({
    where: { studentId },
    select: {
      id: true,
      score: true,
      maxScore: true,
      percentage: true,
      createdAt: true,
      subject: { select: { name: true, kkm: true } },
      assignment: {
        select: {
          title: true,
          submissions: { where: { studentId }, select: { feedback: true }, take: 1 },
        },
      },
      quiz: { select: { title: true } },
      teacher: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return grades.map(({ assignment, ...grade }) => ({
    ...grade,
    assignment: assignment ? { title: assignment.title } : null,
    feedback: assignment?.submissions[0]?.feedback ?? null,
  }))
}

/**
 * Tugas aktif di kelas anak beserta status pengumpulannya (FR-ORT-03). Isi jawaban dan berkas
 * siswa tidak dikirim; orang tua hanya melihat status, waktu kirim, nilai, dan umpan balik.
 */
export async function childAssignments(child: Child, now: number) {
  const assignments = await prisma.assignment.findMany({
    where: { classId: { in: child.classes.map((c) => c.id) }, isActive: true },
    select: {
      id: true,
      title: true,
      deadline: true,
      maxScore: true,
      subject: { select: { name: true } },
      teacher: { select: { name: true } },
      submissions: {
        where: { studentId: child.id },
        select: { submittedAt: true, isLate: true, score: true, feedback: true },
        take: 1,
      },
    },
    orderBy: { deadline: 'asc' },
  })
  const items = assignments.map(({ submissions, ...assignment }) => {
    const submission = submissions[0] ?? null
    return {
      ...assignment,
      status: childAssignmentStatus(assignment.deadline, submission, now),
      submittedAt: submission?.submittedAt ?? null,
      // Tetap dikirim setelah dinilai, karena siswa juga tetap melihat label Terlambat (FR-ORT-03 c).
      isLate: submission?.isLate ?? false,
      score: submission?.score ?? null,
      feedback: submission?.feedback ?? null,
    }
  })
  const submitted = items.filter((item) => item.submittedAt !== null).length
  return {
    summary: {
      total: items.length,
      submitted,
      completion: completionPercentage(submitted, items.length),
    },
    assignments: items,
  }
}

/** Ringkasan perkembangan (FR-ORT-02): kelas, jumlah materi, kuis sudah/belum, tugas, dan rata-rata nilai. */
export async function childProgress(child: Child, now: number) {
  const classIds = child.classes.map((c) => c.id)
  // Dipanggil sebelum menghitung kuis selesai, supaya kuis yang waktunya habis ikut terhitung (KT-20 a).
  const grades = await childGrades(child.id)
  const [materials, quizzes, assignments] = await Promise.all([
    prisma.material.count({ where: { classId: { in: classIds }, status: 'PUBLISHED', isActive: true } }),
    prisma.quiz.findMany({
      where: { classId: { in: classIds }, isActive: true },
      select: { submissions: { where: { studentId: child.id }, select: { submittedAt: true }, take: 1 } },
    }),
    childAssignments(child, now),
  ])
  const quizzesDone = quizzes.filter((quiz) => quiz.submissions[0]?.submittedAt).length
  return {
    child,
    materials: { published: materials },
    quizzes: { total: quizzes.length, done: quizzesDone, notDone: quizzes.length - quizzesDone },
    assignments: assignments.summary,
    grades: { count: grades.length, average: averagePercentage(grades) },
  }
}
