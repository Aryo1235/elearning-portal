'use client'

import { BarChart3, CalendarDays, CircleCheck, ClipboardList, Clock, HelpCircle, ListChecks, UserRound } from 'lucide-react'
import Link from 'next/link'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DurationDate, useDeadlineStatus } from '@/components/deadline'
import { FocusBlock, FocusFacts, FocusRow, FocusSkeleton, FocusTitle, StatTile } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { Row, RowList } from '@/components/ui/rows'
import { GradeRing, PassLabel } from '@/components/grade-score'
import { SubjectLabel } from '@/components/subject-label'
import { subjectIcon } from '@/lib/subject-icon'
import { averagePercentage } from '@/lib/progress'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDateTime, formatScore } from '@/lib/format'
import { quizState } from '@/lib/quiz-status'
import { useFetch, useNow } from '@/lib/use-fetch'
import { cn } from '@/lib/utils'
import type { StudentAssignment, StudentGrade, StudentQuiz } from '@/types/api'

const sectionGap = 'mt-8 sm:mt-10'

export default function StudentDashboardClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const t = dict.studentDashboard
  const now = useNow()
  const deadlineStatus = useDeadlineStatus()
  const assignments = useFetch<StudentAssignment[]>('/api/assignments')
  const quizzes = useFetch<StudentQuiz[]>('/api/quizzes')
  const grades = useFetch<StudentGrade[]>('/api/grades')

  const todoLoading = assignments.loading || quizzes.loading
  const todoError = assignments.error ?? quizzes.error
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
          action={
            <Link href="/student/quizzes" className={buttonClasses('inverse')}>
              {quizState(quiz) === 'inProgress' ? dict.quizzes.resume : t.doQuiz}
            </Link>
          }
        >
          <FocusTitle>{quiz.title}</FocusTitle>
          <FocusFacts
            items={[
              { key: 'subject', icon: subjectIcon(quiz.subject.name), text: quiz.subject.name },
              { key: 'count', icon: HelpCircle, text: fill(t.quizQuestions, { n: quiz._count.questions }) },
              ...(quiz.timeLimit !== null
                ? [{ key: 'time', icon: Clock, text: fill(dict.time.minutesLong, { n: quiz.timeLimit }) }]
                : []),
            ]}
          />
        </FocusBlock>
      )
    }
    const assignment = focus.item
    const status = deadlineStatus(assignment.deadline, now)
    return (
      <FocusBlock
        label={`${focusLabel}, ${status.label.toLowerCase()}`}
        icon={ClipboardList}
        action={
          <Link href="/student/assignments" className={buttonClasses('inverse')}>
            {t.doAssignment}
          </Link>
        }
      >
        <FocusTitle>{assignment.title}</FocusTitle>
        <FocusFacts
          items={[
            { key: 'subject', icon: subjectIcon(assignment.subject.name), text: assignment.subject.name },
            { key: 'teacher', icon: UserRound, text: assignment.teacher.name },
            {
              key: 'due',
              icon: CalendarDays,
              text: fill(dict.time.due, { date: formatDateTime(assignment.deadline, locale) }),
            },
          ]}
        />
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
            <SubjectLabel name={assignment.subject.name} />
            <span aria-hidden="true"> · </span>
            {assignment.teacher.name}
          </>
        }
        status={<StatusText tone={status.tone}>{status.label}</StatusText>}
        href="/student/assignments"
      />
    )
  }

  const gradeList = grades.data ?? []
  const average = averagePercentage(gradeList)

  // Angka ringkasan dari data yang sama dengan daftar di bawahnya (DESIGN.md 5.2).
  const stats = (
    <>
      <StatTile
        icon={ClipboardList}
        tone="due"
        value={pending.length}
        label={t.statAssignments}
        href="/student/assignments"
      />
      <StatTile icon={ListChecks} value={pendingQuizzes.length} label={t.statQuizzes} href="/student/quizzes" />
      <StatTile
        icon={BarChart3}
        value={grades.loading || grades.error || average === null ? '-' : formatScore(average, locale)}
        label={t.statAverage}
        href="/student/grades"
      />
    </>
  )

  return (
    <AppShell user={user}>
      <PageHeader title={fill(t.greeting, { name: user.name ?? '' })} lead={lead} />

      {todoLoading ? (
        <FocusSkeleton label={t.focusNextAssignment} />
      ) : todoError ? (
        <ErrorState message={t.todoLoadError} onRetry={reloadTodo} cause={todoError} />
      ) : (
        <FocusRow stats={stats}>{renderFocus()}</FocusRow>
      )}

      <div className={cn(sectionGap, 'grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6')}>
        <div className="min-w-0">
          {todoLoading ? (
            <ListSkeleton rows={3} />
          ) : todoError ? null : (
            <>
              {todoAssignments.length + todoQuizzes.length > 0 && (
                <section aria-labelledby="todo-heading">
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
                            <SubjectLabel name={quiz.subject.name} />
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
                      />
                    ))}
                  </RowList>
                </section>
              )}

              {overdueRows.length > 0 && (
                <section
                  aria-labelledby="overdue-heading"
                  className={todoAssignments.length + todoQuizzes.length > 0 ? sectionGap : undefined}
                >
                  <SectionTitle id="overdue-heading">{t.overdue}</SectionTitle>
                  <RowList>{overdueRows.map(assignmentRow)}</RowList>
                </section>
              )}
            </>
          )}
        </div>

        <section aria-labelledby="grades-heading" className="min-w-0">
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
            <ErrorState message={t.gradesLoadError} onRetry={grades.reload} cause={grades.error} />
          ) : gradeList.length === 0 ? (
            <EmptyState message={t.recentGradesEmpty} icon={BarChart3} />
          ) : (
            <RowList>
              {gradeList.slice(0, 3).map((grade) => (
                <Row
                  key={grade.id}
                  leading={<GradeRing value={grade.percentage} kkm={grade.subject.kkm} />}
                  title={grade.assignment?.title ?? grade.quiz?.title}
                  meta={
                    <>
                      {grade.assignment ? t.kindAssignment : t.kindQuiz}
                      <span aria-hidden="true"> · </span>
                      <SubjectLabel name={grade.subject.name} />
                    </>
                  }
                  status={<PassLabel value={grade.percentage} kkm={grade.subject.kkm} />}
                />
              ))}
            </RowList>
          )}
        </section>
      </div>
    </AppShell>
  )
}
