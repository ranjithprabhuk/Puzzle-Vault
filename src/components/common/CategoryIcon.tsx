import {
  Brain, Dice5, Hash, Shapes, Binary, Swords,
  Sigma, Lightbulb, Network, Infinity,
  HelpCircle, Sparkles, Flame, Trophy,
  Crown, Compass, Star, Zap, Award, Gem,
  Triangle, Gamepad2, FunctionSquare, Dice1,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  brain: Brain,
  'dice-5': Dice5,
  dice: Dice1,
  hash: Hash,
  shapes: Shapes,
  triangle: Triangle,
  binary: Binary,
  swords: Swords,
  gamepad: Gamepad2,
  function: FunctionSquare,
  sigma: Sigma,
  lightbulb: Lightbulb,
  network: Network,
  infinity: Infinity,
  sparkles: Sparkles,
  flame: Flame,
  trophy: Trophy,
  crown: Crown,
  compass: Compass,
  star: Star,
  zap: Zap,
  award: Award,
  gem: Gem,
}

export function CategoryIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const Icon = iconMap[name] || HelpCircle
  return <Icon {...props} />
}
