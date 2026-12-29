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

export const windDruidSc: CharacterBuild = {
  id: 'wind-druid-sc',
  name: 'Wind Druid',
  classId: 'druid',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A wind Druid for Softcore. Level with Firestorm, Molten Boulder and Fissure to 38, respec into Tornado and Hurricane before Nightmare Mephisto, then reach the 78-point wind endgame at 75.',
  playstyleTags: [
    'Caster',
    'Physical and cold damage',
    'Area damage',
    'Packs',
    'Safe with summons',
    'Easy to learn',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a caster that clears packs with Tornado and Hurricane and stays safe behind Oak Sage, Grizzly and Cyclone Armor. Level with fire skills, switch to wind at 38, then upgrade into a fast Hell farmer.',
    strengths: [
      'Tornado and Hurricane cover physical and cold damage at the same time.',
      'Oak Sage, Grizzly and Cyclone Armor make it forgiving on Softcore.',
      'Cheap starter gear works: Spirit sword, Lore, Ancient\'s Pledge and Stealth cover most of the leveling.',
      'Strong Hell farmer for Countess, The Pit, Andariel, Travincal and Mephisto.',
      'Enigma turns Tornado aiming into telestomping and is the biggest upgrade.',
    ],
    goodToKnow: [
      'You level with Firestorm, Molten Boulder and Fissure to 38, then respec into Tornado and Hurricane before Nightmare Mephisto.',
      'Tornado is physical damage, so skip physical immunes until Reaper\'s Toll Decrepify or Bone Break.',
      'Faster Cast Rate matters for wind: aim for the 99% breakpoint first and 163% later.',
      'Strength and Dexterity only unlock gear, and Energy gets no points; put everything else into Vitality.',
      'The level pages end at 75 with 78 skill points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.maxrollWind),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.windGuide, 90),
      src(SOURCE.normal, 120),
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
