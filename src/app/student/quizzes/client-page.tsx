'use client'

import { useEffect, useRef, useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DurationDate } from '@/components/deadline'
import { GradeScore } from '@/components/grade-score'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDate } from '@/lib/format'
import { quizScore, quizState } from '@/lib/quiz-status'
import { useFetch } from '@/lib/use-fetch'
import type { StudentQuiz } from '@/types/api'
import { QuizRunner } from './quiz-runner'

export default function StudentQuizzesClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.quizzes
  const { data, loading, error, reload } = useFetch<StudentQuiz[]>('/api/quizzes')
  const [active, setActive] = useState<StudentQuiz | null>(null)
  // Setelah dialog ditutup dan daftar dimuat ulang, baris pembuka dialog bisa pindah kelompok dan hilang.
  // Bila fokus ikut hilang, fokus dipindah ke kelompok Sudah dikerjakan.
  const refocusRef = useRef(false)
  const doneRef = useRef<HTMLElement>(null)

  const quizzes = data ?? []
  // Kelompok menurut keadaan (DESIGN.md 5.1): yang masih bisa dikerjakan di atas.
  const open = quizzes.filter((quiz) => {
    const state = quizState(quiz)
    return state === 'todo' || state === 'inProgress'
  })
  const closedAt = (quiz: StudentQuiz) => quiz.submissions[0]?.submittedAt ?? quiz.submissions[0]?.startedAt ?? ''
  const closed = quizzes
    .filter((quiz) => !open.includes(quiz))
    .sort((a, b) => closedAt(b).localeCompare(closedAt(a)))

  const lead = data && data.length > 0 ? fill(t.studentLead, { n: data.length, open: open.length }) : t.studentSubtitle

  const meta = (quiz: StudentQuiz) => (
    <>
      <SubjectLabel name={quiz.subject.name} />
      <span aria-hidden="true"> · </span>
      {fill(t.questions, { n: quiz._count.questions })}
      <span aria-hidden="true"> · </span>
      {fill(dict.common.by, { name: quiz.teacher.name })}
    </>
  )

  const timeLabel = (quiz: StudentQuiz) => (quiz.timeLimit ? fill(t.timeLimit, { n: quiz.timeLimit }) : t.noTimeLimit)

  const closeRunner = (pending: Promise<unknown>) => {
    setActive(null)
    // Muat ulang setelah permintaan mulai selesai, supaya status dan nilai di daftar ikut berubah.
    void pending.finally(() => {
      refocusRef.current = true
      reload()
    })
  }

  useEffect(() => {
    if (!refocusRef.current || loading) return
    refocusRef.current = false
    const focused = document.activeElement
    if (!focused || focused === document.body || !focused.isConnected) doneRef.current?.focus()
  }, [loading, data])

  return (
    <AppShell user={user}>
      <PageHeader title={t.title} lead={lead} />

      {loading && !data ? (
        <ListSkeleton rows={3} />
      ) : error ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : quizzes.length === 0 ? (
        <EmptyState message={t.studentEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {open.length > 0 && (
            <section aria-labelledby="quiz-todo">
              <SectionTitle id="quiz-todo">{t.groupTodo}</SectionTitle>
              <RowList>
                {open.map((quiz) => {
                  const empty = quiz._count.questions === 0
                  const inProgress = quizState(quiz) === 'inProgress'
                  return (
                    <Row
                      key={quiz.id}
                      leading={<DurationDate minutes={quiz.timeLimit} />}
                      title={quiz.title}
                      meta={
                        <>
                          {meta(quiz)}
                          <span className="sr-only">. {timeLabel(quiz)}</span>
                        </>
                      }
                      status={
                        empty ? (
                          <StatusText tone="muted">{t.noQuestions}</StatusText>
                        ) : inProgress ? (
                          <StatusText tone="due">{t.statusInProgress}</StatusText>
                        ) : undefined
                      }
                      onClick={empty ? undefined : () => setActive(quiz)}
                      actionLabel={empty ? undefined : inProgress ? t.resume : t.start}
                    />
                  )
                })}
              </RowList>
            </section>
          )}

          {closed.length > 0 && (
            <section ref={doneRef} tabIndex={-1} aria-labelledby="quiz-done" className="outline-none">
              <SectionTitle id="quiz-done">{t.groupDone}</SectionTitle>
              <RowList>
                {closed.map((quiz) => {
                  const attempt = quiz.submissions[0]
                  const score = quizScore(quiz)
                  const date = closedAt(quiz)
                  return (
                    <Row
                      key={quiz.id}
                      leading={<DeadlineDate deadline={date} />}
                      title={quiz.title}
                      meta={
                        <>
                          {meta(quiz)}
                          {attempt?.submittedAt && (
                            <>
                              <span aria-hidden="true"> · </span>
                              {fill(t.doneOn, { date: formatDate(attempt.submittedAt, locale) })}
                            </>
                          )}
                        </>
                      }
                      status={
                        !attempt?.submittedAt ? (
                          <StatusText tone="danger">{t.statusExpired}</StatusText>
                        ) : score !== null ? (
                          <div>
                            <span className="sr-only">{t.yourScore}: </span>
                            <GradeScore value={score} kkm={quiz.subject.kkm} align="right" />
                          </div>
                        ) : (
                          <StatusText tone="ink">{t.notGraded}</StatusText>
                        )
                      }
                    />
                  )
                })}
              </RowList>
            </section>
          )}
        </div>
      )}

      {active && <QuizRunner key={active.id} quiz={active} onClose={closeRunner} />}
    </AppShell>
  )
}
