import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCES } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { ENDGAME } from './endgame'

function mergeMilestones(...parts: BuildMilestones[]): BuildMilestones {
  return {
    gear: parts.flatMap((part) => part.gear),
    shops: parts.flatMap((part) => part.shops),
    farms: parts.flatMap((part) => part.farms),
    quests: parts.flatMap((part) => part.quests),
    notes: parts.flatMap((part) => part.notes),
  }
}

export const zealotPaladinSc: CharacterBuild = {
  id: 'zealot-paladin-sc',
  name: 'Zealot Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'Softcore Physical Zealot Paladin for D2R and Reign of the Warlock. Level 1-29 uses Holy Fire with one point in Zeal, respecs at level 30 into Fanaticism, Zeal and Sacrifice, and reaches the Maxroll endgame setup at level 75.',
  playstyleTags: [
    'melee',
    'physical-damage',
    'fast-attacks',
    'tanky',
    'boss-killer',
    'easy-to-learn',
    'gear-dependent',
    'solo-friendly',
  ],
  lastLevel: 75,
  sources: SOURCES,
  skillPlan: SKILL_PLAN,
  statPlan: STAT_PLAN,
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES),
  endgame: ENDGAME,
}
