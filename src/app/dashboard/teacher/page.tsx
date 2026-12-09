import { requireTeacher } from '@/lib/auth-utils'
import TeacherDashboardClient from './client-page'

export default async function TeacherDashboard() {
  const user = await requireTeacher()
  return <TeacherDashboardClient user={{ name: user.name, role: user.role }} />
}
