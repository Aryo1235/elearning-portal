/** Batas panjang isian, dipakai bersama oleh skema zod di server dan atribut maxLength di form. */
export const MATERIAL_LIMITS = {
  title: 200,
  description: 2000,
  content: 50000,
} as const
