import type { Stage, Stadium, Team } from '../types/tournament'
import { sigmoid, weightedAvg } from './math'
import { climateAdaptationScore } from './factors/climateAdaptation'
import { restFatigueScore } from './factors/restFatigue'
import { squadStrengthScore } from './factors/squadStrength'
import { tacticalFitScore } from './factors/tacticalFit'
import { pressureScore } from './factors/youngPlayerPressure'
import { wcHistoryScore } from './factors/wcHistory'

export interface FactorBreakdown {
  squadStrength: number
  recentForm: number
  tactical: number
  wcHistory: number
  restFatigue: number
  climate: number
  pressure: number
  depth: number
}

export interface ScoreContext {
  stage: Stage
  venue?: Stadium
  venueTempC?: number
  daysSinceLastA?: number | null
  daysSinceLastB?: number | null
}

const WEIGHTS: Record<keyof FactorBreakdown, number> = {
  squadStrength: 0.25,
  recentForm: 0.18,
  tactical: 0.14,
  wcHistory: 0.12,
  restFatigue: 0.1,
  climate: 0.08,
  pressure: 0.07,
  depth: 0.06,
}

function teamComposite(team: Team, opp: Team, ctx: ScoreContext): { score: number; factors: FactorBreakdown } {
  const squad = squadStrengthScore(team)
  const form = Math.max(0, Math.min(1, team.recentForm / 10))
  const tactical = tacticalFitScore(team, opp)
  const hist = wcHistoryScore(team)
  const rest = restFatigueScore(ctx.stage === 'group' ? (ctx.daysSinceLastA ?? null) : (ctx.daysSinceLastA ?? null))
  const climate = ctx.venue ? climateAdaptationScore(team, ctx.venue, ctx.venueTempC) : 0.5
  const pressure = pressureScore(team, ctx.stage)
  const depth = Math.max(0, Math.min(1, team.squadDepth / 10))

  const factors: FactorBreakdown = {
    squadStrength: squad,
    recentForm: form,
    tactical,
    wcHistory: hist,
    restFatigue: rest,
    climate,
    pressure,
    depth,
  }

  const score = weightedAvg(
    Object.values(factors),
    Object.keys(factors).map((k) => WEIGHTS[k as keyof FactorBreakdown]),
  )
  return { score, factors }
}

export function winProbability(
  teamA: Team,
  teamB: Team,
  ctx: ScoreContext,
): { winProbA: number; breakdownA: FactorBreakdown; breakdownB: FactorBreakdown } {
  const a = teamComposite(teamA, teamB, ctx)
  const b = teamComposite(teamB, teamA, { ...ctx, daysSinceLastA: ctx.daysSinceLastB, daysSinceLastB: ctx.daysSinceLastA })

  // amplify small differences into a stable probability curve
  const delta = (a.score - b.score) * 5.25
  const winProbA = sigmoid(delta)
  return { winProbA, breakdownA: a.factors, breakdownB: b.factors }
}

