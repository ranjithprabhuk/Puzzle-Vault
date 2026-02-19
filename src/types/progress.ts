export interface SolveRecord {
  puzzleId: string
  solvedAt: string
  timeSpentSeconds?: number
  hintsUsed: number
}

export interface DailyState {
  currentStreak: number
  bestStreak: number
  lastCompletedDate: string | null
  solvedDays: number[]
}
