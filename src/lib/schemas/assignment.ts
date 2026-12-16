import { z } from 'zod'
import { FILE_TYPE_MESSAGE, hasAllowedType } from '@/lib/files'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText } from '@/lib/schemas/text'

/** null dan string kosong dari form diperlakukan sama dengan tidak diisi. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value

const optionalText = (max: number) =>
  z.preprocess(
    blankToUndefined,
    z.string().trim().max(max).refine(hasNoNul, NO_NUL_MESSAGE).refine(isWellFormedText, NO_NUL_MESSAGE).optional(),
  )

const filePathSchema = z
  .string({ error: 'File path must be text' })
  .min(1)
  .max(500)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)

const INVALID_DEADLINE = 'Deadline must be a date and time with a time zone'

const titleSchema = z
  .string({ error: 'Title is required' })
  .trim()
  .min(1, 'Title is required')
  .max(ASSIGNMENT_LIMITS.title)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)

const maxScoreSchema = z.coerce
  .number({ error: 'Max score must be a number' })
  .int('Max score must be a whole number')
  .min(ASSIGNMENT_LIMITS.minMaxScore, `Max score must be at least ${ASSIGNMENT_LIMITS.minMaxScore}`)
  .max(ASSIGNMENT_LIMITS.maxMaxScore, `Max score can be at most ${ASSIGNMENT_LIMITS.maxMaxScore}`)

const submissionTypeSchema = z.enum(['FILE', 'TEXT', 'BOTH'], { error: 'Submission type must be FILE, TEXT, or BOTH' })

export const DEADLINE_PAST_MESSAGE = 'Deadline must be after the current time'

/**
 * Tenggat dikirim form sebagai ISO 8601 dengan zona waktu (mis. `2026-12-11T07:00:00.000Z`), supaya jam yang
 * dipilih guru tidak bergeser.
 */
const deadlineSchema = z
  .string({ error: (issue) => (issue.input === undefined ? 'Deadline is required' : INVALID_DEADLINE) })
  .min(1, 'Deadline is required')
  .pipe(z.iso.datetime({ offset: true, error: INVALID_DEADLINE }))
  .transform((value) => new Date(value))

export const createAssignmentSchema = z.object({
  title: titleSchema,
  description: optionalText(ASSIGNMENT_LIMITS.description),
  instructions: optionalText(ASSIGNMENT_LIMITS.instructions),
  subjectId: z.string({ error: 'Subject is required' }).min(1, 'Subject is required'),
  // Harus setelah waktu server saat disimpan (FR-GRU-04 b, UJ-29).
  deadline: deadlineSchema.refine((date) => date.getTime() > Date.now(), DEADLINE_PAST_MESSAGE),
  // Tidak dikirim berarti 100, sama dengan default kolom. Angka dalam teks ("100") tetap diterima.
  maxScore: z.preprocess(
    (value) => (value === undefined || value === null || value === '' ? 100 : value),
    maxScoreSchema,
  ),
  submissionType: submissionTypeSchema,
  /** Alamat lampiran yang sudah diunggah lewat POST /api/assignments/upload. Boleh kosong. */
  attachmentPath: filePathSchema.nullish(),
})

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>

const blankToNull = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? null : value)

/** Tidak dikirim berarti tetap, kosong atau null berarti dihapus. */
const clearableText = (max: number) =>
  z
    .preprocess(
      blankToNull,
      z.string().trim().max(max).refine(hasNoNul, NO_NUL_MESSAGE).refine(isWellFormedText, NO_NUL_MESSAGE).nullable(),
    )
    .optional()

/**
 * Ubah tugas (FR-GRU-03 d, FR-GRU-04 e). Semua field opsional. Aturan yang bergantung pada data tersimpan
 * diperiksa di route: tenggat baru harus di masa depan, nilai maksimal tidak boleh di bawah nilai yang sudah
 * diberikan (KT-25). `attachmentPath` null berarti lampiran dihapus.
 */
export const updateAssignmentSchema = z
  .object({
    title: titleSchema.optional(),
    description: clearableText(ASSIGNMENT_LIMITS.description),
    instructions: clearableText(ASSIGNMENT_LIMITS.instructions),
    deadline: deadlineSchema.optional(),
    maxScore: maxScoreSchema.optional(),
    submissionType: submissionTypeSchema.optional(),
    attachmentPath: filePathSchema.nullish(),
    isActive: z.boolean({ error: 'isActive must be true or false' }).optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), 'Nothing to update')

/** Nama berkas yang akan diunggah siswa (jawaban) atau guru (lampiran). Jenisnya dibatasi (KT-09). */
export const uploadRequestSchema = z.object({
  fileName: z
    .string({ error: 'File name is required' })
    .trim()
    .min(1, 'File name is required')
    .max(ASSIGNMENT_LIMITS.fileName)
    .refine(hasNoNul, NO_NUL_MESSAGE)
    .refine((name) => hasAllowedType(name), FILE_TYPE_MESSAGE),
})

/**
 * Jawaban siswa (FR-SIS-04). Isian yang wajib bergantung pada jenis tugas, jadi diperiksa di route (kriteria a
 * dan b, UJ-49). `filePath`: tidak dikirim berarti berkas lama dipertahankan, null berarti berkas lama dihapus.
 */
export const submitAssignmentSchema = z.object({
  submissionText: optionalText(ASSIGNMENT_LIMITS.answerText),
  filePath: filePathSchema.nullish(),
})

/** Pesan rentang nilai, dipakai skema ini dan route penilaian yang tahu nilai maksimal tugas (UJ-41, UJ-42). */
export const scoreRangeMessage = (maxScore: number) => `Score must be a whole number from 0 to ${maxScore}`

/**
 * Nilai dan umpan balik guru untuk satu pengumpulan tugas (FR-GRU-08). Batas atas nilai bergantung pada
 * nilai maksimal tugas, jadi diperiksa di route setelah tugasnya dimuat. Umpan balik boleh kosong.
 * `submittedAt` adalah waktu kirim jawaban yang sedang dibaca guru; bila siswa sudah mengirim ulang,
 * penilaian ditolak supaya guru tidak menilai jawaban yang belum ia baca.
 */
export const gradeSubmissionSchema = z.object({
  score: z
    .number({ error: (issue) => (issue.input === undefined || issue.input === null ? 'Score is required' : 'Score must be a number') })
    .int('Score must be a whole number')
    .min(0, 'Score must be a whole number from 0 to the max score'),
  feedback: optionalText(ASSIGNMENT_LIMITS.feedback),
  submittedAt: z.iso.datetime({ offset: true, error: 'submittedAt must be a date and time with a time zone' }).optional(),
})

export type GradeSubmissionInput = z.infer<typeof gradeSubmissionSchema>
