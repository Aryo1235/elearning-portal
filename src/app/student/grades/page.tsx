import { requireStudent } from '@/lib/auth-utils'
import StudentGradesClient from './client-page'

export default async function StudentGradesPage() {
  const user = await requireStudent()
  return <StudentGradesClient user={{ name: user.name, role: user.role }} />
}
