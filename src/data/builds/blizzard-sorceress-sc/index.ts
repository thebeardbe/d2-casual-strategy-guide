import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { QUEST_MILESTONES } from './milestones-quests'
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

export const blizzardSorceressSc: CharacterBuild = {
  id: 'blizzard-sorceress-sc',
  name: 'Blizzard Sorceress',
  classId: 'sorceress',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Blizzard Sorceress that levels with Charged Bolt and Nova, respecs at 26 into Blizzard, and clears Hell with cold damage, Static Field and a Meteor answer to cold immunes. Softcore has no block target, so Strength only unlocks gear and every spare point goes into Vitality.',
  playstyleTags: [
    'Cold caster',
    'Blizzard',
    'Area damage',
    'Boss killer',
    'Gear friendly',
    'Magic find',
    'Softcore friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a classic cold caster that clears packs with Blizzard, freezes threats with Glacial Spike and becomes a strong Hell farmer. Level with Charged Bolt and Nova, switch to Blizzard at 26, and use Meteor or your mercenary for cold immunes.',
    strengths: [
      'Blizzard covers packs from range and Ice Blast finishes single targets between casts.',
      'Static Field softens bosses and tanky packs, and Teleport skips walls and resets bad maps.',
      'Cheap starter gear works: Spirit sword, Spirit Monarch, Lore, Stealth and Ancient\'s Pledge cover the whole game.',
      'Strong Hell farmer for Andariel, Mephisto, Pindleskin, Ancient Tunnels, Cows and Lower Kurast.',
      'Cold Rupture breaks cold immunities and turns Blizzard into a universal damage skill.',
      'Softcore has no block target, so all spare points go into Vitality for 2 life each.',
    ],
    goodToKnow: [
      'You level with Charged Bolt and Nova to 26, then respec at Akara into Blizzard before Nightmare.',
      'The leveling plan takes Meteor as the fire answer to cold immunes; Fire Wall and pure cold with the mercenary are fine alternatives.',
      'Faster Cast Rate is the key stat: aim for 37% early, 63% through Nightmare and Hell, and 105% at endgame.',
      'Strength only unlocks gear and Dexterity stays at base 25; put every other stat point into Vitality.',
      'The level pages end at 75 with 78 skill points. Nightmare and Hell quest points and Nightmare and Hell Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollBlizzard),
      src(SOURCE.blizzardGuide, 270),
      src(SOURCE.normal, 6 * 60 + 12),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES, QUEST_MILESTONES),
  endgame: ENDGAME,
}
