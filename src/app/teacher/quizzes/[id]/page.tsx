import { notFound } from 'next/navigation'
import { requireTeacher } from '@/lib/auth-utils'
import { isUuid } from '@/lib/ids'
import { prisma } from '@/lib/prisma'
import QuizResultsClient from './client-page'

/** Hasil kuis per siswa (FR-GRU-07). Hanya guru pemilik kuis; selain itu halaman tidak ditemukan. */
export default async function QuizResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const quiz = await prisma.quiz.findFirst({ where: { id, teacherId: user.id }, select: { id: true } })
  if (!quiz) notFound()
  return <QuizResultsClient user={{ name: user.name, role: user.role }} quizId={quiz.id} />
}
