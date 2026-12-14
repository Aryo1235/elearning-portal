import { requireAdmin } from '@/lib/auth-utils'
import AdminUsersClient from './client-page'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ peran?: string | string[] }>
}) {
  const user = await requireAdmin()
  // ?peran=guru|siswa|orangtua memilih jenis akun yang ditampilkan.
  const { peran } = await searchParams
  return <AdminUsersClient user={{ name: user.name, role: user.role }} tab={typeof peran === 'string' ? peran : undefined} />
}
