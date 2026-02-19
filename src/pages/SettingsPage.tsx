import { useRef } from 'react'
import { Settings, Sun, Moon, Monitor, Download, Upload, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { PageTransition } from '@/components/layout/PageTransition'
import { useSettingsStore } from '@/stores/settingsStore'
import { useProgressStore } from '@/stores/progressStore'
import { useDailyStore } from '@/stores/dailyStore'
import type { Theme } from '@/types/settings'

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export function SettingsPage() {
  const {
    theme, setTheme,
    soundEnabled, toggleSound,
    timerEnabled, toggleTimer,
    confirmBeforeReveal, toggleConfirmBeforeReveal,
  } = useSettingsStore()
  const resetProgress = useProgressStore((s) => s.resetProgress)
  const importProgress = useProgressStore((s) => s.importProgress)
  const solvedPuzzles = useProgressStore((s) => s.solvedPuzzles)
  const bookmarkedPuzzles = useProgressStore((s) => s.bookmarkedPuzzles)
  const dailyState = useDailyStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: { solvedPuzzles, bookmarkedPuzzles },
      daily: {
        currentStreak: dailyState.currentStreak,
        bestStreak: dailyState.bestStreak,
        lastCompletedDate: dailyState.lastCompletedDate,
        solvedDays: dailyState.solvedDays,
      },
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `puzzlevault-progress-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string)
        if (data.progress) {
          importProgress(data.progress)
        }
      } catch {
        alert('Invalid file format')
      }
    }
    reader.readAsText(file)
  }

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>

        {/* Theme */}
        <Card className="p-5">
          <h2 className="font-semibold mb-3">Theme</h2>
          <div className="flex gap-2">
            {themeOptions.map((opt) => (
              <Button
                key={opt.value}
                variant={theme === opt.value ? 'default' : 'outline'}
                onClick={() => setTheme(opt.value)}
                className="flex-1"
              >
                <opt.icon className="w-4 h-4 mr-2" />
                {opt.label}
              </Button>
            ))}
          </div>
        </Card>

        {/* Toggles */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Timer</p>
              <p className="text-xs text-muted-foreground">Show a timer on puzzle pages</p>
            </div>
            <Switch checked={timerEnabled} onCheckedChange={toggleTimer} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Confirm Before Reveal</p>
              <p className="text-xs text-muted-foreground">Ask before showing hints/solutions</p>
            </div>
            <Switch checked={confirmBeforeReveal} onCheckedChange={toggleConfirmBeforeReveal} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Sound Effects</p>
              <p className="text-xs text-muted-foreground">Play sounds on interactions</p>
            </div>
            <Switch checked={soundEnabled} onCheckedChange={toggleSound} />
          </div>
        </Card>

        {/* Data */}
        <Card className="p-5 space-y-4">
          <h2 className="font-semibold">Data</h2>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export Progress
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Import Progress
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
          <Separator />
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Reset All Progress
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset Progress?</DialogTitle>
                <DialogDescription>
                  This will permanently delete all your progress, bookmarks, and streak data.
                  This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="destructive" onClick={resetProgress}>
                  Yes, Reset Everything
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Card>
      </div>
    </PageTransition>
  )
}
