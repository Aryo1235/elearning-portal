import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth-utils'

export default async function Home() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Redirect based on user role
  switch (user.role) {
    case 'ADMIN':
      redirect('/dashboard/admin')
    case 'TEACHER':
      redirect('/dashboard/teacher')
    case 'STUDENT':
      redirect('/dashboard/student')
    case 'PARENT':
      redirect('/dashboard/parent')
    default:
      redirect('/auth/login')
  }
}