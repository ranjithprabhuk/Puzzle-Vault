import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CalendarDays, Trophy, Target, Flame,
  ArrowRight, Sparkles,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { PageTransition } from '@/components/layout/PageTransition'
import { DifficultyBadge } from '@/components/common/DifficultyBadge'
import { usePuzzles, useCategories } from '@/hooks/usePuzzles'
import { useDailyPuzzle } from '@/hooks/useDailyPuzzle'
import { useProgressStore } from '@/stores/progressStore'
import { useDailyStore } from '@/stores/dailyStore'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants'
import { CategoryIcon } from '@/components/common/CategoryIcon'
import type { Difficulty } from '@/types/puzzle'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export function HomePage() {
  const { puzzles, loading } = usePuzzles()
  const { categories } = useCategories()
  const { puzzle: dailyPuzzle, dayIndex } = useDailyPuzzle(puzzles)
  const solvedPuzzles = useProgressStore((s) => s.solvedPuzzles)
  const { currentStreak, bestStreak } = useDailyStore()

  const totalSolved = Object.keys(solvedPuzzles).length
  const totalPuzzles = puzzles.length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading puzzles...</div>
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        {/* Daily Puzzle Hero */}
        {dailyPuzzle && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/daily">
              <Card className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20 hover:border-primary/40 transition-all group cursor-pointer">
                <div className="p-6 sm:p-8">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                          <CalendarDays className="w-3 h-3 mr-1" />
                          Day {dayIndex + 1}
                        </Badge>
                        <DifficultyBadge difficulty={dailyPuzzle.difficulty as Difficulty} />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        Daily Puzzle
                      </h2>
                      <p className="text-muted-foreground max-w-lg text-sm sm:text-base">
                        {dailyPuzzle.title}
                      </p>
                      <Button className="mt-2 group-hover:translate-x-1 transition-transform">
                        Start Today's Puzzle
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                    <div className="hidden sm:flex flex-col items-center gap-1 text-center">
                      {currentStreak > 0 && (
                        <div className="flex items-center gap-1 text-orange-500">
                          <Flame className="w-6 h-6" />
                          <span className="text-2xl font-bold">{currentStreak}</span>
                        </div>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {currentStreak > 0 ? 'day streak' : 'Start your streak!'}
                      </span>
                    </div>
                  </div>
                </div>
                <Sparkles className="absolute -right-4 -bottom-4 w-32 h-32 text-primary/5" />
              </Card>
            </Link>
          </motion.div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <Card className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalSolved}</p>
              <p className="text-xs text-muted-foreground">
                of {totalPuzzles} solved
              </p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{currentStreak}</p>
              <p className="text-xs text-muted-foreground">day streak</p>
            </div>
          </Card>
          <Card className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{bestStreak}</p>
              <p className="text-xs text-muted-foreground">best streak</p>
            </div>
          </Card>
        </div>

        {/* Category Grid */}
        <div>
          <h2 className="text-xl font-bold mb-4">Categories</h2>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {categories.map((cat) => {
              const catPuzzles = puzzles.filter((p) => p.categoryId === cat.id)
              const catSolved = catPuzzles.filter((p) => solvedPuzzles[p.id]).length
              const progress = catPuzzles.length > 0 ? (catSolved / catPuzzles.length) * 100 : 0
              const color = CATEGORY_COLORS[cat.id] || cat.color

              return (
                <motion.div key={cat.id} variants={item}>
                  <Link to={`/category/${cat.id}`}>
                    <Card className="p-5 hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer group border-transparent hover:border-border">
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                          style={{ backgroundColor: `${color}15` }}
                        >
                          <CategoryIcon
                            name={CATEGORY_ICONS[cat.id] || cat.icon}
                            style={{ color }}
                            className="w-5 h-5"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {catSolved}/{catPuzzles.length}
                        </span>
                      </div>
                      <h3 className="font-semibold mb-1">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                        {cat.description}
                      </p>
                      <Progress value={progress} className="h-1.5" />
                    </Card>
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
