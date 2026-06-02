export function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

export function normalize(v: number, min: number, max: number): number {
  if (max === min) return 0.5
  const t = (v - min) / (max - min)
  return Math.max(0, Math.min(1, t))
}

export function weightedAvg(values: number[], weights: number[]): number {
  const denom = weights.reduce((a, b) => a + b, 0) || 1
  const num = values.reduce((acc, v, i) => acc + v * (weights[i] ?? 0), 0)
  return num / denom
}

