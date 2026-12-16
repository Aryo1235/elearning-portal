import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { jsonError, readJson, requireApiRole, validationError, type ApiUser } from '@/lib/api-guard'
import { isUuid } from '@/lib/ids'
import { materialFileTypes, materialFolder, materialInclude, planMaterialFile, removeUnusedMaterialFile } from '@/lib/materials'
import { updateMaterialSchema } from '@/lib/schemas/material'
import { StorageNotConfigured, checkUploadedFile } from '@/lib/storage'

/** Materi yang dibuat guru yang login. Materi yang tidak ada 404, materi guru lain 403. */
async function findOwnMaterial(user: ApiUser, id: string) {
  if (!isUuid(id)) return { response: jsonError(404, 'Material not found') }
  const material = await prisma.material.findUnique({
    where: { id },
    select: { teacherId: true, fileType: true, fileUrl: true },
  })
  if (!material) return { response: jsonError(404, 'Material not found') }
  if (material.teacherId !== user.id) return { response: jsonError(403, 'You can only manage your own materials') }
  return { material }
}

/** Mengunci materi milik guru ini sampai transaksi selesai, lalu membaca jenis dan berkasnya. null bila sudah dihapus. */
async function lockOwnMaterial(tx: Prisma.TransactionClient, id: string, teacherId: string) {
  await tx.$queryRaw`SELECT id FROM "Material" WHERE id = ${id} AND "teacherId" = ${teacherId} FOR UPDATE`
  return tx.material.findFirst({ where: { id, teacherId }, select: { fileType: true, fileUrl: true } })
}

const storageUnavailable = () => jsonError(503, 'File storage is not configured', { code: 'storage_unavailable' })

/**
 * Ubah materi (FR-GRU-02 d, UJ-24): judul, ringkasan, isi, jenis, tautan video atau berkas, dan status Draf/Terbit.
 * Hanya pembuatnya. Mapel dan kelas tetap. Materi yang dijadikan Draf langsung hilang dari halaman siswa. Berkas lama
 * yang diganti atau dilepas (jenis menjadi Teks atau Video) dihapus dari penyimpanan.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  const json = await readJson(request)
  if (json.response) return json.response
  const parsed = updateMaterialSchema.safeParse(json.body)
  if (!parsed.success) return validationError(parsed.error)
  const { title, description, content, status, ...fileInput } = parsed.data

  try {
    const own = await findOwnMaterial(user, id)
    if (own.response) return own.response

    // Diperiksa dulu sebelum menghubungi penyimpanan, lalu diulang di dalam transaksi terhadap data terkunci.
    const early = planMaterialFile(own.material, fileInput)
    if (!early.ok) return jsonError(400, 'Validation failed', { fields: { [early.field]: early.message } })
    let uploadedUrl: string | undefined
    if (early.upload && fileInput.filePath) {
      const checked = await checkUploadedFile(
        fileInput.filePath,
        materialFolder(user.id),
        materialFileTypes(early.data.fileType),
      )
      if ('error' in checked) return jsonError(400, 'Validation failed', { fields: { filePath: checked.error } })
      uploadedUrl = checked.url
    }

    const result = await prisma.$transaction(async (tx) => {
      const current = await lockOwnMaterial(tx, id, user.id)
      if (!current) return { kind: 'gone' as const }
      const plan = planMaterialFile(current, fileInput)
      if (!plan.ok) return { kind: 'invalid' as const, field: plan.field, message: plan.message }
      const file = plan.upload ? { ...plan.data, fileUrl: uploadedUrl } : plan.data
      const material = await tx.material.update({
        where: { id },
        data: { title, description, content, status, ...file },
        include: materialInclude,
      })
      const replaced = file.fileUrl !== undefined && current.fileUrl !== null && file.fileUrl !== current.fileUrl
      return { kind: 'saved' as const, material, replacedUrl: replaced ? current.fileUrl : null }
    })

    if (result.kind === 'gone') return jsonError(404, 'Material not found')
    if (result.kind === 'invalid') {
      return jsonError(400, 'Validation failed', { fields: { [result.field]: result.message } })
    }
    if (result.replacedUrl) await removeUnusedMaterialFile(result.replacedUrl, user.id)
    return NextResponse.json(result.material)
  } catch (error) {
    console.error('Error updating material:', error)
    if (error instanceof StorageNotConfigured) return storageUnavailable()
    return jsonError(500, 'Internal Server Error')
  }
}

/**
 * Hapus materi (FR-GRU-02 d, UJ-24). Hanya pembuatnya. Tidak ada data siswa yang merujuk materi, jadi materi
 * selalu bisa dihapus permanen dan langsung hilang dari halaman siswa. Berkas unggahannya ikut dihapus.
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, response } = await requireApiRole(['TEACHER'])
  if (response) return response
  const { id } = await params

  try {
    const own = await findOwnMaterial(user, id)
    if (own.response) return own.response

    // Dikunci dulu, jadi hapus yang bersamaan menunggu lalu menjawab 404, bukan galat 500.
    const removed = await prisma.$transaction(async (tx) => {
      const current = await lockOwnMaterial(tx, id, user.id)
      if (!current) return null
      await tx.material.delete({ where: { id } })
      return { fileUrl: current.fileUrl }
    })
    if (!removed) return jsonError(404, 'Material not found')
    if (removed.fileUrl) await removeUnusedMaterialFile(removed.fileUrl, user.id)
    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error('Error deleting material:', error)
    return jsonError(500, 'Internal Server Error')
  }
}
