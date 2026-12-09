import { requireStudent } from '@/lib/auth-utils'
import StudentDashboardClient from './client-page'

export default async function StudentDashboard() {
  const user = await requireStudent()
  return <StudentDashboardClient user={{ name: user.name, role: user.role }} />
}
