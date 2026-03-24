"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  Wind, Smile, Timer, BookOpen,
  CheckSquare, BarChart3, Brain, ArrowRight, Sparkles
} from "lucide-react"
import { useMindflowStore } from "@/store/mindflowStore"
import { format } from "date-fns"

const FEATURES = [
  {
    icon: Wind,
    title: "Breathing",
    desc: "WebGL-powered breathing visualizer",
    href: "/breathe",
    color: "from-[#00d4aa]/20 to-[#00d4aa]/5",
    border: "border-[#00d4aa]/20",
    iconColor: "text-[#00d4aa]",
    bg: "bg-[#00d4aa]/10",
  },
  {
    icon: Smile,
    title: "Mood Tracker",
    desc: "AI emotion detection + daily mood log",
    href: "/mood",
    color: "from-yellow-500/20 to-yellow-500/5",
    border: "border-yellow-500/20",
    iconColor: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    icon: Timer,
    title: "Focus Timer",
    desc: "Pomodoro + live focus rooms",
    href: "/focus",
    color: "from-[#8b5cf6]/20 to-[#8b5cf6]/5",
    border: "border-[#8b5cf6]/20",
    iconColor: "text-[#8b5cf6]",
    bg: "bg-[#8b5cf6]/10",
  },
  {
    icon: BookOpen,
    title: "Voice Journal",
    desc: "Speech-to-text + AI insights",
    href: "/journal",
    color: "from-[#ff6b6b]/20 to-[#ff6b6b]/5",
    border: "border-[#ff6b6b]/20",
    iconColor: "text-[#ff6b6b]",
    bg: "bg-[#ff6b6b]/10",
  },
  {
    icon: CheckSquare,
    title: "Habit Tracker",
    desc: "Drag & drop habits with streaks",
    href: "/habits",
    color: "from-[#0ea5e9]/20 to-[#0ea5e9]/5",
    border: "border-[#0ea5e9]/20",
    iconColor: "text-[#0ea5e9]",
    bg: "bg-[#0ea5e9]/10",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "Mood trends + focus stats",
    href: "/stats",
    color: "from-green-500/20 to-green-500/5",
    border: "border-green-500/20",
    iconColor: "text-green-400",
    bg: "bg-green-500/10",
  },
]

export default function HomePage() {
  const { moods, habits, focusSessions, journals } = useMindflowStore()
  const today = format(new Date(), "yyyy-MM-dd")
  const todayMood = moods.find(m => m.date.startsWith(today))
  const completedHabits = habits.filter(h => h.completedDates.includes(today)).length
  const todaySessions = focusSessions.filter(s => s.date.startsWith(today) && s.completed).length

  return (
    <div className="min-h-screen bg-[#080810] text-white md:pl-20">

      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[#00d4aa]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#8b5cf6]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-24 md:pb-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-[#00d4aa] to-[#8b5cf6] rounded-2xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                Mind<span className="gradient-text">Flow</span>
              </h1>
              <p className="text-gray-400 text-sm">
                {format(new Date(), "EEEE, MMMM d")}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#00d4aa]/10 border border-[#00d4aa]/20 text-[#00d4aa] text-sm px-4 py-1.5 rounded-full">
            <Sparkles className="w-4 h-4" />
            AI-Powered Mental Wellness
          </div>
        </motion.div>

        {/* Today's Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          {[
            {
              label: "Today's Mood",
              value: todayMood ? todayMood.emotion : "Not logged",
              icon: todayMood ? todayMood.color : "#666",
              sub: todayMood ? `${todayMood.mood}/10` : "Log your mood",
            },
            {
              label: "Habits Done",
              value: `${completedHabits}/${habits.length}`,
              icon: "#0ea5e9",
              sub: completedHabits === habits.length ? "All done! 🎉" : "Keep going",
            },
            {
              label: "Focus Sessions",
              value: `${todaySessions}`,
              icon: "#8b5cf6",
              sub: todaySessions > 0 ? `${todaySessions * 25} mins focused` : "Start focusing",
            },
          ].map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-4 text-center">
              <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
              <p className="font-bold text-lg">{stat.value}</p>
              <p className="text-gray-600 text-xs mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <h2 className="text-lg font-bold mb-4">Quick Start</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {[
              { label: "Breathe", href: "/breathe", emoji: "🫁", color: "bg-[#00d4aa]/15 border-[#00d4aa]/20 text-[#00d4aa]" },
              { label: "Log Mood", href: "/mood", emoji: "😊", color: "bg-yellow-500/15 border-yellow-500/20 text-yellow-400" },
              { label: "Focus", href: "/focus", emoji: "⏱️", color: "bg-[#8b5cf6]/15 border-[#8b5cf6]/20 text-[#8b5cf6]" },
              { label: "Journal", href: "/journal", emoji: "✍️", color: "bg-[#ff6b6b]/15 border-[#ff6b6b]/20 text-[#ff6b6b]" },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                <div className={`flex items-center gap-2 border px-4 py-2.5 rounded-xl whitespace-nowrap text-sm font-medium transition-all hover:scale-105 ${action.color}`}>
                  <span>{action.emoji}</span>
                  {action.label}
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-bold mb-4">All Features</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                whileHover={{ scale: 1.02 }}
              >
                <Link href={feature.href}>
                  <div className={`bg-gradient-to-br ${feature.color} border ${feature.border} rounded-2xl p-5 h-full cursor-pointer group`}>
                    <div className={`w-10 h-10 ${feature.bg} rounded-xl flex items-center justify-center mb-3`}>
                      <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
                    </div>
                    <h3 className="font-bold mb-1">{feature.title}</h3>
                    <p className="text-gray-500 text-xs leading-relaxed">{feature.desc}</p>
                    <div className={`flex items-center gap-1 mt-3 text-xs font-medium ${feature.iconColor} opacity-0 group-hover:opacity-100 transition-opacity`}>
                      Open <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}