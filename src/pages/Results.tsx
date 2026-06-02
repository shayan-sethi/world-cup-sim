import { Link } from 'react-router-dom'
import { useTournamentStore } from '../store/tournamentStore'
import { shallow } from 'zustand/shallow'

export function Results() {
  const simulated = useTournamentStore((s) => s.simulated)
  const resetRun = useTournamentStore((s) => s.resetRun)

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-2xl font-black tracking-tight">Results</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Tournament replay and journey view will appear here when knockout rounds are wired.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-ghost" onClick={() => resetRun()}>
              Simulate again (new seed)
            </button>
            <Link to="/tournament/groups" className="btn-primary">
              Back to tournament
            </Link>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="text-lg font-extrabold">Match history (this run)</div>
        <div className="mt-3 space-y-2">
          {simulated.length === 0 && (
            <div className="text-sm text-slate-600 dark:text-slate-300">
              No matches simulated yet.
            </div>
          )}
          {simulated.map((m) => (
            <div
              key={m.fixtureId}
              className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/40 px-3 py-2 text-sm dark:border-slate-700/60 dark:bg-slate-900/30"
            >
              <div className="font-semibold">
                {m.home} vs {m.away}
              </div>
              <div className="font-extrabold tabular-nums">
                {m.report.score[0]}–{m.report.score[1]}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

