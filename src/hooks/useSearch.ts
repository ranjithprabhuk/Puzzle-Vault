import { useState, useMemo } from 'react'
import type { Puzzle } from '@/types/puzzle'

export function useSearch(puzzles: Puzzle[]) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase().trim()
    return puzzles.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    )
  }, [puzzles, query])

  return { query, setQuery, results }
}
