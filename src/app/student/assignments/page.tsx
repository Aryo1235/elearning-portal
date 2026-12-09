import { requireStudent } from '@/lib/auth-utils'
import StudentAssignmentsClient from './client-page'

export default async function StudentAssignmentsPage() {
  const user = await requireStudent()
  return <StudentAssignmentsClient user={{ name: user.name, role: user.role }} />
}
