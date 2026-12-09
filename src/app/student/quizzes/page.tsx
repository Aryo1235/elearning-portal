import { requireStudent } from '@/lib/auth-utils'
import StudentQuizzesClient from './client-page'

export default async function StudentQuizzesPage() {
  const user = await requireStudent()
  return <StudentQuizzesClient user={{ name: user.name, role: user.role }} />
}
