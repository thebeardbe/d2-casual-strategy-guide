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

export const meteorbSorceressSc: CharacterBuild = {
  id: 'meteorb-sorceress-sc',
  name: 'Meteorb Sorceress',
  classId: 'sorceress',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Meteorb Sorceress that levels with Fire Bolt and Fire Ball, respecs at 30 into Frozen Orb, and adds Meteor and Fire Mastery for cold immunes. Softcore has no block target, so Strength only unlocks gear and every spare point goes into Vitality.',
  playstyleTags: [
    'Two-element caster',
    'Frozen Orb',
    'Meteor',
    'Area damage',
    'Teleport mobility',
    'Magic find',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a two-element caster that clears packs with Frozen Orb and answers cold immunes with Meteor. Level with fire, switch to Frozen Orb at 30, then add Meteor once Frozen Orb is online.',
    strengths: [
      'Frozen Orb is the main pack skill and explodes at range, while Meteor answers cold immunes.',
      'Two damage types cover more of Hell than a single element, so no sunder charm is needed.',
      'Static Field softens bosses and tanky packs, and Teleport skips walls and resets bad maps.',
      "Cheap starter gear works: Spirit sword, Spirit Monarch, Lore, Stealth and Ancient's Pledge cover the whole game.",
      'Strong Hell farmer for Mephisto, Andariel, Pindleskin, Mausoleum, Stony Tombs, Ancient Tunnels, Cows, Lower Kurast, Arachnid Lair and Summoner.',
      'Softcore has no block target, so all spare points go into Vitality for 2 life each.',
    ],
    goodToKnow: [
      'You level with Fire Bolt and Fire Ball to 30, then respec at Akara into Frozen Orb before Nightmare.',
      'Meteor arrives after Frozen Orb and Ice Bolt because Frozen Orb carries Nightmare on its own.',
      'Faster Cast Rate is the key stat: aim for 37% early, 63% through Nightmare and Hell, and 105% at endgame.',
      'Strength is 156 for a Spirit Monarch and Dexterity stays at base 25; put every other stat point into Vitality.',
      'The level pages end at 75 with 78 skill points. Nightmare and Hell quest points and Nightmare and Hell Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.meteorb),
      src(SOURCE.leveling),
      src(SOURCE.mrllamaGuide, 78),
      src(SOURCE.fireGuide, 106),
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
