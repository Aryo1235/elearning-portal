'use client'

import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DurationDate } from '@/components/deadline'
import { SubjectSelect } from '@/components/subject-select'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Field, FormMessage, controlClass, textareaClass } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { QUIZ_LIMITS } from '@/lib/schemas/limits'
import { useFetch } from '@/lib/use-fetch'
import type { TeacherOptions, TeacherQuiz } from '@/types/api'

interface QuestionDraft {
  questionText: string
  questionType: 'MULTIPLE_CHOICE'
  answers: { answerText: string; isCorrect: boolean }[]
}

// Angka disimpan sebagai '' saat field dikosongkan, supaya guru bisa menghapus lalu mengetik ulang tanpa "0" tertinggal.
// Batas waktu kosong berarti kuis tanpa batas waktu. Nilai maksimal selalu 100 (KT-02), KKM ikut mapel (KT-13).
type NumberValue = number | ''

interface FormState {
  title: string
  description: string
  subjectId: string
  timeLimit: NumberValue
}

const emptyForm: FormState = {
  title: '',
  description: '',
  subjectId: '',
  timeLimit: 30,
}

// Default 4 pilihan; guru boleh 2 sampai 6 (B23).
const emptyQuestion = { text: '', correct: 0, options: ['', '', '', ''] }

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

