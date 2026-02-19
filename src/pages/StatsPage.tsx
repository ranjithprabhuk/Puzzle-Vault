import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Target, Flame, Trophy, Sparkles,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { PageTransition } from '@/components/layout/PageTransition'
import { CategoryIcon } from '@/components/common/CategoryIcon'
import { usePuzzles, useCategories } from '@/hooks/usePuzzles'
import { useProgressStore } from '@/stores/progressStore'
import { useDailyStore } from '@/stores/dailyStore'
import { achievements, getUnlockedAchievements } from '@/lib/achievements'
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants'

export function StatsPage() {
  const { puzzles } = usePuzzles()
  const { categories } = useCategories()
  const solvedPuzzles = useProgressStore((s) => s.solvedPuzzles)
  const { currentStreak, bestStreak } = useDailyStore()

  const totalSolved = Object.keys(solvedPuzzles).length
  const totalPuzzles = puzzles.length
  const overallProgress = totalPuzzles > 0 ? (totalSolved / totalPuzzles) * 100 : 0

  const unlockedAchievements = useMemo(
    () =>
      getUnlockedAchievements({
        solvedPuzzles,
        puzzles,
        categories,
        currentStreak,
        bestStreak,
      }),
    [solvedPuzzles, puzzles, categories, currentStreak, bestStreak]
  )

  const categoryStats = useMemo(
    () =>
      categories.map((cat) => {
        const catPuzzles = puzzles.filter((p) => p.categoryId === cat.id)
        const catSolved = catPuzzles.filter((p) => solvedPuzzles[p.id]).length
        return {
          ...cat,
          total: catPuzzles.length,
          solved: catSolved,
          progress: catPuzzles.length > 0 ? (catSolved / catPuzzles.length) * 100 : 0,
        }
      }),
    [categories, puzzles, solvedPuzzles]
  )

  // Activity heatmap data (last 365 days)
  const activityData = useMemo(() => {
    const days: Record<string, number> = {}
    Object.values(solvedPuzzles).forEach((record) => {
      const date = record.solvedAt.split('T')[0]
      days[date] = (days[date] || 0) + 1
    })
    return days
  }, [solvedPuzzles])

  // Generate last 365 days for heatmap
  const heatmapDays = useMemo(() => {
    const result: { date: string; count: number }[] = []
    const today = new Date()
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      result.push({ date: dateStr, count: activityData[dateStr] || 0 })
    }
    return result
  }, [activityData])

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <h1 className="text-2xl font-bold">Your Progress</h1>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-4 text-center">
            <Target className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-3xl font-bold">{totalSolved}</p>
            <p className="text-xs text-muted-foreground">Solved</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold mx-auto mb-0">{totalPuzzles}</p>
            <p className="text-xs text-muted-foreground mt-2">Total Puzzles</p>
          </Card>
          <Card className="p-4 text-center">
            <Flame className="w-6 h-6 mx-auto mb-2 text-orange-500" />
            <p className="text-3xl font-bold">{currentStreak}</p>
            <p className="text-xs text-muted-foreground">Current Streak</p>
          </Card>
          <Card className="p-4 text-center">
            <Trophy className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
            <p className="text-3xl font-bold">{bestStreak}</p>
            <p className="text-xs text-muted-foreground">Best Streak</p>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card className="p-6">
          <h2 className="font-semibold mb-3">Overall Progress</h2>
          <div className="flex items-center gap-4">
            <Progress value={overallProgress} className="h-3 flex-1" />
            <span className="text-sm font-medium">{Math.round(overallProgress)}%</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {totalSolved} of {totalPuzzles} puzzles solved
          </p>
        </Card>

        {/* Category Breakdown */}
        <div>
          <h2 className="font-semibold mb-4">By Category</h2>
          <div className="space-y-3">
            {categoryStats.map((cat) => {
              const color = CATEGORY_COLORS[cat.id] || cat.color
              return (
                <Card key={cat.id} className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${color}15` }}
                    >
                      <CategoryIcon
                        name={CATEGORY_ICONS[cat.id] || cat.icon}
                        style={{ color }}
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{cat.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {cat.solved}/{cat.total}
                        </span>
                      </div>
                      <Progress value={cat.progress} className="h-1.5 mt-1" />
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Activity Heatmap */}
        <div>
          <h2 className="font-semibold mb-4">Activity</h2>
          <Card className="p-4 overflow-x-auto">
            <div className="flex gap-[3px] min-w-[720px]">
              {Array.from({ length: 53 }).map((_, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-[3px]">
                  {Array.from({ length: 7 }).map((_, dayOfWeek) => {
                    const idx = weekIndex * 7 + dayOfWeek
                    const day = heatmapDays[idx]
                    if (!day) return <div key={dayOfWeek} className="w-3 h-3" />
                    const intensity = day.count === 0 ? 0 : Math.min(day.count, 4)
                    const colors = [
                      'bg-muted',
                      'bg-primary/20',
                      'bg-primary/40',
                      'bg-primary/60',
                      'bg-primary/80',
                    ]
                    return (
                      <div
                        key={dayOfWeek}
                        className={`w-3 h-3 rounded-[2px] ${colors[intensity]}`}
                        title={`${day.date}: ${day.count} puzzle${day.count !== 1 ? 's' : ''}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Achievements */}
        <div>
          <h2 className="font-semibold mb-4">Achievements</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((achievement) => {
              const unlocked = unlockedAchievements.some((a) => a.id === achievement.id)
              return (
                <motion.div
                  key={achievement.id}
                  initial={false}
                  animate={unlocked ? { scale: [1, 1.05, 1] } : {}}
                >
                  <Card
                    className={`p-4 flex items-center gap-3 transition-all ${
                      unlocked
                        ? 'border-primary/30 bg-primary/5'
                        : 'opacity-50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        unlocked ? 'bg-primary/10' : 'bg-muted'
                      }`}
                    >
                      <CategoryIcon
                        name={achievement.icon}
                        className={`w-5 h-5 ${unlocked ? 'text-primary' : 'text-muted-foreground'}`}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{achievement.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {achievement.description}
                      </p>
                    </div>
                    {unlocked && (
                      <Sparkles className="w-4 h-4 text-primary ml-auto shrink-0" />
                    )}
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
