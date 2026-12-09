import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'

/** Mapel yang diampu guru beserta kelasnya, untuk pilihan di form materi, tugas, dan kuis. */
export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response

  try {
    // Sama dengan aturan findWritableSubject: hanya mapel dan kelas aktif yang bisa dipilih.
    const subjects = await prisma.subject.findMany({
      where: { teacher: { userId: user.id }, isActive: true, class: { isActive: true } },
      include: { class: { select: { id: true, name: true, gradeLevel: true } } },
      orderBy: { name: 'asc' },
    })

    const classes = Array.from(new Map(subjects.map((s) => [s.class.id, s.class])).values())

    return NextResponse.json({
      subjects: subjects.map((s) => ({ id: s.id, name: s.name, classId: s.classId })),
      classes,
    })
  } catch (error) {
    console.error('Error fetching teacher data:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
