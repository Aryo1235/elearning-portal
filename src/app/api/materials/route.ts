import { NextRequest, NextResponse } from 'next/server'
import { requireTeacherOrAdmin } from '@/lib/auth-utils'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const user = await requireTeacherOrAdmin()
    
    const materials = await prisma.material.findMany({
      where: user.role === 'TEACHER' ? { teacherId: user.id } : {},
      include: {
        subject: {
          include: {
            class: true
          }
        },
        teacher: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(materials)
  } catch (error) {
    console.error('Error fetching materials:', error)
    return NextResponse.json(
      { error: 'Failed to fetch materials' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireTeacherOrAdmin()
    
    const body = await request.json()
    const {
      title,
      description,
      content,
      subjectId,
      classId,
      fileType,
      fileUrl,
      status = 'DRAFT'
    } = body

    // Validate required fields
    if (!title || !subjectId || !classId) {
      return NextResponse.json(
        { error: 'Title, subject, and class are required' },
        { status: 400 }
      )
    }

    // Verify teacher has access to this subject/class
    if (user.role === 'TEACHER') {
      const subject = await prisma.subject.findFirst({
        where: {
          id: subjectId,
          teacherId: user.id
        }
      })

      if (!subject) {
        return NextResponse.json(
          { error: 'You do not have permission to create materials for this subject' },
          { status: 403 }
        )
      }
    }

    const material = await prisma.material.create({
      data: {
        title,
        description,
        content,
        fileUrl,
        fileType,
        subjectId,
        teacherId: user.id,
        classId,
        status
      },
      include: {
        subject: {
          include: {
            class: true
          }
        },
        teacher: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    console.error('Error creating material:', error)
    return NextResponse.json(
      { error: 'Failed to create material' },
      { status: 500 }
    )
  }
}