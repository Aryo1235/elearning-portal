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
      const grades = await prisma.grade.findMany({
        where: {
          teacherId: session.user.id
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  name: true,
                  email: true
                }
              },
              classes: {
                select: {
                  name: true
                }
              }
            }
          },
          subject: {
            select: {
              name: true
            }
          },
          assignment: {
            select: {
              title: true
            }
          },
          quiz: {
            select: {
              title: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(grades)
    } else if (role === 'STUDENT') {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id }
      })

      if (!studentProfile) {
        return NextResponse.json({ error: 'Student profile not found' }, { status: 404 })
      }

      const grades = await prisma.grade.findMany({
        where: {
          studentId: studentProfile.id
        },
        include: {
          subject: {
            select: {
              name: true
            }
          },
          assignment: {
            select: {
              title: true
            }
          },
          quiz: {
            select: {
              title: true
            }
          },
          teacher: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(grades)
    }

    return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 })
  } catch (error) {
    console.error('Error fetching grades:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
