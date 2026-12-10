import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { isPassing } from '@/lib/grading'
import { isUuid } from '@/lib/ids'
import { gradeExpiredAttempts } from '@/lib/quiz-attempt'

type ResultStatus = 'submitted' | 'inProgress' | 'notStarted'

/**
 * Hasil kuis per siswa untuk guru pemilik kuis (FR-GRU-07): waktu kirim, jumlah benar, jumlah soal, nilai,
 * dan siswa kelas tujuan yang belum mengerjakan. Guru lain 403 (UJ-39).
 * Nilai yang dikirim sama dengan yang dilihat siswa: Grade.percentage (KT-03).
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Quiz not found')

  try {
    const owner = await prisma.quiz.findUnique({ where: { id }, select: { teacherId: true } })
    if (!owner) return jsonError(404, 'Quiz not found')
    if (owner.teacherId !== user.id) return jsonError(403, 'You can only view results of your own quizzes')

    // Pengerjaan yang waktunya habis tanpa dikirim dinilai dulu (KT-20 a), supaya daftar lengkap.
    await gradeExpiredAttempts({ quizId: id })

    const quiz = await prisma.quiz.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        title: true,
        timeLimit: true,
        isActive: true,
        createdAt: true,
        class: {
          select: {
            name: true,
            students: {
              where: { user: { isActive: true } },
              select: { id: true, user: { select: { name: true, email: true } } },
            },
          },
        },
        subject: { select: { name: true, kkm: true } },
        _count: { select: { questions: { where: { isActive: true } } } },
        submissions: {
          select: {
            studentId: true,
            startedAt: true,
            submittedAt: true,
            score: true,
            student: { select: { user: { select: { name: true, email: true } } } },
            quizAnswers: { select: { isCorrect: true } },
          },
        },
        grades: { select: { studentId: true, percentage: true } },
      },
    })

    const kkm = quiz.subject.kkm
    const percentage = new Map(quiz.grades.map((grade) => [grade.studentId, grade.percentage]))
    const attempts = new Map(quiz.submissions.map((attempt) => [attempt.studentId, attempt]))

    // Siswa kelas tujuan, ditambah siswa yang sudah mengerjakan walau kini tidak lagi di kelas itu.
    const students = new Map(quiz.class.students.map((student) => [student.id, student.user]))
    for (const attempt of quiz.submissions) {
      if (!students.has(attempt.studentId)) students.set(attempt.studentId, attempt.student.user)
    }

    const results = [...students].map(([studentId, student]) => {
      const attempt = attempts.get(studentId)
      const status: ResultStatus = !attempt ? 'notStarted' : attempt.submittedAt ? 'submitted' : 'inProgress'
      const submitted = status === 'submitted' && attempt
      const score = submitted ? (percentage.get(studentId) ?? attempt.score) : null
      const deadline =
        attempt?.startedAt && quiz.timeLimit ? attempt.startedAt.getTime() + quiz.timeLimit * 60 * 1000 : null
      return {
        studentId,
        name: student.name,
        email: student.email,
        status,
        startedAt: attempt?.startedAt ?? null,
        submittedAt: attempt?.submittedAt ?? null,
        correct: submitted ? attempt.quizAnswers.filter((answer) => answer.isCorrect).length : null,
        total: submitted ? attempt.quizAnswers.length : null,
        score,
        passed: score === null ? null : isPassing(score, kkm),
        // Dinilai server saat waktu habis: waktu kirim dicatat sama dengan batas waktu.
        gradedAtTimeUp: Boolean(submitted && deadline !== null && attempt.submittedAt!.getTime() === deadline),
      }
    })

    return NextResponse.json({
      quiz: {
        id: quiz.id,
        title: quiz.title,
        timeLimit: quiz.timeLimit,
        isActive: quiz.isActive,
        createdAt: quiz.createdAt,
        questionCount: quiz._count.questions,
        class: { name: quiz.class.name },
        subject: quiz.subject,
      },
      results,
    })
  } catch (error) {
    console.error('Error fetching quiz results:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
