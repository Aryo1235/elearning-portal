import { z } from 'zod'
import { isUuid } from '@/lib/ids'
import { SUBJECT_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText, normalizeName } from '@/lib/schemas/text'

/** Nama dirapikan dulu (normalizeName) supaya cek nama kembar tidak terkecoh spasi atau karakter tak terlihat. */
const nameSchema = z.preprocess(
  normalizeName,
  z
    .string({ error: 'Subject name is required' })
    .min(1, 'Subject name is required')
    .max(SUBJECT_LIMITS.name, `Subject name can be at most ${SUBJECT_LIMITS.name} characters`)
    .refine(hasNoNul, NO_NUL_MESSAGE)
    .refine(isWellFormedText, NO_NUL_MESSAGE),
)

/** Deskripsi boleh kosong; teks kosong atau null disimpan sebagai null. */
const descriptionSchema = z.preprocess(
  (value) => (value === null || (typeof value === 'string' && value.trim() === '') ? null : value),
  z
    .string({ error: 'Description must be text' })
    .trim()
    .max(SUBJECT_LIMITS.description, `Description can be at most ${SUBJECT_LIMITS.description} characters`)
    .refine(hasNoNul, NO_NUL_MESSAGE)
    .refine(isWellFormedText, NO_NUL_MESSAGE)
    .nullable(),
)

const classIdSchema = z.string({ error: 'Choose a class' }).refine(isUuid, 'Choose a class')

/** Guru pengampu boleh kosong (null): mapel tanpa guru tidak muncul di form guru mana pun. */
const teacherIdSchema = z.preprocess(
  (value) => (value === '' ? null : value),
  z.string({ error: 'Choose a teacher or leave it empty' }).refine(isUuid, 'Choose a teacher or leave it empty').nullable(),
)

const KKM_MESSAGE = `KKM must be a whole number from ${SUBJECT_LIMITS.minKkm} to ${SUBJECT_LIMITS.maxKkm}`
const kkmSchema = z
  .number({ error: KKM_MESSAGE })
  .int(KKM_MESSAGE)
  .min(SUBJECT_LIMITS.minKkm, KKM_MESSAGE)
  .max(SUBJECT_LIMITS.maxKkm, KKM_MESSAGE)

/** Tambah mapel (FR-ADM-05). Mapel baru selalu aktif; KKM bawaan 75 (KT-13). */
export const createSubjectSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.optional(),
  classId: classIdSchema,
  teacherId: teacherIdSchema.optional(),
  kkm: kkmSchema.optional(),
})

/** Ubah mapel: semua field opsional, minimal satu dikirim. `isActive: false` menonaktifkan mapel (KT-26). */
export const updateSubjectSchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
    classId: classIdSchema.optional(),
    teacherId: teacherIdSchema.optional(),
    kkm: kkmSchema.optional(),
    isActive: z.boolean({ error: 'isActive must be true or false' }).optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: 'Nothing to update',
    path: ['_'],
  })
