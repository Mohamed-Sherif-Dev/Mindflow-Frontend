"use client"

import { useState } from "react"
import { motion, AnimatePresence, Reorder } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, Plus, Trash2, CheckSquare, Flame, GripVertical } from "lucide-react"
import Link from "next/link"
import { useMindflowStore } from "@/store/mindflowStore"
import { format, subDays } from "date-fns"

const ICONS = ["🧘", "💪", "📚", "✍️", "🏃", "💧", "🥗", "😴", "🎯", "🎨", "🎵", "🌿"]
const COLORS = ["#00d4aa", "#8b5cf6", "#0ea5e9", "#ff6b6b", "#f59e0b", "#22c55e", "#ec4899", "#f97316"]

const LAST_7_DAYS = Array.from({ length: 7 }, (_, i) =>
  format(subDays(new Date(), 6 - i), "yyyy-MM-dd")
)

export default function HabitsPage() {
  const { habits, addHabit, toggleHabit, reorderHabits, deleteHabit } = useMindflowStore()
  const [showAdd, setShowAdd] = useState(false)
  const [newHabit, setNewHabit] = useState({ title: "", icon: "🎯", color: "#00d4aa" })
  const today = format(new Date(), "yyyy-MM-dd")

  const completedToday = habits.filter(h => h.completedDates.includes(today)).length

  function handleAdd() {
    if (!newHabit.title.trim()) return
    addHabit(newHabit)
    setNewHabit({ title: "", icon: "🎯", color: "#00d4aa" })
    setShowAdd(false)
  }

  function getStreak(habit: typeof habits[0]) {
    let streak = 0
    let date = new Date()
    while (true) {
      const d = format(date, "yyyy-MM-dd")
      if (habit.completedDates.includes(d)) {
        streak++
        date = subDays(date, 1)
      } else break
    }
    return streak
  }

  return (
    <div className="min-h-screen bg-[#080810] text-white md:pl-20 pb-24 md:pb-0">
      <Navbar />

      <div className="max-w-2xl mx-auto px-6 pt-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Habit Tracker</h1>
              <p className="text-gray-400 text-sm">
                {completedToday}/{habits.length} done today
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-[#0ea5e9]/15 border border-[#0ea5e9]/20 text-[#0ea5e9] px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#0ea5e9]/25 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Habit
          </button>
        </div>

        {/* Progress Bar */}
        {habits.length > 0 && (
          <div className="glass rounded-2xl p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">Today's Progress</span>
              <span className="text-sm font-bold text-[#0ea5e9]">
                {Math.round((completedToday / habits.length) * 100)}%
              </span>
            </div>
            <div className="w-full bg-white/5 rounded-full h-2">
              <motion.div
                className="h-2 rounded-full"
                style={{ background: "linear-gradient(to right, #0ea5e9, #8b5cf6)" }}
                initial={{ width: 0 }}
                animate={{ width: `${(completedToday / habits.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            {completedToday === habits.length && habits.length > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-sm text-[#00d4aa] mt-2 font-semibold"
              >
                🎉 All habits done for today!
              </motion.p>
            )}
          </div>
        )}

        {/* Add Habit Modal */}
        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center p-4"
              onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
            >
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-md"
              >
                <h2 className="text-xl font-bold mb-6">New Habit</h2>

                <div className="mb-4">
                  <label className="text-sm text-gray-400 mb-2 block">Habit Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Morning Meditation"
                    value={newHabit.title}
                    onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#0ea5e9]/50 text-sm"
                  />
                </div>

                {/* Icon Picker */}
                <div className="mb-4">
                  <label className="text-sm text-gray-400 mb-2 block">Icon</label>
                  <div className="flex flex-wrap gap-2">
                    {ICONS.map((icon) => (
                      <button
                        key={icon}
                        onClick={() => setNewHabit({ ...newHabit, icon })}
                        className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                          newHabit.icon === icon
                            ? "bg-white/20 scale-110"
                            : "bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Picker */}
                <div className="mb-6">
                  <label className="text-sm text-gray-400 mb-2 block">Color</label>
                  <div className="flex gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setNewHabit({ ...newHabit, color })}
                        className={`w-8 h-8 rounded-lg transition-all ${
                          newHabit.color === color
                            ? "ring-2 ring-white ring-offset-2 ring-offset-[#111] scale-110"
                            : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowAdd(false)}
                    className="flex-1 glass py-3 rounded-xl text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAdd}
                    disabled={!newHabit.title.trim()}
                    className="flex-1 bg-[#0ea5e9] hover:bg-[#0284c7] disabled:opacity-30 text-white font-bold py-3 rounded-xl text-sm transition-colors"
                  >
                    Add Habit
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {habits.length === 0 ? (
          <div className="text-center py-20 border border-white/8 rounded-2xl border-dashed">
            <CheckSquare className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-2">No habits yet</p>
            <p className="text-gray-600 text-sm mb-6">Build positive habits one day at a time</p>
            <button
              onClick={() => setShowAdd(true)}
              className="bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Add First Habit
            </button>
          </div>
        ) : (
          <>
            {/* 7-Day Header */}
            <div className="flex items-center mb-3 px-2">
              <div className="flex-1" />
              <div className="flex gap-1">
                {LAST_7_DAYS.map((date) => (
                  <div key={date} className="w-8 text-center">
                    <p className="text-[10px] text-gray-600">
                      {format(new Date(date), "EEE")[0]}
                    </p>
                    <p className="text-[10px] text-gray-600">
                      {format(new Date(date), "d")}
                    </p>
                  </div>
                ))}
              </div>
              <div className="w-16" />
            </div>

            {/* Drag & Drop Habits */}
            <Reorder.Group
              axis="y"
              values={habits}
              onReorder={reorderHabits}
              className="space-y-3"
            >
              {habits.map((habit) => {
                const streak = getStreak(habit)
                const isToday = habit.completedDates.includes(today)

                return (
                  <Reorder.Item key={habit.id} value={habit}>
                    <motion.div
                      layout
                      className="glass rounded-2xl p-4 flex items-center gap-3 cursor-grab active:cursor-grabbing"
                    >
                      {/* Drag Handle */}
                      <GripVertical className="w-4 h-4 text-gray-700 shrink-0" />

                      {/* Icon */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                        style={{ backgroundColor: `${habit.color}20` }}
                      >
                        {habit.icon}
                      </div>

                      {/* Name + Streak */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{habit.title}</p>
                        {streak > 0 && (
                          <div className="flex items-center gap-1">
                            <Flame className="w-3 h-3 text-orange-400" />
                            <span className="text-xs text-orange-400">{streak} day streak</span>
                          </div>
                        )}
                      </div>

                      {/* 7-Day Grid */}
                      <div className="flex gap-1 shrink-0">
                        {LAST_7_DAYS.map((date) => {
                          const done = habit.completedDates.includes(date)
                          const isT = date === today
                          return (
                            <button
                              key={date}
                              onClick={() => isT && toggleHabit(habit.id, date)}
                              className={`w-8 h-8 rounded-lg transition-all ${
                                done
                                  ? "scale-100"
                                  : isT
                                  ? "bg-white/5 hover:bg-white/10 border border-white/10"
                                  : "bg-white/3"
                              } ${isT ? "cursor-pointer" : "cursor-default"}`}
                              style={done ? { backgroundColor: `${habit.color}40`, border: `1px solid ${habit.color}60` } : {}}
                            >
                              {done && (
                                <span className="text-xs flex items-center justify-center h-full">✓</span>
                              )}
                            </button>
                          )
                        })}
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="p-1.5 text-gray-700 hover:text-red-400 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  </Reorder.Item>
                )
              })}
            </Reorder.Group>
          </>
        )}
      </div>
    </div>
  )
}