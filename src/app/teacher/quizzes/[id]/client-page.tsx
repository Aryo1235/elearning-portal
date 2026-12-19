'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { GradeScore } from '@/components/grade-score'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { FormMessage } from '@/components/ui/field'
import { MonoDate } from '@/components/ui/mono-date'
import { PersonAvatar } from '@/components/ui/person-avatar'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { StatusText } from '@/components/ui/status'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { dayAndMonth, formatDateTime, formatScore } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { QuizResults, QuizStudentResult } from '@/types/api'
import { EditQuizDialog, quizActionError } from './manage'

/** Kepala kolom tabel (DESIGN.md 5.1): 13px tebal di latar `paper`. */
const th = 'bg-paper px-4 py-3 text-left align-bottom text-[13px] leading-[18px] font-bold whitespace-nowrap text-muted'
const td = 'px-4 py-4 align-baseline'

/**
 * Hasil kuis per siswa untuk guru (FR-GRU-07, UJ-38): siswa yang sudah mengerjakan dengan waktu kirim,
 * jumlah benar, dan nilai yang sama dengan yang dilihat siswa; lalu yang sedang dan belum mengerjakan.
 */
export default function QuizResultsClient({ user, quizId }: { user: ShellUser; quizId: string }) {
  const { dict, locale } = useLanguage()
  const t = dict.quizzes
  const router = useRouter()
  const { data, loading, error, reload } = useFetch<QuizResults>(`/api/quizzes/${quizId}/results`)

  const [editOpen, setEditOpen] = useState(false)
  const [confirm, setConfirm] = useState<'deactivate' | 'delete' | null>(null)
  const [busy, setBusy] = useState<'active' | 'delete' | null>(null)
  // Galat di dialog konfirmasi, dan galat "Aktifkan kuis" (tanpa dialog) di bawah judul halaman.
  const [confirmError, setConfirmError] = useState('')
  const [pageError, setPageError] = useState('')

  const byName = (a: QuizStudentResult, b: QuizStudentResult) => a.name.localeCompare(b.name, locale)
  const results = data?.results ?? []
  const submitted = results.filter((r) => r.status === 'submitted').sort(byName)
  const inProgress = results.filter((r) => r.status === 'inProgress').sort(byName)
  const notStarted = results.filter((r) => r.status === 'notStarted').sort(byName)

  const quiz = data?.quiz
  const kkm = quiz?.subject.kkm ?? 0
  const scores = submitted.map((r) => r.score ?? 0)
  const average = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null
  const passedCount = submitted.filter((r) => r.passed).length
  // Kuis yang sudah dimulai atau dikirim siswa tidak bisa dihapus (KT-21); server tetap memeriksa ulang.
  const canDelete = results.every((r) => r.status === 'notStarted')

  const openConfirm = (kind: 'deactivate' | 'delete') => {
    setConfirmError('')
    setConfirm(kind)
  }

  const setActive = async (isActive: boolean) => {
    setBusy('active')
    setPageError('')
    setConfirmError('')
    try {
      const response = await fetch(`/api/quizzes/${quizId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      })
      const message = await quizActionError(response, dict)
      if (message) {
        if (isActive) setPageError(message)
        else setConfirmError(message)
        return
      }
      setConfirm(null)
      reload()
    } catch {
      if (isActive) setPageError(t.actionError)
      else setConfirmError(t.actionError)
    } finally {
      setBusy(null)
    }
  }

  const deleteQuiz = async () => {
    setBusy('delete')
    setConfirmError('')
    try {
      const response = await fetch(`/api/quizzes/${quizId}`, { method: 'DELETE' })
      const message = await quizActionError(response, dict)
      if (message) {
        setConfirmError(message)
        // Ada siswa yang baru mulai: muat ulang supaya tombol Hapus diganti catatan.
        if (response.status === 409) reload()
        return
      }
      router.push('/teacher/quizzes')
    } catch {
      setConfirmError(t.actionError)
    } finally {
      setBusy(null)
    }
  }

  const actions = quiz && !error && (
    <div role="group" aria-label={t.quizActions} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap md:justify-end">
      <Button variant="secondary" onClick={() => setEditOpen(true)}>
        {t.editQuiz}
      </Button>
      {quiz.isActive ? (
        <Button variant="secondary" onClick={() => openConfirm('deactivate')}>
          {t.deactivate}
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => setActive(true)} disabled={busy === 'active'}>
          {busy === 'active' ? t.activating : t.activate}
        </Button>
      )}
      {canDelete && (
        <Button variant="danger" onClick={() => openConfirm('delete')}>
          {t.deleteQuiz}
        </Button>
      )}
    </div>
  )

  const lead = quiz && (
    <>
      {fill(t.resultsLead, {
        class: quiz.class.name,
        subject: quiz.subject.name,
        q: quiz.questionCount,
        done: submitted.length,
        total: results.length,
      })}
      {average !== null && (
        <>
          {' '}
          {fill(t.resultsAverage, {
            avg: formatScore(Math.round(average * 100) / 100, locale),
            passed: passedCount,
            done: submitted.length,
            kkm,
          })}
        </>
      )}
      {!quiz.isActive && <span className="mt-2 block text-base leading-[26px] text-muted">{t.resultsInactive}</span>}
    </>
  )

  const correctText = (r: QuizStudentResult) => fill(t.correctOf, { c: r.correct ?? 0, n: r.total ?? 0 })

  return (
    <AppShell user={user}>
      <p className="pt-8 sm:pt-12">
        <Link
          href="/teacher/quizzes"
          className="link relative z-10 -my-2.5 inline-flex min-h-11 items-center text-base font-medium text-ink"
        >
          {t.resultsBack}
        </Link>
      </p>
      <div className="-mt-6 sm:-mt-9">
        <PageHeader title={quiz?.title ?? t.title} lead={lead} action={actions} />
      </div>
      {pageError && (
        <div className="-mt-2 mb-8">
          <FormMessage>{pageError}</FormMessage>
        </div>
      )}

      {loading ? (
        <ListSkeleton rows={5} />
      ) : error || !quiz ? (
        <ErrorState onRetry={reload} message={t.resultsLoadError} cause={error} />
      ) : results.length === 0 ? (
        <EmptyState message={fill(t.resultsNoStudents, { class: quiz.class.name })} />
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {submitted.length > 0 && (
            <section aria-labelledby="results-submitted">
              <SectionTitle id="results-submitted">
                {t.groupSubmitted} <span className="font-bold text-muted tabular-nums">{submitted.length}</span>
              </SectionTitle>

              {/* 768px ke atas: tabel terbuka. */}
              <div className="hidden overflow-x-auto rounded-[18px] border border-line bg-card md:block">
                <table className="w-full min-w-[640px] text-left">
                  <caption className="sr-only">{t.groupSubmitted}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className={`${th} sticky left-0 z-10 pl-5`}>
                        {dict.grades.colStudent}
                      </th>
                      <th scope="col" className={th}>
                        {t.colSubmittedAt}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t.colCorrect}
                      </th>
                      <th scope="col" className={`${th} pr-5 text-right`}>
                        {dict.grades.colScore}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {submitted.map((r) => (
                      <tr key={r.studentId} className="border-t border-line">
                        <th scope="row" className={`${td} sticky left-0 z-10 bg-card pl-5 text-left font-normal`}>
                          <p className="font-bold text-ink">{r.name}</p>
                          <p className="text-sm leading-[22px] text-muted">{r.email}</p>
                        </th>
                        <td className={td}>
                          <p className="font-bold text-sm leading-[22px] whitespace-nowrap text-ink tabular-nums">
                            {r.submittedAt && formatDateTime(r.submittedAt, locale)}
                          </p>
                          {r.gradedAtTimeUp && <p className="text-sm leading-[22px] text-muted">{t.gradedAtTimeUp}</p>}
                        </td>
                        <td className={`${td} text-right whitespace-nowrap text-ink tabular-nums`}>{correctText(r)}</td>
                        <td className={`${td} pr-5 text-right`}>
                          {r.score !== null && <GradeScore value={r.score} kkm={kkm} align="right" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Di bawah 768px: baris bertumpuk. */}
              <RowList className="md:hidden" label={t.groupSubmitted}>
                {submitted.map((r) => {
                  const date = r.submittedAt ? dayAndMonth(r.submittedAt, locale) : null
                  return (
                    <Row
                      key={r.studentId}
                      titleAs="p"
                      leading={date && <MonoDate big={date.day} small={date.month} />}
                      title={r.name}
                      meta={
                        <>
                          <span className="block text-ink">
                            {fill(t.correctOfLong, { c: r.correct ?? 0, n: r.total ?? 0 })}
                          </span>
                          <span className="block">
                            {r.submittedAt && fill(t.submittedOn, { date: formatDateTime(r.submittedAt, locale) })}
                          </span>
                          {r.gradedAtTimeUp && <span className="block">{t.gradedAtTimeUp}</span>}
                        </>
                      }
                      status={r.score !== null && <GradeScore value={r.score} kkm={kkm} align="right" />}
                    />
                  )
                })}
              </RowList>
            </section>
          )}

          {inProgress.length > 0 && (
            <section aria-labelledby="results-in-progress">
              <SectionTitle id="results-in-progress">
                {t.groupInProgress} <span className="font-bold text-muted tabular-nums">{inProgress.length}</span>
              </SectionTitle>
              <RowList label={t.groupInProgress}>
                {inProgress.map((r) => (
                  <Row
                    key={r.studentId}
                    titleAs="p"
                    leading={<PersonAvatar name={r.name} />}
                    title={r.name}
                    meta={r.startedAt ? fill(t.startedOn, { date: formatDateTime(r.startedAt, locale) }) : r.email}
                    status={<StatusText tone="due">{t.groupInProgress}</StatusText>}
                  />
                ))}
              </RowList>
            </section>
          )}

          {notStarted.length > 0 && (
            <section aria-labelledby="results-not-started">
              <SectionTitle id="results-not-started">
                {t.groupNotStarted} <span className="font-bold text-muted tabular-nums">{notStarted.length}</span>
              </SectionTitle>
              <RowList label={t.groupNotStarted}>
                {notStarted.map((r) => (
                  <Row
                    key={r.studentId}
                    titleAs="p"
                    leading={<PersonAvatar name={r.name} />}
                    title={r.name}
                    meta={r.email}
                    status={<StatusText tone="muted">{t.groupNotStarted}</StatusText>}
                  />
                ))}
              </RowList>
            </section>
          )}
        </div>
      )}

      {quiz && !error && !loading && !canDelete && (
        <p className="mt-10 max-w-2xl border-t border-rule pt-5 text-sm leading-[22px] text-muted">{t.deleteBlocked}</p>
      )}

      {editOpen && (
        <EditQuizDialog
          quizId={quizId}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false)
            reload()
          }}
        />
      )}

      <ConfirmDialog
        open={confirm === 'deactivate'}
        title={t.deactivateTitle}
        body={t.deactivateBody}
        confirmLabel={t.deactivate}
        busyLabel={t.deactivating}
        busy={busy === 'active'}
        error={confirmError}
        onCancel={() => setConfirm(null)}
        onConfirm={() => setActive(false)}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title={t.deleteTitle}
        body={fill(t.deleteBody, { title: quiz?.title ?? '' })}
        confirmLabel={t.deleteQuiz}
        busyLabel={t.deleting}
        busy={busy === 'delete'}
        error={confirmError}
        danger
        onCancel={() => setConfirm(null)}
        onConfirm={deleteQuiz}
      />
    </AppShell>
  )
}
