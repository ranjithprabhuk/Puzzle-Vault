import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface DailyState {
  currentStreak: number
  bestStreak: number
  lastCompletedDate: string | null
  solvedDays: number[]

  completeDailyPuzzle: (dayIndex: number) => void
  checkAndUpdateStreak: () => void
}

function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

function getYesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

export const useDailyStore = create<DailyState>()(
  persist(
    (set, get) => ({
      currentStreak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      solvedDays: [],

      completeDailyPuzzle: (dayIndex: number) => {
        const today = getToday()
        const { currentStreak, bestStreak, lastCompletedDate, solvedDays } = get()

        if (lastCompletedDate === today) return

        const yesterday = getYesterday()
        const newStreak = lastCompletedDate === yesterday ? currentStreak + 1 : 1
        const newBest = Math.max(bestStreak, newStreak)

        set({
          currentStreak: newStreak,
          bestStreak: newBest,
          lastCompletedDate: today,
          solvedDays: solvedDays.includes(dayIndex)
            ? solvedDays
            : [...solvedDays, dayIndex],
        })
      },

      checkAndUpdateStreak: () => {
        const { lastCompletedDate } = get()
        if (!lastCompletedDate) return

        const today = getToday()
        const yesterday = getYesterday()

        if (lastCompletedDate !== today && lastCompletedDate !== yesterday) {
          set({ currentStreak: 0 })
        }
      },
    }),
    {
      name: 'puzzle-vault-daily',
      version: 1,
    }
  )
)
