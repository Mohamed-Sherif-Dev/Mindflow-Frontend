import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "MindFlow — AI Wellness & Focus App",
  description: "Breathe, focus, journal and track your mental wellness with AI",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#080810] text-white antialiased`}>
        {children}
      </body>
    </html>
  )
}