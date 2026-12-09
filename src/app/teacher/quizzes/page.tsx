import { requireTeacher } from '@/lib/auth-utils'
import TeacherQuizzesClient from './client-page'

export default async function TeacherQuizzesPage() {
  const user = await requireTeacher()
  return <TeacherQuizzesClient user={{ name: user.name, role: user.role }} />
}
