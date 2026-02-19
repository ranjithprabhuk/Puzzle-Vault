import { useMemo } from 'react'
import type { Puzzle } from '@/types/puzzle'

const EPOCH = new Date('2025-01-01').getTime()

function seededShuffle<T>(array: T[], seed: number): T[] {
  const result = [...array]
  let s = seed
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function getDayIndex(date: Date = new Date()): number {
  return Math.floor((date.getTime() - EPOCH) / (1000 * 60 * 60 * 24))
}

export function useDailyPuzzle(puzzles: Puzzle[]) {
  return useMemo(() => {
    if (puzzles.length === 0) return { puzzle: null, dayIndex: 0 }

    const dayIndex = getDayIndex()
    const shuffledIds = seededShuffle(
      puzzles.map((p) => p.id),
      42
    )
    const todayId = shuffledIds[dayIndex % shuffledIds.length]
    const puzzle = puzzles.find((p) => p.id === todayId) ?? null

    return { puzzle, dayIndex }
  }, [puzzles])
}

export function getDailyPuzzleForDay(puzzles: Puzzle[], dayIndex: number): Puzzle | null {
  if (puzzles.length === 0) return null
  const shuffledIds = seededShuffle(
    puzzles.map((p) => p.id),
    42
  )
  const id = shuffledIds[dayIndex % shuffledIds.length]
  return puzzles.find((p) => p.id === id) ?? null
}
