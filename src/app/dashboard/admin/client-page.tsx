'use client'

import Link from 'next/link'
import { Library, School, UsersRound } from 'lucide-react'
import { AppShell, PageHeader, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusRow, FocusSkeleton, FocusTitle, StatTile } from '@/components/focus-block'
import { buttonClasses } from '@/components/ui/button'
import { ErrorState } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { AdminStats, AdminUserRole, CountByStatus } from '@/types/api'

/**
 * Beranda admin (KT-15 b): angka ringkas dari GET /api/admin/stats, tanpa angka karangan. Blok fokus berisi jumlah
 * akun per role (DESIGN.md 5.2) dengan tombol ke halaman Akun pengguna; di sampingnya jumlah kelas dan mapel, masing-masing
 * mengarah ke halaman kelolanya. Jumlah akun mencakup akun nonaktif, sama seperti kalimat pembuka halaman Akun
 * pengguna; akun nonaktif disebut terpisah di bawah angkanya.
 */
export default function AdminDashboardClient({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const t = dict.adminDashboard
  const { data, loading, error, reload } = useFetch<AdminStats>('/api/admin/stats')

  const roles: { role: AdminUserRole; label: string }[] = [
    { role: 'TEACHER', label: t.teachers },
    { role: 'STUDENT', label: t.students },
    { role: 'PARENT', label: t.parents },
  ]
  const total = (count: CountByStatus) => count.active + count.inactive
  return (
    <AppShell user={user}>
      <PageHeader
        title={fill(t.greeting, { name: user.name ?? '' })}
        lead={t.lead}
      />

      {loading ? (
        <FocusSkeleton label={t.focusLabel} />
      ) : error || !data ? (
        <ErrorState message={t.loadError} onRetry={reload} cause={error} />
      ) : (
        <FocusRow
          stats={
            <>
              <StatTile
                icon={School}
                value={total(data.classes)}
                label={t.classes}
                note={data.classes.inactive > 0 ? fill(t.inactiveCount, { n: data.classes.inactive }) : undefined}
                href="/admin/classes"
              />
              <StatTile
                icon={Library}
                tone="due"
                value={total(data.subjects)}
                label={t.subjects}
                note={data.subjects.inactive > 0 ? fill(t.inactiveCount, { n: data.subjects.inactive }) : undefined}
                href="/admin/subjects"
              />
            </>
          }
        >
          <FocusBlock
            label={t.focusLabel}
            icon={UsersRound}
            action={
              <Link href="/admin/users" className={buttonClasses('inverse')}>
                {t.manageUsers}
              </Link>
            }
          >
            {roles.every(({ role }) => total(data.accounts[role]) === 0) ? (
              <>
                <FocusTitle>{t.accountsEmpty}</FocusTitle>
                <FocusMeta>{t.focusBody}</FocusMeta>
              </>
            ) : (
              <dl className="flex flex-wrap gap-x-10 gap-y-6 sm:gap-x-14">
                {roles.map(({ role, label }) => {
                  const count = data.accounts[role]
                  return (
                    <div key={role} className="flex flex-col">
                      {/* Urutan baca: label, angka, catatan nonaktif. Tampilan: angka di atas labelnya. */}
                      <dt className="order-2 mt-1 text-[13px] leading-[18px] font-medium text-inverse-muted">{label}</dt>
                      <dd className="order-1 text-[40px] leading-10 font-extrabold tracking-[-0.04em] tabular-nums text-secondary sm:text-[56px] sm:leading-[56px]">
                        {total(count)}
                      </dd>
                      {count.inactive > 0 && (
                        <dd className="order-3 text-[13px] leading-[18px] text-inverse-muted tabular-nums">
                          {fill(t.inactiveCount, { n: count.inactive })}
                        </dd>
                      )}
                    </div>
                  )
                })}
              </dl>
            )}
          </FocusBlock>
        </FocusRow>
      )}
    </AppShell>
  )
}
