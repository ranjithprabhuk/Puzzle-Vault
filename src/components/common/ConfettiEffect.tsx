import { useCallback } from 'react'
import confetti from 'canvas-confetti'

export function useConfetti() {
  const fire = useCallback(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#3B82F6'],
    })
  }, [])

  return fire
}
