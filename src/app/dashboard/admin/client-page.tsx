'use client'

import Link from 'next/link'
import { UsersRound } from 'lucide-react'
import { AppShell, PageHeader, SectionTitle, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { Row, RowList } from '@/components/ui/rows'
import { fill, useLanguage } from '@/contexts/LanguageContext'

/**
 * Dari halaman kelola data admin (FR-ADM-02 sampai FR-ADM-06), baru kelola kelas yang ada. Blok fokus
 * mengarah ke halaman itu; halaman lain disebut jujur sebagai belum dibangun, tanpa link dan tanpa angka
 * karangan. Jumlah akun per role menyusul bersama API statistik admin (KT-15).
 */
export default function AdminDashboardClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.adminDashboard

  const planned = [
    { key: 'teachers', title: t.teachers, meta: t.teachersMeta },
    { key: 'students', title: t.students, meta: t.studentsMeta },
    { key: 'parents', title: t.parents, meta: t.parentsMeta },
    { key: 'subjects', title: t.subjects, meta: t.subjectsMeta },
  ]

  return (
    <AppShell user={user}>
      <PageHeader
        title={fill(t.greeting, { name: user.name ?? '' })}
        lead={fill(t.lead, { school: dict.common.schoolName })}
      />

      <FocusBlock
        label={t.focusLabel}
        icon={UsersRound}
        action={
          <Link href="/admin/classes" className={buttonClasses('inverse')}>
            {t.manageClasses}
          </Link>
        }
      >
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
