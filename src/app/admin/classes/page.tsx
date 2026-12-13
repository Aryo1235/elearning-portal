import { requireAdmin } from '@/lib/auth-utils'
import AdminClassesClient from './client-page'

export default async function AdminClassesPage() {
  const user = await requireAdmin()
  return <AdminClassesClient user={{ name: user.name, role: user.role }} />
}
