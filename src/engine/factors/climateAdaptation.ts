import type { Stadium, Team } from '../../types/tournament'

function getTeamOriginTemp(team: Team): number {
  switch (team.climateOrigin) {
    case 'tropical':
      return 29
    case 'arid':
      return 28
    case 'cold':
      return 12
    case 'temperate':
    default:
      return 20
  }
}

export function climateAdaptationScore(team: Team, venue: Stadium, tempC?: number): number {
  const venueTemp = typeof tempC === 'number' ? tempC : venue.avgTempJune_C
  const tempDelta = Math.abs(venueTemp - getTeamOriginTemp(team))
  const climateMismatch = team.climateOrigin !== venue.climate ? 1 : 0
  const tempPenalty = Math.min(tempDelta / 20, 0.3)
  const climatePenalty = climateMismatch * 0.1
  return Math.max(0.1, 1 - tempPenalty - climatePenalty)
}

