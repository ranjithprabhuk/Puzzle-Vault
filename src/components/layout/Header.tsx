import { Link, useLocation } from 'react-router-dom'
import { Brain, Search, Sun, Moon, Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSettingsStore } from '@/stores/settingsStore'

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/daily', label: 'Daily' },
  { path: '/stats', label: 'Stats' },
  { path: '/bookmarks', label: 'Bookmarks' },
  { path: '/settings', label: 'Settings' },
]

export function Header({ onSearchOpen }: { onSearchOpen: () => void }) {
  const location = useLocation()
  const { theme, setTheme } = useSettingsStore()

  const cycleTheme = () => {
    const next = theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark'
    setTheme(next)
  }

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center group-hover:scale-105 transition-transform">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight hidden sm:block">
            PuzzleVault
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path}>
              <Button
                variant={location.pathname === item.path ? 'secondary' : 'ghost'}
                size="sm"
              >
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onSearchOpen} className="relative">
            <Search className="w-4 h-4" />
            <kbd className="hidden sm:inline-flex absolute -bottom-1 -right-1 text-[10px] bg-muted text-muted-foreground px-1 rounded">
              /
            </kbd>
          </Button>
          <Button variant="ghost" size="icon" onClick={cycleTheme}>
            <ThemeIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
