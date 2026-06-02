export function restFatigueScore(daysSinceLastMatch: number | null): number {
  if (daysSinceLastMatch == null) return 0.5
  if (daysSinceLastMatch < 4) return 0.42
  if (daysSinceLastMatch >= 6) return 0.53
  return 0.5
}

