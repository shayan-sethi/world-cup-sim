import type { Fixture, MatchReport, Stage, Team, TournamentData } from '../types/tournament'
import { createRNG, injectNoise, simulateScore } from './randomness'
import { winProbability } from './scorer'

export interface SimulateMatchInput {
  data: TournamentData
  fixture: Fixture
  seed: number
  matchIndex: number
}

function stageFromFixture(f: Fixture): Stage {
  return f.stage ?? 'group'
}

function capScoreline(stage: Stage, score: [number, number]): [number, number] {
  const [a, b] = score
  const diff = Math.abs(a - b)
  const maxDiff = stage === 'group' ? 5 : 4
  if (diff <= maxDiff) return score
  if (a > b) return [b + maxDiff, b]
  return [a, a + maxDiff]
}

function upsetFlag(preProbA: number, score: [number, number]): boolean {
  const winnerA = score[0] > score[1]
  const winnerProb = winnerA ? preProbA : 1 - preProbA
  return winnerProb < 0.25
}

function buildNarrative(teamA: Team, teamB: Team, score: [number, number], topFactors: string[], wentToET: boolean, wentToPens: boolean): string {
  const [ga, gb] = score
  const winner = ga === gb ? 'No one' : ga > gb ? teamA.name : teamB.name
  const extra = wentToPens ? ' after penalties' : wentToET ? ' after extra time' : ''
  const f = topFactors.slice(0, 2).join(' and ')
  return `${winner} edged it ${ga}-${gb}${extra}. The game swung on ${f || 'fine margins'}. Both sides created chances, but the decisive moments came in the second half.`
}

export function simulateMatch(input: SimulateMatchInput): { report: MatchReport; preMatch: { a: number; b: number } } {
  const { data, fixture, seed, matchIndex } = input
  const rngSeed = (seed ^ (matchIndex + 1) * 2654435761) >>> 0
  const rng = createRNG(rngSeed)

  const teamA = data.teams.find((t) => t.id === fixture.home)
  const teamB = data.teams.find((t) => t.id === fixture.away)
  if (!teamA || !teamB) throw new Error('Fixture teams not found')

  const stage = stageFromFixture(fixture)
  const { winProbA } = winProbability(teamA, teamB, { stage })
  const noisy = injectNoise(winProbA, rng, stage)

  let score = capScoreline(stage, simulateScore(noisy, rng))
  let wentToET = false
  let wentToPenalties = false

  if (stage !== 'group' && score[0] === score[1]) {
    wentToET = true
    const etScore = simulateScore(noisy, rng)
    score = capScoreline(stage, [score[0] + Math.min(1, etScore[0]), score[1] + Math.min(1, etScore[1])])
    if (score[0] === score[1]) {
      wentToPenalties = true
      // simple penalty sim: 5 each + sudden death, influenced by pressureHandling
      const pA = 0.74 + (teamA.pressureHandling - 5) * 0.02
      const pB = 0.74 + (teamB.pressureHandling - 5) * 0.02
      let aPens = 0
      let bPens = 0
      for (let i = 0; i < 5; i++) {
        if (rng() < pA) aPens++
        if (rng() < pB) bPens++
      }
      let sudden = 0
      while (aPens === bPens && sudden < 10) {
        if (rng() < pA) aPens++
        if (rng() < pB) bPens++
        sudden++
      }
      if (aPens > bPens) score = [score[0] + 1, score[1]]
      else score = [score[0], score[1] + 1]
    }
  }

  const upset = upsetFlag(winProbA, score)
  const topFactors = [
    `${teamA.name} squad strength`,
    `${teamB.name} recent form`,
    'tactical matchup',
  ]

  const narrative = buildNarrative(teamA, teamB, score, topFactors, wentToET, wentToPenalties)

  return {
    preMatch: { a: winProbA, b: 1 - winProbA },
    report: {
      score,
      wentToET,
      wentToPenalties,
      topFactors,
      upset,
      narrative,
    },
  }
}

