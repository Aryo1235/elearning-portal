'use client'

import { CircleCheck, ClipboardList, UserRound } from 'lucide-react'
import Link from 'next/link'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusSkeleton, FocusTitle } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { Score } from '@/components/ui/score'
import { ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { formatScore } from '@/lib/format'
import { useFetch } from '@/lib/use-fetch'
import { cn } from '@/lib/utils'
import type { ChildGrades, ChildProgress, ParentChild } from '@/types/api'

const sectionGap = 'mt-10 sm:mt-12'

/**
 * Beranda orang tua (FR-ORT-01, FR-ORT-02): daftar anak yang tertaut, lalu ringkasan perkembangan
 * anak yang dipilih (kelas, ketuntasan tugas, materi, kuis, rata-rata nilai). Semua data hanya dibaca.
 * Anak dipilih lewat ?child=<id>; id yang tidak tertaut tidak dimuat sama sekali (API juga menolak 403, UJ-63).
 */
export default function ParentDashboardClient({ user, childId }: { user: ShellUser; childId?: string }) {
  const { dict } = useLanguage()
  const t = dict.parentDashboard
  const children = useFetch<ParentChild[]>('/api/parent/children')
  const list = children.data ?? []
  const selected = childId ? list.find((c) => c.id === childId) : list[0]
  const notLinked = Boolean(childId) && children.data !== null && list.length > 0 && !selected

  const classLabel = (child: ParentChild) =>
    child.classes.length > 0 ? fill(t.classLabel, { names: child.classes.map((c) => c.name).join(', ') }) : t.noClass

  const lead =
    !selected
      ? undefined
      : list.length === 1
        ? fill(t.leadOne, { name: selected.name, classLabel: classLabel(selected) })
        : fill(t.leadMany, { n: list.length, name: selected.name, classLabel: classLabel(selected) })

  const renderBody = () => {
    if (children.loading) {
      return (
        <>
          <FocusSkeleton label={t.noChildLabel} />
          <div className={sectionGap}>
            <ListSkeleton rows={3} />
          </div>
        </>
      )
    }
    if (children.error) return <ErrorState message={t.childrenLoadError} onRetry={children.reload} />
    if (list.length === 0) {
      // UJ-64: orang tua tanpa anak terhubung.
      return (
        <FocusBlock label={t.noChildLabel} icon={UserRound}>
          <FocusTitle>{t.noChildTitle}</FocusTitle>
          <FocusMeta>{t.noChildBody}</FocusMeta>
        </FocusBlock>
      )
    }
    return (
      <>
        {list.length > 1 && <ChildPicker list={list} selectedId={selected?.id} />}
        {notLinked || !selected ? (
          <FocusBlock
            label={t.notLinkedLabel}
            icon={UserRound}
            action={
              <Link href="/dashboard/parent" className={buttonClasses('inverse')}>
                {t.showMyChild}
              </Link>
            }
          >
            <FocusTitle>{t.notLinkedTitle}</FocusTitle>
            <FocusMeta>{t.notLinkedBody}</FocusMeta>
          </FocusBlock>
        ) : (
          // key: ringkasan dimuat ulang dari awal setiap kali anak lain dipilih.
          <ChildSummary key={selected.id} child={selected} />
        )}
      </>
    )
  }

  return (
    <AppShell user={user}>
      <PageHeader title={fill(t.greeting, { name: user.name ?? '' })} lead={lead} />
      {renderBody()}
    </AppShell>
  )
}

/** Pilihan anak (KT-23 a): tampilan kontrol segmen seperti pilihan role di halaman masuk, isinya link ?child=<id>. */
function ChildPicker({ list, selectedId }: { list: ParentChild[]; selectedId?: string }) {
  const { dict } = useLanguage()
  return (
    <nav aria-label={dict.parentDashboard.pickChild} className="mb-8 sm:mb-10">
      <p aria-hidden="true" className="mb-2 text-[13px] leading-[18px] font-medium text-ink">
        {dict.parentDashboard.pickChild}
      </p>
      {/* Radius 26 = radius pil di dalamnya (22) + padding 4, supaya sudutnya sejajar seperti di halaman masuk. */}
      <ul className="inline-flex max-w-full flex-wrap gap-1 rounded-[26px] bg-surface p-1">
        {list.map((child) => {
          const current = child.id === selectedId
          return (
            // Nama panjang turun ke baris kedua di dalam pilnya, tidak mendorong halaman ke samping di 320px.
            <li key={child.id} className="max-w-full min-w-0">
              <Link
                href={`/dashboard/parent?child=${child.id}`}
                scroll={false}
                aria-current={current ? 'true' : undefined}
                className={cn(
                  'flex min-h-11 items-center rounded-full px-5 py-2.5 text-[15px] leading-[18px] font-medium break-words transition-colors duration-150',
                  current ? 'bg-ink text-paper' : 'text-ink hover:bg-surface-strong',
                )}
              >
                {child.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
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
    return <ErrorState message={t.progressLoadError} onRetry={retry} />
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
