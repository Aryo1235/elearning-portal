'use client'

import { UsersRound } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { Row, RowList } from '@/components/ui/rows'
import { fill, useLanguage } from '@/contexts/LanguageContext'

/**
 * Halaman kelola data admin (FR-ADM-02 sampai FR-ADM-06) belum dibangun, dan belum ada API
 * admin untuk jumlah akun. Dashboard memberi tahu keadaannya dengan jujur: tanpa angka
 * karangan dan tanpa link ke halaman yang belum ada.
 */
export default function AdminDashboardClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.adminDashboard

  const planned = [
    { key: 'teachers', title: t.teachers, meta: t.teachersMeta },
    { key: 'students', title: t.students, meta: t.studentsMeta },
    { key: 'parents', title: t.parents, meta: t.parentsMeta },
    { key: 'subjects', title: t.subjects, meta: t.subjectsMeta },
    { key: 'classes', title: t.classes, meta: t.classesMeta },
  ]

  return (
    <AppShell user={user}>
      <PageHeader
        title={fill(t.greeting, { name: user.name ?? '' })}
        lead={fill(t.lead, { school: dict.common.schoolName })}
      />

      <FocusBlock label={t.focusLabel} icon={UsersRound}>
        <FocusTitle>{t.focusTitle}</FocusTitle>
        <FocusMeta>{t.focusBody}</FocusMeta>
      </FocusBlock>

      <section aria-labelledby="planned-heading" className="mt-10 sm:mt-12">
        <SectionTitle id="planned-heading">{t.plannedTitle}</SectionTitle>
        <RowList>
          {planned.map((item) => (
            <Row
              key={item.key}
              title={item.title}
              meta={item.meta}
            />
          ))}
        </RowList>
      </section>
    </AppShell>
  )
}
