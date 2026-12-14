import { z } from 'zod'
import { MATERIAL_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText } from '@/lib/schemas/text'

/** null dan string kosong dari form diperlakukan sama dengan tidak diisi. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value

/** String kosong dari form berarti isian dikosongkan. */
const blankToNull = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? null : value)

/** Teks bebas: tanpa karakter NUL dan tanpa surrogate tunggal, keduanya ditolak database dan berakhir 500. */
const text = () => z.string().trim().refine(hasNoNul, NO_NUL_MESSAGE).refine(isWellFormedText, NO_NUL_MESSAGE)

const optionalText = (max: number) => z.preprocess(blankToUndefined, text().max(max).optional())

/** Tidak dikirim berarti tetap, kosong atau null berarti dihapus. */
const clearableText = (max: number) => z.preprocess(blankToNull, text().max(max).nullable()).optional()

const titleSchema = z
  .string({ error: 'Title is required' })
  .trim()
  .min(1, 'Title is required')
  .max(MATERIAL_LIMITS.title)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)
const fileTypeSchema = z.enum(['PDF', 'VIDEO', 'TEXT', 'IMAGE'], { error: 'Type must be PDF, VIDEO, TEXT, or IMAGE' })
const fileUrlSchema = z
  .url({ protocol: /^https?$/, error: 'File URL must start with http:// or https://' })
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)
const statusSchema = z.enum(['DRAFT', 'PUBLISHED'], { error: 'Status must be DRAFT or PUBLISHED' })

export const createMaterialSchema = z.object({
  title: titleSchema,
  description: optionalText(MATERIAL_LIMITS.description),
  content: optionalText(MATERIAL_LIMITS.content),
  subjectId: z.string({ error: 'Subject is required' }).min(1, 'Subject is required'),
  fileType: z.preprocess(blankToUndefined, fileTypeSchema.optional()),
  fileUrl: z.preprocess(blankToUndefined, fileUrlSchema.optional()),
  status: z.preprocess(blankToUndefined, statusSchema.default('DRAFT')),
})

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>

/**
 * Ubah materi (FR-GRU-02 d). Semua field opsional, minimal satu dikirim. Mapel dan kelas tidak bisa dipindah,
 * jadi `subjectId` tidak diterima (diabaikan). `description`, `content`, dan `fileUrl` kosong atau null berarti
 * dikosongkan.
 */
export const updateMaterialSchema = z
  .object({
    title: titleSchema.optional(),
    description: clearableText(MATERIAL_LIMITS.description),
    content: clearableText(MATERIAL_LIMITS.content),
    fileType: fileTypeSchema.optional(),
    fileUrl: z.preprocess(blankToNull, fileUrlSchema.nullable()).optional(),
    status: statusSchema.optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), 'Nothing to update')
