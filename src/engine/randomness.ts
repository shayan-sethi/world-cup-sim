import type { Stage } from '../types/tournament'

export type RNG = () => number

// mulberry32: fast, deterministic, good enough for sim randomness
export function createRNG(seed: number): RNG {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n))
}

export function injectNoise(winProb: number, rng: RNG, stage: Stage): number {
  const noiseMagnitude = stage === 'group' ? 0.12 : 0.09
  const noise = (rng() - 0.5) * 2 * noiseMagnitude
  return clamp(winProb + noise, 0.05, 0.95)
}

function poissonLike(lambda: number, rng: RNG): number {
  // Knuth Poisson sampler; safe for small lambdas (our use-case)
  const L = Math.exp(-lambda)
  let k = 0
  let p = 1
  do {
    k++
    p *= rng()
  } while (p > L && k < 20)
  return k - 1
}

export function simulateScore(winProb: number, rng: RNG): [number, number] {
  // Expected goals: typical WC mean ~2.4 total. Skew by winProb.
  const total = 2.35 + (rng() - 0.5) * 0.35
  const homeShare = clamp(0.5 + (winProb - 0.5) * 0.9, 0.15, 0.85)
  const homeLambda = total * homeShare
  const awayLambda = total * (1 - homeShare)

  const home = poissonLike(homeLambda, rng)
  const away = poissonLike(awayLambda, rng)
  return [home, away]
}

