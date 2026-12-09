import { requireTeacher } from '@/lib/auth-utils'
import TeacherGradesClient from './client-page'

export default async function TeacherGradesPage() {
  const user = await requireTeacher()
  return <TeacherGradesClient user={{ name: user.name, role: user.role }} />
}
