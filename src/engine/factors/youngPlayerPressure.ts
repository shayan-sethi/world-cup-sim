import type { Stage, Team } from '../../types/tournament'

const STAGE_PRESSURE: Record<Stage, number> = {
  group: 1.0,
  r32: 1.3,
  r16: 1.45,
  qf: 1.6,
  sf: 2.0,
  third_place: 1.5,
  final: 2.5,
}

export function pressureScore(team: Team, stage: Stage): number {
  const stageMultiplier = STAGE_PRESSURE[stage] ?? 1.0
  const vulnerability = (team.youngPlayersCount / 11) * stageMultiplier
  const immunity = Math.max(0, Math.min(1, team.pressureHandling / 10))
  return Math.max(0.1, 1 - vulnerability * (1 - immunity))
}

