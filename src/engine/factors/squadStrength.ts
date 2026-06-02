import type { Team } from '../../types/tournament'
import { normalize, weightedAvg } from '../math'

export function squadStrengthScore(team: Team): number {
  const rankScore = normalize(1 / Math.max(1, team.fifaRanking), 1 / 1, 1 / 200)
  const valueScore = normalize(team.marketValue_M_EUR, 0, 2000)
  const starScore = normalize(team.starPlayersCount, 0, 10)
  return weightedAvg([rankScore, valueScore, starScore], [0.4, 0.35, 0.25])
}

