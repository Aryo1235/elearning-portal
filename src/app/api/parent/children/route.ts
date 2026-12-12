import { NextResponse } from 'next/server'
import { jsonError, requireApiRole } from '@/lib/api-guard'
import { listChildren } from '@/lib/parent'

/** Anak yang tertaut ke orang tua yang login (FR-ORT-02). Daftar kosong bila belum ada tautan (UJ-64). */
export async function GET() {
  const { user, response } = await requireApiRole(['PARENT'])
  if (response) return response

  try {
    return NextResponse.json(await listChildren(user.id))
  } catch (error) {
    console.error('Error fetching children:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
