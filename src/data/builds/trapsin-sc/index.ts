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

export const trapsinSc: CharacterBuild = {
  id: 'trapsin-sc',
  name: 'Trap Assassin',
  classId: 'assassin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Trap Assassin that levels with Fire Blast and Wake of Fire, respecs at 38 into Lightning Sentry and Death Sentry, and clears Hell with ranged traps and crowd control. Softcore has no block target, so spare points go into Vitality and a cheap Spirit sword and shield setup carries the whole game.',
  playstyleTags: [
    'Traps',
    'Lightning damage',
    'Ranged',
    'Crowd control',
    'Softcore friendly',
    'Strong farmer',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged trapper that clears packs from safety and turns into a strong Hell farmer. Level with fire traps, switch to lightning traps at Act 4 Nightmare, and use Mind Blast and Cloak of Shadows to keep packs off you.',
    strengths: [
      'Ranged trap damage keeps you out of melee danger.',
      'Mind Blast and Cloak of Shadows are strong crowd control tools.',
      'Death Sentry corpse explosions clear packs quickly once the first monsters die.',
      'Strong farmer for Countess, Andariel, Cows, Arcane Sanctuary, Mephisto and Eldritch.',
      'Cheap gear works: Spirit, Ancient\'s Pledge, Lore and Leaf cover most of the leveling.',
      'Softcore has no block target, so all spare points go into Vitality for 3 life each.',
    ],
    goodToKnow: [
      'You level with Fire Blast and Wake of Fire to 38, then respec at the start of Act 4 Nightmare into Lightning Sentry and Death Sentry.',
      'The level 38 respec uses 41 points with Charged Bolt Sentry at 8 and adds the last two points at levels 39 and 40; waiting to level 40 lets you take the full 43-point Maxroll list at once.',
      'Lightning immunes are the main damage wall, so use Lower Resist, Death Sentry, Fire Blast later or skip them.',
      'Cap cold, fire and lightning resistance at 75% before Hell, and use thawing and antidote potions for the last gaps.',
      'Trap laying uses IAS and weapon speed, not Faster Cast Rate; FCR only speeds up Teleport, Mind Blast and Cloak of Shadows.',
      'Traps are minions, so mana per kill does nothing and a 3-row belt with mana potions matters.',
    ],
    sources: [
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollSentry),
      src(SOURCE.scNormal, 7503),
      src(SOURCE.scHell, 7275),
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
