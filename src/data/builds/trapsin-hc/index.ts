import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { ENDGAME } from './endgame'
import { GEAR_GUIDE, GEAR_PRIORITIES, KEEP, KEEP_SOURCES } from './gearPriorities'

function mergeMilestones(...parts: BuildMilestones[]): BuildMilestones {
  return {
    gear: parts.flatMap((part) => part.gear),
    shops: parts.flatMap((part) => part.shops),
    farms: parts.flatMap((part) => part.farms),
    quests: parts.flatMap((part) => part.quests),
    notes: parts.flatMap((part) => part.notes),
  }
}

export const trapsinHc: CharacterBuild = {
  id: 'trapsin-hc',
  name: 'Trap Assassin',
  classId: 'assassin',
  mode: 'hardcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Hardcore Trap Assassin that levels with Fire Blast and Wake of Fire, respecs at 38 into Lightning Sentry and Death Sentry, and stays safe with Mind Blast and Cloak of Shadows. It is ranged, forgiving on Hardcore and a strong farmer once resistances are capped.',
  playstyleTags: [
    'Traps',
    'Lightning damage',
    'Ranged',
    'Safe',
    'Crowd control',
    'Hardcore friendly',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged Hardcore character that clears packs from a distance and has strong safety tools. Level with fire traps, switch to lightning traps at Act 4 Nightmare, and control dangerous packs with Mind Blast and Cloak of Shadows.',
    strengths: [
      'Ranged trap damage keeps you out of melee danger.',
      'Mind Blast and Cloak of Shadows are strong Hardcore safety and crowd control tools.',
      'Death Sentry corpse explosions clear packs quickly once the first monsters die.',
      'Strong farming build for Countess, Andariel, Arcane Sanctuary, Mephisto and Eldritch.',
      'Cheap gear works: Spirit, Ancient\'s Pledge, Lore and Leaf cover most of the leveling.',
    ],
    goodToKnow: [
      'You level with Fire Blast and Wake of Fire to 38, then respec into Lightning Sentry and Death Sentry at Act 4 Nightmare.',
      'Lightning immunes are the main damage wall, so use Lower Resist, Death Sentry, Fire Blast later or skip them.',
      'Resistances and life come before damage on Hardcore, and thawing and antidote potions are part of the resist plan.',
      'Trap laying uses IAS and weapon speed, not Faster Cast Rate; FCR only speeds up Teleport, Mind Blast and Cloak of Shadows.',
      'Traps are minions, so mana per kill does nothing and a 3-row belt with mana potions matters.',
    ],
    sources: [
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollSentry),
      src(SOURCE.rotwNormal, 2),
      src(SOURCE.rotwHell, 6764),
      src(SOURCE.trapGuide, 65),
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
  scepters: KEEP,
  scepterSources: KEEP_SOURCES,
  sources: SOURCES,
  skillPlan: SKILL_PLAN,
  statPlan: STAT_PLAN,
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES),
  endgame: ENDGAME,
}
