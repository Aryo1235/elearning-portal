import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError, type ApiUser } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import { materialInclude } from '@/lib/materials'
import { updateMaterialSchema } from '@/lib/schemas/material'

/** null bila materi ini dibuat guru yang login. Materi yang tidak ada 404, materi guru lain 403. */
async function rejectUnlessCreator(user: ApiUser, id: string) {
  if (!isUuid(id)) return jsonError(404, 'Material not found')
  const material = await prisma.material.findUnique({ where: { id }, select: { teacherId: true } })
  if (!material) return jsonError(404, 'Material not found')
  if (material.teacherId !== user.id) return jsonError(403, 'You can only manage your own materials')
  return null
}

/**
 * Ubah materi (FR-GRU-02 d, UJ-24): judul, ringkasan, isi, jenis, alamat berkas, dan status Draf/Terbit. Hanya
 * pembuatnya. Mapel dan kelas tetap. Materi yang dijadikan Draf langsung hilang dari halaman siswa.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateMaterialSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)

  try {
    const rejected = await rejectUnlessCreator(user, id)
    if (rejected) return rejected

    // Syarat pembuat diulang di perintah ubah, jadi materi yang baru saja dihapus tidak menimbulkan galat 500.
    const material = await prisma.$transaction(async (tx) => {
      const { count } = await tx.material.updateMany({ where: { id, teacherId: user.id }, data: parsed.data })
      return count === 0 ? null : tx.material.findUnique({ where: { id }, include: materialInclude })
    })
    if (!material) return jsonError(404, 'Material not found')
    return NextResponse.json(material)
  } catch (error) {
    console.error('Error updating material:', error)
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus materi (FR-GRU-02 d, UJ-24). Hanya pembuatnya. Tidak ada data siswa yang merujuk materi, jadi materi
 * selalu bisa dihapus permanen dan langsung hilang dari halaman siswa.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  try {
    const rejected = await rejectUnlessCreator(user, id)
    if (rejected) return rejected

    const { count } = await prisma.material.deleteMany({ where: { id, teacherId: user.id } })
    if (count === 0) return jsonError(404, 'Material not found')
    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error('Error deleting material:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
