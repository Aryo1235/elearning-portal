import { z } from 'zod'
import { ASSIGNMENT_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul } from '@/lib/schemas/text'

/** null dan string kosong dari form diperlakukan sama dengan tidak diisi. */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value

const optionalText = (max: number) =>
  z.preprocess(blankToUndefined, z.string().trim().max(max).refine(hasNoNul, NO_NUL_MESSAGE).optional())

const filePathSchema = z.string({ error: 'File path must be text' }).min(1).max(500).refine(hasNoNul, NO_NUL_MESSAGE)

const INVALID_DEADLINE = 'Deadline must be a date and time with a time zone'

/**
 * Tenggat dikirim form sebagai ISO 8601 dengan zona waktu (mis. `2026-12-11T07:00:00.000Z`), supaya jam yang
 * dipilih guru tidak bergeser. Harus setelah waktu server saat disimpan (FR-GRU-04 b, UJ-29).
 */
const deadlineSchema = z
  .string({ error: (issue) => (issue.input === undefined ? 'Deadline is required' : INVALID_DEADLINE) })
  .min(1, 'Deadline is required')
  .pipe(z.iso.datetime({ offset: true, error: INVALID_DEADLINE }))
  .transform((value) => new Date(value))
  .refine((date) => date.getTime() > Date.now(), 'Deadline must be after the current time')

export const createAssignmentSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(ASSIGNMENT_LIMITS.title)
    .refine(hasNoNul, NO_NUL_MESSAGE),
  description: optionalText(ASSIGNMENT_LIMITS.description),
  instructions: optionalText(ASSIGNMENT_LIMITS.instructions),
  subjectId: z.string({ error: 'Subject is required' }).min(1, 'Subject is required'),
  deadline: deadlineSchema,
  // Tidak dikirim berarti 100, sama dengan default kolom. Angka dalam teks ("100") tetap diterima.
  maxScore: z.preprocess(
    (value) => (value === undefined || value === null || value === '' ? 100 : value),
    z.coerce
      .number({ error: 'Max score must be a number' })
      .int('Max score must be a whole number')
      .min(ASSIGNMENT_LIMITS.minMaxScore, `Max score must be at least ${ASSIGNMENT_LIMITS.minMaxScore}`)
      .max(ASSIGNMENT_LIMITS.maxMaxScore, `Max score can be at most ${ASSIGNMENT_LIMITS.maxMaxScore}`),
  ),
  submissionType: z.enum(['FILE', 'TEXT', 'BOTH'], { error: 'Submission type must be FILE, TEXT, or BOTH' }),
  /** Alamat lampiran yang sudah diunggah lewat POST /api/assignments/upload. Boleh kosong. */
  attachmentPath: filePathSchema.nullish(),
})

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>

/** Nama berkas yang akan diunggah siswa (jawaban) atau guru (lampiran). Jenis dan ukurannya tidak dibatasi (KT-09). */
export const uploadRequestSchema = z.object({
  fileName: z
    .string({ error: 'File name is required' })
    .trim()
    .min(1, 'File name is required')
    .max(ASSIGNMENT_LIMITS.fileName)
    .refine(hasNoNul, NO_NUL_MESSAGE),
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
