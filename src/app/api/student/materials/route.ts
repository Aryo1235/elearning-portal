import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'

export async function GET() {
  const { user, response } = await requireApiRole(['STUDENT'])
  if (response) return response

  try {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      include: { classes: true },
    })
    if (!studentProfile) return jsonError(404, 'Student profile not found')

    // Hanya materi berstatus Terbit dan aktif dari kelas siswa sendiri.
    const materials = await prisma.material.findMany({
      where: {
        classId: { in: studentProfile.classes.map((c) => c.id) },
        status: 'PUBLISHED',
        isActive: true,
      },
      include: {
        subject: { include: { class: true } },
        teacher: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(materials)
  } catch (error) {
    console.error('Error fetching student materials:', error)
    return jsonError(500, 'Failed to fetch materials')
  }
}
