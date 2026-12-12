import { NextResponse } from 'next/server'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { childAssignments, findChild } from '@/lib/parent'

/** Status pengumpulan tugas dan ketuntasan satu anak (FR-ORT-03). */
export async function GET(_request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  const { user, response } = await requireApiRole(['PARENT'])
  if (response) return response
  const { studentId } = await params

  try {
    // Hanya anak yang tertaut lewat ParentStudent; anak orang lain ditolak 403 (UJ-63).
    const child = await findChild(user.id, studentId)
    if (!child) return jsonError(403, 'Forbidden')
    return NextResponse.json({ child, ...(await childAssignments(child, Date.now())) })
  } catch (error) {
    console.error('Error fetching child assignments:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
