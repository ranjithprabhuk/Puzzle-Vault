import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { usePuzzles } from '@/hooks/usePuzzles'
import { useSearch } from '@/hooks/useSearch'
import { DIFFICULTY_COLORS, DIFFICULTY_LABELS } from '@/lib/constants'
import type { Difficulty } from '@/types/puzzle'

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const { puzzles } = usePuzzles()
  const { query, setQuery, results } = useSearch(puzzles)
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    setSelectedIndex(0)
  }, [results])

  useEffect(() => {
    if (!open) setQuery('')
  }, [open, setQuery])

  const handleSelect = useCallback(
    (puzzleId: string) => {
      navigate(`/puzzle/${puzzleId}`)
      onOpenChange(false)
    },
    [navigate, onOpenChange]
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex].id)
    }
  }

  const shown = results.slice(0, 12)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
        <DialogTitle className="sr-only">Search puzzles</DialogTitle>
        <div className="flex items-center border-b px-4">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search puzzles..."
            className="flex-1 py-3 px-3 bg-transparent outline-none text-sm"
            autoFocus
          />
        </div>
        {query.trim() && (
          <div className="max-h-80 overflow-y-auto p-2">
            {shown.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                No puzzles found
              </p>
            ) : (
              shown.map((puzzle, i) => (
                <button
                  key={puzzle.id}
                  onClick={() => handleSelect(puzzle.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                    i === selectedIndex
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{puzzle.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {puzzle.content.slice(0, 80)}...
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    style={{
                      borderColor: DIFFICULTY_COLORS[puzzle.difficulty],
                      color: DIFFICULTY_COLORS[puzzle.difficulty],
                    }}
                    className="shrink-0 text-[10px]"
                  >
                    {DIFFICULTY_LABELS[puzzle.difficulty as Difficulty]}
                  </Badge>
                </button>
              ))
            )}
            {results.length > 12 && (
              <p className="text-xs text-muted-foreground text-center py-2">
                +{results.length - 12} more results
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
