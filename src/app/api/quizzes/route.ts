import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'

// Bentuk body sementara. Validasi zod untuk kuis menyusul di feat/validasi-kuis-server (B7, B10).
interface QuizAnswerInput {
  answerText: string
  isCorrect: boolean
}
interface QuizQuestionInput {
  questionText: string
  questionType: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER'
  score: string | number
  answers: QuizAnswerInput[]
}
interface QuizBody {
  title: string
  description?: string
  subjectId?: unknown
  timeLimit?: string | number
  maxScore?: string | number
  passingScore?: string | number
  questions: QuizQuestionInput[]
}

/** Hanya nilai yang benar-benar kosong yang dianggap tidak diisi; angka 0 tetap 0. */
const toInt = (value: unknown) =>
  value === undefined || value === null || value === '' ? undefined : parseInt(String(value), 10)

export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER', 'STUDENT'])
  if (response) return response

  try {
    if (user.role === 'TEACHER') {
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
              submissions: true,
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

      const quizzes = await prisma.quiz.findMany({
        where: {
          classId: { in: classIds },
          isActive: true
        },
        include: {
          teacher: {
            select: {
              name: true
            }
          },
          subject: {
            select: {
              name: true
            }
          },
          questions: {
            select: {
              id: true,
              questionText: true,
              questionType: true,
              score: true,
              orderIndex: true,
              answers: {
                select: {
                  id: true,
                  answerText: true,
                  orderIndex: true
                },
                orderBy: {
                  orderIndex: 'asc'
                }
              }
            },
            orderBy: {
              orderIndex: 'asc'
            }
          },
          submissions: {
            where: {
              studentId: studentProfile.id
            },
            select: {
              id: true,
              score: true,
              submittedAt: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(quizzes)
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
  const data = (json.body ?? {}) as QuizBody
  if (typeof data.subjectId !== 'string' || !data.subjectId) {
    return jsonError(400, 'Validation failed', { fields: { subjectId: 'Subject is required' } })
  }

  try {
    const subject = await findWritableSubject(user, data.subjectId)
    if (!subject) {
      return jsonError(403, 'You do not have permission to create quizzes for this subject')
    }

    const { title, description, timeLimit, maxScore, passingScore, questions } = data

    // Create quiz with nested questions and answers
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        subjectId: subject.id,
        classId: subject.classId,
        teacherId: user.id,
        timeLimit: toInt(timeLimit) ?? null,
        maxScore: toInt(maxScore),
        passingScore: toInt(passingScore),
        isActive: true,
        questions: {
          create: questions.map((q, index) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            score: parseInt(String(q.score)),
            orderIndex: index,
            answers: {
              create: q.answers.map((a, aIndex) => ({
                answerText: a.answerText,
                isCorrect: a.isCorrect,
                orderIndex: aIndex
              }))
            }
          }))
        }
      }
    })

    return NextResponse.json(quiz)
  } catch (error) {
    console.error('Error creating quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
