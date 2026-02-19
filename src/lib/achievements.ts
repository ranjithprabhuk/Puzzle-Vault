import type { Puzzle, Category } from '@/types/puzzle'
import type { SolveRecord } from '@/types/progress'

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  condition: (ctx: AchievementContext) => boolean
}

interface AchievementContext {
  solvedPuzzles: Record<string, SolveRecord>
  puzzles: Puzzle[]
  categories: Category[]
  currentStreak: number
  bestStreak: number
}

export const achievements: Achievement[] = [
  {
    id: 'first-solve',
    name: 'First Solve',
    description: 'Solve your first puzzle',
    icon: 'sparkles',
    condition: (ctx) => Object.keys(ctx.solvedPuzzles).length >= 1,
  },
  {
    id: 'ten-down',
    name: 'Getting Started',
    description: 'Solve 10 puzzles',
    icon: 'flame',
    condition: (ctx) => Object.keys(ctx.solvedPuzzles).length >= 10,
  },
  {
    id: 'fifty-strong',
    name: 'Fifty Strong',
    description: 'Solve 50 puzzles',
    icon: 'trophy',
    condition: (ctx) => Object.keys(ctx.solvedPuzzles).length >= 50,
  },
  {
    id: 'century',
    name: 'Century',
    description: 'Solve 100 puzzles',
    icon: 'crown',
    condition: (ctx) => Object.keys(ctx.solvedPuzzles).length >= 100,
  },
  {
    id: 'category-explorer',
    name: 'Category Explorer',
    description: 'Solve at least one puzzle in every category',
    icon: 'compass',
    condition: (ctx) => {
      const solvedCats = new Set(
        Object.keys(ctx.solvedPuzzles)
          .map((id) => ctx.puzzles.find((p) => p.id === id)?.categoryId)
          .filter(Boolean)
      )
      return ctx.categories.every((c) => solvedCats.has(c.id))
    },
  },
  {
    id: 'category-master',
    name: 'Category Master',
    description: 'Complete all puzzles in any category',
    icon: 'star',
    condition: (ctx) => {
      const solvedSet = new Set(Object.keys(ctx.solvedPuzzles))
      return ctx.categories.some((cat) => {
        const catPuzzles = ctx.puzzles.filter((p) => p.categoryId === cat.id)
        return catPuzzles.length > 0 && catPuzzles.every((p) => solvedSet.has(p.id))
      })
    },
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Achieve a 7-day streak',
    icon: 'zap',
    condition: (ctx) => ctx.bestStreak >= 7,
  },
  {
    id: 'month-master',
    name: 'Month Master',
    description: 'Achieve a 30-day streak',
    icon: 'award',
    condition: (ctx) => ctx.bestStreak >= 30,
  },
  {
    id: 'completionist',
    name: 'Completionist',
    description: 'Solve every single puzzle',
    icon: 'gem',
    condition: (ctx) =>
      ctx.puzzles.length > 0 &&
      Object.keys(ctx.solvedPuzzles).length >= ctx.puzzles.length,
  },
]

export function getUnlockedAchievements(ctx: AchievementContext): Achievement[] {
  return achievements.filter((a) => a.condition(ctx))
}
