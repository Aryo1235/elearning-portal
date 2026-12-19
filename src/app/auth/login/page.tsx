'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  Presentation,
  School,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FormMessage, controlClass } from '@/components/ui/field'
import { LanguageToggle } from '@/components/language-toggle'
import { Brand, type Role } from '@/components/app-shell'
import { useLanguage } from '@/contexts/LanguageContext'
import { SIGN_IN_SERVER_ERROR } from '@/lib/account-rules'
import { cn } from '@/lib/utils'

const ROLES: Role[] = ['STUDENT', 'TEACHER', 'PARENT', 'ADMIN']

const DASHBOARD: Record<Role, string> = {
  ADMIN: '/dashboard/admin',
  TEACHER: '/dashboard/teacher',
  STUDENT: '/dashboard/student',
  PARENT: '/dashboard/parent',
}

export default function LoginPage() {
  const { dict } = useLanguage()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<Role>('STUDENT')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const result = await signIn('credentials', { email, password, role, redirect: false })
      if (result?.error) {
        setError(result.error === SIGN_IN_SERVER_ERROR ? dict.auth.serverError : dict.auth.invalid)
        setSubmitting(false)
        return
      }
      router.push(DASHBOARD[role])
    } catch {
      setError(dict.auth.failed)
      setSubmitting(false)
    }
  }

  // Hanya role yang halamannya sudah ada. Admin dan orang tua belum punya fitur, jadi tidak dijanjikan di sini.
  const roleFacts: { role: Role; text: string }[] = [
    { role: 'STUDENT', text: dict.auth.roleStudent },
    { role: 'TEACHER', text: dict.auth.roleTeacher },
  ]

  return (
    <main className="min-h-screen bg-paper lg:grid lg:grid-cols-12">
      {/* Panel teal (DESIGN.md 6). Di bawah 1024px menjadi pita atas tanpa daftar role. */}
      <section
        aria-labelledby="login-heading"
        className="on-inverse relative isolate flex flex-col overflow-hidden bg-inverse px-5 pt-3 pb-8 text-inverse-ink sm:px-8 sm:pb-10 lg:col-span-7 lg:min-h-screen lg:px-14 lg:pt-6 lg:pb-14"
      >
        {/* Ikon topi wisuda besar dan samar: motif yang sama dengan blok fokus Beranda, hanya di desktop. */}
        <GraduationCap
          className="absolute -right-16 -bottom-20 -z-10 hidden size-[420px] text-inverse-decor lg:block"
          strokeWidth={1.1}
          aria-hidden="true"
        />
        <div className="flex min-h-11 items-center justify-between gap-4 lg:min-h-16">
          <Brand inverse />
          {/* Di bawah 640px label pendek (ID / EN), supaya "Bahasa Indonesia" tidak mematahkan nama di 320px. */}
          <div className="shrink-0 sm:hidden">
            <LanguageToggle compact inverse />
          </div>
          <div className="hidden shrink-0 sm:block lg:hidden">
            <LanguageToggle inverse />
          </div>
        </div>

        {/*
          Slot foto sekolah (DESIGN.md 6): foto asli sekolah (gedung, kelas, atau lab),
          sepertiga atas panel, rasio 4:3, radius 12, hanya di desktop. Tidak ditampilkan sampai
          pemilik proyek memberi fotonya. Jangan diisi foto stok atau ilustrasi.
        */}

        <div className="mt-6 sm:mt-10 lg:mt-auto lg:pt-16">
          <h1
            id="login-heading"
            className="max-w-[14em] text-[32px] leading-9 font-extrabold tracking-[-0.02em] text-balance lg:text-[48px] lg:leading-[52px]"
          >
            {dict.auth.heading}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-[26px] text-inverse-muted lg:mt-4 lg:text-lg lg:leading-7">
            {dict.auth.lead}
          </p>

          <ul aria-label={dict.auth.roleListLabel} className="mt-12 hidden max-w-2xl border-b border-inverse-surface lg:block">
            {roleFacts.map((fact) => (
              <li
                key={fact.role}
                className="grid grid-cols-[156px_1fr] gap-6 border-t border-inverse-surface py-5 text-base leading-[26px]"
              >
                <span className="flex items-center gap-3 font-bold">
                  <RoleIcon role={fact.role} />
                  {dict.roles[fact.role]}
                </span>
                <span>{fact.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="flex flex-col lg:col-span-5">
        {/* mt-6 (bukan pt-6) supaya tombol bahasa sejajar dengan tanda di panel kiri, yang memakai pt-6 + min-h-16 terpisah. */}
        <div className="mt-6 hidden min-h-16 items-center justify-end px-10 lg:flex">
          <LanguageToggle />
        </div>

        <div className="px-5 pt-8 pb-16 sm:px-8 sm:pt-12 lg:px-10 lg:pt-[12vh] lg:pb-24">
          <div className="w-full max-w-[420px] lg:mx-auto">
            <h2 className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-ink sm:text-[28px] sm:leading-[34px]">
              {dict.auth.title}
            </h2>
            <p className="mt-2 text-base leading-[26px] text-ink">{dict.auth.subtitle}</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <fieldset>
                <legend className="mb-2 text-[13px] leading-[18px] font-bold text-ink">{dict.auth.role}</legend>
                {/* Radio asli supaya panah kiri dan kanan berpindah pilihan; tampilannya kontrol segmen. */}
                <div className="flex gap-1 rounded-[14px] border border-line bg-card p-1">
                  {ROLES.map((value) => {
                    const selected = role === value
                    return (
                      <label
                        key={value}
                        className={cn(
                          'flex min-h-11 min-w-fit flex-1 cursor-pointer items-center justify-center rounded-[10px] px-2 text-[15px] leading-[18px] font-bold whitespace-nowrap transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                          selected ? 'bg-ink text-paper' : 'text-ink hover:bg-ink-tint',
                        )}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={value}
                          checked={selected}
                          onChange={() => setRole(value)}
                          className="sr-only"
                        />
                        {dict.roles[value]}
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <Field id="email" label={dict.auth.email}>
                <div className="relative">
                  <Mail className={fieldIcon} strokeWidth={1.75} aria-hidden="true" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(controlClass, 'pl-12')}
                  />
                </div>
              </Field>

              <Field id="password" label={dict.auth.password}>
                <div className="relative">
                  <LockKeyhole className={fieldIcon} strokeWidth={1.75} aria-hidden="true" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(
                      controlClass,
                      'pr-14 pl-12',
                      // Titik kata sandi bawaan Urbanist terlalu kecil; Verdana 20px memberi titik yang jelas.
                      !showPassword && password && 'font-[Verdana,sans-serif] text-xl tracking-[0.12em]',
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-controls="password"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? dict.auth.hidePasswordLabel : dict.auth.showPasswordLabel}
                    title={showPassword ? dict.auth.hidePasswordLabel : dict.auth.showPasswordLabel}
                    className="absolute top-1/2 right-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-[8px] text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-offset-0"
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              {error && <FormMessage>{error}</FormMessage>}

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? dict.auth.submitting : dict.auth.submit}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </main>
  )
}

/** Ikon di kiri field login: menunjukkan isi field (email, kata sandi). */
const fieldIcon = 'pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted'

const ROLE_ICONS: Record<Role, LucideIcon> = {
  STUDENT: GraduationCap,
  TEACHER: Presentation,
  PARENT: UsersRound,
  ADMIN: School,
}

function RoleIcon({ role }: { role: Role }) {
  const Icon = ROLE_ICONS[role]
  return (
    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-inverse-chip">
      <Icon className="size-5 text-secondary" strokeWidth={1.9} />
    </span>
  )
}
