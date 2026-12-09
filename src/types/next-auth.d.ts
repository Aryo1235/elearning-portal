import { DefaultSession, DefaultUser } from "next-auth"
import { UserRole } from "@prisma/client"

interface TeacherProfile {
  id: string
  userId: string
}

interface StudentProfile {
  id: string
  userId: string
  classes: {
    id: string
    name: string
    gradeLevel: number
  }[]
}

interface ParentProfile {
  id: string
  userId: string
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: UserRole
      teacherProfile?: TeacherProfile | null
      studentProfile?: StudentProfile | null
      parentProfile?: ParentProfile | null
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    id: string
    role: UserRole
    teacherProfile?: TeacherProfile | null
    studentProfile?: StudentProfile | null
    parentProfile?: ParentProfile | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: UserRole
    teacherProfile?: TeacherProfile
    studentProfile?: StudentProfile
    parentProfile?: ParentProfile
    /** Waktu login (ms), untuk batas sesi 8 jam. */
    loginAt?: number
    /** false bila sesi kedaluwarsa atau akun nonaktif/role berubah di database. */
    active?: boolean
  }
}