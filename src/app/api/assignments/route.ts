import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { findWritableSubject } from '@/lib/ownership'
import { createAssignmentSchema } from '@/lib/schemas/assignment'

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
              score: true,
              isLate: true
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
              isLate: true,
              submissionText: true,
              score: true,
              feedback: true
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

  const parsed = createAssignmentSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    // Kelas selalu diambil dari mapel yang diampu; classId dari body diabaikan (B15, UJ-27).
    const subject = await findWritableSubject(user, input.subjectId)
    if (!subject) {
      return jsonError(403, 'You do not have permission to create assignments for this subject')
    }

    const assignment = await prisma.assignment.create({
      data: {
        title: input.title,
        description: input.description,
        instructions: input.instructions,
        subjectId: subject.id,
        classId: subject.classId,
        teacherId: user.id,
        deadline: input.deadline,
        maxScore: input.maxScore,
        submissionType: input.submissionType,
        isActive: true,
      },
    })

    return NextResponse.json(assignment, { status: 201 })
  } catch (error) {
    console.error('Error creating assignment:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
