import fallbackGroups from '../data/groups.json'
import fallbackStadiums from '../data/stadiums.json'
import fallbackTeams from '../data/teams.json'
import type { Fixture, Team, TournamentData, WeatherByVenueDate } from '../types/tournament'
import { loadCached, saveCached } from './cache'
import type { LoadProgressUpdate } from '../store/tournamentStore'

const TTL_24H = 24 * 60 * 60 * 1000

export async function loadAllTournamentData(
  onProgress?: (u: LoadProgressUpdate) => void,
): Promise<{ data: TournamentData; warnings: string[] }> {
  const warnings: string[] = []

  const teams = await loadTeams(onProgress, warnings)
  const fixtures = await loadFixtures(onProgress, warnings, teams)
  const stadiums = fallbackStadiums as unknown as TournamentData['stadiums']

  const weather = await loadWeather(onProgress, warnings, stadiums, fixtures)

  // history step is currently a no-op unless keys are provided; keep as done.
  onProgress?.({ step: 'history', status: 'done' })

  return { data: { teams, fixtures, stadiums, weather }, warnings }
}

async function loadTeams(onProgress: ((u: LoadProgressUpdate) => void) | undefined, warnings: string[]) {
  onProgress?.({ step: 'teams', status: 'loading' })

  const cached = loadCached<Team[]>('wc26:teams')
  if (cached) {
    onProgress?.({ step: 'teams', status: 'done', message: 'Loaded teams from cache' })
    return cached
  }

  // API-Football integration: best-effort (requires RapidAPI key). If missing, fallback immediately.
  const key = import.meta.env.VITE_API_FOOTBALL_KEY as string | undefined
  if (key) {
    try {
      // NOTE: API-Football varies by subscription; this is a best-effort mapping.
      const res = await fetch(
        'https://api-football-v1.p.rapidapi.com/v3/standings?league=1&season=2026',
        { headers: { 'x-rapidapi-key': key } },
      )
      if (!res.ok) throw new Error(`API-Football standings failed: ${res.status}`)
      const json = await res.json()
      // If response parsing fails, we will fallback.
      void json
      warnings.push('Live team/ranking fetch is not fully wired yet — using fallback teams.json.')
    } catch {
      warnings.push('Could not fetch live teams — using fallback teams.json.')
    }
  } else {
    warnings.push('Missing VITE_API_FOOTBALL_KEY — using fallback teams.json.')
  }

  const teams = (fallbackTeams as unknown as Team[]).slice()
  saveCached('wc26:teams', teams, TTL_24H)
  onProgress?.({ step: 'teams', status: 'warning', message: 'Using fallback team data' })
  return teams
}

async function loadFixtures(
  onProgress: ((u: LoadProgressUpdate) => void) | undefined,
  warnings: string[],
  teams: Team[],
): Promise<Fixture[]> {
  onProgress?.({ step: 'fixtures', status: 'loading' })

  const cached = loadCached<Fixture[]>('wc26:fixtures')
  if (cached) {
    onProgress?.({ step: 'fixtures', status: 'done', message: 'Loaded fixtures from cache' })
    return cached
  }

  const key = import.meta.env.VITE_API_FOOTBALL_KEY as string | undefined
  if (key) {
    try {
      const res = await fetch(
        'https://api-football-v1.p.rapidapi.com/v3/fixtures?league=1&season=2026',
        { headers: { 'x-rapidapi-key': key } },
      )
      if (!res.ok) throw new Error(`API-Football fixtures failed: ${res.status}`)
      const json = await res.json()
      void json
      warnings.push('Live fixtures parsing not fully wired yet — using generated fallback fixtures.')
    } catch (e) {
      // If API failed, we still have a deterministic fallback for dev.
      warnings.push(
        `Fixtures API failed; using generated fallback fixtures. (${e instanceof Error ? e.message : 'error'})`,
      )
    }
  } else {
    warnings.push('Missing VITE_API_FOOTBALL_KEY — using generated fallback fixtures.')
  }

  // Generated fallback (from fallbackGroups): ensures the app remains usable for dev.
  const fixtures = generateGroupFixtures(fallbackGroups as Record<string, string[]>, teams)
  if (fixtures.length === 0) {
    // Non-negotiable requirement: if we can't build fixtures, hard stop.
    throw new Error('No fixtures available (API failed and no valid fallback groups).')
  }

  saveCached('wc26:fixtures', fixtures, TTL_24H)
  onProgress?.({ step: 'fixtures', status: 'warning', message: 'Using generated fallback fixtures' })
  return fixtures
}

