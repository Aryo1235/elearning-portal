import { requireTeacher } from '@/lib/auth-utils'
import TeacherMaterialsClient from './client-page'

export default async function TeacherMaterialsPage() {
  const user = await requireTeacher()
  return <TeacherMaterialsClient user={{ name: user.name, role: user.role }} />
}
