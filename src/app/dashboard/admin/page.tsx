import { requireAdmin } from '@/lib/auth-utils'
import AdminDashboardClient from './client-page'

export default async function AdminDashboard() {
  const user = await requireAdmin()
  return <AdminDashboardClient user={{ name: user.name, role: user.role }} />
}
