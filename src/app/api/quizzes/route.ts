import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'
import { gradeExpiredAttempts } from '@/lib/quiz-attempt'
import { isAttemptExpired } from '@/lib/quiz-time'
import { createQuizSchema } from '@/lib/schemas/quiz'

export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER', 'STUDENT'])
  if (response) return response

  try {
    if (user.role === 'TEACHER') {
      // Pengerjaan yang waktunya habis tanpa dikirim dinilai dulu supaya jumlah pengumpulan lengkap.
      await gradeExpiredAttempts({ quiz: { teacherId: user.id } })
      const quizzes = await prisma.quiz.findMany({
        where: {
          teacherId: user.id
        },
        include: {
          class: {
            select: {
              name: true,
              gradeLevel: true
            }
          },
          subject: {
            select: {
              name: true
            }
          },
          _count: {
            select: {
              // Hanya pengerjaan yang sudah dikirim; yang masih dikerjakan belum dihitung.
              submissions: { where: { submittedAt: { not: null } } },
              questions: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(quizzes)
    } else {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: user.id },
        include: {
          classes: true
        }
      })

      if (!studentProfile) {
        return jsonError(404, 'Student profile not found')
      }

      const classIds = studentProfile.classes.map(c => c.id)
      // Pengerjaan yang waktunya habis tanpa dikirim dinilai dari jawaban tersimpan (KT-20 a).
      await gradeExpiredAttempts({ studentId: studentProfile.id })

      // Soal tidak dikirim di daftar: soal baru dikirim saat siswa mulai (POST /api/quizzes/[id]/start),
      // supaya tidak bisa dibaca sebelum hitung mundur berjalan.
      const quizzes = await prisma.quiz.findMany({
        where: {
          classId: { in: classIds },
          isActive: true
        },
        select: {
          id: true,
          title: true,
          description: true,
          timeLimit: true,
          maxScore: true,
          createdAt: true,
          teacher: { select: { name: true } },
          subject: { select: { name: true, kkm: true } },
          _count: { select: { questions: { where: { isActive: true } } } },
          submissions: {
            where: { studentId: studentProfile.id },
            select: { id: true, score: true, startedAt: true, submittedAt: true }
          },
          grades: {
            where: { studentId: studentProfile.id },
            select: { percentage: true }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      // Waktu habis dihitung dengan jam server, bukan jam perangkat siswa yang bisa salah.
      const now = Date.now()
      return NextResponse.json(
        quizzes.map((quiz) => ({
          ...quiz,
          submissions: quiz.submissions.map((attempt) => ({
            ...attempt,
            expired:
              attempt.submittedAt === null &&
              attempt.startedAt !== null &&
              isAttemptExpired(attempt.startedAt, quiz.timeLimit, now),
          })),
        })),
      )
    }
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response

  const parsed = createQuizSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const subject = await findWritableSubject(user, input.subjectId)
    if (!subject) {
      return jsonError(403, 'You do not have permission to create quizzes for this subject')
    }

    const quiz = await prisma.quiz.create({
      data: {
        title: input.title,
        description: input.description,
        subjectId: subject.id,
        classId: subject.classId,
        teacherId: user.id,
        timeLimit: input.timeLimit ?? null,
        // Nilai kuis selalu skala 0-100 (KT-02).
        maxScore: 100,
        isActive: true,
        questions: {
          create: input.questions.map((q, index) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            orderIndex: index,
            answers: {
              create: q.answers.map((a, aIndex) => ({
                answerText: a.answerText,
                isCorrect: a.isCorrect,
                orderIndex: aIndex,
              })),
            },
          })),
        },
      },
      include: { _count: { select: { questions: true } } },
    })

    return NextResponse.json(quiz, { status: 201 })
  } catch (error) {
    console.error('Error creating quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
