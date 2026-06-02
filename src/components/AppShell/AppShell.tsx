import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const isTournament = location.pathname.startsWith('/tournament')

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-700/60 dark:bg-slate-950/40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[rgb(var(--brand))] to-[rgb(var(--brand-2))] text-white shadow-sm">
              WC
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight">
                World Cup 2026 Sim
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                One match at a time
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                [
                  'btn-ghost',
                  'px-3 py-2 text-xs',
                  isActive ? 'ring-1 ring-slate-200 dark:ring-slate-700' : '',
                ].join(' ')
              }
            >
              Home
            </NavLink>
            <NavLink
              to={isTournament ? location.pathname : '/tournament/groups'}
              className={({ isActive }) =>
                [
                  'btn-ghost',
                  'px-3 py-2 text-xs',
                  isActive ? 'ring-1 ring-slate-200 dark:ring-slate-700' : '',
                ].join(' ')
              }
            >
              Tournament
            </NavLink>
            <NavLink
              to="/results"
              className={({ isActive }) =>
                [
                  'btn-ghost',
                  'px-3 py-2 text-xs',
                  isActive ? 'ring-1 ring-slate-200 dark:ring-slate-700' : '',
                ].join(' ')
              }
            >
              Results
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  )
}

