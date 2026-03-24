"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import {
  Brain, Wind, Smile, Timer,
  BookOpen, CheckSquare, BarChart3
} from "lucide-react"

const NAV_ITEMS = [
  { label: "Breathe", href: "/breathe", icon: Wind, color: "text-mint" },
  { label: "Mood", href: "/mood", icon: Smile, color: "text-yellow-400" },
  { label: "Focus", href: "/focus", icon: Timer, color: "text-lavender" },
  { label: "Journal", href: "/journal", icon: BookOpen, color: "text-coral" },
  { label: "Habits", href: "/habits", icon: CheckSquare, color: "text-ocean" },
  { label: "Stats", href: "/stats", icon: BarChart3, color: "text-green-400" },
]

export default function Navbar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-20 bg-[#0d0d18] border-r border-white/5 z-50 py-6 items-center gap-2">
        {/* Logo */}
        <Link href="/" className="mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00d4aa] to-[#8b5cf6] rounded-2xl flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
        </Link>

        {/* Nav Items */}
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href} className="relative group w-full flex justify-center">
              <div className={`relative flex flex-col items-center gap-1 p-3 rounded-2xl transition-all w-16 ${
                isActive ? "bg-white/8" : "hover:bg-white/5"
              }`}>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 bg-gradient-to-b from-[#00d4aa] to-[#8b5cf6] rounded-full -ml-px"
                  />
                )}
                <item.icon className={`w-5 h-5 transition-colors ${isActive ? item.color : "text-gray-600 group-hover:text-gray-400"}`} />
                <span className={`text-[10px] transition-colors ${isActive ? "text-white" : "text-gray-600 group-hover:text-gray-400"}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          )
        })}
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0d0d18]/90 backdrop-blur-xl border-t border-white/5 z-50 px-2 py-2">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                  isActive ? "bg-white/8" : ""
                }`}>
                  <item.icon className={`w-5 h-5 ${isActive ? item.color : "text-gray-600"}`} />
                  <span className={`text-[10px] ${isActive ? "text-white" : "text-gray-600"}`}>
                    {item.label}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}