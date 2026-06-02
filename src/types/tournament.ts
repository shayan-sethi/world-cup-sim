export type TeamId = string

export type Confederation =
  | 'AFC'
  | 'CAF'
  | 'CONCACAF'
  | 'CONMEBOL'
  | 'OFC'
  | 'UEFA'
  | 'OTHER'

export type ClimateOrigin = 'tropical' | 'temperate' | 'cold' | 'arid'

export type Stage =
  | 'group'
  | 'r32'
  | 'r16'
  | 'qf'
  | 'sf'
  | 'third_place'
  | 'final'

export interface Team {
  id: TeamId
  name: string
  confederation: Confederation
  fifaRanking: number
  marketValue_M_EUR: number
  tacticalSystem: string
  avgAge: number
  youngPlayersCount: number
  starPlayersCount: number
  squadDepth: number
  pressureHandling: number
  homeContinent: Confederation
  climateOrigin: ClimateOrigin
  wcTitles: number
  wcAppearances: number
  wcWinRate: number
  avgGoalsFor_WC: number
  avgGoalsAgainst_WC: number
  recentForm: number
  coachExperience: number
  managerTacticalFlexibility: number

  logoUrl?: string
}

export interface Stadium {
  city: string
  country: string
  stadium: string
  climate: ClimateOrigin
  avgTempJune_C: number
  humidity: 'low' | 'medium' | 'high'
  altitude_m: number
  groups: string[]
  lat: number
  lon: number
}

export interface Fixture {
  id: string
  stage: Stage
  group?: string
  matchday?: number
  home: TeamId
  away: TeamId
  kickoffISO: string
  venueCity?: string
  venueStadium?: string
}

export interface WeatherByVenueDate {
  [venueKey: string]: {
    [yyyy_mm_dd: string]: {
      tempC?: number
      humidityMean?: number
    }
  }
}

export interface TournamentData {
  teams: Team[]
  fixtures: Fixture[]
  stadiums: Stadium[]
  weather: WeatherByVenueDate
}

export interface MatchReport {
  score: [number, number]
  wentToET: boolean
  wentToPenalties: boolean
  topFactors: string[]
  upset: boolean
  narrative: string
  userTeamEliminated?: boolean
}

