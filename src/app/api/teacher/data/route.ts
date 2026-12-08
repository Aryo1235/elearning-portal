import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user || session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { userId: session.user.id }
    })

    if (!teacherProfile) {
      return NextResponse.json({ error: 'Teacher profile not found' }, { status: 404 })
    }

    // Fetch subjects taught by the teacher
    const subjects = await prisma.subject.findMany({
      where: {
        teacherId: teacherProfile.id
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            gradeLevel: true
          }
        }
      }
    })

    // Extract unique classes from the subjects
    // A teacher might teach multiple subjects in the same class
    const classesMap = new Map()
    subjects.forEach(subject => {
      if (!classesMap.has(subject.class.id)) {
        classesMap.set(subject.class.id, subject.class)
      }
    })
    const classes = Array.from(classesMap.values())

    return NextResponse.json({
      subjects: subjects.map(s => ({
        id: s.id,
        name: s.name,
        classId: s.classId // Include classId to filter subjects by selected class if needed
      })),
      classes: classes
    })
  } catch (error) {
    console.error('Error fetching teacher data:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
