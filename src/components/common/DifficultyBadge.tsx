import { Badge } from '@/components/ui/badge'
import { DIFFICULTY_COLORS, DIFFICULTY_LABELS } from '@/lib/constants'
import type { Difficulty } from '@/types/puzzle'

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Badge
      variant="outline"
      style={{
        borderColor: DIFFICULTY_COLORS[difficulty],
        color: DIFFICULTY_COLORS[difficulty],
      }}
      className="text-[10px] font-semibold"
    >
      {DIFFICULTY_LABELS[difficulty]}
    </Badge>
  )
}
