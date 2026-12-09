import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'

export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER', 'STUDENT'])
  if (response) return response

  try {
    if (user.role === 'TEACHER') {
      const assignments = await prisma.assignment.findMany({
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
    } else {
      // Get student profile to find their class assignments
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
  } catch (error) {
    console.error('Error fetching assignments:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response
  // Validasi field lengkap untuk tugas menyusul di fix/validasi-tugas (B7).
  const data = (json.body ?? {}) as Record<string, unknown>
  if (typeof data.subjectId !== 'string' || !data.subjectId) {
    return jsonError(400, 'Validation failed', { fields: { subjectId: 'Subject is required' } })
  }

  try {
    const subject = await findWritableSubject(user, data.subjectId)
    if (!subject) {
      return jsonError(403, 'You do not have permission to create assignments for this subject')
    }

    const { title, description, deadline, maxScore, submissionType, instructions } = data as {
      title: string
      description?: string
      deadline: string
      maxScore: string | number
      submissionType: 'FILE' | 'TEXT' | 'BOTH'
      instructions?: string
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        subjectId: subject.id,
        classId: subject.classId,
        teacherId: user.id,
        deadline: new Date(deadline),
        maxScore: parseInt(String(maxScore)),
        submissionType,
        instructions,
        isActive: true
      }
    })

    return NextResponse.json(assignment)
  } catch (error) {
    console.error('Error creating assignment:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
