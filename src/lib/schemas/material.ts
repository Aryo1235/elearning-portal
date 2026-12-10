import { z } from 'zod'
import { MATERIAL_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul } from '@/lib/schemas/text'

/** null dan string kosong dari form diperlakukan sama dengan tidak diisi. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value

const optionalText = (max: number) =>
  z.preprocess(blankToUndefined, z.string().trim().max(max).refine(hasNoNul, NO_NUL_MESSAGE).optional())

export const createMaterialSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(MATERIAL_LIMITS.title)
    .refine(hasNoNul, NO_NUL_MESSAGE),
  description: optionalText(MATERIAL_LIMITS.description),
  content: optionalText(MATERIAL_LIMITS.content),
  subjectId: z.string({ error: 'Subject is required' }).min(1, 'Subject is required'),
  fileType: z.preprocess(blankToUndefined, z.enum(['PDF', 'VIDEO', 'TEXT', 'IMAGE']).optional()),
  fileUrl: z.preprocess(
    blankToUndefined,
    z
      .url({ protocol: /^https?$/, error: 'File URL must start with http:// or https://' })
      .refine(hasNoNul, NO_NUL_MESSAGE)
      .optional(),
  ),
  status: z.preprocess(blankToUndefined, z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT')),
})

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>
