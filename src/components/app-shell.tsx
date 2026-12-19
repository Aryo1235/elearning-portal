'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  House,
  Library,
  ListChecks,
  LogOut,
  Menu,
  School,
  UsersRound,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { LanguageToggle } from '@/components/language-toggle'
import { initials } from '@/lib/format'
import { useNow } from '@/lib/use-fetch'
import { cn } from '@/lib/utils'
import { IconTile, type TileTone } from '@/components/ui/icon-tile'

export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT'

export interface ShellUser {
  name?: string | null
  role: Role
}

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  /** Warna petak ikon saat tidak aktif. Mustard untuk Tugas dan Nilai (hasil kerja pengguna), teal untuk lainnya. */
  tone?: TileTone
}

/** Lebar isi dan tepi kiri-kanan yang sama untuk header dan halaman (DESIGN.md 4.2). */
export const wrapClass = 'mx-auto w-full max-w-[1120px] px-5 sm:px-6 lg:px-10'

/**
 * Menu hanya berisi halaman yang sudah ada (DESIGN.md 4.1). Anak setiap orang tua diatur di form akun orang tua di
 * halaman Akun pengguna, bukan di menu tersendiri.
 */
function useNavItems(role: Role): NavItem[] {
  const { dict } = useLanguage()
  switch (role) {
    case 'ADMIN':
      return [
        { href: '/dashboard/admin', label: dict.nav.dashboard, icon: House },
        { href: '/admin/classes', label: dict.nav.classes, icon: School },
        { href: '/admin/subjects', label: dict.nav.subjects, icon: Library, tone: 'due' },
        { href: '/admin/users', label: dict.nav.users, icon: UsersRound },
      ]
    case 'TEACHER':
      return [
        { href: '/dashboard/teacher', label: dict.nav.dashboard, icon: House },
        { href: '/teacher/materials', label: dict.nav.materials, icon: BookOpen },
        { href: '/teacher/assignments', label: dict.nav.assignments, icon: ClipboardList, tone: 'due' },
        { href: '/teacher/quizzes', label: dict.nav.quizzes, icon: ListChecks },
        { href: '/teacher/grades', label: dict.nav.grades, icon: BarChart3, tone: 'due' },
      ]
    case 'STUDENT':
      return [
        { href: '/dashboard/student', label: dict.nav.dashboard, icon: House },
        { href: '/student/materials', label: dict.nav.materials, icon: BookOpen },
        { href: '/student/assignments', label: dict.nav.assignments, icon: ClipboardList, tone: 'due' },
        { href: '/student/quizzes', label: dict.nav.quizzes, icon: ListChecks },
        { href: '/student/grades', label: dict.nav.grades, icon: BarChart3, tone: 'due' },
      ]
    case 'PARENT':
      return [
        { href: '/dashboard/parent', label: dict.nav.dashboard, icon: House },
        { href: '/parent/assignments', label: dict.nav.assignments, icon: ClipboardList, tone: 'due' },
        { href: '/parent/grades', label: dict.nav.grades, icon: BarChart3, tone: 'due' },
      ]
    default:
      return []
  }
}

/** Tanda inisial "E" dan nama aplikasi (tanda sementara sampai ada logo resmi). */
export function Brand({ inverse = false, href }: { inverse?: boolean; href?: string }) {
  const { dict } = useLanguage()
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-[10px] text-lg leading-none font-extrabold',
          inverse ? 'bg-secondary text-ink' : 'bg-ink text-secondary-tint',
        )}
      >
        E
      </span>
      <span className={cn('text-xl leading-6 font-extrabold tracking-[-0.01em]', inverse ? 'text-inverse-ink' : 'text-ink')}>
        {dict.common.appName}
      </span>
    </>
  )
  if (!href) return <span className="inline-flex items-center gap-2.5">{content}</span>
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2.5 rounded-[8px]">
      {content}
    </Link>
  )
}

