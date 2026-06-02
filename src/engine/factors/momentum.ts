export function momentumScore(recentResultsDelta: number): number {
  // recentResultsDelta in [-1..1], where positive = confidence/momentum
  return 0.5 + Math.max(-0.15, Math.min(0.15, recentResultsDelta * 0.15))
}

