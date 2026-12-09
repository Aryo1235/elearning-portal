import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'
import { createQuizSchema } from '@/lib/schemas/quiz'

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
          // Soal yang dinonaktifkan tidak dikirim ke siswa dan tidak ikut dinilai.
          questions: {
            where: { isActive: true },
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
