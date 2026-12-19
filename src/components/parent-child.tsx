'use client'

import { UserRound } from 'lucide-react'
import Link from 'next/link'
import { ReactNode, useEffect, useState } from 'react'
import { AppShell, PageHeader, ShellUser } from '@/components/app-shell'
import { FocusBlock, FocusMeta, FocusTitle } from '@/components/focus-block'
import { SegmentLinks } from '@/components/segment-links'
import { buttonClasses } from '@/components/ui/button'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/states'
import { fill, useLanguage } from '@/contexts/LanguageContext'
import { useFetch } from '@/lib/use-fetch'
import type { ParentChild } from '@/types/api'

/** Anak yang terakhir dibuka, supaya pilihan anak tetap sama saat orang tua pindah halaman lewat menu. */
const REMEMBER_KEY = 'parentChild'

function readRemembered(): string | null {
  try {
    return window.localStorage.getItem(REMEMBER_KEY)
  } catch {
    return null
  }
}

/** Alamat halaman orang tua untuk satu anak, mis. /parent/grades?child=<id>&mapel=IPA. */
export function childHref(basePath: string, childId: string, extra?: Record<string, string>) {
  return `${basePath}?${new URLSearchParams({ child: childId, ...extra })}`
}

/** "Khansa Aulia Rahma, kelas IX-A" (atau "belum masuk kelas"). */
export function useChildIdentity() {
  const { dict } = useLanguage()
  const t = dict.parentDashboard
  return (child: ParentChild) =>
    fill(t.identity, {
      name: child.name,
      classLabel:
        child.classes.length > 0 ? fill(t.classLabel, { names: child.classes.map((c) => c.name).join(', ') }) : t.noClass,
    })
}

interface FrameContext {
  child: ParentChild
  list: ParentChild[]
  /** Pemilih anak, null bila anaknya hanya satu. */
  picker: ReactNode
}

/**
 * Kerangka halaman orang tua (FR-ORT-02 s.d. FR-ORT-04): memuat anak yang tertaut, memilih anak
 * (?child=<id>, lalu anak terakhir yang dibuka, lalu anak pertama), dan menangani keadaan memuat, galat,
 * belum ada anak (UJ-64), dan id anak yang tidak tertaut (UJ-63; datanya tidak pernah dimuat).
 * Isi untuk anak terpilih dibuat oleh `children`, termasuk kepala halamannya; datanya dimuat ulang
 * setiap kali anak lain dipilih.
 * `beranda`: keadaan kosong memakai blok teal (hanya Beranda yang punya blok teal, DESIGN.md 5.2).
 */
export function ParentChildFrame({
  user,
  childId,
  basePath,
  title,
  beranda = false,
  skeleton,
  children: render,
}: {
  user: ShellUser
  childId?: string
  basePath: string
  title: string
  beranda?: boolean
  skeleton?: ReactNode
  children: (context: FrameContext) => ReactNode
}) {
  const { dict } = useLanguage()
  const t = dict.parentDashboard
  const fetched = useFetch<ParentChild[]>('/api/parent/children')
  const list = fetched.data ?? []
  // Dibaca sekali saat halaman dibuka, supaya tab lain yang memilih anak lain tidak mengganti anak di halaman ini.
  // Di server hasilnya null; nilainya baru dipakai setelah daftar anak dimuat di browser, jadi tidak memengaruhi hidrasi.
  const [remembered] = useState(readRemembered)
  const selected = childId
    ? list.find((c) => c.id === childId)
    : (list.find((c) => c.id === remembered) ?? list[0])
  const notLinked = Boolean(childId) && fetched.data !== null && list.length > 0 && !selected
  const selectedId = selected?.id

  useEffect(() => {
    if (!selectedId) return
    try {
      window.localStorage.setItem(REMEMBER_KEY, selectedId)
    } catch {
      // Penyimpanan perangkat bisa ditolak (mode privat); pilihan anak tetap jalan lewat alamat halaman.
    }
  }, [selectedId])

  const picker =
    list.length > 1 ? (
      <SegmentLinks
        label={t.pickChild}
        className="mb-8 sm:mb-10"
        items={list.map((child) => ({
          key: child.id,
          href: childHref(basePath, child.id),
          label: child.name,
          current: child.id === selectedId,
        }))}
      />
    ) : null

  const header = <PageHeader title={title} />
  let body: ReactNode
  if (fetched.loading) {
    body = (
      <>
        {header}
        {skeleton ?? <ListSkeleton rows={4} />}
      </>
    )
  } else if (fetched.error) {
    body = (
      <>
        {header}
        <ErrorState message={t.childrenLoadError} onRetry={fetched.reload} cause={fetched.error} />
      </>
    )
  } else if (list.length === 0) {
    body = (
      <>
        {header}
        {beranda ? (
          <FocusBlock label={t.noChildLabel} icon={UserRound}>
            <FocusTitle>{t.noChildTitle}</FocusTitle>
            <FocusMeta>{t.noChildBody}</FocusMeta>
          </FocusBlock>
        ) : (
          <EmptyState message={`${t.noChildTitle} ${t.noChildBody}`} />
        )}
      </>
    )
  } else if (notLinked || !selected) {
    const back = (
      <Link href={basePath} className={buttonClasses(beranda ? 'inverse' : 'secondary')}>
        {t.showMyChild}
      </Link>
    )
    body = (
      <>
        {header}
        {picker}
        {beranda ? (
          <FocusBlock label={t.notLinkedLabel} icon={UserRound} action={back}>
            <FocusTitle>{t.notLinkedTitle}</FocusTitle>
            <FocusMeta>{t.notLinkedBody}</FocusMeta>
          </FocusBlock>
        ) : (
          <EmptyState message={`${t.notLinkedTitle} ${t.notLinkedBody}`} action={back} />
        )}
      </>
    )
  } else {
    // Tanpa key: pemilih anak tetap elemen yang sama (fokus keyboard tidak hilang saat anak diganti),
    // dan data anak sebelumnya tidak tampil karena useFetch langsung memuat ulang saat alamatnya berganti.
    body = render({ child: selected, list, picker })
  }

  return <AppShell user={user}>{body}</AppShell>
}
