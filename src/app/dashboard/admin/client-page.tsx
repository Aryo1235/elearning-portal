'use client'

import Link from 'next/link'
import { UsersRound } from 'lucide-react'
import { AppShell, PageHeader, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { fill, useLanguage } from '@/contexts/LanguageContext'

/**
 * Semua halaman kelola data admin (FR-ADM-02 sampai FR-ADM-06) sudah ada di menu: akun (termasuk anak setiap orang
 * tua), kelas, dan mata pelajaran. Blok fokus mengarah ke kelola akun. Tidak ada angka karangan; jumlah akun per role
 * menyusul bersama API statistik admin (KT-15, langkah 23).
 */
export default function AdminDashboardClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.adminDashboard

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
          <Link href="/admin/users" className={buttonClasses('inverse')}>
            {t.manageUsers}
          </Link>
        }
      >
        <FocusTitle>{t.focusTitle}</FocusTitle>
        <FocusMeta>{t.focusBody}</FocusMeta>
      </FocusBlock>
    </AppShell>
  )
}
