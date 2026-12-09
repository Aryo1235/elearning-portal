import { NextResponse } from 'next/server'
import { getServerSession, type Session } from 'next-auth'
import type { UserRole } from '@prisma/client'
import type { ZodError } from 'zod'
import { authOptions } from '@/lib/auth'

export type ApiUser = Session['user']

type GuardResult = { user: ApiUser; response?: never } | { user?: never; response: NextResponse }

export function jsonError(status: number, error: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error, ...extra }, { status })
}

/**
 * Penjaga khusus route API. Berbeda dengan requireAuth() di auth-utils yang memanggil
 * redirect() (cocok untuk halaman), fungsi ini mengembalikan respons JSON:
 * 401 bila belum login, 403 bila role tidak termasuk `roles`.
 */
export async function requireApiRole(roles: UserRole[]): Promise<GuardResult> {
  const session = await getServerSession(authOptions)
  const user = session?.user
  if (!user?.id) return { response: jsonError(401, 'Unauthorized') }
  if (!roles.includes(user.role)) return { response: jsonError(403, 'Forbidden') }
  return { user }
}

/** Membaca body JSON; body yang bukan JSON dijawab 400, bukan 500. */
export async function readJson(request: Request): Promise<{ body: unknown; response?: never } | { body?: never; response: NextResponse }> {
  try {
    return { body: await request.json() }
  } catch {
    return { response: jsonError(400, 'Invalid JSON body') }
  }
}

/** Respons 400 dengan pesan per field dari hasil validasi zod. */
export function validationError(error: ZodError) {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    if (!fields[key]) fields[key] = issue.message
  }
  return jsonError(400, 'Validation failed', { fields })
}
