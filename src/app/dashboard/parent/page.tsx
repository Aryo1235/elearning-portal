import { requireParent } from '@/lib/auth-utils'
import ParentDashboardClient from './client-page'

export default async function ParentDashboard() {
  const user = await requireParent()
  return <ParentDashboardClient user={{ name: user.name, role: user.role }} />
}
