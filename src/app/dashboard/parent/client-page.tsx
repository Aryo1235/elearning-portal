'use client'

import { CircleCheck, ClipboardList } from 'lucide-react'
import Link from 'next/link'
import { PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusSkeleton, FocusTitle } from '@/components/focus-block'
import { ParentChildFrame, childHref, useChildIdentity } from '@/components/parent-child'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatScore } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import type { ChildGrades, ChildProgress, ParentChild } from '@/types/api'

const sectionGap = 'mt-10 sm:mt-12'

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
 * (DESIGN.md 5.3), dari GET /api/parent/children/[id]/progress dan /grades (nilai urut terbaru dulu).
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

  return (
    <>
      <FocusBlock
        label={focusLabel}
        icon={left > 0 ? ClipboardList : CircleCheck}
        aside={percentBig !== null ? <MonoDate big={percentBig} small={t.completion} size="focus" inverse /> : undefined}
        // Tombol hanya bila sudah ada nilai untuk dilihat (DESIGN.md 5.3); menu Nilai tetap ada di sidebar.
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
        {latest && (
          <FocusMeta>
            {fill(t.latestGrade, {
              title: latest.assignment?.title ?? latest.quiz?.title ?? '',
              subject: latest.subject.name,
              score: formatScore(latest.percentage, locale),
            })}
          </FocusMeta>
        )}
      </FocusBlock>

      <section aria-labelledby="summary-heading" className={sectionGap}>
        <SectionTitle id="summary-heading">{t.summaryTitle}</SectionTitle>
        {/* Angka jumlah ditulis apa adanya (String), tanpa nol di depan seperti pada tanggal. */}
        <RowList>
          <Row
            leading={<MonoDate big={String(materials.published)} small={materials.published === 1 ? t.materialsUnitOne : t.materialsUnit} />}
            title={
              <>
                {t.materialsTitle}
                <span className="sr-only">: {materials.published}</span>
              </>
            }
            meta={t.materialsMeta}
          />
          <Row
            leading={<MonoDate big={String(quizzes.done)} small={fill(t.ofTotal, { n: quizzes.total })} />}
            title={
              <>
                {t.quizzesTitle}
                <span className="sr-only">
                  : {quizzes.done} {fill(t.ofTotal, { n: quizzes.total })}
                </span>
              </>
            }
            meta={
              quizzes.total === 0
                ? t.quizzesNone
                : quizzes.notDone > 0
                  ? fill(t.quizzesNotDone, { n: quizzes.notDone })
                  : t.quizzesAllDone
            }
          />
          <Row
            leading={<MonoDate big={String(grades.count)} small={grades.count === 1 ? t.gradesUnitOne : t.gradesUnit} />}
            title={t.gradesTitle}
            meta={grades.average === null ? t.gradesNone : fill(t.gradesMeta, { n: grades.count })}
            status={grades.average !== null ? <Score value={grades.average} max={100} size="md" /> : undefined}
          />
        </RowList>
      </section>
    </>
  )
}