/**
 * Isi sidebar (DESIGN.md 4.1): daftar halaman dengan petak ikon dan kartu pengguna. Item aktif: latar teal lembut,
 * petak teal pekat, huruf tebal, plus `aria-current`. Tanpa garis warna di tepi kiri.
 */
function SidebarNav({ items, user, onNavigate }: { items: NavItem[]; user: ShellUser; onNavigate?: () => void }) {
  const pathname = usePathname()
  const { dict } = useLanguage()
  return (
    <>
      <nav aria-label={dict.common.mainNav} className="flex-1 overflow-y-auto px-4 py-6">
        <ul className="space-y-1">
          {items.map((item) => {
            // Halaman turunan (mis. /teacher/quizzes/[id]) tetap menandai menu induknya. aria-current="page"
            // hanya untuk halaman itu sendiri; di halaman turunan cukup "true" (bagian yang sedang dibuka).
            const exact = pathname === item.href
            const active = exact || pathname.startsWith(`${item.href}/`)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={exact ? 'page' : active ? 'true' : undefined}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-[12px] px-2.5 py-1.5 text-[15px] text-ink transition-colors duration-150',
                    active ? 'bg-ink-tint font-bold' : 'font-semibold hover:bg-paper',
                  )}
                >
                  <IconTile icon={item.icon} tone={active ? 'solid' : (item.tone ?? 'ink')} size="sm" duotone={!active} />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="p-4">
        <div className="flex items-center gap-3 rounded-[14px] bg-paper p-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-tint text-sm font-extrabold text-secondary-ink"
          >
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-5 font-bold text-ink">{user.name}</p>
            <p className="truncate text-[13px] leading-[18px] text-muted">{dict.roles[user.role]}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/auth/login' })}
            aria-label={dict.common.logout}
            title={dict.common.logout}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-muted transition-colors duration-150 hover:bg-ink-tint hover:text-ink"
          >
            <LogOut className="size-5" strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  )
}

/** Tanggal hari ini di header: aplikasi ini berputar di sekitar tenggat, jadi hari ini selalu terlihat. */
function TodayChip() {
  const { locale } = useLanguage()
  const now = useNow()
  const label = new Date(now).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <p className="hidden items-center gap-2 rounded-[12px] border border-line bg-card px-3.5 py-2 text-sm leading-5 font-semibold text-ink sm:inline-flex">
      <CalendarDays className="size-[18px] shrink-0 fill-ink-tint" strokeWidth={1.9} aria-hidden="true" />
      <span suppressHydrationWarning>{label}</span>
    </p>
  )
}

