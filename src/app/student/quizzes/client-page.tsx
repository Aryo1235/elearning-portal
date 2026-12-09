'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { DeadlineDate, DurationDate } from '@/components/deadline'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { FormMessage } from '@/components/ui/field'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatDate } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import { cn } from '@/lib/utils'
import type { StudentQuiz } from '@/types/api'

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

export default function StudentQuizzesClient({ user }: { user: ShellUser }) {
  const { dict, locale } = useLanguage()
  const { data, loading, error, reload } = useFetch<StudentQuiz[]>('/api/quizzes')
  const [active, setActive] = useState<StudentQuiz | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  // Setelah pindah soal, fokus dibawa ke soal baru supaya tidak hilang saat tombol yang ditekan jadi nonaktif.
  const questionRef = useRef<HTMLDivElement>(null)

  const start = (quiz: StudentQuiz) => {
    setActive(quiz)
    setIndex(0)
    setAnswers({})
  }

  const quizzes = data ?? []
  // Kelompok menurut keadaan (DESIGN.md 5.1): yang belum dikerjakan di atas.
  const todo = quizzes.filter((quiz) => quiz.submissions.length === 0)
  const done = quizzes
    .filter((quiz) => quiz.submissions.length > 0)
    .sort((a, b) => b.submissions[0].submittedAt.localeCompare(a.submissions[0].submittedAt))

  const question = active?.questions[index]
  const total = active?.questions.length ?? 0
  const isLast = index === total - 1
  const answeredCount = Object.keys(answers).length

  const goTo = (next: number) => {
    setIndex(Math.min(Math.max(0, next), total - 1))
    requestAnimationFrame(() => questionRef.current?.focus())
  }

  const lead =
    data && data.length > 0
      ? fill(dict.quizzes.studentLead, { n: data.length, open: todo.length })
      : dict.quizzes.studentSubtitle

  const meta = (quiz: StudentQuiz) => (
    <>
      {quiz.subject.name}
      <span aria-hidden="true"> · </span>
      {fill(dict.quizzes.questions, { n: quiz.questions.length })}
      <span aria-hidden="true"> · </span>
      {fill(dict.common.by, { name: quiz.teacher.name })}
    </>
  )

  const timeLabel = (quiz: StudentQuiz) =>
    quiz.timeLimit ? fill(dict.quizzes.timeLimit, { n: quiz.timeLimit }) : dict.quizzes.noTimeLimit

  return (
    <AppShell user={user}>
      <PageHeader title={dict.quizzes.title} lead={lead} />

      {loading ? (
        <ListSkeleton rows={3} />
      ) : error ? (
        <ErrorState onRetry={reload} message={dict.quizzes.loadError} />
      ) : quizzes.length === 0 ? (
        <EmptyState message={dict.quizzes.studentEmpty} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {todo.length > 0 && (
            <section aria-labelledby="quiz-todo">
              <SectionTitle id="quiz-todo">{dict.quizzes.groupTodo}</SectionTitle>
              <RowList>
                {todo.map((quiz) => {
                  const empty = quiz.questions.length === 0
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
                      status={empty ? <StatusText tone="muted">{dict.quizzes.noQuestions}</StatusText> : undefined}
                      onClick={empty ? undefined : () => start(quiz)}
                      actionLabel={empty ? undefined : dict.quizzes.start}
                    />
                  )
                })}
              </RowList>
            </section>
          )}

          {done.length > 0 && (
            <section aria-labelledby="quiz-done">
              <SectionTitle id="quiz-done">{dict.quizzes.groupDone}</SectionTitle>
              <RowList>
                {done.map((quiz) => {
                  const submission = quiz.submissions[0]
                  return (
                    <Row
                      key={quiz.id}
                      leading={<DeadlineDate deadline={submission.submittedAt} />}
                      title={quiz.title}
                      meta={
                        <>
                          {meta(quiz)}
                          <span aria-hidden="true"> · </span>
                          {fill(dict.quizzes.doneOn, { date: formatDate(submission.submittedAt, locale) })}
                        </>
                      }
                      status={
                        submission.score !== null ? (
                          <div>
                            <span className="sr-only">{dict.quizzes.yourScore}: </span>
                            <Score value={submission.score} max={quiz.maxScore} size="md" />
                          </div>
                        ) : (
                          <StatusText tone="ink">{dict.quizzes.notGraded}</StatusText>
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

      <Dialog
        open={active !== null && question !== undefined}
        onClose={() => setActive(null)}
        size="lg"
        title={active?.title ?? ''}
        description={
          active
            ? // Spasi tak terputus supaya "Batas waktu 10 menit" tidak terpotong ke dua baris di ponsel.
              `${fill(dict.quizzes.answered, { a: answeredCount, n: total })} · ${timeLabel(active).replace(/ /g, '\u00a0')}`
            : undefined
        }
        footer={
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
            <Button variant="link" onClick={() => setActive(null)} className="order-last self-center sm:order-first sm:mr-auto">
              {dict.quizzes.exit}
            </Button>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
                className="w-11 shrink-0 px-0 sm:w-auto sm:px-6"
              >
                <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{dict.quizzes.prev}</span>
              </Button>
              {isLast ? (
                // TODO(FR-SIS-06): aktifkan setelah API pengiriman jawaban dan penilaian otomatis dibuat.
                <Button variant="primary" disabled aria-describedby="quiz-submit-notice" className="flex-1 sm:flex-none">
                  {dict.quizzes.submit}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => goTo(index + 1)}
                  className="flex-1 sm:flex-none"
                >
                  {dict.quizzes.next}
                  <ArrowRight className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        }
      >
        {active && question && (
          // Tinggi minimum supaya dialog dan tombol soal tidak melompat saat berpindah soal di layar lebar.
          <div ref={questionRef} tabIndex={-1} className="outline-none sm:min-h-[400px]">
            {index === 0 && active.description && (
              <p className="mb-6 max-w-[60ch] text-base leading-[26px] whitespace-pre-wrap text-ink">{active.description}</p>
            )}
            <fieldset>
              <legend className="w-full">
                <span className="flex items-baseline gap-0.5 font-mono tabular-nums">
                  <span aria-hidden="true" className="text-[28px] leading-7 font-medium tracking-[-0.02em] text-ink">
                    {pad(index + 1)}
                  </span>
                  <span aria-hidden="true" className="text-base text-muted">
                    /{pad(total)}
                  </span>
                  <span className="sr-only">{fill(dict.quizzes.questionOf, { i: index + 1, n: total })}</span>
                </span>
                <span className="mt-4 block text-lg leading-[26px] font-medium tracking-[-0.01em] whitespace-pre-wrap text-ink sm:text-xl sm:leading-7">
                  {question.questionText}
                </span>
              </legend>
              <div className="mt-6 space-y-1">
                {question.answers.map((answer, i) => {
                  const checked = answers[question.id] === answer.id
                  return (
                    <label
                      key={answer.id}
                      className={cn(
                        '-mx-3 flex min-h-14 cursor-pointer items-center gap-4 rounded-[12px] px-3 py-3 transition-colors duration-150 hover:bg-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-ink',
                        checked && 'bg-surface',
                      )}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={answer.id}
                        checked={checked}
                        onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: answer.id }))}
                        className="size-5 shrink-0 accent-ink focus-visible:outline-none"
                      />
                      <span aria-hidden="true" className="w-5 shrink-0 font-mono text-base text-muted">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className={cn('min-w-0 text-base leading-[26px] text-ink', checked && 'font-medium')}>
                        {answer.answerText}
                      </span>
                    </label>
                  )
                })}
              </div>
              {isLast && (
                <div id="quiz-submit-notice" className="mt-6">
                  <FormMessage tone="info">{dict.quizzes.submitNotice}</FormMessage>
                </div>
              )}
            </fieldset>
          </div>
        )}
      </Dialog>
    </AppShell>
  )
}
