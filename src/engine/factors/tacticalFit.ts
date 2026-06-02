import type { Team } from '../../types/tournament'

// Returns advantage (0.3–0.7). 0.5 = neutral.
const tacticalMatchupMatrix: Record<string, Record<string, number>> = {
  '4-3-3': { '4-4-2': 0.55, '5-3-2': 0.48, '4-2-3-1': 0.52, '3-4-3': 0.51 },
  '4-2-3-1': { '4-3-3': 0.48, '4-4-2': 0.53, '5-3-2': 0.54, '3-4-3': 0.49 },
  '4-4-2': { '4-3-3': 0.45, '4-2-3-1': 0.47, '5-3-2': 0.52, '3-4-3': 0.5 },
  '5-3-2': { '4-3-3': 0.52, '4-2-3-1': 0.46, '4-4-2': 0.48, '3-4-3': 0.55 },
  '3-4-3': { '4-3-3': 0.49, '4-2-3-1': 0.51, '4-4-2': 0.5, '5-3-2': 0.45 },
}

export function tacticalFitScore(teamA: Team, teamB: Team): number {
  const a = teamA.tacticalSystem || '4-3-3'
  const b = teamB.tacticalSystem || '4-3-3'
  const row = tacticalMatchupMatrix[a]
  const val = row?.[b]
  return typeof val === 'number' ? val : 0.5
}