export default function TeacherQuizzesClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const list = useFetch<TeacherQuiz[]>('/api/quizzes')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [questions, setQuestions] = useState<QuestionDraft[]>([])
  const [draft, setDraft] = useState(emptyQuestion)
  // Gagal menyimpan (ditampilkan di atas tombol simpan) dan error soal (di bawah field pertanyaan) dipisah.
  const [error, setError] = useState('')
  const [questionError, setQuestionError] = useState('')
  const [saving, setSaving] = useState(false)

  const openForm = () => {
    const first = options.data?.subjects[0]
    setForm({ ...emptyForm, subjectId: first?.id ?? '' })
    setQuestions([])
    setDraft(emptyQuestion)
    setError('')
    setQuestionError('')
    setOpen(true)
  }

  const filledOptions = draft.options.map((o) => o.trim().toLocaleLowerCase())
  // Pilihan kembar membuat soal ambigu, dan server juga menolaknya.
  const draftDuplicate = filledOptions.every((o) => o !== '') && new Set(filledOptions).size !== filledOptions.length
  const draftComplete = draft.text.trim() !== '' && filledOptions.every((o) => o !== '') && !draftDuplicate
  const draftStarted = draft.text.trim() !== '' || draft.options.some((o) => o.trim() !== '')

  const toQuestion = (): QuestionDraft => ({
    questionText: draft.text.trim(),
    questionType: 'MULTIPLE_CHOICE',
    answers: draft.options.map((answerText, i) => ({ answerText: answerText.trim(), isCorrect: i === draft.correct })),
  })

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

  const addQuestion = () => {
    if (!draftComplete) return
    setQuestions([...questions, toQuestion()])
    setDraft(emptyQuestion)
    setQuestionError('')
    document.getElementById('q-new-text')?.focus()
  }

  const focusQuestion = (message: string) => {
    setQuestionError(message)
    document.getElementById('q-new-text')?.focus()
  }

  // Bila options dimuat ulang setelah dialog terbuka, form belum punya mapel; pakai mapel pertama.
  // Kelas tidak dikirim: server mengambilnya dari mapel.
  const subjectId = form.subjectId || options.data?.subjects[0]?.id || ''

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    // Soal yang sudah ditulis lengkap tapi belum ditambahkan ikut disimpan, supaya tidak hilang diam-diam.
    const allQuestions = draftComplete ? [...questions, toQuestion()] : questions
    if (draftDuplicate) {
      focusQuestion(dict.quizzes.draftDuplicate)
      return
    }
    if (draftStarted && !draftComplete) {
      focusQuestion(fill(dict.quizzes.draftIncomplete, { n: questions.length + 1 }))
      return
    }
    if (allQuestions.length === 0) {
      focusQuestion(dict.quizzes.needQuestion)
      return
    }
    setSaving(true)
    setError('')
    setQuestionError('')
    try {
      const response = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          subjectId,
          timeLimit: form.timeLimit === '' ? null : form.timeLimit,
          questions: allQuestions,
        }),
      })
      if (response.status === 400) {
        setError(dict.quizzes.errorInvalid)
        return
      }
      if (response.status === 403) {
        setError(dict.quizzes.errorForbidden)
        return
      }
      if (!response.ok) throw new Error(String(response.status))
      setOpen(false)
      list.reload()
    } catch {
      setError(dict.common.saveError)
    } finally {
      setSaving(false)
    }
  }

  const quizzes = list.data ?? []
  // Kelompok menurut keadaan (DESIGN.md 5.1): kuis aktif terlihat siswa, nonaktif tidak.
  const activeQuizzes = quizzes.filter((quiz) => quiz.isActive)
  const inactiveQuizzes = quizzes.filter((quiz) => !quiz.isActive)
  const classCount = new Set(quizzes.map((quiz) => quiz.class.name)).size
  const submissionCount = quizzes.reduce((sum, quiz) => sum + quiz._count.submissions, 0)

  const lead =
    quizzes.length > 0
      ? fill(dict.quizzes.teacherLead, { n: quizzes.length, c: classCount, s: submissionCount })
      : dict.quizzes.teacherSubtitle

  const hasSubjects = (options.data?.subjects.length ?? 0) > 0

  const group = (id: string, heading: string, items: TeacherQuiz[]) =>
    items.length > 0 && (
      <section aria-labelledby={id}>
        <SectionTitle id={id}>{heading}</SectionTitle>
        <RowList>
          {items.map((quiz) => (
            <Row
              key={quiz.id}
              leading={<DurationDate minutes={quiz.timeLimit} />}
              title={quiz.title}
              href={`/teacher/quizzes/${quiz.id}`}
              actionLabel={dict.quizzes.viewResults}
              meta={
                <>
                  {quiz.class.name}
                  <span aria-hidden="true"> · </span>
                  {quiz.subject.name}
                  <span aria-hidden="true"> · </span>
                  {fill(dict.quizzes.questions, { n: quiz._count.questions })}
                  <span className="sr-only">
                    .{' '}
                    {quiz.timeLimit ? fill(dict.quizzes.timeLimit, { n: quiz.timeLimit }) : dict.quizzes.noTimeLimit}
                  </span>
                </>
              }
              status={
                <StatusText tone={quiz._count.submissions > 0 ? 'ink' : 'muted'} className="tabular-nums">
                  {fill(dict.quizzes.submissionsCount, { n: quiz._count.submissions })}
                </StatusText>
              }
            />
          ))}
        </RowList>
      </section>
    )

  return (
    <AppShell user={user}>
      <PageHeader
        title={dict.quizzes.title}
        lead={lead}
        action={
          <Button onClick={openForm} disabled={options.loading}>
            <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            {dict.quizzes.create}
          </Button>
        }
      />

      {list.loading ? (
        <ListSkeleton rows={3} />
      ) : list.error ? (
        <ErrorState onRetry={list.reload} message={dict.quizzes.loadError} />
      ) : quizzes.length === 0 ? (
        <EmptyState message={dict.quizzes.teacherEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {group('quiz-active', dict.quizzes.groupActive, activeQuizzes)}
          {group('quiz-inactive', dict.quizzes.groupInactive, inactiveQuizzes)}
        </div>
      )}

      <Dialog
        open={open}
        // Selama menyimpan, dialog tidak bisa ditutup supaya respons lama tidak menimpa form baru.
        onClose={() => !saving && setOpen(false)}
        title={dict.quizzes.createTitle}
        description={hasSubjects ? dict.quizzes.createLead : undefined}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={saving}>
              {dict.common.cancel}
            </Button>
            <Button type="submit" form="quiz-form" disabled={saving || !hasSubjects}>
              {saving ? dict.common.saving : dict.quizzes.save}
            </Button>
          </>
        }
      >
        {options.error ? (
          <ErrorState onRetry={options.reload} message={dict.quizzes.optionsError} />
        ) : !hasSubjects ? (
          <FormMessage tone="info">{dict.quizzes.noSubjects}</FormMessage>
        ) : (
          <form id="quiz-form" onSubmit={handleSubmit} className="space-y-6">
            <Field id="q-title" label={dict.quizzes.fieldTitle} required>
              <input
                id="q-title"
                required
                maxLength={QUIZ_LIMITS.title}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={controlClass}
              />
            </Field>
            <Field id="q-subject" label={dict.quizzes.fieldSubject} required>
              <SubjectSelect
                id="q-subject"
                options={options.data!}
                value={subjectId}
                onChange={(subjectId) => setForm({ ...form, subjectId })}
              />
            </Field>
            <Field id="q-description" label={dict.quizzes.fieldDescription}>
              <textarea
                id="q-description"
                rows={2}
                maxLength={QUIZ_LIMITS.description}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={textareaClass}
              />
            </Field>
            <Field id="q-timeLimit" label={dict.quizzes.fieldTime} hint={dict.quizzes.fieldTimeHint}>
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
              <h3
                id="q-questions-heading"
                className="text-xl leading-7 font-medium tracking-[-0.01em] text-ink"
              >
                {fill(dict.quizzes.questionsHeading, { n: questions.length })}
              </h3>

              {questions.length === 0 ? (
                <p className="mt-2 text-sm leading-[22px] text-muted">{dict.quizzes.questionsEmpty}</p>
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
                          {dict.quizzes.correctAnswer}: {q.answers.find((a) => a.isCorrect)?.answerText}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuestions(questions.filter((_, idx) => idx !== i))}
                        aria-label={fill(dict.quizzes.removeQuestion, { n: i + 1 })}
                        className="link -my-2 inline-flex min-h-11 shrink-0 items-center px-1 text-base font-medium text-danger"
                      >
                        {dict.quizzes.remove}
                      </button>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-6 space-y-6">
                <Field
                  id="q-new-text"
                  label={fill(dict.quizzes.fieldQuestionN, { n: questions.length + 1 })}
                  error={questionError || undefined}
                >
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
                  <legend className="text-[13px] leading-[18px] font-medium text-ink">{dict.quizzes.optionsLegend}</legend>
                  <p className="mt-1 mb-3 text-sm leading-[22px] text-muted">
                    {fill(dict.quizzes.optionsHint, { min: QUIZ_LIMITS.minOptions, max: QUIZ_LIMITS.maxOptions })}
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
                            aria-label={fill(dict.quizzes.markCorrect, { n: i + 1 })}
                            className="size-5 accent-ink focus-visible:outline-none"
                          />
                        </label>
                        <input
                          id={`q-option-${i}`}
                          value={option}
                          maxLength={QUIZ_LIMITS.answerText}
                          aria-label={fill(dict.quizzes.fieldOption, { n: i + 1 })}
                          placeholder={fill(dict.quizzes.fieldOption, { n: i + 1 })}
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
                            aria-label={fill(dict.quizzes.removeOption, { n: i + 1 })}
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
                      {dict.quizzes.addOption}
                    </Button>
                  )}
                </fieldset>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                  <Button
                    variant="secondary"
                    onClick={addQuestion}
                    disabled={!draftComplete}
                    aria-describedby={draftComplete ? undefined : 'q-draft-hint'}
                    className="w-full sm:w-auto"
                  >
                    {dict.quizzes.addQuestion}
                  </Button>
                  {/* Pesan pilihan kembar tidak diulang bila sudah tampil sebagai galat di atas. */}
                  {!draftComplete && !(draftDuplicate && questionError) && (
                    <p id="q-draft-hint" className={draftDuplicate ? 'text-sm leading-[22px] text-danger' : 'text-sm leading-[22px] text-muted'}>
                      {draftDuplicate ? dict.quizzes.draftDuplicate : dict.quizzes.draftHint}
                    </p>
                  )}
                </div>
              </div>
            </section>
            {error && <FormMessage>{error}</FormMessage>}
          </form>
        )}
      </Dialog>
    </AppShell>
  )
}
