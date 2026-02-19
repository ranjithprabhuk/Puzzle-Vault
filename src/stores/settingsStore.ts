import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Theme } from '@/types/settings'

interface SettingsState {
  theme: Theme
  soundEnabled: boolean
  timerEnabled: boolean
  confirmBeforeReveal: boolean

  setTheme: (theme: Theme) => void
  toggleSound: () => void
  toggleTimer: () => void
  toggleConfirmBeforeReveal: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      soundEnabled: false,
      timerEnabled: false,
      confirmBeforeReveal: true,

      setTheme: (theme) => set({ theme }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleTimer: () => set((s) => ({ timerEnabled: !s.timerEnabled })),
      toggleConfirmBeforeReveal: () => set((s) => ({ confirmBeforeReveal: !s.confirmBeforeReveal })),
    }),
    {
      name: 'puzzle-vault-settings',
      version: 1,
    }
  )
)
