import type { Metadata, Viewport } from "next"
import { DM_Mono, Urbanist } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  display: "swap",
})

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Science EduFun | MTs Persis 1 Bogor",
  description:
    "Portal e-learning MTs Persis 1 Bogor untuk materi, tugas, kuis, dan nilai siswa kelas VII, VIII, dan IX.",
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
    <html lang="id" className={`${urbanist.variable} ${dmMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
