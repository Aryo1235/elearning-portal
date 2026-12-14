import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { gradeExpiredAttempts } from '@/lib/quiz-attempt'

export async function GET() {
  const { user, response } = await requireApiRole(['TEACHER', 'STUDENT'])
  if (response) return response

  try {
    if (user.role === 'TEACHER') {
      // Kuis yang waktunya habis tanpa dikirim dinilai dulu supaya rekap lengkap (KT-20 a).
      await gradeExpiredAttempts({ quiz: { teacherId: user.id } })
      const grades = await prisma.grade.findMany({
        where: {
          teacherId: user.id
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
          // Kelas nilai diambil dari mapelnya, bukan kelas siswa saat ini: siswa bisa dipindah kelas (FR-ADM-03 d).
          subject: {
            select: {
              name: true,
              kkm: true,
              class: { select: { name: true } }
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
    } else {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: user.id }
      })

      if (!studentProfile) {
        return jsonError(404, 'Student profile not found')
      }

      await gradeExpiredAttempts({ studentId: studentProfile.id })
      const grades = await prisma.grade.findMany({
        where: {
          studentId: studentProfile.id
        },
        include: {
          subject: {
            select: {
              name: true,
              kkm: true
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
  } catch (error) {
    console.error('Error fetching grades:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
