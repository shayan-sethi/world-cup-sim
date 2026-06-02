import { create } from 'zustand'
import type { Fixture, MatchReport, TeamId, TournamentData } from '../types/tournament'

export type DataLoadStep =
  | 'teams'
  | 'fixtures'
  | 'squads'
  | 'weather'
  | 'history'

export type StepStatus = 'idle' | 'loading' | 'done' | 'warning' | 'error'

export interface LoadProgressUpdate {
  step: DataLoadStep
  status: StepStatus
  message?: string
}

export interface SimulatedMatch {
  fixtureId: string
  home: TeamId
  away: TeamId
  report: MatchReport
  playedAtISO: string
}

export interface TournamentState {
  // bootstrap
  data: TournamentData | null
  dataLoad: {
    status: 'idle' | 'loading' | 'ready' | 'error'
    error?: string
    progress: Record<DataLoadStep, LoadProgressUpdate>
    warnings: string[]
  }

  // user/session
  userTeamId: TeamId | null
  seed: number

  // match-by-match simulation state
  simulated: SimulatedMatch[]

  // actions
  setUserTeamId: (id: TeamId | null) => void
  setSeed: (seed: number) => void
  setDataLoading: () => void
  applyProgress: (u: LoadProgressUpdate) => void
  setDataReady: (data: TournamentData, warnings: string[]) => void
  setDataError: (message: string) => void
  resetRun: (nextSeed?: number) => void
  addSimulatedMatch: (m: SimulatedMatch) => void
  getFixtureById: (id: string) => Fixture | undefined
}

function defaultProgress(): Record<DataLoadStep, LoadProgressUpdate> {
  return {
    teams: { step: 'teams', status: 'idle' },
    fixtures: { step: 'fixtures', status: 'idle' },
    squads: { step: 'squads', status: 'idle' },
    weather: { step: 'weather', status: 'idle' },
    history: { step: 'history', status: 'idle' },
  }
}

export const useTournamentStore = create<TournamentState>((set, get) => ({
  data: null,
  dataLoad: {
    status: 'idle',
    progress: defaultProgress(),
    warnings: [],
  },

  userTeamId: null,
  seed: Math.floor(Math.random() * 1_000_000_000),
  simulated: [],

  setUserTeamId: (id) => set({ userTeamId: id }),
  setSeed: (seed) => set({ seed }),

  setDataLoading: () =>
    set({
      dataLoad: {
        status: 'loading',
        progress: defaultProgress(),
        warnings: [],
      },
    }),

  applyProgress: (u) =>
    set((s) => ({
      dataLoad: {
        ...s.dataLoad,
        progress: { ...s.dataLoad.progress, [u.step]: u },
      },
    })),

  setDataReady: (data, warnings) =>
    set({
      data,
      dataLoad: {
        status: 'ready',
        progress: get().dataLoad.progress,
        warnings,
      },
    }),

  setDataError: (message) =>
    set({
      dataLoad: {
        status: 'error',
        error: message,
        progress: get().dataLoad.progress,
        warnings: get().dataLoad.warnings,
      },
    }),

  resetRun: (nextSeed) =>
    set((s) => ({
      seed: nextSeed ?? Math.floor(Math.random() * 1_000_000_000),
      simulated: [],
      // keep data + chosen team; user can pick again on Home
      userTeamId: s.userTeamId,
    })),

  addSimulatedMatch: (m) => set((s) => ({ simulated: [...s.simulated, m] })),

  getFixtureById: (id) => get().data?.fixtures.find((f) => f.id === id),
}))

