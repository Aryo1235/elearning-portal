import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError } from '@/lib/api-guard'
import {
  DUPLICATE_CLASS_MESSAGE,
  DuplicateClass,
  adminClassSelect,
  findDuplicateClass,
  lockClassName,
  toAdminClass,
} from '@/lib/admin-classes'
import { createClassSchema } from '@/lib/schemas/class'

/** Daftar semua kelas, aktif dan nonaktif, untuk halaman kelola kelas admin (FR-ADM-06). */
export async function GET() {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  try {
    const rows = await prisma.class.findMany({
      select: adminClassSelect,
      orderBy: [{ academicYear: 'desc' }, { gradeLevel: 'asc' }, { name: 'asc' }],
    })
    return NextResponse.json(rows.map(toAdminClass))
  } catch (error) {
    console.error('Error fetching classes:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/** Tambah kelas. Tingkat hanya 7, 8, 9 (UJ-16, UJ-17); nama yang sama di tahun ajaran yang sama ditolak 409. */
export async function POST(request: Request) {
  const { response } = await requireApiRole(['ADMIN'])
  if (response) return response

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = createClassSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const input = parsed.data

  try {
    const created = await prisma.$transaction(async (tx) => {
      await lockClassName(tx, input.name, input.academicYear)
      if (await findDuplicateClass(tx, input.name, input.academicYear)) throw new DuplicateClass()
      return tx.class.create({ data: input, select: adminClassSelect })
    })
    return NextResponse.json(toAdminClass(created), { status: 201 })
  } catch (error) {
    if (error instanceof DuplicateClass) {
      return jsonError(409, DUPLICATE_CLASS_MESSAGE, { code: 'duplicate', fields: { name: DUPLICATE_CLASS_MESSAGE } })
    }
    console.error('Error creating class:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
