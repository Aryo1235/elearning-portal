import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'

/**
 * Pengumpulan satu tugas untuk guru pemiliknya (FR-GRU-08): jawaban, waktu kirim, tanda terlambat, nilai,
 * dan umpan balik per siswa, ditambah siswa kelas tujuan yang belum mengumpulkan. Guru lain 403.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params
  if (!isUuid(id)) return jsonError(404, 'Assignment not found')

  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        instructions: true,
        attachmentUrl: true,
        deadline: true,
        maxScore: true,
        submissionType: true,
        isActive: true,
        teacherId: true,
        class: {
          select: {
            name: true,
            students: {
              where: { user: { isActive: true } },
              select: { id: true, user: { select: { name: true, email: true } } },
            },
          },
        },
        subject: { select: { name: true } },
        submissions: {
          select: {
            id: true,
            studentId: true,
            submittedAt: true,
            isLate: true,
            submissionText: true,
            fileUrl: true,
            score: true,
            feedback: true,
            gradedAt: true,
            student: { select: { user: { select: { name: true, email: true } } } },
          },
        },
      },
    })
    if (!assignment) return jsonError(404, 'Assignment not found')
    if (assignment.teacherId !== user.id) return jsonError(403, 'You can only view submissions of your own assignments')

    // Siswa kelas tujuan, ditambah siswa yang sudah mengumpulkan walau kini tidak lagi di kelas itu.
    const students = new Map(assignment.class.students.map((student) => [student.id, student.user]))
    for (const submission of assignment.submissions) {
      if (!students.has(submission.studentId)) students.set(submission.studentId, submission.student.user)
    }
    const byStudent = new Map(assignment.submissions.map((submission) => [submission.studentId, submission]))

    const rows = [...students].map(([studentId, student]) => {
      const found = byStudent.get(studentId)
      return {
        studentId,
        name: student.name,
        email: student.email,
        submission: found
          ? {
              id: found.id,
              submittedAt: found.submittedAt,
              isLate: found.isLate,
              submissionText: found.submissionText,
              fileUrl: found.fileUrl,
              score: found.score,
              feedback: found.feedback,
              gradedAt: found.gradedAt,
            }
          : null,
      }
    })

    return NextResponse.json({
      assignment: {
        id: assignment.id,
        title: assignment.title,
        description: assignment.description,
        instructions: assignment.instructions,
        attachmentUrl: assignment.attachmentUrl,
        deadline: assignment.deadline,
        maxScore: assignment.maxScore,
        submissionType: assignment.submissionType,
        isActive: assignment.isActive,
        class: { name: assignment.class.name },
        subject: assignment.subject,
      },
      students: rows,
    })
  } catch (error) {
    console.error('Error fetching assignment submissions:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
