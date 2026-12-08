import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = session.user.role

    if (role === 'TEACHER') {
      const quizzes = await prisma.quiz.findMany({
        where: {
          teacherId: session.user.id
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
    } else if (role === 'STUDENT') {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          classes: true
        }
      })

      if (!studentProfile) {
        return NextResponse.json({ error: 'Student profile not found' }, { status: 404 })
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

    return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 })
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { title, description, subjectId, classId, timeLimit, maxScore, passingScore, questions } = data

    // Create quiz with nested questions and answers
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        subjectId,
        classId,
        teacherId: session.user.id,
        timeLimit: parseInt(timeLimit),
        maxScore: parseInt(maxScore),
        passingScore: parseInt(passingScore),
        isActive: true,
        questions: {
          create: questions.map((q: any, index: number) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            score: parseInt(q.score),
            orderIndex: index,
            answers: {
              create: q.answers.map((a: any, aIndex: number) => ({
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
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
