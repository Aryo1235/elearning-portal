'use client'

import { Plus } from 'lucide-react'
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
import { useFetch } from '@/lib/use-fetch'
import type { TeacherOptions, TeacherQuiz } from '@/types/api'

interface QuestionDraft {
  questionText: string
  questionType: 'MULTIPLE_CHOICE'
  score: number
  answers: { answerText: string; isCorrect: boolean }[]
}

// Angka disimpan sebagai '' saat field dikosongkan, supaya guru bisa menghapus lalu mengetik ulang tanpa "0" tertinggal.
type NumberValue = number | ''

interface FormState {
  title: string
  description: string
  subjectId: string
  classId: string
  timeLimit: NumberValue
  maxScore: NumberValue
  passingScore: NumberValue
}

type NumberKey = 'timeLimit' | 'maxScore' | 'passingScore'

const emptyForm: FormState = {
  title: '',
  description: '',
  subjectId: '',
  classId: '',
  timeLimit: 30,
  maxScore: 100,
  passingScore: 60,
}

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
  const [passingError, setPassingError] = useState('')
  const [saving, setSaving] = useState(false)

  const openForm = () => {
    const first = options.data?.subjects[0]
    setForm({ ...emptyForm, subjectId: first?.id ?? '', classId: first?.classId ?? '' })
    setQuestions([])
    setDraft(emptyQuestion)
    setError('')
    setQuestionError('')
    setPassingError('')
    setOpen(true)
  }

  const draftComplete = draft.text.trim() !== '' && draft.options.every((o) => o.trim() !== '')
  const draftStarted = draft.text.trim() !== '' || draft.options.some((o) => o.trim() !== '')

  const toQuestion = (): QuestionDraft => ({
    questionText: draft.text.trim(),
    questionType: 'MULTIPLE_CHOICE',
    score: 10,
    answers: draft.options.map((answerText, i) => ({ answerText: answerText.trim(), isCorrect: i === draft.correct })),
  })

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
  const firstSubject = options.data?.subjects[0]
  const subjectId = form.subjectId || firstSubject?.id || ''
  const classId = form.subjectId ? form.classId : firstSubject?.classId || ''

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    // Soal yang sudah ditulis lengkap tapi belum ditambahkan ikut disimpan, supaya tidak hilang diam-diam.
    const allQuestions = draftComplete ? [...questions, toQuestion()] : questions
    if (draftStarted && !draftComplete) {
      focusQuestion(fill(dict.quizzes.draftIncomplete, { n: questions.length + 1 }))
      return
    }
    if (allQuestions.length === 0) {
      focusQuestion(dict.quizzes.needQuestion)
      return
    }
    if (Number(form.passingScore) > Number(form.maxScore)) {
      setPassingError(dict.quizzes.passingTooHigh)
      document.getElementById('q-passingScore')?.focus()
      return
    }
    setSaving(true)
    setError('')
    setQuestionError('')
    setPassingError('')
    try {
      const response = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, subjectId, classId, questions: allQuestions }),
      })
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

  const numberField = (key: NumberKey, label: string, fieldError?: string) => (
    <Field id={`q-${key}`} label={label} required error={fieldError}>
      <input
        id={`q-${key}`}
        type="number"
        inputMode="numeric"
        min={key === 'passingScore' ? 0 : 1}
        required
        value={form[key]}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? `q-${key}-error` : undefined}
        onChange={(e) => {
          setForm({ ...form, [key]: e.target.value === '' ? '' : Number(e.target.value) })
          if (key !== 'timeLimit') setPassingError('')
        }}
        className={controlClass}
      />
    </Field>
  )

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
        onClose={() => setOpen(false)}
        title={dict.quizzes.createTitle}
        description={hasSubjects ? dict.quizzes.createLead : undefined}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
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
                onChange={(subjectId, classId) => setForm({ ...form, subjectId, classId })}
              />
            </Field>
            <Field id="q-description" label={dict.quizzes.fieldDescription}>
              <textarea
                id="q-description"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={textareaClass}
              />
            </Field>
            <div className="grid gap-6 sm:grid-cols-3 sm:gap-4">
              {numberField('timeLimit', dict.quizzes.fieldTime)}
              {numberField('maxScore', dict.quizzes.fieldMaxScore)}
              {numberField('passingScore', dict.quizzes.fieldPassing, passingError || undefined)}
            </div>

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
                    value={draft.text}
                    aria-invalid={questionError ? true : undefined}
                    aria-describedby={questionError ? 'q-new-text-error' : undefined}
                    onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                    className={textareaClass}
                  />
                </Field>
                <fieldset>
                  <legend className="text-[13px] leading-[18px] font-medium text-ink">{dict.quizzes.optionsLegend}</legend>
                  <p className="mt-1 mb-3 text-sm leading-[22px] text-muted">{dict.quizzes.optionsHint}</p>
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
                          value={option}
                          aria-label={fill(dict.quizzes.fieldOption, { n: i + 1 })}
                          placeholder={fill(dict.quizzes.fieldOption, { n: i + 1 })}
                          onChange={(e) => {
                            const next = [...draft.options]
                            next[i] = e.target.value
                            setDraft({ ...draft, options: next })
                          }}
                          className={controlClass}
                        />
                      </div>
                    ))}
                  </div>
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
                  {!draftComplete && (
                    <p id="q-draft-hint" className="text-sm leading-[22px] text-muted">
                      {dict.quizzes.draftHint}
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
