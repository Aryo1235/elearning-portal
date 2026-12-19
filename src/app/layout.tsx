import type { Metadata, Viewport } from "next"
import { Urbanist } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-urbanist",
  display: "swap",
})

export const metadata: Metadata = {
  title: "EduFun | E-learning",
  description:
    "Portal e-learning untuk materi, tugas, kuis, dan nilai siswa kelas VII, VIII, dan IX.",
}

export const viewport: Viewport = {
  themeColor: "#f7f9f8",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={urbanist.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
