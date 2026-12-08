import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { UserRole } from "@prisma/client"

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
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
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
            // Include additional profile data based on role
            ...(user.role === "TEACHER" && { teacherProfile: user.teacherProfile }),
            ...(user.role === "STUDENT" && { studentProfile: user.studentProfile }),
            ...(user.role === "PARENT" && { parentProfile: user.parentProfile })
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.id = user.id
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
      }
      return token
    },
    async session({ session, token }) {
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