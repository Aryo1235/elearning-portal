'use client'

import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DurationDate } from '@/components/deadline'
import { SubjectSelect } from '@/components/subject-select'
import { Button } from '@/components/ui/button'
import { Field, FormMessage } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { TeacherOptions, TeacherQuiz } from '@/types/api'
import { QuizFormDialog, type QuizFormPayload, type QuizFormValues } from './quiz-form'

const emptyValues: QuizFormValues = { title: '', description: '', timeLimit: 30, questions: [] }

export default function TeacherQuizzesClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const list = useFetch<TeacherQuiz[]>('/api/quizzes')
  const options = useFetch<TeacherOptions>('/api/teacher/data')

  const [open, setOpen] = useState(false)
  // key baru setiap dialog dibuka, supaya form mulai kosong.
  const [formKey, setFormKey] = useState(0)
  const [subjectId, setSubjectId] = useState('')

  const openForm = () => {
    setSubjectId(options.data?.subjects[0]?.id ?? '')
    setFormKey((n) => n + 1)
    setOpen(true)
  }

  // Bila options dimuat ulang setelah dialog terbuka, form belum punya mapel; pakai mapel pertama.
  // Kelas tidak dikirim: server mengambilnya dari mapel.
  const selectedSubject = subjectId || options.data?.subjects[0]?.id || ''

  const createQuiz = async (payload: QuizFormPayload) => {
    const response = await fetch('/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, subjectId: selectedSubject }),
    })
    if (response.status === 400) return dict.quizzes.errorInvalid
    if (response.status === 401) return dict.errors.authSessionRequired
    if (response.status === 403) return dict.quizzes.errorForbidden
    if (!response.ok) return dict.common.saveError
    setOpen(false)
    list.reload()
    return null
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
                  <SubjectLabel name={quiz.subject.name} />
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
        <ErrorState onRetry={list.reload} message={dict.quizzes.loadError} cause={list.error} />
      ) : quizzes.length === 0 ? (
        <EmptyState message={dict.quizzes.teacherEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {group('quiz-active', dict.quizzes.groupActive, activeQuizzes)}
          {group('quiz-inactive', dict.quizzes.groupInactive, inactiveQuizzes)}
        </div>
      )}

      <QuizFormDialog
        key={formKey}
        open={open}
        onClose={() => setOpen(false)}
        title={dict.quizzes.createTitle}
        description={dict.quizzes.createLead}
        saveLabel={dict.quizzes.save}
        initial={emptyValues}
        blocked={
          options.error ? (
            <ErrorState onRetry={options.reload} message={dict.quizzes.optionsError} cause={options.error} />
          ) : !hasSubjects ? (
            <FormMessage tone="info">{dict.quizzes.noSubjects}</FormMessage>
          ) : undefined
        }
        subjectField={
          options.data && (
            <Field id="q-subject" label={dict.quizzes.fieldSubject} required>
              <SubjectSelect id="q-subject" options={options.data} value={selectedSubject} onChange={setSubjectId} />
            </Field>
          )
        }
        onSubmit={createQuiz}
      />
    </AppShell>
  )
}
