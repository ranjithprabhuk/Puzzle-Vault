import { useEffect, useState, useCallback } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Header } from '@/components/layout/Header'
import { BottomNav } from '@/components/layout/BottomNav'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { SearchDialog } from '@/components/common/SearchDialog'
import { HomePage } from '@/pages/HomePage'
import { CategoryPage } from '@/pages/CategoryPage'
import { PuzzlePage } from '@/pages/PuzzlePage'
import { DailyPuzzlePage } from '@/pages/DailyPuzzlePage'
import { StatsPage } from '@/pages/StatsPage'
import { BookmarksPage } from '@/pages/BookmarksPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useSettingsStore } from '@/stores/settingsStore'
import { useDailyStore } from '@/stores/dailyStore'

function useTheme() {
  const theme = useSettingsStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      if (theme === 'dark' || (theme === 'system' && mq.matches)) {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    }

    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:categoryId" element={<CategoryPage />} />
        <Route path="/puzzle/:puzzleId" element={<PuzzlePage />} />
        <Route path="/daily" element={<DailyPuzzlePage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/bookmarks" element={<BookmarksPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AnimatePresence>
  )
}

function AppContent() {
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === '/' && !searchOpen) {
        const target = e.target as HTMLElement
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          e.preventDefault()
          setSearchOpen(true)
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [searchOpen])

  const handleSearchOpen = useCallback(() => setSearchOpen(true), [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header onSearchOpen={handleSearchOpen} />
      <main className="pb-20 lg:pb-6">
        <ScrollToTop />
        <AnimatedRoutes />
      </main>
      <BottomNav />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}

export default function App() {
  useTheme()

  useEffect(() => {
    useDailyStore.getState().checkAndUpdateStreak()
  }, [])

  return (
    <HashRouter>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </HashRouter>
  )
}
