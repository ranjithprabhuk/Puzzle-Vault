import { Link, useLocation } from 'react-router-dom'
import { Home, CalendarDays, BarChart3, Bookmark, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/daily', icon: CalendarDays, label: 'Daily' },
  { path: '/stats', icon: BarChart3, label: 'Stats' },
  { path: '/bookmarks', icon: Bookmark, label: 'Saved' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 backdrop-blur-xl bg-background/90">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        {items.map((item) => {
          const active = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors',
                active
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <item.icon className={cn('w-5 h-5', active && 'scale-110')} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
