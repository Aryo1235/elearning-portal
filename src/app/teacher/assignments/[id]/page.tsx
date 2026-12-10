import { notFound } from 'next/navigation'
import { requireTeacher } from '@/lib/auth-utils'
import { isUuid } from '@/lib/ids'
import { prisma } from '@/lib/prisma'
import AssignmentSubmissionsClient from './client-page'

/** Pengumpulan dan penilaian satu tugas (FR-GRU-08). Hanya guru pemilik tugas; selain itu halaman tidak ditemukan. */
export default async function AssignmentSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const assignment = await prisma.assignment.findFirst({ where: { id, teacherId: user.id }, select: { id: true } })
  if (!assignment) notFound()
  return <AssignmentSubmissionsClient user={{ name: user.name, role: user.role }} assignmentId={assignment.id} />
}
