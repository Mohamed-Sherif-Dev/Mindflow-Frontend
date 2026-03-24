"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Coffee, Brain } from "lucide-react"
import Link from "next/link"
import { useMindflowStore } from "@/store/mindflowStore"

type Mode = "focus" | "break"

export default function FocusPage() {
  const { focusDuration, breakDuration, addFocusSession, focusSessions } = useMindflowStore()
  const [mode, setMode] = useState<Mode>("focus")
  const [timeLeft, setTimeLeft] = useState(focusDuration * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [focusMins, setFocusMins] = useState(focusDuration)
  const [breakMins, setBreakMins] = useState(breakDuration)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)

  const totalTime = mode === "focus" ? focusDuration * 60 : breakDuration * 60
  const progress = ((totalTime - timeLeft) / totalTime) * 100
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now()
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            intervalRef.current && clearInterval(intervalRef.current)
            setIsRunning(false)
            if (mode === "focus") {
              addFocusSession({
                duration: focusDuration,
                date: new Date().toISOString(),
                completed: true,
              })
              setSessions((s) => s + 1)
              // Auto switch to break
              setTimeout(() => {
                setMode("break")
                setTimeLeft(breakDuration * 60)
              }, 500)
            } else {
              setMode("focus")
              setTimeLeft(focusDuration * 60)
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      intervalRef.current && clearInterval(intervalRef.current)
    }

    return () => {
      intervalRef.current && clearInterval(intervalRef.current)
    }
  }, [isRunning])

  function reset() {
    setIsRunning(false)
    setMode("focus")
    setTimeLeft(focusDuration * 60)
  }

  function saveSettings() {
    setFocusMins(focusMins)
    setBreakMins(breakMins)
    setTimeLeft(focusMins * 60)
    setShowSettings(false)
  }

  const todaySessions = focusSessions.filter(s =>
    new Date(s.date).toDateString() === new Date().toDateString() && s.completed
  ).length

  // SVG Circle
  const radius = 110
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progress / 100) * circumference

  return (
    <div className="min-h-screen bg-[#080810] text-white md:pl-20 pb-24 md:pb-0">
      <Navbar />

      <div className="max-w-lg mx-auto px-6 pt-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Focus Timer</h1>
              <p className="text-gray-400 text-sm">{todaySessions} sessions today</p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2.5 glass rounded-xl text-gray-400 hover:text-white transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-10 p-1 bg-white/5 rounded-2xl">
          {(["focus", "break"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m)
                setIsRunning(false)
                setTimeLeft(m === "focus" ? focusDuration * 60 : breakDuration * 60)
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                mode === m
                  ? m === "focus"
                    ? "bg-[#8b5cf6] text-white"
                    : "bg-[#00d4aa] text-black"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {m === "focus" ? <Brain className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
              {m === "focus" ? "Focus" : "Break"}
            </button>
          ))}
        </div>

        {/* Timer Circle */}
        <div className="flex items-center justify-center mb-10">
          <div className="relative">
            <svg width="280" height="280" className="-rotate-90">
              {/* Background circle */}
              <circle
                cx="140" cy="140" r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="8"
              />
              {/* Progress circle */}
              <motion.circle
                cx="140" cy="140" r={radius}
                fill="none"
                stroke={mode === "focus" ? "#8b5cf6" : "#00d4aa"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transition={{ duration: 0.5 }}
              />
              {/* Glow effect */}
              <circle
                cx="140" cy="140" r={radius}
                fill="none"
                stroke={mode === "focus" ? "#8b5cf6" : "#00d4aa"}
                strokeWidth="2"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                opacity="0.3"
                filter="url(#glow)"
              />
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
            </svg>

            {/* Time Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${minutes}-${seconds}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center"
                >
                  <p className="text-6xl font-bold font-mono tracking-tight">
                    {String(minutes).padStart(2, "0")}
                    <span className="text-gray-500">:</span>
                    {String(seconds).padStart(2, "0")}
                  </p>
                  <p
                    className="text-sm font-medium mt-1 capitalize"
                    style={{ color: mode === "focus" ? "#8b5cf6" : "#00d4aa" }}
                  >
                    {mode === "focus" ? "Stay focused" : "Take a break"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Pomodoro Dots */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all ${
                i < sessions % 4
                  ? "bg-[#8b5cf6]"
                  : "bg-white/10"
              }`}
            />
          ))}
          <span className="text-gray-500 text-xs ml-2">{sessions} sessions</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="p-4 glass rounded-2xl text-gray-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsRunning(!isRunning)}
            className="flex items-center gap-3 font-bold px-12 py-4 rounded-2xl text-white text-lg transition-all"
            style={{
              background: mode === "focus"
                ? "linear-gradient(135deg, #8b5cf6, #7c3aed)"
                : "linear-gradient(135deg, #00d4aa, #00b894)"
            }}
          >
            {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            {isRunning ? "Pause" : "Start"}
          </motion.button>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowSettings(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-sm"
            >
              <h2 className="text-xl font-bold mb-6">Timer Settings</h2>

              <div className="space-y-5">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Focus Duration: {focusMins} min</label>
                  <input
                    type="range" min="5" max="60" step="5"
                    value={focusMins}
                    onChange={(e) => setFocusMins(Number(e.target.value))}
                    className="w-full accent-[#8b5cf6]"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Break Duration: {breakMins} min</label>
                  <input
                    type="range" min="1" max="30" step="1"
                    value={breakMins}
                    onChange={(e) => setBreakMins(Number(e.target.value))}
                    className="w-full accent-[#00d4aa]"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowSettings(false)}
                  className="flex-1 glass py-3 rounded-xl text-sm hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveSettings}
                  className="flex-1 bg-[#8b5cf6] hover:bg-[#7c3aed] py-3 rounded-xl font-bold text-sm transition-colors"
                >
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}