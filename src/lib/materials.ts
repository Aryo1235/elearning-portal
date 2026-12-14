/** Relasi materi yang dikirim ke halaman guru dan siswa (tipe `Material` di src/types/api.ts). */
export const materialInclude = {
  subject: { include: { class: true } },
  teacher: { select: { name: true, email: true } },
} as const
