import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bookmark, BookmarkX } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageTransition } from '@/components/layout/PageTransition'
import { DifficultyBadge } from '@/components/common/DifficultyBadge'
import { usePuzzles, useCategories } from '@/hooks/usePuzzles'
import { useProgressStore } from '@/stores/progressStore'
import type { Difficulty } from '@/types/puzzle'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
}
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
}

export function BookmarksPage() {
  const { puzzles } = usePuzzles()
  const { categories } = useCategories()
  const bookmarkedPuzzles = useProgressStore((s) => s.bookmarkedPuzzles)
  const solvedPuzzles = useProgressStore((s) => s.solvedPuzzles)
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark)

  const bookmarked = useMemo(
    () => puzzles.filter((p) => bookmarkedPuzzles.includes(p.id)),
    [puzzles, bookmarkedPuzzles]
  )

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center gap-3">
          <Bookmark className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Bookmarks</h1>
          <Badge variant="secondary">{bookmarked.length}</Badge>
        </div>

        {bookmarked.length === 0 ? (
          <div className="text-center py-20">
            <BookmarkX className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground">No bookmarked puzzles yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Bookmark puzzles to save them for later
            </p>
            <Link to="/">
              <Button variant="link" className="mt-4">Browse Puzzles</Button>
            </Link>
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
            {bookmarked.map((puzzle) => {
              const solved = !!solvedPuzzles[puzzle.id]
              const cat = categories.find((c) => c.id === puzzle.categoryId)
              return (
                <motion.div key={puzzle.id} variants={item}>
                  <Card className="p-4 flex items-center gap-4">
                    <Link to={`/puzzle/${puzzle.id}`} className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-medium text-sm truncate">{puzzle.title}</h3>
                        {solved && (
                          <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[10px]">
                            Solved
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {cat?.name || 'Unknown'}
                      </p>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <DifficultyBadge difficulty={puzzle.difficulty as Difficulty} />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => toggleBookmark(puzzle.id)}
                      >
                        <Bookmark className="w-4 h-4 text-primary fill-primary" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>
    </PageTransition>
  )
}
