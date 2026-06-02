import { Link } from 'react-router-dom'
import { TeamPicker } from '../components/TeamPicker/TeamPicker'
import { useTournamentStore } from '../store/tournamentStore'
import { shallow } from 'zustand/shallow'

export function Home() {
  const data = useTournamentStore((s) => s.data)
  const userTeamId = useTournamentStore((s) => s.userTeamId)
  const setUserTeamId = useTournamentStore((s) => s.setUserTeamId)
  const resetRun = useTournamentStore((s) => s.resetRun)

  if (!data) return null

  const team = data.teams.find((t) => t.id === userTeamId) ?? null

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="text-sm font-extrabold tracking-tight text-slate-600 dark:text-slate-300">
          FIFA World Cup 2026 Simulation
        </div>
        <div className="mt-2 text-3xl font-black tracking-tight">
          Pick any team, simulate the whole tournament.
        </div>
        <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Each click simulates <span className="font-semibold">one match</span> using a
          weighted model + seeded randomness, so every run feels different but stays
          reproducible.
        </p>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-lg font-extrabold">Pick Your Team</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Your team will be highlighted and tracked across the tournament.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-ghost" onClick={() => resetRun()}>
              New seed
            </button>
            <Link
              to="/tournament/groups"
              className={[
                'btn-primary',
                !userTeamId ? 'pointer-events-none opacity-60' : '',
              ].join(' ')}
            >
              Start Simulation
            </Link>
          </div>
        </div>

        {team && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="card p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Selected</div>
              <div className="mt-1 text-sm font-extrabold">{team.name}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {team.id} · {team.confederation}
              </div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Strength</div>
              <div className="mt-1 text-sm font-extrabold">Rank {team.fifaRanking}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Value €{Math.round(team.marketValue_M_EUR)}M · Stars {team.starPlayersCount}
              </div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Context</div>
              <div className="mt-1 text-sm font-extrabold">Form {team.recentForm.toFixed(1)}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Climate {team.climateOrigin} · Depth {team.squadDepth.toFixed(1)}
              </div>
            </div>
          </div>
        )}

        <div className="mt-5">
          <TeamPicker
            teams={data.teams}
            selectedId={userTeamId}
            onSelect={(id) => setUserTeamId(id)}
          />
        </div>
      </div>
    </div>
  )
}

