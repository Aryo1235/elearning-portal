import { requireTeacher } from '@/lib/auth-utils'
import TeacherAssignmentsClient from './client-page'

export default async function TeacherAssignmentsPage() {
  const user = await requireTeacher()
  return <TeacherAssignmentsClient user={{ name: user.name, role: user.role }} />
}
