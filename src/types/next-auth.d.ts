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
    /** Sidik hash password saat login (src/lib/auth.ts); hanya disalin ke token, tidak ke sesi. */
    passwordStamp?: string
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
    /** Sidik hash password saat login; sesi berakhir bila admin mereset password. */
    passwordStamp?: string
    /** false bila sesi kedaluwarsa, akun nonaktif/role berubah, atau password diganti di database. */
    active?: boolean
  }
}