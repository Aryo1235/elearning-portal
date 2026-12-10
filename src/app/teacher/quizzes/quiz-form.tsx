'use client'

import { Plus, X } from 'lucide-react'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { QUIZ_LIMITS } from '@/lib/schemas/limits'

export interface QuestionDraft {
  questionText: string
  questionType: 'MULTIPLE_CHOICE'
  answers: { answerText: string; isCorrect: boolean }[]
}

// Angka disimpan sebagai '' saat field dikosongkan, supaya guru bisa menghapus lalu mengetik ulang tanpa "0" tertinggal.
// Batas waktu kosong berarti kuis tanpa batas waktu. Nilai maksimal selalu 100 (KT-02), KKM ikut mapel (KT-13).
export type NumberValue = number | ''

export interface QuizFormValues {
  title: string
  description: string
  timeLimit: NumberValue
  questions: QuestionDraft[]
}

/** Data yang dikirim ke server. Kuis terkunci hanya mengirim judul dan deskripsi (KT-21). */
export interface QuizFormPayload {
  title: string
  description: string
  timeLimit?: number | null
  questions?: QuestionDraft[]
}

// Default 4 pilihan; guru boleh 2 sampai 6 (B23).
const emptyQuestion = { text: '', correct: 0, options: ['', '', '', ''] }

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

const toDraft = (q: QuestionDraft) => ({
  text: q.questionText,
  correct: Math.max(0, q.answers.findIndex((a) => a.isCorrect)),
  options: q.answers.map((a) => a.answerText),
})

/**
 * Form kuis di dialog, dipakai untuk membuat (FR-GRU-05) dan mengubah kuis (FR-GRU-05 e).
 * State form diambil dari `initial` saat komponen dipasang; pemanggil memberi `key` baru setiap dialog dibuka.
 */
