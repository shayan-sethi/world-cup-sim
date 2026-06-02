import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { shallow } from 'zustand/shallow'
import { loadAllTournamentData } from '../../services/dataLoader'
import { useTournamentStore } from '../../store/tournamentStore'

const STEP_LABEL: Record<string, string> = {
  teams: 'Fetching teams & rankings…',
  fixtures: 'Getting fixtures & groups…',
  squads: 'Fetching squad market values…',
  weather: 'Fetching host weather…',
  history: 'Computing World Cup history…',
}

export function DataBootstrapper({ children }: { children: ReactNode }) {
  const data = useTournamentStore((s) => s.data)
  const dataLoad = useTournamentStore((s) => s.dataLoad)
  const setDataLoading = useTournamentStore((s) => s.setDataLoading)
  const applyProgress = useTournamentStore((s) => s.applyProgress)
  const setDataReady = useTournamentStore((s) => s.setDataReady)
  const setDataError = useTournamentStore((s) => s.setDataError)

  const [bootAttempted, setBootAttempted] = useState(false)

  const progressPct = useMemo(() => {
    const steps = Object.values(dataLoad.progress)
    const done = steps.filter((s) => s.status === 'done' || s.status === 'warning').length
    return Math.round((done / steps.length) * 100)
  }, [dataLoad.progress])

  useEffect(() => {
    if (data || bootAttempted) return
    setBootAttempted(true)

    ;(async () => {
      try {
        setDataLoading()
        const { data: loaded, warnings } = await loadAllTournamentData((u) => {
          applyProgress({
            ...u,
            message: u.message ?? STEP_LABEL[u.step] ?? u.step,
          })
        })
        setDataReady(loaded, warnings)
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to load tournament data'
        setDataError(msg)
      }
    })()
  }, [applyProgress, bootAttempted, data, setDataError, setDataLoading, setDataReady])

  if (dataLoad.status === 'error') {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card p-6 text-left">
          <div className="chip border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
            Critical data load failed
          </div>
          <div className="mt-3 text-lg font-extrabold">Unable to start tournament</div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {dataLoad.error ?? 'Unknown error'}
          </p>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Note: fixtures are non-negotiable (group draw + match order).
          </p>
        </div>
      </div>
    )
  }

  if (dataLoad.status !== 'ready') {
    const entries = Object.values(dataLoad.progress)
    const active =
      entries.find((s) => s.status === 'loading') ??
      entries.find((s) => s.status === 'idle') ??
      entries[0]

    return (
      <div className="mx-auto max-w-2xl">
        <div className="card p-6 text-left">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-extrabold tracking-tight">
                Loading World Cup 2026 data
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {active?.message ?? 'Starting…'}
              </div>
            </div>
            <div className="text-sm font-bold tabular-nums">{progressPct}%</div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--brand))] to-[rgb(var(--brand-2))] transition-[width] duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-4 space-y-2 text-xs">
            {entries.map((s) => (
              <div key={s.step} className="flex items-center justify-between">
                <div className="text-slate-600 dark:text-slate-300">
                  {STEP_LABEL[s.step] ?? s.step}
                </div>
                <div className="font-semibold text-slate-500 dark:text-slate-400">
                  {s.status}
                </div>
              </div>
            ))}
          </div>

          {dataLoad.warnings.length > 0 && (
            <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-3 text-xs text-yellow-800 dark:border-yellow-900/40 dark:bg-yellow-950/30 dark:text-yellow-200">
              {dataLoad.warnings[0]}
            </div>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default DataBootstrapper

