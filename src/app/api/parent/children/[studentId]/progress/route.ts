import { NextResponse } from 'next/server'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { childProgress, findChild } from '@/lib/parent'

/** Ringkasan perkembangan belajar satu anak (FR-ORT-02). */
export async function GET(_request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  const { user, response } = await requireApiRole(['PARENT'])
  if (response) return response
  const { studentId } = await params

  try {
    // Hanya anak yang tertaut lewat ParentStudent; anak orang lain ditolak 403 (UJ-63).
    const child = await findChild(user.id, studentId)
    if (!child) return jsonError(403, 'Forbidden')
    return NextResponse.json(await childProgress(child, Date.now()))
  } catch (error) {
    console.error('Error fetching child progress:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
