import type { Team } from '../../types/tournament'
import { normalize, weightedAvg } from '../math'

export function wcHistoryScore(team: Team): number {
  const win = normalize(team.wcWinRate, 0.2, 0.8)
  const titles = normalize(team.wcTitles, 0, 6)
  const apps = normalize(team.wcAppearances, 0, 25)
  return weightedAvg([win, titles, apps], [0.55, 0.3, 0.15])
}

