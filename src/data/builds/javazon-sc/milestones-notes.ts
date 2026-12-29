import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const hell = (at: number) => src(SOURCE.hell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Throw your javelins',
    text: 'A thrown javelin deals far more damage than a basic attack, so keep your distance and throw from range.',
    sources: [rotwNormal(257), leveling()],
  },
  {
    level: 6,
    title: 'Poison Javelin carries early levels',
    text: 'Poison Javelin is the strongest early skill, and one point is also a prerequisite for the lightning skills later.',
    sources: [normal(708), leveling(), d2data()],
  },
  {
    level: 12,
    title: 'Exploding Arrow prerequisites',
    text: 'Exploding Arrow needs one point in Fire Arrow and one in Multiple Shot, which is why Magic Arrow from the Den of Evil matters.',
    sources: [leveling(), d2data()],
  },
  {
    level: 17,
    title: 'Stealth comes online',
    text: 'Stealth opens at exactly level 17 and gives faster run/walk, cast rate and hit recovery from two cheap runes.',
    sources: [normal(2562), leveling()],
  },
  {
    level: 18,
    title: 'Charged Strike always hits',
    text: 'Charged Strike comes online at 18 and has no Attack Rating check, so it does not need Dexterity for accuracy.',
    sources: [normal(1844), guide(424)],
  },
  {
    level: 24,
    title: 'Teleport staff for travel only',
    text: 'The teleport staff is usable at 24, but the Amazon has poor cast frames, so use it for travel and escape instead of combat.',
    sources: [guide(493), hell(3039)],
  },
  {
    level: 30,
    title: 'Lightning Fury unlocks',
    text: 'Lightning Fury unlocks at 30 but feels weak at one point; MrLlamaSC waits until 35 or 36 to switch to it.',
    sources: [normal(8283)],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests: [], notes }
