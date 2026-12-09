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

    const { searchParams } = new URL(request.url)
    const role = session.user.role

    if (role === 'TEACHER') {
      // Get teacher profile to find their assignments
      const teacherProfile = await prisma.teacherProfile.findUnique({
        where: { userId: session.user.id }
      })

      if (!teacherProfile) {
        return NextResponse.json({ error: 'Teacher profile not found' }, { status: 404 })
      }

      const assignments = await prisma.assignment.findMany({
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
          submissions: {
            select: {
              id: true,
              score: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(assignments)
    } else if (role === 'STUDENT') {
      // Get student profile to find their class assignments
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

      const assignments = await prisma.assignment.findMany({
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
          submissions: {
            where: {
              studentId: studentProfile.id
            },
            select: {
              id: true,
              submittedAt: true,
              score: true
            }
          }
        },
        orderBy: {
          deadline: 'asc'
        }
      })

      return NextResponse.json(assignments)
    }

    return NextResponse.json({ error: 'Unauthorized role' }, { status: 403 })
  } catch (error) {
    console.error('Error fetching assignments:', error)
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
    const { title, description, subjectId, classId, deadline, maxScore, submissionType, instructions } = data

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        subjectId,
        classId,
        teacherId: session.user.id,
        deadline: new Date(deadline),
        maxScore: parseInt(maxScore),
        submissionType,
        instructions,
        isActive: true
      }
    })

    return NextResponse.json(assignment)
  } catch (error) {
    console.error('Error creating assignment:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
