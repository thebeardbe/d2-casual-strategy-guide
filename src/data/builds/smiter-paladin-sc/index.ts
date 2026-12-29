import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { SUPPORT_MILESTONES } from './milestones-support'
import { NOTE_MILESTONES } from './milestones-notes'
import { ENDGAME } from './endgame'
import { GEAR_GUIDE, GEAR_PRIORITIES, SCEPTERS, SCEPTER_SOURCES } from './gearPriorities'

function mergeMilestones(...parts: BuildMilestones[]): BuildMilestones {
  return {
    gear: parts.flatMap((part) => part.gear),
    shops: parts.flatMap((part) => part.shops),
    farms: parts.flatMap((part) => part.farms),
    quests: parts.flatMap((part) => part.quests),
    notes: parts.flatMap((part) => part.notes),
  }
}

export const smiterPaladinSc: CharacterBuild = {
  id: 'smiter-paladin-sc',
  name: 'Smiter Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'A Smiter Paladin for Softcore built around Smite, maxed Holy Shield and Fanaticism, with Crushing Blow, Open Wounds and Life Tap for Ubers. You level directly as a Smiter, respec at level 40 for block and gear Strength, then finish with 75% block and capped resistances.',
  playstyleTags: [
    'Melee',
    'Physical damage',
    'Single target',
    'Boss killer',
    'Uber killer',
    'Tanky',
    'Solo friendly',
    'Gear friendly',
    'Easy to learn',
  ],
  lastLevel: 75,
  overview: {
    why: 'You want a tanky boss and Uber killer that levels directly as a Smiter. Smite always hits, cannot be blocked and stuns packs while Holy Shield and Fanaticism carry your damage and survival.',
    strengths: [
      'Smite always hits regardless of Attack Rating, cannot be blocked and knocks back and stuns eligible monsters.',
      'Holy Shield adds base Smite damage, block chance and a 2-frame block animation from one skill.',
      'Fanaticism, Crushing Blow and Open Wounds turn Smite into one of the best Uber boss killers in the game.',
      'Life Tap from a wand, Dracul\'s Grasp, Exile or Last Wish is the only sustain that works with Smite.',
      'Gear is cheap to start: Black, Crushflange, Rhyme, Spirit and Smoke carry you through Hell.',
    ],
    goodToKnow: [
      'This plan levels directly as a Smiter. Maxroll\'s Paladin leveling guide instead levels Holy Fire and Zeal and respecs to Blessed Hammer, which is not the Smiter route.',
      'Smite base damage is your shield damage plus Holy Shield damage plus flat Damage +x such as Grief. Weapon enhanced damage, elemental damage, Deadly Strike and life or mana steal do not apply to Smite.',
      'Crushing Blow and Open Wounds do apply to Smite and are the core Uber stats. Crushing Blow scales off current life, so finish the last sliver with raw Smite damage.',
      'Strength adds 1% Smite damage per point and Dexterity only reaches 75% Chance to Block with Holy Shield active. Smite always hits, so Attack Rating does not matter.',
      'Aim for 75% Chance to Block with Holy Shield on, 48% Faster Hit Recovery, capped resistances and 300%+ lightning resistance for Uber Mephisto.',
      "Lam Esen's Tome adds 5 stat points in Act 3 Normal and the 8 Nightmare and Hell quest skill points wait for the Endgame page.",
    ],
    sources: [
      src(SOURCE.maxrollSmiter),
      src(SOURCE.smiterGuide, 103),
      src(SOURCE.smiterGuide, 204),
      src(SOURCE.hcNormal, 47),
      src(SOURCE.hcNightmare, 10864),
      src(SOURCE.hcUbers, 3737),
      src(SOURCE.blocking, 368),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollBreakpoints),
      src(SOURCE.d2data),
    ],
  },
  howToUse: [
    'Each level page starts with what to do at that level, then breaks it down into skills, stats, gear, shops, farms and quests.',
    "Steps marked (derived) are worked out from the guide's general rules or from level pacing. They are not said word for word in a video.",
    'Source links jump to the video timestamp or guide section. When two sources disagree, the newer one wins and the note tells you what the older one said.',
    'Normal quest skill points land on the level where that quest usually happens. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both.',
    'Item Strength, Dexterity and level requirements come from the game data files.',
  ],
  phases: PHASES,
  gearGuide: GEAR_GUIDE,
  gearPriorities: GEAR_PRIORITIES,
  scepters: SCEPTERS,
  scepterSources: SCEPTER_SOURCES,
  sources: SOURCES,
  skillPlan: SKILL_PLAN,
  statPlan: STAT_PLAN,
  milestones: mergeMilestones(
    EARLY_MILESTONES,
    MID_MILESTONES,
    LATE_MILESTONES,
    SUPPORT_MILESTONES,
    NOTE_MILESTONES,
  ),
  endgame: ENDGAME,
}
