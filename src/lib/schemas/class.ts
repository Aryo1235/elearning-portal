import { z } from 'zod'
import { CLASS_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText } from '@/lib/schemas/text'

const nameSchema = z
  .string({ error: 'Class name is required' })
  .trim()
  .min(1, 'Class name is required')
  .max(CLASS_LIMITS.name, `Class name can be at most ${CLASS_LIMITS.name} characters`)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)

/** Hanya VII, VIII, IX (7, 8, 9). Tingkat lain, termasuk 1-6 dari data lama, ditolak 400 (UJ-17). */
const gradeLevelSchema = z
  .number({ error: 'Grade level must be 7, 8, or 9' })
  .int('Grade level must be 7, 8, or 9')
  .refine((value) => (CLASS_LIMITS.gradeLevels as readonly number[]).includes(value), 'Grade level must be 7, 8, or 9')

const ACADEMIC_YEAR_MESSAGE = 'Academic year must be two consecutive years, for example 2026/2027'

/** Tahun ajaran berupa dua tahun berurutan, mis. "2026/2027". */
const academicYearSchema = z
  .string({ error: 'Academic year is required' })
  .trim()
  .min(1, 'Academic year is required')
  .refine((value) => {
    const match = /^(\d{4})\/(\d{4})$/.exec(value)
    return match !== null && Number(match[2]) === Number(match[1]) + 1
  }, ACADEMIC_YEAR_MESSAGE)

/** Tambah kelas (FR-ADM-06). Kelas baru selalu aktif. */
export const createClassSchema = z.object({
  name: nameSchema,
  gradeLevel: gradeLevelSchema,
  academicYear: academicYearSchema,
})

/** Ubah kelas: semua field opsional, minimal satu dikirim. `isActive: false` menonaktifkan kelas (KT-26). */
export const updateClassSchema = z
  .object({
    name: nameSchema.optional(),
    gradeLevel: gradeLevelSchema.optional(),
    academicYear: academicYearSchema.optional(),
    isActive: z.boolean({ error: 'isActive must be true or false' }).optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: 'Nothing to update',
    path: ['_'],
  })
