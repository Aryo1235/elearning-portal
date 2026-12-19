import { createElement } from 'react'
import { subjectIcon } from '@/lib/subject-icon'

/** Nama mapel dengan ikonnya, untuk baris keterangan di daftar (DESIGN.md 8). */
export function SubjectLabel({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {createElement(subjectIcon(name), { className: 'size-4 shrink-0', strokeWidth: 1.9, 'aria-hidden': true })}
      {name}
    </span>
  )
}
