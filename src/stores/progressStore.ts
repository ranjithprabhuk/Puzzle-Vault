import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SolveRecord } from '@/types/progress'

interface ProgressState {
  solvedPuzzles: Record<string, SolveRecord>
  bookmarkedPuzzles: string[]
  revealedHints: Record<string, boolean>
  revealedSolutions: string[]

  markSolved: (puzzleId: string, hintsUsed: number, timeSpent?: number) => void
  toggleBookmark: (puzzleId: string) => void
  revealHint: (puzzleId: string) => void
  revealSolution: (puzzleId: string) => void
  resetProgress: () => void
  importProgress: (data: Partial<ProgressState>) => void

  isSolved: (puzzleId: string) => boolean
  isBookmarked: (puzzleId: string) => boolean
  isHintRevealed: (puzzleId: string) => boolean
  isSolutionRevealed: (puzzleId: string) => boolean
}

const initialState = {
  solvedPuzzles: {} as Record<string, SolveRecord>,
  bookmarkedPuzzles: [] as string[],
  revealedHints: {} as Record<string, boolean>,
  revealedSolutions: [] as string[],
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...initialState,

      markSolved: (puzzleId, hintsUsed, timeSpent) =>
        set((state) => ({
          solvedPuzzles: {
            ...state.solvedPuzzles,
            [puzzleId]: {
              puzzleId,
              solvedAt: new Date().toISOString(),
              timeSpentSeconds: timeSpent,
              hintsUsed,
            },
          },
        })),

      toggleBookmark: (puzzleId) =>
        set((state) => ({
          bookmarkedPuzzles: state.bookmarkedPuzzles.includes(puzzleId)
            ? state.bookmarkedPuzzles.filter((id) => id !== puzzleId)
            : [...state.bookmarkedPuzzles, puzzleId],
        })),

      revealHint: (puzzleId) =>
        set((state) => ({
          revealedHints: {
            ...state.revealedHints,
            [puzzleId]: true,
          },
        })),

      revealSolution: (puzzleId) =>
        set((state) => ({
          revealedSolutions: state.revealedSolutions.includes(puzzleId)
            ? state.revealedSolutions
            : [...state.revealedSolutions, puzzleId],
        })),

      resetProgress: () => set(initialState),

      importProgress: (data) =>
        set((state) => ({
          ...state,
          ...data,
        })),

      isSolved: (puzzleId) => puzzleId in get().solvedPuzzles,
      isBookmarked: (puzzleId) => get().bookmarkedPuzzles.includes(puzzleId),
      isHintRevealed: (puzzleId) => !!get().revealedHints[puzzleId],
      isSolutionRevealed: (puzzleId) => get().revealedSolutions.includes(puzzleId),
    }),
    {
      name: 'puzzle-vault-progress',
      version: 1,
    }
  )
)