function AccountMenu({ user }: { user: ShellUser }) {
  const { dict } = useLanguage()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={dict.common.accountMenu}
        className="inline-flex size-11 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-secondary-tint text-[13px] font-extrabold text-secondary-ink transition-colors duration-150 hover:bg-secondary hover:text-ink"
        >
          {initials(user.name)}
        </span>
      </button>
      {open && (
        <div
          id="account-menu"
          className="drop-in absolute top-full right-0 z-40 mt-2 w-64 rounded-[14px] border border-line bg-card p-2 shadow-[0_24px_48px_rgb(6_82_92/0.18)]"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate font-bold text-ink">{user.name}</p>
            <p className="text-sm leading-[22px] text-muted">{dict.roles[user.role]}</p>
          </div>
          <div className="border-t border-line pt-1">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/auth/login' })}
              className="flex min-h-11 w-full items-center gap-2 rounded-[10px] px-3 text-left font-bold text-ink transition-colors duration-150 hover:bg-ink-tint"
            >
              <LogOut className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {dict.common.logout}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Laci navigasi untuk layar di bawah 1024px: sidebar yang sama, muncul dari kiri. */
function MobileDrawer({ user, items, onClose }: { user: ShellUser; items: NavItem[]; onClose: () => void }) {
  const { dict } = useLanguage()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const home = items[0]?.href

  useEffect(() => {
    closeRef.current?.focus()
    const panel = panelRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      // Fokus tetap di dalam laci selama terbuka.
      if (event.key !== 'Tab' || !panel) return
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-[rgb(6_82_92/0.4)]" aria-hidden="true" onClick={onClose} />
      <div
        ref={panelRef}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label={dict.common.mainNav}
        className="drop-in absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-card shadow-[0_24px_48px_rgb(6_82_92/0.18)]"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
          <Brand href={home} />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={dict.common.closeMenu}
            className="inline-flex size-11 items-center justify-center rounded-[12px] text-ink transition-colors duration-150 hover:bg-paper"
          >
            <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <SidebarNav items={items} user={user} onNavigate={onClose} />
      </div>
    </div>
  )
}

/**
 * Kerangka aplikasi (DESIGN.md 4.1): sidebar putih 260px di kiri (1024px ke atas) dan
 * header 64px di atas area isi. Di bawah 1024px sidebar menjadi laci yang dibuka tombol "Menu".
 */
export function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const { dict } = useLanguage()
  const items = useNavItems(user.role)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const home = items[0]?.href

  const closeMenu = () => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#isi"
        className="sr-only z-[60] rounded-full bg-ink px-5 py-3 font-medium text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {dict.common.skipToContent}
      </a>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[260px] flex-col border-r border-line bg-card lg:flex">
        <div className="flex h-16 shrink-0 items-center px-6">
          <Brand href={home} />
        </div>
        <SidebarNav items={items} user={user} />
      </aside>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 border-b border-line bg-paper">
          <div className={cn(wrapClass, 'flex h-16 items-center gap-3')}>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-[12px] border border-line bg-card px-3 font-bold text-ink transition-colors duration-150 hover:bg-surface lg:hidden"
            >
              <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {dict.common.openMenu}
            </button>
            <TodayChip />
            <div className="ml-auto flex items-center gap-2">
              <LanguageToggle compact />
              <AccountMenu user={user} />
            </div>
          </div>
        </header>

        {menuOpen && <MobileDrawer user={user} items={items} onClose={closeMenu} />}

        <main id="isi" tabIndex={-1} className={cn(wrapClass, 'pb-16 outline-none sm:pb-24')}>
          {children}
        </main>
      </div>
    </div>
  )
}

/**
 * Kepala halaman (DESIGN.md 4.3): H1 tebal yang menamai halaman, satu kalimat lead
 * berisi fakta dari data, dan paling banyak satu tombol utama.
 */
export function PageHeader({ title, lead, action }: { title: string; lead?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 pt-8 pb-6 sm:pt-10 sm:pb-8 md:flex-row md:items-end md:justify-between md:gap-10">
      <div className="min-w-0">
        <h1 className="text-[30px] leading-9 font-extrabold tracking-[-0.02em] text-ink sm:text-[38px] sm:leading-[44px]">
          {title}
        </h1>
        {lead && <p className="mt-2 max-w-2xl text-base leading-[26px] text-ink sm:text-[17px] sm:leading-7">{lead}</p>}
      </div>
      {action && <div className="shrink-0 [&>*]:w-full md:[&>*]:w-auto">{action}</div>}
    </div>
  )
}

/**
 * Judul bagian (H2), dengan aksi pendamping opsional (biasanya link teks). `icon` hanya untuk kelompok mata pelajaran,
 * supaya kelompok di halaman panjang bisa dikenali sekilas.
 */
export function SectionTitle({
  id,
  children,
  action,
  icon,
}: {
  id?: string
  children: ReactNode
  action?: ReactNode
  icon?: LucideIcon
}) {
  return (
    <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1">
      <h2
        id={id}
        className="flex items-center gap-3 text-xl leading-7 font-extrabold tracking-[-0.01em] text-ink sm:text-[22px] sm:leading-8"
      >
        {icon && <IconTile icon={icon} size="sm" duotone />}
        {children}
      </h2>
      {action}
    </div>
  )
}
