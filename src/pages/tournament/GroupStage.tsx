import { useMemo, useState } from 'react'
import { shallow } from 'zustand/shallow'
import { simulateMatch } from '../../engine/simulationEngine'
import { useTournamentStore } from '../../store/tournamentStore'
import type { Fixture } from '../../types/tournament'

function groupKey(f: Fixture) {
  return `${f.group ?? ''}-${f.matchday ?? 0}-${f.kickoffISO}-${f.id}`
}

export function GroupStage() {
  const data = useTournamentStore((s) => s.data)
  const seed = useTournamentStore((s) => s.seed)
  const simulated = useTournamentStore((s) => s.simulated)
  const addSimulatedMatch = useTournamentStore((s) => s.addSimulatedMatch)
  const userTeamId = useTournamentStore((s) => s.userTeamId)

  const [busy, setBusy] = useState(false)

  const nextFixture = useMemo(() => {
    if (!data) return null
    const played = new Set(simulated.map((m) => m.fixtureId))
    return data.fixtures.find((f) => f.stage === 'group' && !played.has(f.id)) ?? null
  }, [data, simulated])

  const lastReport = simulated.length ? simulated[simulated.length - 1] : null

  if (!data) return null

  const groups = useMemo(() => {
    const by: Record<string, Fixture[]> = {}
    for (const f of data.fixtures.filter((x) => x.stage === 'group')) {
      const g = f.group ?? '?'
      by[g] ??= []
      by[g].push(f)
    }
    for (const g of Object.keys(by)) {
      by[g].sort((a, b) => groupKey(a).localeCompare(groupKey(b)))
    }
    return by
  }, [data.fixtures])

  const teamById = new Map(data.teams.map((t) => [t.id, t]))

  async function onSimNext() {
    if (!data || !nextFixture) return
    setBusy(true)
    try {
      const idx = simulated.length
      const { report, preMatch } = simulateMatch({
        data,
        fixture: nextFixture,
        seed,
        matchIndex: idx,
      })
      void preMatch
      addSimulatedMatch({
        fixtureId: nextFixture.id,
        home: nextFixture.home,
        away: nextFixture.away,
        report,
        playedAtISO: new Date().toISOString(),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-2xl font-black tracking-tight">Group Stage</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Simulate one match at a time. Your team is highlighted.
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={!nextFixture || busy}
          onClick={onSimNext}
        >
          {nextFixture ? 'Simulate Next Match' : 'Group stage complete'}
        </button>
      </div>

      {nextFixture && (
        <div className="card p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Next up</div>
          <div className="mt-1 text-lg font-extrabold">
            {teamById.get(nextFixture.home)?.name ?? nextFixture.home} vs{' '}
            {teamById.get(nextFixture.away)?.name ?? nextFixture.away}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Group {nextFixture.group} · Matchday {nextFixture.matchday}
          </div>
        </div>
      )}

      {lastReport && (
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Last result</div>
              <div className="mt-1 text-lg font-extrabold">
                {teamById.get(lastReport.home)?.name ?? lastReport.home}{' '}
                {lastReport.report.score[0]}–{lastReport.report.score[1]}{' '}
                {teamById.get(lastReport.away)?.name ?? lastReport.away}
              </div>
            </div>
            {lastReport.report.upset && (
              <div className="chip border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
                Upset
              </div>
            )}
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {lastReport.report.narrative}
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {Object.entries(groups).map(([g, fixtures]) => (
          <div key={g} className="card p-5">
            <div className="flex items-center justify-between">
              <div className="text-lg font-extrabold">Group {g}</div>
              {userTeamId && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Highlight: {userTeamId}
                </div>
              )}
            </div>
            <div className="mt-3 space-y-2">
              {fixtures.map((f) => {
                const played = simulated.find((m) => m.fixtureId === f.id)
                const homeName = teamById.get(f.home)?.name ?? f.home
                const awayName = teamById.get(f.away)?.name ?? f.away
                const highlight =
                  userTeamId && (f.home === userTeamId || f.away === userTeamId)
                return (
                  <div
                    key={f.id}
                    className={[
                      'flex items-center justify-between rounded-xl border px-3 py-2 text-sm',
                      'border-slate-200/70 bg-white/40 dark:border-slate-700/60 dark:bg-slate-900/30',
                      highlight ? 'ring-1 ring-[rgb(var(--brand))]' : '',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold">
                        {homeName} vs {awayName}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        MD {f.matchday} · {new Date(f.kickoffISO).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="ml-3 shrink-0 font-extrabold tabular-nums">
                      {played ? `${played.report.score[0]}–${played.report.score[1]}` : '—'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

