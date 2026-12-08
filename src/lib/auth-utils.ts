import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { UserRole } from "@prisma/client"
import { redirect } from "next/navigation"

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  return session?.user
}

export async function requireAuth(allowedRoles?: UserRole[]) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/auth/login")
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    switch (user.role) {
      case "ADMIN":
        redirect("/dashboard/admin")
      case "TEACHER":
        redirect("/dashboard/teacher")
      case "STUDENT":
        redirect("/dashboard/student")
      case "PARENT":
        redirect("/dashboard/parent")
      default:
        redirect("/auth/login")
    }
  }
  
  return user
}

export async function requireAdmin() {
  return requireAuth(["ADMIN"])
}

export async function requireTeacher() {
  return requireAuth(["TEACHER"])
}

export async function requireStudent() {
  return requireAuth(["STUDENT"])
}

export async function requireParent() {
  return requireAuth(["PARENT"])
}

export async function requireTeacherOrAdmin() {
  return requireAuth(["TEACHER", "ADMIN"])
}

export async function requireStudentOrParent() {
  return requireAuth(["STUDENT", "PARENT"])
}