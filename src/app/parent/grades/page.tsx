import { requireParent } from '@/lib/auth-utils'
import ParentGradesClient from './client-page'

export default async function ParentGradesPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string | string[]; mapel?: string | string[] }>
}) {
  const user = await requireParent()
  // ?child=<id> memilih anak (KT-23 a); ?mapel=<nama> menampilkan satu mata pelajaran saja.
  const { child, mapel } = await searchParams
  return (
    <ParentGradesClient
      user={{ name: user.name, role: user.role }}
      childId={typeof child === 'string' ? child : undefined}
      subject={typeof mapel === 'string' ? mapel : undefined}
    />
  )
}