function generateGroupFixtures(groups: Record<string, string[]>, teams: Team[]): Fixture[] {
  const teamSet = new Set(teams.map((t) => t.id))
  const fixtures: Fixture[] = []
  const baseDate = new Date(Date.UTC(2026, 5, 10, 16, 0, 0)) // 2026-06-10

  let idCounter = 1
  for (const [group, ids] of Object.entries(groups)) {
    if (!Array.isArray(ids) || ids.length !== 4) continue
    if (!ids.every((id) => teamSet.has(id))) continue
    const [t1, t2, t3, t4] = ids
    const rounds: Array<Array<[string, string]>> = [
      [
        [t1, t2],
        [t3, t4],
      ],
      [
        [t1, t3],
        [t4, t2],
      ],
      [
        [t1, t4],
        [t2, t3],
      ],
    ]

    rounds.forEach((pairs, md) => {
      pairs.forEach((pair, idx) => {
        const d = new Date(baseDate.getTime() + (md * 2 + idx) * 24 * 60 * 60 * 1000)
        fixtures.push({
          id: `G${group}-${idCounter++}`,
          stage: 'group',
          group,
          matchday: md + 1,
          home: pair[0],
          away: pair[1],
          kickoffISO: d.toISOString(),
          venueCity: 'Miami',
          venueStadium: 'Hard Rock Stadium',
        })
      })
    })
  }

  // sort in correct order: group -> matchday -> kickoff
  fixtures.sort((a, b) => {
    if ((a.group ?? '') !== (b.group ?? '')) return (a.group ?? '').localeCompare(b.group ?? '')
    if ((a.matchday ?? 0) !== (b.matchday ?? 0)) return (a.matchday ?? 0) - (b.matchday ?? 0)
    return a.kickoffISO.localeCompare(b.kickoffISO)
  })

  return fixtures
}

async function loadWeather(
  onProgress: ((u: LoadProgressUpdate) => void) | undefined,
  warnings: string[],
  stadiums: TournamentData['stadiums'],
  fixtures: Fixture[],
): Promise<WeatherByVenueDate> {
  onProgress?.({ step: 'weather', status: 'loading' })

  const cached = loadCached<WeatherByVenueDate>('wc26:weather')
  if (cached) {
    onProgress?.({ step: 'weather', status: 'done', message: 'Loaded weather from cache' })
    return cached
  }

  const weather: WeatherByVenueDate = {}
  const venueByCity = new Map(stadiums.map((s) => [s.city.toLowerCase(), s]))

  // Best-effort: only fetch for unique (venue,date) pairs.
  const unique: Array<{ venue: (typeof stadiums)[number]; date: string }> = []
  const seen = new Set<string>()
  for (const f of fixtures) {
    const city = (f.venueCity ?? '').toLowerCase()
    const venue = venueByCity.get(city)
    if (!venue) continue
    const date = f.kickoffISO.slice(0, 10)
    const key = `${venue.city}|${date}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push({ venue, date })
  }

  try {
    await Promise.all(
      unique.map(async ({ venue, date }) => {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${venue.lat}` +
          `&longitude=${venue.lon}` +
          `&daily=temperature_2m_max,relative_humidity_2m_mean` +
          `&timezone=auto&start_date=${date}&end_date=${date}`
        const res = await fetch(url)
        if (!res.ok) return
        const json = await res.json()
        const temp = json?.daily?.temperature_2m_max?.[0]
        const hum = json?.daily?.relative_humidity_2m_mean?.[0]
        const venueKey = `${venue.city},${venue.country}`
        weather[venueKey] ??= {}
        weather[venueKey][date] = {
          tempC: typeof temp === 'number' ? temp : undefined,
          humidityMean: typeof hum === 'number' ? hum : undefined,
        }
      }),
    )
    saveCached('wc26:weather', weather, TTL_24H)
    onProgress?.({ step: 'weather', status: 'done' })
    return weather
  } catch {
    warnings.push('Weather fetch failed — using venue average temperatures.')
    onProgress?.({ step: 'weather', status: 'warning' })
    return {}
  }
}