export function QuizFormDialog({
  open,
  onClose,
  title,
  description,
  saveLabel,
  initial,
  subjectField,
  locked = false,
  blocked,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  saveLabel: string
  initial: QuizFormValues
  /** Field mapel: select saat membuat, teks tetap saat mengubah (mapel dan kelas tidak bisa dipindah). */
  subjectField: ReactNode
  /** Sudah ada siswa yang mengerjakan: soal, kunci, dan batas waktu tidak ditampilkan untuk diubah (KT-21). */
  locked?: boolean
  /** Bila diisi, menggantikan form (mis. daftar mapel gagal dimuat atau guru belum mengampu mapel). */
  blocked?: ReactNode
  /** null bila tersimpan; pesan galat bila gagal. */
  onSubmit: (payload: QuizFormPayload) => Promise<string | null>
}) {
  const { dict } = useLanguage()
  const t = dict.quizzes
  const [form, setForm] = useState({
    title: initial.title,
    description: initial.description,
    timeLimit: initial.timeLimit,
  })
  const [questions, setQuestions] = useState<QuestionDraft[]>(initial.questions)
  const [draft, setDraft] = useState(emptyQuestion)
  // Nomor soal yang sedang diubah di editor bawah; null berarti editor menulis soal baru.
  const [editing, setEditing] = useState<number | null>(null)
  // Gagal menyimpan (ditampilkan di atas tombol simpan) dan error soal (di bawah field pertanyaan) dipisah.
  const [error, setError] = useState('')
  const [questionError, setQuestionError] = useState('')
  const [saving, setSaving] = useState(false)
  // Pesan gagal simpan ada di bawah form yang panjang; digulir ke tampilan supaya tidak terlewat.
  const errorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: 'nearest' })
  }, [error])

  const filledOptions = draft.options.map((o) => o.trim().toLocaleLowerCase())
  // Pilihan kembar membuat soal ambigu, dan server juga menolaknya.
  const draftDuplicate = filledOptions.every((o) => o !== '') && new Set(filledOptions).size !== filledOptions.length
  const draftComplete = draft.text.trim() !== '' && filledOptions.every((o) => o !== '') && !draftDuplicate
  const draftStarted = draft.text.trim() !== '' || draft.options.some((o) => o.trim() !== '')
  const draftNumber = (editing ?? questions.length) + 1

  const toQuestion = (): QuestionDraft => ({
    questionText: draft.text.trim(),
    questionType: 'MULTIPLE_CHOICE',
    answers: draft.options.map((answerText, i) => ({ answerText: answerText.trim(), isCorrect: i === draft.correct })),
  })

  /** Soal di editor dimasukkan ke daftar: menggantikan soal yang sedang diubah, atau ditambahkan di akhir. */
  const withDraft = (list: QuestionDraft[]) =>
    editing === null ? [...list, toQuestion()] : list.map((q, i) => (i === editing ? toQuestion() : q))

  const addOption = () => {
    if (draft.options.length >= QUIZ_LIMITS.maxOptions) return
    setDraft({ ...draft, options: [...draft.options, ''] })
    requestAnimationFrame(() => document.getElementById(`q-option-${draft.options.length}`)?.focus())
  }

  const removeOption = (index: number) => {
    if (draft.options.length <= QUIZ_LIMITS.minOptions) return
    const options = draft.options.filter((_, i) => i !== index)
    // Kunci ikut bergeser bila pilihan di atasnya dihapus; bila kunci yang dihapus, kunci kembali ke pilihan pertama.
    const correct = index === draft.correct ? 0 : index < draft.correct ? draft.correct - 1 : draft.correct
    setDraft({ ...draft, options, correct })
    requestAnimationFrame(() => document.getElementById(`q-option-${Math.min(index, options.length - 1)}`)?.focus())
  }

  const focusQuestion = (message: string) => {
    setQuestionError(message)
    document.getElementById('q-new-text')?.focus()
  }

  const commitDraft = () => {
    if (!draftComplete) return
    setQuestions(withDraft(questions))
    setDraft(emptyQuestion)
    setEditing(null)
    setQuestionError('')
    document.getElementById('q-new-text')?.focus()
  }

  const startEdit = (index: number) => {
    // Soal yang sedang ditulis tidak ditimpa diam-diam.
    if (draftStarted) {
      focusQuestion(t.finishDraftFirst)
      return
    }
    setDraft(toDraft(questions[index]))
    setEditing(index)
    setQuestionError('')
    requestAnimationFrame(() => document.getElementById('q-new-text')?.focus())
  }

  const cancelEdit = () => {
    const index = editing
    setDraft(emptyQuestion)
    setEditing(null)
    setQuestionError('')
    requestAnimationFrame(() => document.getElementById(index === null ? 'q-new-text' : `q-edit-${index}`)?.focus())
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    let allQuestions = questions
    if (!locked) {
      // Soal yang sudah ditulis lengkap tapi belum dimasukkan ikut disimpan, supaya tidak hilang diam-diam.
      allQuestions = draftComplete ? withDraft(questions) : questions
      if (draftDuplicate) {
        focusQuestion(t.draftDuplicate)
        return
      }
      if (draftStarted && !draftComplete) {
        focusQuestion(fill(t.draftIncomplete, { n: draftNumber }))
        return
      }
      if (allQuestions.length === 0) {
        focusQuestion(t.needQuestion)
        return
      }
    }
    setSaving(true)
    setError('')
    setQuestionError('')
    const payload: QuizFormPayload = locked
      ? { title: form.title, description: form.description }
      : {
          title: form.title,
          description: form.description,
          timeLimit: form.timeLimit === '' ? null : form.timeLimit,
          questions: allQuestions,
        }
    try {
      const message = await onSubmit(payload)
      if (message) setError(message)
    } catch {
      setError(dict.common.saveError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      // Selama menyimpan, dialog tidak bisa ditutup supaya respons lama tidak menimpa form baru.
      onClose={() => !saving && onClose()}
      title={title}
      description={blocked ? undefined : description}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {dict.common.cancel}
          </Button>
          <Button type="submit" form="quiz-form" disabled={saving || Boolean(blocked)}>
            {saving ? dict.common.saving : saveLabel}
          </Button>
        </>
      }
    >
      {blocked ?? (
        <form id="quiz-form" onSubmit={handleSubmit} className="space-y-6">
          <Field id="q-title" label={t.fieldTitle} required>
            <input
              id="q-title"
              required
              maxLength={QUIZ_LIMITS.title}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={controlClass}
            />
          </Field>
          {subjectField}
          <Field id="q-description" label={t.fieldDescription}>
            <textarea
              id="q-description"
              rows={2}
              maxLength={QUIZ_LIMITS.description}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={textareaClass}
            />
          </Field>

          {locked ? (
            <FormMessage tone="info">{t.lockedNotice}</FormMessage>
          ) : (
            <>
              <Field id="q-timeLimit" label={t.fieldTime} hint={t.fieldTimeHint}>
                <input
                  id="q-timeLimit"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={QUIZ_LIMITS.maxTimeLimit}
                  step={1}
                  value={form.timeLimit}
                  aria-describedby="q-timeLimit-hint"
                  onChange={(e) => setForm({ ...form, timeLimit: e.target.value === '' ? '' : Number(e.target.value) })}
                  className={`${controlClass} sm:max-w-[200px]`}
                />
              </Field>

              <section aria-labelledby="q-questions-heading" className="border-t border-rule pt-6">
                <h3 id="q-questions-heading" className="text-xl leading-7 font-medium tracking-[-0.01em] text-ink">
                  {fill(t.questionsHeading, { n: questions.length })}
                </h3>

                {questions.length === 0 ? (
                  <p className="mt-2 text-sm leading-[22px] text-muted">{t.questionsEmpty}</p>
                ) : (
                  <ol className="mt-3 border-b border-rule">
                    {questions.map((q, i) => (
                      <li key={i} className="flex items-start gap-4 border-t border-rule py-4">
                        <span
                          aria-hidden="true"
                          className="w-8 shrink-0 pt-0.5 font-mono text-base font-medium text-muted tabular-nums"
                        >
                          {pad(i + 1)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-base leading-[26px] font-medium break-words whitespace-pre-wrap text-ink">
                            {q.questionText}
                          </p>
                          <p className="mt-1 text-sm leading-[22px] break-words text-muted">
                            {t.correctAnswer}: {q.answers.find((a) => a.isCorrect)?.answerText}
                          </p>
                        </div>
                        {editing === i ? (
                          <span className="shrink-0 pt-0.5 text-sm leading-[22px] font-medium text-due">
                            {t.editingQuestion}
                          </span>
                        ) : (
                          editing === null && (
                            <div className="-my-2 flex shrink-0 gap-4">
                              <button
                                id={`q-edit-${i}`}
                                type="button"
                                onClick={() => startEdit(i)}
                                aria-label={fill(t.editQuestionLabel, { n: i + 1 })}
                                className="link inline-flex min-h-11 items-center px-1 text-base font-medium text-ink"
                              >
                                {t.editQuestion}
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuestions(questions.filter((_, idx) => idx !== i))}
                                aria-label={fill(t.removeQuestion, { n: i + 1 })}
                                className="link inline-flex min-h-11 items-center px-1 text-base font-medium text-danger"
                              >
                                {t.remove}
                              </button>
                            </div>
                          )
                        )}
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-6 space-y-6">
                  <Field id="q-new-text" label={fill(t.fieldQuestionN, { n: draftNumber })} error={questionError || undefined}>
                    <textarea
                      id="q-new-text"
                      rows={2}
                      maxLength={QUIZ_LIMITS.questionText}
                      value={draft.text}
                      aria-invalid={questionError ? true : undefined}
                      aria-describedby={questionError ? 'q-new-text-error' : undefined}
                      onChange={(e) => {
                        setDraft({ ...draft, text: e.target.value })
                        setQuestionError('')
                      }}
                      className={textareaClass}
                    />
                  </Field>
                  <fieldset>
                    <legend className="text-[13px] leading-[18px] font-medium text-ink">{t.optionsLegend}</legend>
                    <p className="mt-1 mb-3 text-sm leading-[22px] text-muted">
                      {fill(t.optionsHint, { min: QUIZ_LIMITS.minOptions, max: QUIZ_LIMITS.maxOptions })}
                    </p>
                    <div className="space-y-3">
                      {draft.options.map((option, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <label className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink">
                            <input
                              type="radio"
                              name="q-correct"
                              checked={draft.correct === i}
                              onChange={() => setDraft({ ...draft, correct: i })}
                              aria-label={fill(t.markCorrect, { n: i + 1 })}
                              className="size-5 accent-ink focus-visible:outline-none"
                            />
                          </label>
                          <input
                            id={`q-option-${i}`}
                            value={option}
                            maxLength={QUIZ_LIMITS.answerText}
                            aria-label={fill(t.fieldOption, { n: i + 1 })}
                            placeholder={fill(t.fieldOption, { n: i + 1 })}
                            onChange={(e) => {
                              const next = [...draft.options]
                              next[i] = e.target.value
                              setDraft({ ...draft, options: next })
                              setQuestionError('')
                            }}
                            className={controlClass}
                          />
                          {draft.options.length > QUIZ_LIMITS.minOptions && (
                            <button
                              type="button"
                              onClick={() => removeOption(i)}
                              aria-label={fill(t.removeOption, { n: i + 1 })}
                              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-danger focus-visible:outline-2 focus-visible:outline-ink"
                            >
                              <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    {draft.options.length < QUIZ_LIMITS.maxOptions && (
                      <Button variant="link" onClick={addOption} className="mt-3">
                        <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
                        {t.addOption}
                      </Button>
                    )}
                  </fieldset>
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                    <Button
                      variant="secondary"
                      onClick={commitDraft}
                      disabled={!draftComplete}
                      aria-describedby={draftComplete ? undefined : 'q-draft-hint'}
                      className="w-full sm:w-auto"
                    >
                      {editing === null ? t.addQuestion : t.saveQuestion}
                    </Button>
                    {editing !== null && (
                      <Button variant="link" onClick={cancelEdit} className="self-center sm:self-auto">
                        {t.cancelEditQuestion}
                      </Button>
                    )}
                    {/* Pesan pilihan kembar tidak diulang bila sudah tampil sebagai galat di atas. */}
                    {!draftComplete && !(draftDuplicate && questionError) && (
                      <p
                        id="q-draft-hint"
                        className={draftDuplicate ? 'text-sm leading-[22px] text-danger' : 'text-sm leading-[22px] text-muted'}
                      >
                        {draftDuplicate ? t.draftDuplicate : t.draftHint}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}
          <div ref={errorRef} className="empty:hidden">{error && <FormMessage>{error}</FormMessage>}</div>
        </form>
      )}
    </Dialog>
  )
}
