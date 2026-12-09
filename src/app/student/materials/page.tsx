import { requireStudent } from '@/lib/auth-utils'
import StudentMaterialsClient from './client-page'

export default async function StudentMaterialsPage() {
  const user = await requireStudent()
  return <StudentMaterialsClient user={{ name: user.name, role: user.role }} />
}
