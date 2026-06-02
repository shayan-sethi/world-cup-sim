import fs from 'fs'
import path from 'path'

const teamsPath = path.resolve('src/data/teams.json')
const groupsPath = path.resolve('src/data/groups.json')

const raw = fs.readFileSync(teamsPath, 'utf8')
const teams = JSON.parse(raw)

// sort ascending by fifaRanking (1 is highest)
teams.sort((a, b) => a.fifaRanking - b.fifaRanking)

const top32 = teams.slice(0, 32)
if (top32.length < 32) {
  console.error('Not enough teams (need 32).')
  process.exit(1)
}

// Create 4 pots of 8 teams each
const pots = []
for (let i = 0; i < 4; i++) {
  pots.push(top32.slice(i * 8, (i + 1) * 8))
}

const groups = {}
const groupLetters = 'ABCDEFGH'
for (let gi = 0; gi < 8; gi++) {
  const g = groupLetters[gi]
  groups[g] = []
  for (let p = 0; p < 4; p++) {
    groups[g].push(pots[p][gi].id)
  }
}

fs.writeFileSync(groupsPath, JSON.stringify(groups, null, 2) + '\n')
console.log('Wrote groups to', groupsPath)
