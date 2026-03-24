import { create } from "zustand"
import { persist } from "zustand/middleware"

type MoodEntry = {
  id: string
  mood: number
  emotion: string
  note: string
  date: string
  color: string
}

type HabitEntry = {
  id: string
  title: string
  icon: string
  color: string
  completedDates: string[]
  order: number
}

type JournalEntry = {
  id: string
  content: string
  date: string
  aiInsight?: string
  mood?: number
}

type FocusSession = {
  id: string
  duration: number
  date: string
  completed: boolean
}

type MindflowStore = {
  // Mood
  moods: MoodEntry[]
  addMood: (mood: Omit<MoodEntry, "id">) => void

  // Habits
  habits: HabitEntry[]
  addHabit: (habit: Omit<HabitEntry, "id" | "completedDates" | "order">) => void
  toggleHabit: (id: string, date: string) => void
  reorderHabits: (habits: HabitEntry[]) => void
  deleteHabit: (id: string) => void

  // Journal
  journals: JournalEntry[]
  addJournal: (journal: Omit<JournalEntry, "id">) => void
  updateJournalInsight: (id: string, insight: string) => void

  // Focus
  focusSessions: FocusSession[]
  addFocusSession: (session: Omit<FocusSession, "id">) => void

  // Settings
  focusDuration: number
  breakDuration: number
  setFocusDuration: (duration: number) => void
  setBreakDuration: (duration: number) => void
}

export const useMindflowStore = create<MindflowStore>()(
  persist(
    (set, get) => ({
      moods: [],
      habits: [
        { id: "1", title: "Meditate", icon: "🧘", color: "#00d4aa", completedDates: [], order: 0 },
        { id: "2", title: "Exercise", icon: "💪", color: "#8b5cf6", completedDates: [], order: 1 },
        { id: "3", title: "Read", icon: "📚", color: "#0ea5e9", completedDates: [], order: 2 },
        { id: "4", title: "Journal", icon: "✍️", color: "#ff6b6b", completedDates: [], order: 3 },
      ],
      journals: [],
      focusSessions: [],
      focusDuration: 25,
      breakDuration: 5,

      addMood: (mood) => set({
        moods: [{ ...mood, id: Date.now().toString() }, ...get().moods]
      }),

      addHabit: (habit) => set({
        habits: [...get().habits, {
          ...habit,
          id: Date.now().toString(),
          completedDates: [],
          order: get().habits.length,
        }]
      }),

      toggleHabit: (id, date) => set({
        habits: get().habits.map(h =>
          h.id === id
            ? {
              ...h,
              completedDates: h.completedDates.includes(date)
                ? h.completedDates.filter(d => d !== date)
                : [...h.completedDates, date]
            }
            : h
        )
      }),

      reorderHabits: (habits) => set({ habits }),
      deleteHabit: (id) => set({ habits: get().habits.filter(h => h.id !== id) }),

      addJournal: (journal) => set({
        journals: [{ ...journal, id: Date.now().toString() }, ...get().journals]
      }),

      updateJournalInsight: (id, insight) => set({
        journals: get().journals.map(j => j.id === id ? { ...j, aiInsight: insight } : j)
      }),

      addFocusSession: (session) => set({
        focusSessions: [{ ...session, id: Date.now().toString() }, ...get().focusSessions]
      }),

      setFocusDuration: (focusDuration) => set({ focusDuration }),
      setBreakDuration: (breakDuration) => set({ breakDuration }),
    }),
    { name: "mindflow-store" }
  )
)