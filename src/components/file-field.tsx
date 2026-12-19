'use client'

import { Download } from 'lucide-react'
import { Button, buttonClasses } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { useLanguage } from '@/contexts/LanguageContext'
import { fileNameFromUrl, formatFileSize } from '@/lib/files'
import { cn } from '@/lib/utils'

/** Link ke berkas yang tersimpan: jawaban siswa dan lampiran guru. */
export function FileLink({ url, className }: { url: string; className?: string }) {
  const { dict } = useLanguage()
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('link inline-flex min-h-11 max-w-full items-center gap-2 text-base font-medium text-ink', className)}
    >
      <Download className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="min-w-0 break-words [overflow-wrap:anywhere]">{fileNameFromUrl(url)}</span>
      <span className="sr-only">{dict.assignments.fileNewTab}</span>
    </a>
  )
}

interface FileFieldProps {
  id: string
  label: string
  required?: boolean
  hint: string
  error?: string
  disabled: boolean
  /** Berkas yang baru dipilih dan belum terkirim. */
  file: File | null
  /** Berkas dari kiriman sebelumnya yang masih dipakai. */
  currentUrl?: string | null
  onSelect: (file: File) => void
  /** Tanpa ini tombol Hapus berkas tidak tampil, mis. bila berkas wajib dan yang tampil adalah berkas tersimpan. */
  onRemove?: () => void
  /** Saran jenis berkas untuk jendela pilih berkas, mis. `.pdf,.docx`. Tidak membatasi; pemeriksaan tetap di pemanggil. */
  accept?: string
}

/**
 * Pilihan satu berkas. Input aslinya disembunyikan secara visual (tetap bisa difokus dan dioperasikan keyboard),
 * karena teks bawaan browser tidak mengikuti bahasa portal.
 */
export function FileField({
  id,
  label,
  required,
  hint,
  error,
  disabled,
  file,
  currentUrl = null,
  onSelect,
  onRemove,
  accept,
}: FileFieldProps) {
  const { dict, locale } = useLanguage()
  const t = dict.assignments
  const chosen = file !== null || currentUrl !== null

  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <div className="relative space-y-3">
        {file ? (
          <p className="text-base leading-[26px] text-ink">
            <span className="[overflow-wrap:anywhere]">{file.name}</span>{' '}
            <span className="font-bold text-sm whitespace-nowrap text-muted tabular-nums">
              {formatFileSize(file.size, locale)}
            </span>
          </p>
        ) : currentUrl ? (
          <FileLink url={currentUrl} />
        ) : null}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <input
            id={id}
            type="file"
            accept={accept}
            disabled={disabled}
            aria-required={required || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            onChange={(event) => {
              const picked = event.target.files?.[0]
              // Dikosongkan supaya berkas yang sama bisa dipilih lagi setelah dihapus.
              event.target.value = ''
              if (picked) onSelect(picked)
            }}
            className="peer sr-only"
          />
          <label
            htmlFor={id}
            className={buttonClasses(
              'secondary',
              'md',
              cn(
                'cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                error && 'border-danger',
                disabled && 'pointer-events-none opacity-60',
              ),
            )}
          >
            {chosen ? t.fileReplace : t.fileChoose}
          </label>
          {chosen && onRemove && (
            <Button
              variant="link"
              disabled={disabled}
              onClick={() => {
                onRemove()
                document.getElementById(id)?.focus()
              }}
            >
              {t.fileRemove}
            </Button>
          )}
        </div>
      </div>
    </Field>
  )
}
