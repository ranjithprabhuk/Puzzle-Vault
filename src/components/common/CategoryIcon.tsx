import {
  Brain, Dice5, Hash, Shapes, Binary, Swords,
  Sigma, Lightbulb, Network, Infinity,
  HelpCircle, Sparkles, Flame, Trophy,
  Crown, Compass, Star, Zap, Award, Gem,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  brain: Brain,
  'dice-5': Dice5,
  hash: Hash,
  shapes: Shapes,
  binary: Binary,
  swords: Swords,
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
