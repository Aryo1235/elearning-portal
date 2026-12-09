'use client'

import { UserRound } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { Row, RowList } from '@/components/ui/rows'
import { fill, useLanguage } from '@/contexts/LanguageContext'

/**
 * Halaman sementara untuk orang tua (langkah 2 rencana kerja). Sebelumnya login orang tua berakhir
 * di 404 tanpa tombol Keluar (B11). Isi sebenarnya (FR-ORT-02 s.d. 04) dibangun di langkah 15-17;
 * sampai saat itu halaman ini jujur menyebut keadaannya, tanpa angka karangan.
 */
export default function ParentDashboardClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.parentDashboard

  const planned = [
    { key: 'progress', title: t.progress, meta: t.progressMeta },
    { key: 'assignments', title: t.assignments, meta: t.assignmentsMeta },
    { key: 'grades', title: t.grades, meta: t.gradesMeta },
  ]

  return (
    <AppShell user={user}>
      <PageHeader
        title={fill(t.greeting, { name: user.name ?? '' })}
        lead={fill(t.lead, { school: dict.common.schoolName })}
      />

      <FocusBlock label={t.focusLabel} icon={UserRound}>
        <FocusTitle>{t.focusTitle}</FocusTitle>
        <FocusMeta>{t.focusBody}</FocusMeta>
      </FocusBlock>

      <section aria-labelledby="planned-heading" className="mt-10 sm:mt-12">
        <SectionTitle id="planned-heading">{t.plannedTitle}</SectionTitle>
        <RowList>
          {planned.map((item) => (
            <Row key={item.key} title={item.title} meta={item.meta} />
          ))}
        </RowList>
      </section>
    </AppShell>
  )
}
