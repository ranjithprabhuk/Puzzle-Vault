import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, BookmarkCheck, Filter } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PageTransition } from '@/components/layout/PageTransition'
import { DifficultyBadge } from '@/components/common/DifficultyBadge'
import { CategoryIcon } from '@/components/common/CategoryIcon'
import { useCategoryPuzzles, useCategory } from '@/hooks/usePuzzles'
import { useProgressStore } from '@/stores/progressStore'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants'
import type { Difficulty } from '@/types/puzzle'

type StatusFilter = 'all' | 'unsolved' | 'solved' | 'bookmarked'
type SortMode = 'default' | 'difficulty' | 'random'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
}
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

export function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const { category } = useCategory(categoryId)
  const { puzzles, loading } = useCategoryPuzzles(categoryId)
  const solvedPuzzles = useProgressStore((s) => s.solvedPuzzles)
  const bookmarkedPuzzles = useProgressStore((s) => s.bookmarkedPuzzles)

  const [difficultyFilter, setDifficultyFilter] = useState<number | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>('default')

  const filtered = useMemo(() => {
    let result = [...puzzles]
    if (difficultyFilter) {
      result = result.filter((p) => p.difficulty === difficultyFilter)
    }
    if (statusFilter === 'solved') {
      result = result.filter((p) => solvedPuzzles[p.id])
    } else if (statusFilter === 'unsolved') {
      result = result.filter((p) => !solvedPuzzles[p.id])
    } else if (statusFilter === 'bookmarked') {
      result = result.filter((p) => bookmarkedPuzzles.includes(p.id))
    }
    if (sortMode === 'difficulty') {
      result.sort((a, b) => a.difficulty - b.difficulty)
    } else if (sortMode === 'random') {
      result.sort(() => Math.random() - 0.5)
    }
    return result
  }, [puzzles, difficultyFilter, statusFilter, sortMode, solvedPuzzles, bookmarkedPuzzles])

  const solvedCount = puzzles.filter((p) => solvedPuzzles[p.id]).length
  const progress = puzzles.length > 0 ? (solvedCount / puzzles.length) * 100 : 0
  const color = category ? CATEGORY_COLORS[category.id] || category.color : '#6366F1'

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!category) {
    return (
      <PageTransition>
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground">Category not found</p>
          <Link to="/">
            <Button variant="link" className="mt-4">Back to Home</Button>
          </Link>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div>
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex items-center gap-4 mb-2">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: `${color}15` }}
            >
              <CategoryIcon
                name={CATEGORY_ICONS[category.id] || category.icon}
                style={{ color }}
                className="w-7 h-7"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{category.name}</h1>
              <p className="text-sm text-muted-foreground">{category.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <Progress value={progress} className="h-2 flex-1" />
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {solvedCount}/{puzzles.length}
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((d) => (
              <Button
                key={d}
                size="sm"
                variant={difficultyFilter === d ? 'default' : 'outline'}
                onClick={() => setDifficultyFilter(difficultyFilter === d ? null : d)}
                className="h-7 text-xs px-2"
              >
                {d}
              </Button>
            ))}
          </div>
          <div className="flex gap-1">
            {(['all', 'unsolved', 'solved', 'bookmarked'] as StatusFilter[]).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? 'secondary' : 'ghost'}
                onClick={() => setStatusFilter(s)}
                className="h-7 text-xs capitalize"
              >
                {s}
              </Button>
            ))}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setSortMode((m) =>
                m === 'default' ? 'difficulty' : m === 'difficulty' ? 'random' : 'default'
              )
            }
            className="h-7 text-xs"
          >
            <Filter className="w-3 h-3 mr-1" />
            {sortMode === 'default' ? 'Default' : sortMode === 'difficulty' ? 'By Difficulty' : 'Random'}
          </Button>
        </div>

        {/* Puzzle List */}
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
          {filtered.map((puzzle) => {
            const solved = !!solvedPuzzles[puzzle.id]
            const bookmarked = bookmarkedPuzzles.includes(puzzle.id)
            return (
              <motion.div key={puzzle.id} variants={item}>
                <Link to={`/puzzle/${puzzle.id}`}>
                  <Card
                    className={`p-4 flex items-center gap-4 hover:bg-muted/50 transition-all cursor-pointer ${
                      solved ? 'border-success/20 bg-success/5' : ''
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-medium text-sm truncate">{puzzle.title}</h3>
                        {solved && (
                          <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[10px]">
                            Solved
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {puzzle.content.slice(0, 100)}...
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <DifficultyBadge difficulty={puzzle.difficulty as Difficulty} />
                      {bookmarked && (
                        <BookmarkCheck className="w-4 h-4 text-primary" />
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            )
          })}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              No puzzles match your filters
            </p>
          )}
        </motion.div>
      </div>
    </PageTransition>
  )
}
