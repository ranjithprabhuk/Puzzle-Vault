export type PuzzleType =
  | 'numerical'
  | 'proof'
  | 'construction'
  | 'explanation'
  | 'yes-no'
  | 'open-ended'

export type Difficulty = 1 | 2 | 3 | 4 | 5

export interface Puzzle {
  id: string
  categoryId: string
  title: string
  difficulty: Difficulty
  content: string
  hint: string
  solution: string
  solutionChapter: number
  solutionChapterName: string
  puzzleType: PuzzleType
  tags: string[]
  pageNumber: number
}

export interface Category {
  id: string
  name: string
  description: string
  icon: string
  color: string
}

export interface PuzzleData {
  puzzles: Puzzle[]
}
