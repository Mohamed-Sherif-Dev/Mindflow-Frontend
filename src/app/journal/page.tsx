"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, Mic, MicOff, Sparkles, Plus, Trash2, BookOpen } from "lucide-react"
import Link from "next/link"
import { useMindflowStore } from "@/store/mindflowStore"
import { format } from "date-fns"

export default function JournalPage() {
  const { journals, addJournal, updateJournalInsight } = useMindflowStore()
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [showNew, setShowNew] = useState(false)
  const [manualText, setManualText] = useState("")
  const [loadingAI, setLoadingAI] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  function startRecording() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Try Chrome!")
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = "en-US"

    recognition.onresult = (e: any) => {
      const t = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join("")
      setTranscript(t)
      setManualText(t)
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsRecording(true)
  }

  function stopRecording() {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsRecording(false)
  }

  function saveJournal() {
    const content = manualText.trim()
    if (!content) return
    addJournal({
      content,
      date: new Date().toISOString(),
    })
    setManualText("")
    setTranscript("")
    setShowNew(false)
  }

  async function getAIInsight(journalId: string, content: string) {
    setLoadingAI(journalId)
    try {
      const res = await fetch("/api/ai-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      })
      const data = await res.json()
      updateJournalInsight(journalId, data.insight)
    } catch {
      updateJournalInsight(journalId, "Take a moment to reflect on your thoughts. Every feeling is valid. 💙")
    }
    setLoadingAI(null)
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
              <h1 className="text-2xl font-bold">Voice Journal</h1>
              <p className="text-gray-400 text-sm">{journals.length} entries</p>
            </div>
          </div>
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-2 bg-[#ff6b6b]/15 border border-[#ff6b6b]/20 text-[#ff6b6b] px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#ff6b6b]/25 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Entry
          </button>
        </div>

        {/* New Journal Modal */}
        <AnimatePresence>
          {showNew && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center p-4"
              onClick={(e) => e.target === e.currentTarget && setShowNew(false)}
            >
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                className="bg-[#111] border border-white/10 rounded-3xl p-6 w-full max-w-lg"
              >
                <h2 className="text-xl font-bold mb-6">New Journal Entry</h2>

                {/* Voice Button */}
                <div className="flex justify-center mb-4">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-semibold transition-all ${
                      isRecording
                        ? "bg-red-500/20 border border-red-500/30 text-red-400"
                        : "bg-[#ff6b6b]/15 border border-[#ff6b6b]/20 text-[#ff6b6b]"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-5 h-5" />
                        <span>Stop Recording</span>
                        <div className="flex gap-1">
                          {[0,1,2].map(i => (
                            <div
                              key={i}
                              className="w-1.5 h-4 bg-red-400 rounded-full animate-bounce"
                              style={{ animationDelay: `${i * 0.15}s` }}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <Mic className="w-5 h-5" />
                        Start Voice Recording
                      </>
                    )}
                  </motion.button>
                </div>

                <p className="text-center text-gray-600 text-xs mb-4">
                  or type manually below
                </p>

                <textarea
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder="What's on your mind today?"
                  rows={5}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#ff6b6b]/50 resize-none text-sm mb-4"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowNew(false); setManualText(""); setTranscript("") }}
                    className="flex-1 glass py-3 rounded-xl text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveJournal}
                    disabled={!manualText.trim()}
                    className="flex-1 bg-[#ff6b6b] hover:bg-[#ff5252] disabled:opacity-30 text-white font-bold py-3 rounded-xl text-sm transition-colors"
                  >
                    Save Entry
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Journal List */}
        {journals.length === 0 ? (
          <div className="text-center py-20 border border-white/8 rounded-2xl border-dashed">
            <BookOpen className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-2">No entries yet</p>
            <p className="text-gray-600 text-sm mb-6">
              Use your voice or type to journal your thoughts
            </p>
            <button
              onClick={() => setShowNew(true)}
              className="bg-[#ff6b6b] hover:bg-[#ff5252] text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Write First Entry
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {journals.map((journal) => (
              <motion.div
                key={journal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <p className="text-gray-300 text-sm leading-relaxed flex-1">
                    {journal.content}
                  </p>
                </div>

                {/* AI Insight */}
                {journal.aiInsight ? (
                  <div className="bg-[#ff6b6b]/10 border border-[#ff6b6b]/20 rounded-xl p-3 mb-3">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#ff6b6b]" />
                      <span className="text-xs font-semibold text-[#ff6b6b]">AI Insight</span>
                    </div>
                    <p className="text-gray-300 text-xs leading-relaxed">
                      {journal.aiInsight}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => getAIInsight(journal.id, journal.content)}
                    disabled={loadingAI === journal.id}
                    className="flex items-center gap-1.5 text-xs text-[#ff6b6b] hover:text-[#ff5252] transition-colors mb-3 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {loadingAI === journal.id ? "Generating insight..." : "Get AI Insight"}
                  </button>
                )}

                <p className="text-gray-600 text-xs">
                  {format(new Date(journal.date), "EEEE, MMM d · h:mm a")}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}