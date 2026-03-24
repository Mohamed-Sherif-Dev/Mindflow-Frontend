"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, Plus, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useMindflowStore } from "@/store/mindflowStore"
import { format } from "date-fns"

const EMOTIONS = [
  { label: "Amazing", emoji: "🤩", value: 10, color: "#00d4aa" },
  { label: "Happy", emoji: "😊", value: 8, color: "#22c55e" },
  { label: "Good", emoji: "🙂", value: 7, color: "#84cc16" },
  { label: "Okay", emoji: "😐", value: 5, color: "#f59e0b" },
  { label: "Tired", emoji: "😴", value: 4, color: "#fb923c" },
  { label: "Anxious", emoji: "😰", value: 3, color: "#f97316" },
  { label: "Sad", emoji: "😢", value: 2, color: "#60a5fa" },
  { label: "Awful", emoji: "😩", value: 1, color: "#ef4444" },
]

export default function MoodPage() {
  const { moods, addMood } = useMindflowStore()
  const [selected, setSelected] = useState<typeof EMOTIONS[0] | null>(null)
  const [note, setNote] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    if (!selected) return
    addMood({
      mood: selected.value,
      emotion: selected.label,
      note,
      date: new Date().toISOString(),
      color: selected.color,
    })
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      setShowForm(false)
      setSelected(null)
      setNote("")
    }, 1500)
  }

  const recent = moods.slice(0, 10)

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
              <h1 className="text-2xl font-bold">Mood Tracker</h1>
              <p className="text-gray-400 text-sm">How are you feeling today?</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-yellow-500/15 border border-yellow-500/20 text-yellow-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-yellow-500/25 transition-colors"
          >
            <Plus className="w-4 h-4" /> Log Mood
          </button>
        </div>

        {/* Log Mood Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center p-4"
              onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
            >
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-md"
              >
                <h2 className="text-xl font-bold mb-6 text-center">How are you feeling?</h2>

                {/* Emotions Grid */}
                <div className="grid grid-cols-4 gap-3 mb-6">
                  {EMOTIONS.map((emotion) => (
                    <button
                      key={emotion.label}
                      onClick={() => setSelected(emotion)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${
                        selected?.label === emotion.label
                          ? "scale-110"
                          : "bg-white/3 border-white/8 hover:bg-white/8"
                      }`}
                      style={selected?.label === emotion.label ? {
                        backgroundColor: `${emotion.color}20`,
                        borderColor: `${emotion.color}40`,
                      } : {}}
                    >
                      <span className="text-2xl">{emotion.emoji}</span>
                      <span className="text-xs text-gray-400">{emotion.label}</span>
                    </button>
                  ))}
                </div>

                {/* Note */}
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note (optional)..."
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 resize-none text-sm mb-4"
                />

                {/* Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-white/5 border border-white/10 py-3 rounded-xl text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!selected}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                      saved
                        ? "bg-green-500 text-white"
                        : "bg-yellow-500 hover:bg-yellow-400 text-black disabled:opacity-30"
                    }`}
                  >
                    {saved ? "✓ Saved!" : "Save Mood"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mood History */}
        {moods.length === 0 ? (
          <div className="text-center py-20 border border-white/8 rounded-2xl border-dashed">
            <div className="text-5xl mb-4">😊</div>
            <p className="text-gray-400 text-lg mb-2">No moods logged yet</p>
            <p className="text-gray-600 text-sm mb-6">Start tracking how you feel each day</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Log First Mood
            </button>
          </div>
        ) : (
          <>
            {/* Mood Chart */}
            <div className="glass rounded-2xl p-5 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-yellow-400" />
                <h2 className="font-bold text-sm">Last 10 Entries</h2>
              </div>
              <div className="flex items-end gap-2 h-20">
                {recent.reverse().map((mood, i) => (
                  <div key={mood.id} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-lg transition-all"
                      style={{
                        height: `${(mood.mood / 10) * 100}%`,
                        backgroundColor: mood.color,
                        opacity: 0.7,
                        minHeight: "4px",
                      }}
                    />
                    <span className="text-gray-600 text-[10px]">
                      {format(new Date(mood.date), "d")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Log List */}
            <h2 className="font-bold mb-4">History</h2>
            <div className="space-y-3">
              {moods.map((mood) => (
                <motion.div
                  key={mood.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass rounded-2xl p-4 flex items-center gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                    style={{ backgroundColor: `${mood.color}20` }}
                  >
                    {EMOTIONS.find(e => e.label === mood.emotion)?.emoji || "😊"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{mood.emotion}</p>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ backgroundColor: `${mood.color}20`, color: mood.color }}
                      >
                        {mood.mood}/10
                      </span>
                    </div>
                    {mood.note && (
                      <p className="text-gray-500 text-sm truncate">{mood.note}</p>
                    )}
                    <p className="text-gray-600 text-xs mt-0.5">
                      {format(new Date(mood.date), "MMM d, yyyy · h:mm a")}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}