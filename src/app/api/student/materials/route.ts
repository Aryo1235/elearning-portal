import { NextRequest, NextResponse } from 'next/server'
import { requireStudent } from '@/lib/auth-utils'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const user = await requireStudent()
    
    // Get student's class ID
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      include: { classes: true }
    })

    if (!studentProfile) {
      return NextResponse.json(
        { error: 'Student profile not found' },
        { status: 404 }
      )
    }

    // Get materials for student's class with published status
    const materials = await prisma.material.findMany({
      where: {
        classId: {
          in: studentProfile.classes.map(c => c.id)
        },
        status: 'PUBLISHED',
        isActive: true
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(materials)
  } catch (error) {
    console.error('Error fetching student materials:', error)
    return NextResponse.json(
      { error: 'Failed to fetch materials' },
      { status: 500 }
    )
  }
}