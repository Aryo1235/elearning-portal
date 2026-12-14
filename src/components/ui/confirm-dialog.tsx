'use client'

import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { FormMessage } from '@/components/ui/field'
import { useLanguage } from '@/contexts/LanguageContext'

/** Dialog konfirmasi untuk aksi yang mengubah apa yang dilihat siswa (nonaktifkan) atau tidak bisa dibatalkan (hapus). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  busyLabel,
  busy,
  error,
  danger,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  busyLabel: string
  busy: boolean
  error: string
  danger?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const { dict } = useLanguage()
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onCancel()}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            {dict.common.cancel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-base leading-[26px] text-ink [overflow-wrap:anywhere]">{body}</p>
        {error && <FormMessage>{error}</FormMessage>}
      </div>
    </Dialog>
  )
}
