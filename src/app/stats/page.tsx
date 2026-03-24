"use client"

import { motion } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, TrendingUp, Brain, Flame, BookOpen, CheckSquare, Timer } from "lucide-react"
import Link from "next/link"
import { useMindflowStore } from "@/store/mindflowStore"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, BarChart, Bar
} from "recharts"
import { format, subDays } from "date-fns"

export default function StatsPage() {
  const { moods, habits, focusSessions, journals } = useMindflowStore()

  // Last 7 days mood data
  const moodData = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), "yyyy-MM-dd")
    const dayMoods = moods.filter(m => m.date.startsWith(date))
    const avg = dayMoods.length > 0
      ? dayMoods.reduce((acc, m) => acc + m.mood, 0) / dayMoods.length
      : 0
    return {
      day: format(subDays(new Date(), 6 - i), "EEE"),
      mood: parseFloat(avg.toFixed(1)),
    }
  })

  // Focus sessions last 7 days
  const focusData = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), "yyyy-MM-dd")
    const count = focusSessions.filter(s =>
      s.date.startsWith(date) && s.completed
    ).length
    return {
      day: format(subDays(new Date(), 6 - i), "EEE"),
      sessions: count,
      minutes: count * 25,
    }
  })

  // Habit completion rate
  const today = format(new Date(), "yyyy-MM-dd")
  const habitData = habits.map(h => ({
    habit: h.title,
    rate: h.completedDates.length > 0
      ? Math.round((h.completedDates.length / 30) * 100)
      : 0,
    color: h.color,
  }))

  // Wellness radar
  const radarData = [
    {
      metric: "Mood",
      value: moods.length > 0
        ? Math.round((moods.slice(0, 7).reduce((a, m) => a + m.mood, 0) / Math.min(moods.length, 7)) * 10)
        : 0
    },
    {
      metric: "Focus",
      value: Math.min(focusSessions.filter(s => s.completed).length * 10, 100)
    },
    {
      metric: "Habits",
      value: habits.length > 0
        ? Math.round((habits.filter(h => h.completedDates.includes(today)).length / habits.length) * 100)
        : 0
    },
    {
      metric: "Journal",
      value: Math.min(journals.length * 15, 100)
    },
    {
      metric: "Streaks",
      value: Math.min(habits.reduce((acc, h) => acc + h.completedDates.length, 0) * 5, 100)
    },
  ]

  // Summary stats
  const totalFocusHours = Math.round(focusSessions.filter(s => s.completed).length * 25 / 60)
  const avgMood = moods.length > 0
    ? (moods.reduce((a, m) => a + m.mood, 0) / moods.length).toFixed(1)
    : "0"
  const longestStreak = habits.reduce((max, h) => {
    let streak = 0
    let date = new Date()
    while (h.completedDates.includes(format(date, "yyyy-MM-dd"))) {
      streak++
      date = subDays(date, 1)
    }
    return Math.max(max, streak)
  }, 0)

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111] border border-white/10 rounded-xl px-3 py-2">
          <p className="text-gray-400 text-xs">{label}</p>
          <p className="text-white font-bold text-sm">{payload[0].value}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="min-h-screen bg-[#080810] text-white md:pl-20 pb-24 md:pb-0">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 pt-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Your Analytics</h1>
            <p className="text-gray-400 text-sm">Track your wellness journey</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Avg Mood", value: `${avgMood}/10`, icon: Brain, color: "text-yellow-400", bg: "bg-yellow-500/10" },
            { label: "Focus Hours", value: `${totalFocusHours}h`, icon: Timer, color: "text-[#8b5cf6]", bg: "bg-[#8b5cf6]/10" },
            { label: "Best Streak", value: `${longestStreak}d`, icon: Flame, color: "text-orange-400", bg: "bg-orange-500/10" },
            { label: "Journal Entries", value: journals.length, icon: BookOpen, color: "text-[#ff6b6b]", bg: "bg-[#ff6b6b]/10" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-gray-500 text-xs mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* Mood Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-yellow-400" />
              <h2 className="font-bold text-sm">Mood — Last 7 Days</h2>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={moodData}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="mood" stroke="#f59e0b" strokeWidth={2} fill="url(#moodGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Focus Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <Timer className="w-4 h-4 text-[#8b5cf6]" />
              <h2 className="font-bold text-sm">Focus Sessions — Last 7 Days</h2>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={focusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="sessions" fill="#8b5cf6" radius={[6, 6, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* Wellness Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-4 h-4 text-[#00d4aa]" />
              <h2 className="font-bold text-sm">Wellness Score</h2>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff10" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "#6b7280", fontSize: 11 }} />
                <Radar
                  dataKey="value"
                  stroke="#00d4aa"
                  fill="#00d4aa"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Habit Completion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <CheckSquare className="w-4 h-4 text-[#0ea5e9]" />
              <h2 className="font-bold text-sm">Habit Completion Rate</h2>
            </div>
            {habitData.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-600 text-sm">
                No habits tracked yet
              </div>
            ) : (
              <div className="space-y-3">
                {habitData.map((h) => (
                  <div key={h.habit}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">{h.habit}</span>
                      <span style={{ color: h.color }}>{h.rate}%</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5">
                      <motion.div
                        className="h-1.5 rounded-full"
                        style={{ backgroundColor: h.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${h.rate}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}