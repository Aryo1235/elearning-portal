'use client'

import { controlClass } from '@/components/ui/field'
import type { TeacherOptions } from '@/types/api'

/**
 * Satu pilihan untuk mata pelajaran beserta kelasnya, mis. "IPA (VII-A)".
 * Kelas diturunkan dari mata pelajaran sehingga guru tidak bisa memilih pasangan yang tidak cocok.
 */
export function SubjectSelect({
  id,
  options,
  value,
  onChange,
  invalid,
}: {
  id: string
  options: TeacherOptions
  value: string
  onChange: (subjectId: string, classId: string) => void
  invalid?: boolean
}) {
  const className = (classId: string) => options.classes.find((c) => c.id === classId)?.name ?? ''
  return (
    <select
      id={id}
      required
      value={value}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      onChange={(e) => {
        const subject = options.subjects.find((s) => s.id === e.target.value)
        onChange(e.target.value, subject?.classId ?? '')
      }}
      className={controlClass}
    >
      {options.subjects.map((subject) => (
        <option key={subject.id} value={subject.id}>
          {subject.name} ({className(subject.classId)})
        </option>
      ))}
    </select>
  )
}
