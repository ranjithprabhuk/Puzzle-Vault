import { useState, useEffect, useMemo } from 'react'
import type { Puzzle, Category } from '@/types/puzzle'

let puzzleCache: Puzzle[] | null = null
let categoryCache: Category[] | null = null

export function usePuzzles() {
  const [puzzles, setPuzzles] = useState<Puzzle[]>(puzzleCache ?? [])
  const [loading, setLoading] = useState(!puzzleCache)

  useEffect(() => {
    if (puzzleCache) return
    fetch(`${import.meta.env.BASE_URL}data/puzzles.json`)
      .then((res) => res.json())
      .then((data) => {
        const list = data.puzzles ?? data
        puzzleCache = list
        setPuzzles(list)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return { puzzles, loading }
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(categoryCache ?? [])
  const [loading, setLoading] = useState(!categoryCache)

  useEffect(() => {
    if (categoryCache) return
    fetch(`${import.meta.env.BASE_URL}data/categories.json`)
      .then((res) => res.json())
      .then((data) => {
        categoryCache = data
        setCategories(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return { categories, loading }
}

export function usePuzzle(puzzleId: string | undefined) {
  const { puzzles, loading } = usePuzzles()
  const puzzle = useMemo(
    () => puzzles.find((p) => p.id === puzzleId) ?? null,
    [puzzles, puzzleId]
  )
  return { puzzle, loading }
}

export function useCategoryPuzzles(categoryId: string | undefined) {
  const { puzzles, loading } = usePuzzles()
  const categoryPuzzles = useMemo(
    () => puzzles.filter((p) => p.categoryId === categoryId),
    [puzzles, categoryId]
  )
  return { puzzles: categoryPuzzles, loading }
}

export function useCategory(categoryId: string | undefined) {
  const { categories, loading } = useCategories()
  const category = useMemo(
    () => categories.find((c) => c.id === categoryId) ?? null,
    [categories, categoryId]
  )
  return { category, loading }
}
