import type { Team, TeamId } from '../../types/tournament'

export function TeamPicker({
  teams,
  selectedId,
  onSelect,
}: {
  teams: Team[]
  selectedId: TeamId | null
  onSelect: (id: TeamId) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {teams.map((t) => {
        const selected = t.id === selectedId
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t.id)}
            className={[
              'card group flex items-center gap-3 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-lg',
              selected ? 'ring-2 ring-[rgb(var(--brand))]' : '',
            ].join(' ')}
          >
            <div className="grid size-10 place-items-center rounded-xl bg-slate-900/5 text-xs font-extrabold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              {t.id}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">{t.name}</div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Rank {t.fifaRanking} · Form {t.recentForm.toFixed(1)}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

