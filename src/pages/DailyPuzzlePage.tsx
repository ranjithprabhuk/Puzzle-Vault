import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarDays, Flame, Trophy, Lightbulb,
  Eye, CheckCircle2, Clock, ChevronLeft,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { PageTransition } from '@/components/layout/PageTransition'
import { DifficultyBadge } from '@/components/common/DifficultyBadge'
import { useConfetti } from '@/components/common/ConfettiEffect'
import { usePuzzles } from '@/hooks/usePuzzles'
import { useDailyPuzzle } from '@/hooks/useDailyPuzzle'
import { useTimer } from '@/hooks/useTimer'
import { useProgressStore } from '@/stores/progressStore'
import { useDailyStore } from '@/stores/dailyStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { Difficulty } from '@/types/puzzle'

export function DailyPuzzlePage() {
  const { puzzles, loading } = usePuzzles()
  const { puzzle, dayIndex } = useDailyPuzzle(puzzles)
  const fireConfetti = useConfetti()
  const timer = useTimer()
  const timerEnabled = useSettingsStore((s) => s.timerEnabled)

  const {
    isSolved, isHintRevealed, isSolutionRevealed,
    revealHint, revealSolution, markSolved,
  } = useProgressStore()
  const { currentStreak, bestStreak, completeDailyPuzzle, solvedDays } = useDailyStore()

  const solved = puzzle ? isSolved(puzzle.id) : false
  const hintRevealed = puzzle ? isHintRevealed(puzzle.id) : false
  const solutionRevealed = puzzle ? isSolutionRevealed(puzzle.id) : false
  const todayCompleted = solvedDays.includes(dayIndex)

  const handleSolve = useCallback(() => {
    if (!puzzle) return
    timer.pause()
    markSolved(puzzle.id, hintRevealed ? 1 : 0, timer.elapsed || undefined)
    completeDailyPuzzle(dayIndex)
    fireConfetti()
  }, [puzzle, hintRevealed, timer, markSolved, completeDailyPuzzle, dayIndex, fireConfetti])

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
          <p className="text-muted-foreground">No daily puzzle available</p>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="w-4 h-4" /> Home
        </Link>

        {/* Daily Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <CalendarDays className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Day {dayIndex + 1}</h1>
              <p className="text-sm text-muted-foreground">Daily Puzzle</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="flex items-center gap-1 text-orange-500">
                <Flame className="w-5 h-5" />
                <span className="text-xl font-bold">{currentStreak}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">streak</p>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 text-yellow-500">
                <Trophy className="w-5 h-5" />
                <span className="text-xl font-bold">{bestStreak}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">best</p>
            </div>
          </div>
        </div>

        {todayCompleted && (
          <Card className="p-4 bg-success/10 border-success/20">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium text-sm">Today's puzzle completed!</span>
            </div>
          </Card>
        )}

        {/* Puzzle Header */}
        <div className="flex items-center gap-2">
          <DifficultyBadge difficulty={puzzle.difficulty as Difficulty} />
          {timerEnabled && !solved && (
            <Badge variant="outline" className="font-mono text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {timer.formatted}
            </Badge>
          )}
        </div>
        <h2 className="text-xl font-bold">{puzzle.title}</h2>

        {/* Puzzle Content */}
        <Card className="p-6 sm:p-8">
          <div className="font-puzzle text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
            {puzzle.content || 'Puzzle text not available. Check the book for the full problem statement.'}
          </div>
        </Card>

        {/* Hint */}
        {!hintRevealed ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Lightbulb className="w-4 h-4 mr-2" /> Reveal Hint
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reveal Hint?</DialogTitle>
                <DialogDescription>Think a bit more before looking at the hint.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => revealHint(puzzle.id)}>Show Hint</Button>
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

        {/* Solution */}
        {puzzle.solution ? (
          !solutionRevealed ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Eye className="w-4 h-4 mr-2" /> Reveal Solution
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Reveal Solution?</DialogTitle>
                  <DialogDescription>Once revealed, you can't un-see the solution.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => revealSolution(puzzle.id)}>Show Solution</Button>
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
                      <div className="text-sm leading-relaxed whitespace-pre-wrap">{puzzle.solution}</div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </AnimatePresence>
          )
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
      </div>
    </PageTransition>
  )
}
