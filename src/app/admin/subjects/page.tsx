import { requireAdmin } from '@/lib/auth-utils'
import AdminSubjectsClient from './client-page'

export default async function AdminSubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string | string[] }>
}) {
  const user = await requireAdmin()
  // ?kelas=<id> memilih kelas yang mapelnya ditampilkan.
  const { kelas } = await searchParams
  return (
    <AdminSubjectsClient user={{ name: user.name, role: user.role }} classId={typeof kelas === 'string' ? kelas : undefined} />
  )
}
