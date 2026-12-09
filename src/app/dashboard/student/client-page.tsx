'use client'

import { CircleCheck, ClipboardList, ListChecks } from 'lucide-react'
import Link from 'next/link'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DurationDate, useDeadlineStatus } from '@/components/deadline'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { GradeScore } from '@/components/grade-score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDateTime } from '@/lib/format'
import { quizState } from '@/lib/quiz-status'
import { useFetch, useNow } from '@/lib/use-fetch'
import type { StudentAssignment, StudentGrade, StudentQuiz } from '@/types/api'

const sectionGap = 'mt-10 sm:mt-12'

function FocusSkeleton({ label }: { label: string }) {
  const { dict } = useLanguage()
  return (
    <FocusBlock label={label}>
      <div role="status" aria-live="polite">
        <span className="sr-only">{dict.common.loading}</span>
        <div aria-hidden="true" className="h-8 w-64 max-w-full animate-pulse rounded-[8px] bg-inverse-surface" />
        <div aria-hidden="true" className="mt-3 h-5 w-40 animate-pulse rounded-[8px] bg-inverse-surface" />
      </div>
    </FocusBlock>
  )
}

export default function StudentDashboardClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.studentDashboard
  const now = useNow()
  const deadlineStatus = useDeadlineStatus()
  const assignments = useFetch<StudentAssignment[]>('/api/assignments')
  const quizzes = useFetch<StudentQuiz[]>('/api/quizzes')
  const grades = useFetch<StudentGrade[]>('/api/grades')

  const todoLoading = assignments.loading || quizzes.loading
  const todoError = assignments.error || quizzes.error
  const reloadTodo = () => {
    assignments.reload()
    quizzes.reload()
  }

  const byDeadline = (a: StudentAssignment, b: StudentAssignment) =>
    new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  const pending = (assignments.data ?? []).filter((a) => a.submissions.length === 0).sort(byDeadline)
  const upcoming = pending.filter((a) => new Date(a.deadline).getTime() >= now)
  // Lewat tenggat: yang paling baru lewat di atas.
  const overdue = pending.filter((a) => new Date(a.deadline).getTime() < now).reverse()
  // Kuis yang masih bisa dikerjakan: belum dimulai atau sedang dikerjakan dan waktunya belum habis.
  const pendingQuizzes = (quizzes.data ?? []).filter((q) => {
    const state = quizState(q)
    return state === 'todo' || state === 'inProgress'
  })

  // Isi blok fokus: tugas dengan tenggat terdekat, lalu kuis yang belum dikerjakan,
  // lalu tugas yang sudah lewat tenggat tapi belum dikumpulkan.
  const focus =
    upcoming[0] !== undefined
      ? ({ kind: 'assignment', item: upcoming[0] } as const)
      : pendingQuizzes[0] !== undefined
        ? ({ kind: 'quiz', item: pendingQuizzes[0] } as const)
        : overdue[0] !== undefined
          ? ({ kind: 'overdue', item: overdue[0] } as const)
          : null

  const todoAssignments = focus?.kind === 'assignment' ? upcoming.slice(1) : upcoming
  const todoQuizzes = focus?.kind === 'quiz' ? pendingQuizzes.slice(1) : pendingQuizzes
  const overdueRows = focus?.kind === 'overdue' ? overdue.slice(1) : overdue

  // Lead hanya menyebut jumlah yang tidak nol, supaya tidak muncul kalimat seperti "0 tugas belum dikumpulkan".
  const leadParts = [
    pending.length > 0 &&
      (overdue.length > 0
        ? fill(t.leadAssignmentsOverdue, { n: pending.length, o: overdue.length })
        : fill(t.leadAssignments, { n: pending.length })),
    pendingQuizzes.length > 0 && fill(t.leadQuizzes, { n: pendingQuizzes.length }),
  ].filter(Boolean)
  const lead = todoLoading || todoError ? undefined : leadParts.length === 0 ? t.leadClear : leadParts.join(' ')

  const focusLabel =
    focus?.kind === 'quiz' ? t.focusNextQuiz : focus?.kind === 'overdue' ? t.focusOverdue : t.focusNextAssignment

  const renderFocus = () => {
    if (!focus) {
      return (
        <FocusBlock label={focusLabel} icon={CircleCheck}>
          <FocusTitle>{t.focusEmpty}</FocusTitle>
        </FocusBlock>
      )
    }
    if (focus.kind === 'quiz') {
      const quiz = focus.item
      return (
        <FocusBlock
          label={focusLabel}
          icon={ListChecks}
          aside={
            quiz.timeLimit !== null ? (
              <MonoDate big={quiz.timeLimit} small={dict.time.minutes} size="focus" inverse />
            ) : undefined
          }
          action={
            <Link href="/student/quizzes" className={buttonClasses('inverse')}>
              {quizState(quiz) === 'inProgress' ? dict.quizzes.resume : t.doQuiz}
            </Link>
          }
        >
          <FocusTitle>{quiz.title}</FocusTitle>
          <FocusMeta>
            {quiz.subject.name}
            <span aria-hidden="true"> · </span>
            {fill(t.quizQuestions, { n: quiz._count.questions })}
            {quiz.timeLimit !== null && (
              // Batas waktu sudah tampil besar di kolom kiri (aria-hidden); di sini untuk pembaca layar.
              <span className="sr-only">, {fill(dict.time.minutesLong, { n: quiz.timeLimit })}</span>
            )}
          </FocusMeta>
        </FocusBlock>
      )
    }
    const assignment = focus.item
    const status = deadlineStatus(assignment.deadline, now)
    return (
      <FocusBlock
        label={focusLabel}
        icon={ClipboardList}
        aside={<DeadlineDate deadline={assignment.deadline} size="focus" inverse />}
        action={
          <Link href="/student/assignments" className={buttonClasses('inverse')}>
            {t.doAssignment}
          </Link>
        }
      >
        <FocusTitle>{assignment.title}</FocusTitle>
        <FocusMeta>
          {assignment.subject.name}
          <span aria-hidden="true"> · </span>
          <span className="font-medium text-inverse-ink">{status.label}</span>
          <span aria-hidden="true"> · </span>
          {fill(dict.time.due, { date: formatDateTime(assignment.deadline, locale) })}
        </FocusMeta>
      </FocusBlock>
    )
  }

  const assignmentRow = (assignment: StudentAssignment) => {
    const status = deadlineStatus(assignment.deadline, now)
    return (
      <Row
        key={assignment.id}
        leading={<DeadlineDate deadline={assignment.deadline} tone={status.tone} />}
        title={assignment.title}
        meta={
          <>
            {assignment.subject.name}
            <span aria-hidden="true"> · </span>
            {assignment.teacher.name}
          </>
        }
        status={<StatusText tone={status.tone}>{status.label}</StatusText>}
        href="/student/assignments"
        actionLabel={t.doAssignment}
      />
    )
  }

  const gradeList = grades.data ?? []

  return (
    <AppShell user={user}>
      <PageHeader title={fill(t.greeting, { name: user.name ?? '' })} lead={lead} />

      {todoLoading ? (
        <>
          <FocusSkeleton label={t.focusNextAssignment} />
          <div className={sectionGap}>
            <ListSkeleton rows={3} />
          </div>
        </>
      ) : todoError ? (
        <ErrorState message={t.todoLoadError} onRetry={reloadTodo} />
      ) : (
        <>
          {renderFocus()}

          {todoAssignments.length + todoQuizzes.length > 0 && (
            <section aria-labelledby="todo-heading" className={sectionGap}>
              <SectionTitle id="todo-heading">{t.todo}</SectionTitle>
              <RowList>
                {todoAssignments.map(assignmentRow)}
                {todoQuizzes.map((quiz) => (
                  <Row
                    key={quiz.id}
                    leading={<DurationDate minutes={quiz.timeLimit} />}
                    title={quiz.title}
                    meta={
                      <>
                        {quiz.subject.name}
                        <span aria-hidden="true"> · </span>
                        {fill(t.quizRow, { n: quiz._count.questions })}
                      </>
                    }
                    status={
                      quizState(quiz) === 'inProgress' ? (
                        <StatusText tone="due">{dict.quizzes.statusInProgress}</StatusText>
                      ) : (
                        <StatusText tone="muted">{t.quizNotTaken}</StatusText>
                      )
                    }
                    href="/student/quizzes"
                    actionLabel={quizState(quiz) === 'inProgress' ? dict.quizzes.resume : t.doQuiz}
                  />
                ))}
              </RowList>
            </section>
          )}

          {overdueRows.length > 0 && (
            <section aria-labelledby="overdue-heading" className={sectionGap}>
              <SectionTitle id="overdue-heading">{t.overdue}</SectionTitle>
              <RowList>{overdueRows.map(assignmentRow)}</RowList>
            </section>
          )}
        </>
      )}

      <section aria-labelledby="grades-heading" className={sectionGap}>
        <SectionTitle
          id="grades-heading"
          action={
            gradeList.length > 0 ? (
              <Link href="/student/grades" className={buttonClasses('link')}>
                {t.allGrades}
              </Link>
            ) : undefined
          }
        >
          {t.recentGrades}
        </SectionTitle>

        {grades.loading ? (
          <ListSkeleton rows={2} />
        ) : grades.error ? (
          <ErrorState message={t.gradesLoadError} onRetry={grades.reload} />
        ) : gradeList.length === 0 ? (
          <EmptyState message={t.recentGradesEmpty} />
        ) : (
          <RowList>
            {gradeList.slice(0, 3).map((grade) => {
              const { day, month } = dayAndMonth(grade.createdAt, locale)
              return (
                <Row
                  key={grade.id}
                  leading={<MonoDate big={day} small={month} />}
                  title={grade.assignment?.title ?? grade.quiz?.title}
                  meta={
                    <>
                      {grade.subject.name}
                      <span aria-hidden="true"> · </span>
                      {grade.assignment ? t.kindAssignment : t.kindQuiz}
                    </>
                  }
                  status={<GradeScore value={grade.percentage} kkm={grade.subject.kkm} align="right" />}
                />
              )
            })}
          </RowList>
        )}
      </section>
    </AppShell>
  )
}
