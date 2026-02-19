import { useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck,
  Lightbulb, Eye, CheckCircle2, Clock, ChevronLeft,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { PageTransition } from '@/components/layout/PageTransition'
import { DifficultyBadge } from '@/components/common/DifficultyBadge'
import { useConfetti } from '@/components/common/ConfettiEffect'
import { usePuzzle, usePuzzles, useCategory } from '@/hooks/usePuzzles'
import { useTimer } from '@/hooks/useTimer'
import { useProgressStore } from '@/stores/progressStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { Difficulty } from '@/types/puzzle'

export function PuzzlePage() {
  const { puzzleId } = useParams<{ puzzleId: string }>()
  const navigate = useNavigate()
  const { puzzle, loading } = usePuzzle(puzzleId)
  const { puzzles } = usePuzzles()
  const { category } = useCategory(puzzle?.categoryId)
  const fireConfetti = useConfetti()
  const timer = useTimer()
  const timerEnabled = useSettingsStore((s) => s.timerEnabled)

  const {
    isSolved, isBookmarked, isHintRevealed, isSolutionRevealed,
    toggleBookmark, revealHint, revealSolution, markSolved,
  } = useProgressStore()

  const solved = puzzle ? isSolved(puzzle.id) : false
  const bookmarked = puzzle ? isBookmarked(puzzle.id) : false
  const hintRevealed = puzzle ? isHintRevealed(puzzle.id) : false
  const solutionRevealed = puzzle ? isSolutionRevealed(puzzle.id) : false

  // Find prev/next puzzles in same category
  const categoryPuzzles = puzzles.filter((p) => p.categoryId === puzzle?.categoryId)
  const currentIndex = categoryPuzzles.findIndex((p) => p.id === puzzleId)
  const prevPuzzle = currentIndex > 0 ? categoryPuzzles[currentIndex - 1] : null
  const nextPuzzle = currentIndex < categoryPuzzles.length - 1 ? categoryPuzzles[currentIndex + 1] : null

  // Start timer on mount if enabled
  useEffect(() => {
    if (timerEnabled && !solved) {
      timer.reset()
      timer.start()
    }
    return () => timer.pause()
  }, [puzzleId, timerEnabled]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSolve = useCallback(() => {
    if (!puzzle) return
    timer.pause()
    markSolved(puzzle.id, hintRevealed ? 1 : 0, timer.elapsed || undefined)
    fireConfetti()
  }, [puzzle, hintRevealed, timer, markSolved, fireConfetti])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft' && prevPuzzle) navigate(`/puzzle/${prevPuzzle.id}`)
      if (e.key === 'ArrowRight' && nextPuzzle) navigate(`/puzzle/${nextPuzzle.id}`)
      if (e.key === 'h' && puzzle && !hintRevealed) revealHint(puzzle.id)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [prevPuzzle, nextPuzzle, navigate, puzzle, hintRevealed, revealHint])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!puzzle) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <p className="text-muted-foreground">Puzzle not found</p>
          <Link to="/">
            <Button variant="link" className="mt-4">Back to Home</Button>
          </Link>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            to={category ? `/category/${category.id}` : '/'}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4" />
            {category?.name || 'Back'}
          </Link>
          <div className="flex items-center gap-2">
            {timerEnabled && !solved && (
              <Badge variant="outline" className="font-mono text-xs">
                <Clock className="w-3 h-3 mr-1" />
                {timer.formatted}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toggleBookmark(puzzle.id)}
            >
              {bookmarked ? (
                <BookmarkCheck className="w-5 h-5 text-primary" />
              ) : (
                <Bookmark className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Puzzle Header */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <DifficultyBadge difficulty={puzzle.difficulty as Difficulty} />
            {solved && (
              <Badge className="bg-success text-success-foreground border-0 text-xs">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Solved
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {puzzle.title}
          </h1>
        </div>

        {/* Puzzle Content */}
        <Card className="p-6 sm:p-8">
          <div className="font-puzzle text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
            {puzzle.content || 'Puzzle text not available. Check the book for the full problem statement.'}
          </div>
        </Card>

        {/* Hint Section */}
        <div className="space-y-3">
          {!hintRevealed ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Reveal Hint
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Reveal Hint?</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to see the hint? Take a moment to think about the puzzle first.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => revealHint(puzzle.id)}>
                    Show Hint
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ type: 'spring', duration: 0.5 }}
              >
                <Card className="p-5 border-warning/30 bg-warning/5">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-warning mb-1">Hint</p>
                      <p className="text-sm">{puzzle.hint}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Solution Section */}
        {puzzle.solution ? (
          <div className="space-y-3">
            {!solutionRevealed ? (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />
                    Reveal Solution
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reveal Solution?</DialogTitle>
                    <DialogDescription>
                      Once revealed, you can't un-see the solution. Are you sure you want to continue?
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => revealSolution(puzzle.id)}>
                      Show Solution
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ) : (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.6 }}
                >
                  <Card className="p-5 border-primary/20 bg-primary/5">
                    <div className="flex items-start gap-3">
                      <Eye className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-primary mb-2">Solution</p>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap">
                          {puzzle.solution}
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          From Chapter {puzzle.solutionChapter}: {puzzle.solutionChapterName}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        ) : (
          <Card className="p-4 border-dashed">
            <p className="text-sm text-muted-foreground text-center">
              Solution available in Chapter {puzzle.solutionChapter}: {puzzle.solutionChapterName}
            </p>
          </Card>
        )}

        {/* Mark as Solved */}
        {!solved && (
          <Button
            size="lg"
            className="w-full bg-success hover:bg-success/90 text-success-foreground"
            onClick={handleSolve}
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            Mark as Solved
          </Button>
        )}

        <Separator />

        {/* Navigation */}
        <div className="flex items-center justify-between">
          {prevPuzzle ? (
            <Link to={`/puzzle/${prevPuzzle.id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
            </Link>
          ) : (
            <div />
          )}
          <span className="text-xs text-muted-foreground">
            {currentIndex + 1} / {categoryPuzzles.length}
          </span>
          {nextPuzzle ? (
            <Link to={`/puzzle/${nextPuzzle.id}`}>
              <Button variant="ghost" size="sm">
                Next
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </div>
    </PageTransition>
  )
}
