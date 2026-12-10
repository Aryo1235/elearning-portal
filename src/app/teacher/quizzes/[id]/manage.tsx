'use client'

import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { FormMessage } from '@/components/ui/field'
import { ErrorState, ListSkeleton } from '@/components/ui/states'
import { useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { TeacherQuizDetail } from '@/types/api'
import { QuizFormDialog, type QuizFormPayload, type QuizFormValues } from '../quiz-form'

/** Pesan galat dari respons PATCH/DELETE kuis. 401 tidak dipetakan: sesi habis ditangani halaman login. */
export async function quizActionError(
  response: Response,
  t: { errorInvalid: string; errorNotOwner: string; errorGone: string; errorLocked: string; errorHasAttempts: string; actionError: string },
) {
  if (response.ok) return null
  if (response.status === 400) return t.errorInvalid
  if (response.status === 403) return t.errorNotOwner
  if (response.status === 404) return t.errorGone
  if (response.status === 409) {
    const body = (await response.json().catch(() => null)) as { code?: string } | null
    return body?.code === 'has_attempts' ? t.errorHasAttempts : t.errorLocked
  }
  return t.actionError
}

const toValues = (quiz: TeacherQuizDetail): QuizFormValues => ({
  title: quiz.title,
  description: quiz.description ?? '',
  timeLimit: quiz.timeLimit ?? '',
  questions: quiz.questions.map((q) => ({
    questionText: q.questionText,
    questionType: 'MULTIPLE_CHOICE',
    answers: q.answers.map((a) => ({ answerText: a.answerText, isCorrect: a.isCorrect })),
  })),
})

const emptyValues: QuizFormValues = { title: '', description: '', timeLimit: '', questions: [] }

/**
 * Dialog ubah kuis (FR-GRU-05 e). Dipasang hanya saat dibuka, jadi data kuis selalu diambil ulang:
 * bila siswa baru mulai mengerjakan, form langsung tampil terkunci (KT-21).
 */
export function EditQuizDialog({ quizId, onClose, onSaved }: { quizId: string; onClose: () => void; onSaved: () => void }) {
  const { dict } = useLanguage()
  const t = dict.quizzes
  const detail = useFetch<TeacherQuizDetail>(`/api/quizzes/${quizId}`)
  const quiz = detail.data
  const locked = (quiz?._count.submissions ?? 0) > 0

  const save = async (payload: QuizFormPayload) => {
    const response = await fetch(`/api/quizzes/${quizId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const message = await quizActionError(response, t)
    if (message) return message
    onSaved()
    return null
  }

  return (
    <QuizFormDialog
      // Form membaca `initial` saat dipasang, jadi dipasang ulang setelah data datang.
      key={quiz ? 'ready' : 'waiting'}
      open
      onClose={onClose}
      title={t.editQuiz}
      description={locked ? t.editLeadLocked : t.editLead}
      saveLabel={t.saveChanges}
      initial={quiz ? toValues(quiz) : emptyValues}
      locked={locked}
      blocked={
        detail.loading ? (
          <ListSkeleton rows={3} />
        ) : detail.error || !quiz ? (
          <ErrorState onRetry={detail.reload} message={t.editLoadError} />
        ) : undefined
      }
      subjectField={
        quiz && (
          // Kelas dan mapel tidak bisa dipindah, jadi ditampilkan sebagai teks, bukan kotak isian.
          <div>
            <p className="mb-2 text-[13px] leading-[18px] font-medium text-ink">{t.fieldClassSubject}</p>
            <p className="text-base leading-[26px] text-ink">
              {quiz.class.name} · {quiz.subject.name}
            </p>
          </div>
        )
      }
      onSubmit={save}
    />
  )
}

/** Dialog konfirmasi untuk aksi yang mengubah apa yang dilihat siswa (nonaktifkan) atau tidak bisa dibatalkan (hapus). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  busyLabel,
  busy,
  error,
  danger,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  busyLabel: string
  busy: boolean
  error: string
  danger?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const { dict } = useLanguage()
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onCancel()}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            {dict.common.cancel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-base leading-[26px] text-ink">{body}</p>
        {error && <FormMessage>{error}</FormMessage>}
      </div>
    </Dialog>
  )
}
