import { NextAuthOptions, Session } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { SIGN_IN_SERVER_ERROR } from "@/lib/account-rules"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { createHash } from "node:crypto"
import { UserRole } from "@prisma/client"

/**
 * Batas sesi (KT-16 opsi a): paling lama 8 jam sejak login, tidak diperpanjang oleh aktivitas.
 * Selain itu status dan role akun dicek ulang ke database setiap kali sesi dibaca (B8), sehingga
 * akun yang dinonaktifkan admin atau diubah role-nya langsung kehilangan akses.
 */
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60

/**
 * Sidik singkat hash password yang disimpan di token sesi. Bila admin mereset password (PATCH
 * /api/admin/users/[id]), hash di database berubah, sidiknya tidak cocok lagi, dan sesi yang dibuka dengan password
 * lama langsung berakhir. Yang disimpan hanya potongan SHA-256 dari hash bcrypt, bukan hash itu sendiri.
 */
function passwordStamp(hash: string) {
  return createHash("sha256").update(hash).digest("base64url").slice(0, 16)
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password || !credentials?.role) {
          return null
        }

        try {
          // Email disimpan dalam huruf kecil (src/lib/schemas/user.ts), jadi "Guru@School.com" tetap bisa masuk.
          const user = await prisma.user.findUnique({
            where: { email: credentials.email.trim().toLowerCase() },
            include: {
              teacherProfile: true,
              studentProfile: {
                include: { classes: true }
              },
              parentProfile: true
            }
          })

          if (!user || !user.isActive) {
            return null
          }

          // Verify password
          const isPasswordValid = await bcrypt.compare(credentials.password, user.password)
          if (!isPasswordValid) {
            return null
          }

          // Verify role matches
          if (user.role !== credentials.role as UserRole) {
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            passwordStamp: passwordStamp(user.password),
            // Include additional profile data based on role
            ...(user.role === "TEACHER" && { teacherProfile: user.teacherProfile }),
            ...(user.role === "STUDENT" && { studentProfile: user.studentProfile }),
            ...(user.role === "PARENT" && { parentProfile: user.parentProfile })
          }
        } catch (error) {
          console.error("Auth error:", error)
          // Database tidak terjangkau bukan salah kata sandi; halaman masuk membedakannya lewat kode ini.
          throw new Error(SIGN_IN_SERVER_ERROR)
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.id = user.id
        token.loginAt = Date.now()
        token.passwordStamp = user.passwordStamp
        token.active = true
        // Store additional user data in token
        if (user.role === "TEACHER" && user.teacherProfile) {
          token.teacherProfile = user.teacherProfile
        }
        if (user.role === "STUDENT" && user.studentProfile) {
          token.studentProfile = user.studentProfile
        }
        if (user.role === "PARENT" && user.parentProfile) {
          token.parentProfile = user.parentProfile
        }
        return token
      }

      // Setiap kali sesi dibaca (halaman atau API): cek umur sesi lalu status akun di database.
      // Token lama tanpa loginAt (sesi 30 hari sebelum perubahan ini) atau tanpa sidik password (sesi sebelum
      // admin bisa mereset password) dianggap habis.
      const expired = !token.loginAt || Date.now() - token.loginAt > SESSION_MAX_AGE_SECONDS * 1000
      if (expired || !token.id || !token.passwordStamp) {
        token.active = false
        return token
      }
      const account = await prisma.user.findUnique({
        where: { id: token.id },
        select: { isActive: true, role: true, password: true },
      })
      token.active =
        !!account &&
        account.isActive &&
        account.role === token.role &&
        passwordStamp(account.password) === token.passwordStamp
      return token
    },
    async session({ session, token }) {
      // Sesi tanpa user: requireAuth() mengarahkan ke login dan requireApiRole() membalas 401.
      if (!token?.active) return { expires: session.expires } as unknown as Session
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as UserRole
        // Include additional data in session
        if (token.teacherProfile) {
          session.user.teacherProfile = token.teacherProfile
        }
        if (token.studentProfile) {
          session.user.studentProfile = token.studentProfile
        }
        if (token.parentProfile) {
          session.user.parentProfile = token.parentProfile
        }
      }
      return session
    }
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
}