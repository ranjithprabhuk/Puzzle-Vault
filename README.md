# PuzzleVault

A static web app featuring 307 mathematical puzzles from *Mathematical Puzzles* by Peter Winkler. Browse puzzles by category, reveal hints and solutions, track your progress, and tackle a new daily puzzle every day.

**Live:** [https://ranjithprabhuk.github.io/Puzzle-Vault/](https://ranjithprabhuk.github.io/Puzzle-Vault/)

## Features

- **307 Puzzles** across 10 categories with hints and full solutions
- **Daily Puzzle** with streak tracking
- **Progress Tracking** — mark puzzles as solved, bookmark favorites
- **Stats & Achievements** — activity heatmap, per-category progress, unlockable badges
- **Search** — find puzzles by title, content, or tags (Ctrl+K)
- **Dark/Light/System Theme** with no flash on load
- **Fully Static** — no backend, all data in JSON, progress in localStorage
- **Responsive** — mobile-first with bottom navigation

## Tech Stack

- **React 19** + TypeScript + Vite
- **TailwindCSS v4** + shadcn/ui
- **Zustand** for state management (persisted to localStorage)
- **Framer Motion** for animations
- **Recharts** for stats visualizations
- **HashRouter** for GitHub Pages compatibility

## Categories

| Category | Puzzles | Icon |
|---|---|---|
| Logic & Deduction | 42 | Brain |
| Probability & Chance | 52 | Dice |
| Counting & Combinatorics | 18 | Hash |
| Geometry & Space | 22 | Triangle |
| Number Theory | 32 | Function |
| Strategy & Games | 42 | Gamepad |
| Algebra & Patterns | 27 | Sigma |
| Tricks & Insights | 34 | Lightbulb |
| Graphs & Networks | 16 | Network |
| Infinity & Limits | 22 | Infinity |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173/Puzzle-Vault/](http://localhost:5173/Puzzle-Vault/)

## Build

```bash
npm run build
```

Output goes to `dist/`.

## PDF Extraction

The puzzles were extracted from the source PDF using a custom pipeline:

```bash
npx tsx scripts/extract-puzzles.ts
```

This parses the PDF text, extracts puzzle bodies (pages 8-69), hints (pages 70-82), and solutions (pages 84-418), then assembles them into `public/data/puzzles.json` and `public/data/categories.json`.

Intermediate results are cached in `data/.cache/` for fast re-runs.

## Deployment

Pushes to `main` auto-deploy to GitHub Pages via the workflow in `.github/workflows/deploy.yml`.

## Project Structure

```
src/
  components/
    common/      # CategoryIcon, DifficultyBadge, ConfettiEffect, SearchDialog
    layout/      # Header, BottomNav, PageTransition, ScrollToTop
    ui/          # shadcn/ui components
  hooks/         # usePuzzles, useDailyPuzzle, useTimer, useSearch
  lib/           # achievements, constants
  pages/         # HomePage, CategoryPage, PuzzlePage, DailyPuzzlePage,
                 # StatsPage, BookmarksPage, SettingsPage
  stores/        # progressStore, dailyStore, settingsStore
  types/         # puzzle, progress, settings
public/
  data/          # puzzles.json, categories.json
scripts/
  extract-puzzles.ts  # PDF extraction pipeline
```
