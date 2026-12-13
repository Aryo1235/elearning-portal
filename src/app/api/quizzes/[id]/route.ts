import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import { isDeleteBlocked } from '@/lib/delete-guard'
import { findOwnedQuiz, loadQuizForEdit, lockQuiz, questionsCreateData } from '@/lib/quiz-teacher'
import { updateQuizSchema } from '@/lib/schemas/quiz'

class QuizLocked extends Error {}
class QuizHasAttempts extends Error {}

const lockedResponse = () =>
  jsonError(409, 'Questions and the time limit cannot be changed after a student has started this quiz', {
    code: 'locked',
  })

/** Kuis lengkap dengan soal dan kunci, untuk form ubah milik guru pemilik (FR-GRU-05). */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  try {
    const owned = await findOwnedQuiz(user, id)
    if (owned.response) return owned.response
    return NextResponse.json(await loadQuizForEdit(id))
  } catch (error) {
    console.error('Error fetching quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Ubah kuis (FR-GRU-05 e, KT-21). Judul, deskripsi, dan status aktif selalu bisa diubah.
 * Soal (diganti seluruhnya) dan batas waktu hanya selama belum ada siswa yang mulai mengerjakan,
 * supaya nilai yang sudah keluar tidak berubah; setelah itu 409 `locked`.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateQuizSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const owned = await findOwnedQuiz(user, id)
    if (owned.response) return owned.response
    const changesTimeLimit = input.timeLimit !== undefined && input.timeLimit !== owned.quiz.timeLimit

    await prisma.$transaction(async (tx) => {
      const attempts = await lockQuiz(tx, id)
      if (attempts > 0 && (input.questions || changesTimeLimit)) throw new QuizLocked()

      if (input.questions) {
        // Belum ada pengerjaan, jadi belum ada jawaban siswa yang merujuk soal lama.
        await tx.question.deleteMany({ where: { quizId: id } })
        for (const question of questionsCreateData(input.questions)) {
          await tx.question.create({ data: { ...question, quizId: id } })
        }
      }

      await tx.quiz.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          timeLimit: input.timeLimit,
          isActive: input.isActive,
        },
      })
    })

    return NextResponse.json(await loadQuizForEdit(id))
  } catch (error) {
    if (error instanceof QuizLocked) return lockedResponse()
    console.error('Error updating quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus kuis yang belum pernah dikerjakan (FR-GRU-05 e). Kuis yang sudah dikerjakan hanya bisa
 * dinonaktifkan, supaya nilai siswa tidak ikut terhapus (409 `has_attempts`).
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  try {
    const owned = await findOwnedQuiz(user, id)
    if (owned.response) return owned.response

    await prisma.$transaction(async (tx) => {
      const attempts = await lockQuiz(tx, id)
      if (attempts > 0) throw new QuizHasAttempts()
      await tx.quiz.delete({ where: { id } })
    })

    return NextResponse.json({ deleted: true })
  } catch (error) {
    // isDeleteBlocked: jaring pengaman bila ada nilai yang merujuk kuis ini tanpa pengerjaan (KT-26).
    if (error instanceof QuizHasAttempts || isDeleteBlocked(error)) {
      return jsonError(409, 'This quiz has been taken by students; deactivate it instead of deleting it', {
        code: 'has_attempts',
      })
    }
    console.error('Error deleting quiz:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
