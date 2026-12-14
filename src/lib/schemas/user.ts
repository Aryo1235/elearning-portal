import { z } from 'zod'
import { isUuid } from '@/lib/ids'
import { USER_LIMITS } from '@/lib/schemas/limits'
import { NO_NUL_MESSAGE, hasNoNul, isWellFormedText, normalizeName } from '@/lib/schemas/text'

const nameSchema = z.preprocess(
  normalizeName,
  z
    .string({ error: 'Name is required' })
    .min(1, 'Name is required')
    .max(USER_LIMITS.name, `Name can be at most ${USER_LIMITS.name} characters`)
    .refine(hasNoNul, NO_NUL_MESSAGE)
    .refine(isWellFormedText, NO_NUL_MESSAGE),
)

const EMAIL_MESSAGE = 'Enter a valid email address'

/**
 * Email disimpan dalam huruf kecil tanpa spasi di tepi, dan login mencarinya dengan aturan yang sama, jadi
 * "Guru@School.com" dan "guru@school.com" adalah akun yang sama.
 */
export const emailSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
  z
    .string({ error: 'Email is required' })
    .min(1, 'Email is required')
    .max(USER_LIMITS.email, `Email can be at most ${USER_LIMITS.email} characters`)
    .pipe(z.email(EMAIL_MESSAGE)),
)

const PASSWORD_MESSAGE = 'Password is required'
const PASSWORD_TOO_LONG = `Password can be at most ${USER_LIMITS.passwordMaxBytes} bytes`

/**
 * Password bebas, asal tidak kosong (keputusan pemilik proyek 14 Des 2026, KT-28). Tidak dirapikan: spasi ikut
 * dihitung dan disimpan apa adanya (sebagai hash bcrypt). Batas 72 byte adalah batas bcrypt, bukan aturan sekolah.
 */
const passwordSchema = z
  .string({ error: PASSWORD_MESSAGE })
  .min(1, PASSWORD_MESSAGE)
  .refine((value) => new TextEncoder().encode(value).length <= USER_LIMITS.passwordMaxBytes, PASSWORD_TOO_LONG)
  .refine(hasNoNul, NO_NUL_MESSAGE)
  .refine(isWellFormedText, NO_NUL_MESSAGE)

const classIdSchema = z.string({ error: 'Choose a class' }).refine(isUuid, 'Choose a class')

const accountFields = { name: nameSchema, email: emailSchema, password: passwordSchema }

const STUDENT_IDS_MESSAGE = 'Choose student accounts'

/**
 * Daftar akun siswa (User.id) untuk dihubungkan ke atau dilepas dari orang tua (FR-ADM-04). Id dibandingkan dalam
 * huruf kecil karena begitulah UUID disimpan; siswa yang sama dua kali dalam satu daftar ditolak.
 */
const studentIdsSchema = z
  .array(
    z
      .string({ error: STUDENT_IDS_MESSAGE })
      .refine(isUuid, STUDENT_IDS_MESSAGE)
      .transform((id) => id.toLowerCase()),
    { error: STUDENT_IDS_MESSAGE },
  )
  .max(USER_LIMITS.childrenPerSave, `Choose at most ${USER_LIMITS.childrenPerSave} students at a time`)
  .refine((ids) => new Set(ids).size === ids.length, 'Each student can only be listed once')

/**
 * Tambah akun guru, siswa, atau orang tua (FR-ADM-02, FR-ADM-03, FR-ADM-04; KT-22 a: semua akun dibuat admin).
 * Akun admin tidak dibuat dari sini. Siswa wajib langsung ditempatkan di satu kelas aktif (KT-18 a). Orang tua boleh
 * langsung dihubungkan ke satu atau lebih anak lewat `studentIds`, atau dibuat tanpa anak lalu dihubungkan kemudian
 * (KT-29 a).
 */
export const createUserSchema = z.discriminatedUnion(
  'role',
  [
    z.object({ role: z.literal('TEACHER'), ...accountFields }),
    z.object({ role: z.literal('STUDENT'), ...accountFields, classId: classIdSchema }),
    z.object({ role: z.literal('PARENT'), ...accountFields, studentIds: studentIdsSchema.optional() }),
  ],
  { error: 'Choose an account type: TEACHER, STUDENT, or PARENT' },
)

/**
 * Ubah akun: semua field opsional, minimal satu dikirim. `password` mengganti password (reset oleh admin),
 * `isActive: false` menonaktifkan akun, `classId` memindah siswa ke kelas lain. Untuk orang tua,
 * `linkStudentIds` menghubungkan anak baru dan `unlinkStudentIds` memutus hubungan (FR-ADM-04); keduanya berisi
 * perubahan saja, bukan daftar lengkap, supaya perubahan admin lain sejak form dibuka tidak tertimpa. Role tidak bisa
 * diganti.
 */
export const updateUserSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean({ error: 'isActive must be true or false' }).optional(),
    classId: classIdSchema.optional(),
    linkStudentIds: studentIdsSchema.optional(),
    unlinkStudentIds: studentIdsSchema.optional(),
  })
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: 'Nothing to update',
    path: ['_'],
  })
  .refine(
    ({ linkStudentIds = [], unlinkStudentIds = [] }) => !linkStudentIds.some((id) => unlinkStudentIds.includes(id)),
    { message: 'A student cannot be linked and unlinked at the same time', path: ['unlinkStudentIds'] },
  )
