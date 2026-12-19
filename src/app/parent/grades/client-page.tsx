'use client'

import type { ReactNode } from 'react'
import { PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { GradeScore } from '@/components/grade-score'
import { ParentChildFrame, childHref, useChildIdentity } from '@/components/parent-child'
import { SegmentLinks } from '@/components/segment-links'
import { MonoDate } from '@/components/ui/mono-date'
import { Row, RowList } from '@/components/ui/rows'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { subjectIcon } from '@/lib/subject-icon'
import { dayAndMonth, formatDate, formatScore } from '@/lib/format'
import { groupGradesBySubject } from '@/lib/grade-groups'
import { averagePercentage } from '@/lib/progress'
import { useFetch } from '@/lib/use-fetch'
import type { ChildGrades, ParentChild } from '@/types/api'

const basePath = '/parent/grades'

/**
 * Nilai anak (FR-ORT-04): riwayat nilai tugas dan kuis per mata pelajaran, terbaru di atas, dengan umpan balik
 * guru dan rata-rata. Pengelompokan dan rata-rata sama dengan rekap nilai siswa (kriteria a), baca saja.
 * Pilihan mapel (?mapel=) disetujui pemilik proyek 13 Des 2026 sebagai tambahan cara melihat, tanpa data baru.
 */
export default function ParentGradesClient({
  user,
  childId,
  subject,
}: {
  user: ShellUser
  childId?: string
  subject?: string
}) {
  const { dict } = useLanguage()
  return (
    <ParentChildFrame user={user} childId={childId} basePath={basePath} title={dict.parentGrades.title}>
      {({ child, picker }) => <ChildGradeList child={child} picker={picker} subject={subject} />}
    </ParentChildFrame>
  )
}

function ChildGradeList({ child, picker, subject }: { child: ParentChild; picker: ReactNode; subject?: string }) {
  const { dict, locale } = useLanguage()
  const t = dict.parentGrades
  const identity = useChildIdentity()
  const { data, loading, error, reload } = useFetch<ChildGrades>(`/api/parent/children/${child.id}/grades`)

  const grades = data?.grades ?? []
  const groups = groupGradesBySubject(grades)
  // Nama mapel yang tidak dimiliki anak ini (mis. tautan dari anak lain) diabaikan: semua mapel tampil.
  const active = groups.some((group) => group.name === subject) ? subject : undefined
  const shown = active ? groups.filter((group) => group.name === active) : groups

  const childLabel = identity(child)
  const lead =
    grades.length > 0
      ? fill(t.leadSummary, {
          child: childLabel,
          grades: grades.length === 1 ? dict.grades.countOne : fill(dict.grades.countMany, { n: grades.length }),
          avg: formatScore(averagePercentage(grades) ?? 0, locale),
        })
      : fill(t.leadLoading, { child: childLabel })

  return (
    <>
      <PageHeader title={t.title} lead={lead} />
      {picker}
      {loading ? (
        <ListSkeleton rows={4} />
      ) : error || !data ? (
        <ErrorState onRetry={reload} message={t.loadError} cause={error} />
      ) : grades.length === 0 ? (
        <EmptyState message={t.empty} />
      ) : (
        <>
          {groups.length > 1 && (
            <SegmentLinks
              label={t.pickSubject}
              className="mb-8 sm:mb-10"
              items={[
                { key: '', href: childHref(basePath, child.id), label: t.allSubjects, current: !active },
                ...groups.map((group) => ({
                  key: group.name,
                  href: childHref(basePath, child.id, { mapel: group.name }),
                  label: group.name,
                  current: group.name === active,
                })),
              ]}
            />
          )}
          <div className="space-y-10 sm:space-y-12">
            {shown.map((group) => (
              <section key={group.id} aria-labelledby={group.id}>
                <SectionTitle
                  id={group.id}
                  icon={subjectIcon(group.name)}
                  action={
                    <p className="text-sm leading-[22px] text-muted">
                      {/* Dengan satu mapel, rata-ratanya sama dengan yang sudah disebut di lead. */}
                      {groups.length > 1 && (
                        <>
                          {fill(dict.grades.subjectAverage, { avg: formatScore(group.average, locale) })}
                          <span aria-hidden="true"> · </span>
                        </>
                      )}
                      {fill(dict.grades.kkm, { n: group.kkm })}
                    </p>
                  }
                >
                  {group.name}
                </SectionTitle>
                <RowList>
                  {group.items.map((grade) => (
                    <GradeRow key={grade.id} grade={grade} />
                  ))}
                </RowList>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  )
}

function GradeRow({ grade }: { grade: ChildGrades['grades'][number] }) {
  const { dict, locale } = useLanguage()
  const { day, month } = dayAndMonth(grade.createdAt, locale)
  return (
    <Row
      leading={<MonoDate big={day} small={month} />}
      title={grade.assignment?.title ?? grade.quiz?.title}
      meta={
        <>
          {grade.assignment ? dict.grades.assignment : dict.grades.quiz}
          <span aria-hidden="true"> · </span>
          {grade.quiz ? dict.grades.autoGraded : fill(dict.grades.gradedBy, { name: grade.teacher.name })}
          {/* Tanggal mono di kiri disembunyikan dari pembaca layar, jadi tanggal dinilai ditulis di sini. */}
          <span className="sr-only">
            {'. '}
            {fill(dict.grades.gradedOn, { date: formatDate(grade.createdAt, locale) })}
          </span>
          {grade.feedback && (
            // Kalimat untuk dibaca, jadi 16px seperti umpan balik di halaman tugas siswa, bukan 14px keterangan.
            <span className="mt-2 block text-base leading-[26px] break-words whitespace-pre-wrap text-ink">
              {fill(dict.parentGrades.feedback, { text: grade.feedback })}
            </span>
          )}
        </>
      }
      status={<GradeScore value={grade.percentage} kkm={grade.subject.kkm} align="right" />}
    />
  )
}
