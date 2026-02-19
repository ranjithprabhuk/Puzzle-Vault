export type Theme = 'light' | 'dark' | 'system'

export interface Settings {
  theme: Theme
  soundEnabled: boolean
  timerEnabled: boolean
  confirmBeforeReveal: boolean
}
