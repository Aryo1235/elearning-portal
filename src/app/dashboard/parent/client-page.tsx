'use client'

import { BarChart3, BookOpen, CircleCheck, ClipboardList, ListChecks } from 'lucide-react'
import Link from 'next/link'
import { PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusRow, FocusSkeleton, FocusTitle, StatTile } from '@/components/focus-block'
import { GradeRing, PassLabel } from '@/components/grade-score'
import { ParentChildFrame, childHref, useChildIdentity } from '@/components/parent-child'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { SubjectLabel } from '@/components/subject-label'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatScore } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { ChildGrades, ChildProgress, ParentChild } from '@/types/api'

const sectionGap = 'mt-8 sm:mt-10'

/**
 * Beranda orang tua (FR-ORT-01, FR-ORT-02): daftar anak yang tertaut, lalu ringkasan perkembangan
 * anak yang dipilih (kelas, ketuntasan tugas, nilai terbaru, materi, kuis, rata-rata nilai). Semua data hanya dibaca.
 * Pemilihan anak dan keadaan kosong, galat, serta anak tidak tertaut (UJ-63, UJ-64) diurus ParentChildFrame.
 */
export default function ParentDashboardClient({ user, childId }: { user: ShellUser; childId?: string }) {
  const { dict } = useLanguage()
  const t = dict.parentDashboard
  const identity = useChildIdentity()
  const title = fill(t.greeting, { name: user.name ?? '' })

  return (
    <ParentChildFrame
      user={user}
      childId={childId}
      basePath="/dashboard/parent"
      title={title}
      beranda
      skeleton={
        <>
          <FocusSkeleton label={t.noChildLabel} />
          <div className={sectionGap}>
            <ListSkeleton rows={3} />
          </div>
        </>
      }
    >
      {({ child, list, picker }) => (
        <>
          <PageHeader
            title={title}
            lead={
              list.length === 1
                ? fill(t.leadOne, { child: identity(child) })
                : fill(t.leadMany, { n: list.length, child: identity(child) })
            }
          />
          {picker}
          <ChildSummary child={child} />
        </>
      )}
    </ParentChildFrame>
  )
}

/**
 * Blok fokus dan ringkasan belajar satu anak. Blok fokus berisi tugas yang belum dikumpulkan dan nilai terbaru
 * (DESIGN.md 5.2), dari GET /api/parent/children/[id]/progress dan /grades (nilai urut terbaru dulu).
 */
function ChildSummary({ child }: { child: ParentChild }) {
  const { dict, locale } = useLanguage()
  const t = dict.parentDashboard
  const progress = useFetch<ChildProgress>(`/api/parent/children/${child.id}/progress`)
  const gradeList = useFetch<ChildGrades>(`/api/parent/children/${child.id}/grades`)
  const focusLabel = fill(t.focusLabel, { name: child.name })

  if (progress.loading || gradeList.loading) {
    return (
      <>
        <FocusSkeleton label={focusLabel} />
        <div className={sectionGap}>
          <ListSkeleton rows={3} />
        </div>
      </>
    )
  }
  if (progress.error || !progress.data || gradeList.error || !gradeList.data) {
    const retry = () => {
      progress.reload()
      gradeList.reload()
    }
    return <ErrorState message={t.progressLoadError} onRetry={retry} cause={progress.error ?? gradeList.error} />
  }

  const { assignments, materials, quizzes, grades } = progress.data
  const latest = gradeList.data.grades[0]
  const left = assignments.total - assignments.submitted
  const percent = assignments.completion === null ? null : `${formatScore(assignments.completion, locale)}%`
  // Angka besar dibulatkan ke bawah supaya muat di layar 320px; 100% hanya tampil bila semua tugas terkumpul.
  // Nilai persisnya tetap ditulis di kalimat di bawah judul.
  const percentBig = assignments.completion === null ? null : `${Math.floor(assignments.completion)}%`

  const recent = gradeList.data.grades.slice(0, 3)

  // Ringkasan belajar (FR-ORT-02) sebagai angka di samping blok fokus; nilainya sama dengan data perkembangan anak.
  const stats = (
    <>
      <StatTile icon={BookOpen} value={materials.published} label={t.materialsTitle} />
      <StatTile
        icon={ListChecks}
        value={`${quizzes.done}/${quizzes.total}`}
        label={t.statQuizzes}
        note={quizzes.total === 0 ? t.quizzesNone : quizzes.notDone > 0 ? fill(t.quizzesNotDone, { n: quizzes.notDone }) : undefined}
      />
      <StatTile
        icon={BarChart3}
        tone="due"
        value={grades.average === null ? '-' : formatScore(grades.average, locale)}
        label={t.statAverage}
        note={grades.average === null ? t.gradesNone : fill(t.gradesMeta, { n: grades.count })}
        href={childHref('/parent/grades', child.id)}
      />
    </>
  )

  return (
    <>
      <FocusRow stats={stats}>
        <FocusBlock
          label={focusLabel}
          icon={left > 0 ? ClipboardList : CircleCheck}
          aside={percentBig !== null ? <MonoDate big={percentBig} small={t.completion} size="focus" inverse /> : undefined}
          // Tombol hanya bila sudah ada nilai untuk dilihat (DESIGN.md 5.2); menu Nilai tetap ada di sidebar.
          action={
            latest ? (
              <Link href={childHref('/parent/grades', child.id)} className={buttonClasses('inverse')}>
                {t.viewGrades}
              </Link>
            ) : undefined
          }
        >
          <FocusTitle>
            {assignments.total === 0
              ? t.assignmentsNone
              : left > 0
                ? fill(t.assignmentsLeft, { n: left })
                : t.assignmentsAllDone}
          </FocusTitle>
          {percent !== null && (
            <FocusMeta>
              {fill(t.assignmentsMeta, { submitted: assignments.submitted, total: assignments.total, percent })}
            </FocusMeta>
          )}
        </FocusBlock>
      </FocusRow>

      <section aria-labelledby="recent-heading" className={sectionGap}>
        <SectionTitle
          id="recent-heading"
          action={
            recent.length > 0 ? (
              <Link href={childHref('/parent/grades', child.id)} className={buttonClasses('link')}>
                {t.viewGrades}
              </Link>
            ) : undefined
          }
        >
          {t.recentGrades}
        </SectionTitle>
        {recent.length === 0 ? (
          <EmptyState message={t.gradesNone} icon={BarChart3} />
        ) : (
          <RowList>
            {recent.map((grade) => (
              <Row
                key={grade.id}
                leading={<GradeRing value={grade.percentage} kkm={grade.subject.kkm} />}
                title={grade.assignment?.title ?? grade.quiz?.title}
                meta={
                  <>
                    {grade.assignment ? dict.studentDashboard.kindAssignment : dict.studentDashboard.kindQuiz}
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
    </>
  )
}
