import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Tombol sesuai DESIGN.md 5.4. Pil hanya untuk tombol, supaya bentuknya berarti "bisa ditekan".
 * primary: tepat satu per layar. inverse: tombol utama di dalam blok teal (isi mustard, teks teal 4,51:1).
 * secondary: aksi pendamping. danger: aksi merusak. link: aksi di baris daftar.
 */
export type ButtonVariant = 'primary' | 'inverse' | 'secondary' | 'danger' | 'link'
export type ButtonSize = 'md' | 'sm'

const base =
  'btn inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60'

const variants: Record<Exclude<ButtonVariant, 'link'>, string> = {
  primary: 'bg-action text-paper hover:bg-action-hover',
  inverse: 'bg-secondary text-ink hover:bg-secondary-hover',
  secondary: 'border border-control text-ink hover:border-ink hover:bg-surface',
  danger: 'border border-danger text-danger hover:bg-surface',
}

const sizes: Record<ButtonSize, string> = {
  md: 'min-h-11 px-6 text-base',
  sm: 'min-h-10 px-5 text-base',
}

/** Link teks: tanpa bentuk tombol, tapi target sentuh tetap 44px. */
const linkClass =
  'link inline-flex min-h-11 items-center gap-1.5 font-medium text-ink whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60'

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  if (variant === 'link') return cn(linkClass, className)
  return cn(base, variants[variant], sizes[size], className)
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={buttonClasses(variant, size, className)} {...props} />
  ),
)
Button.displayName = 'Button'
