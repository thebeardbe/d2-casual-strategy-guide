import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { FARM_MILESTONES } from './milestones-farms'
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

export const lightningSorceressSc: CharacterBuild = {
  id: 'lightning-sorceress-sc',
  name: 'Lightning Sorceress',
  classId: 'sorceress',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Lightning Sorceress that levels with Charged Bolt and Nova, respecs at 26 into Lightning, and clears Hell with Lightning, Chain Lightning, Charged Bolt and Lightning Mastery. Softcore has no block target, so Strength only unlocks gear and every spare point goes into Vitality.',
  playstyleTags: [
    'Lightning caster',
    'Ranged',
    'High damage',
    'Teleport mobility',
    'Static Field',
    'Boss killer',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a classic lightning caster that clears packs with Chain Lightning, deletes bosses with Charged Bolt and Teleport, and becomes a strong Hell farmer. Level with Charged Bolt and Nova, switch to Lightning at 26, and break lightning immunities with Crack of the Heavens and Infinity.',
    strengths: [
      'Lightning and Chain Lightning cover packs and single targets at range, and Charged Bolt shotguns bosses up close.',
      'Static Field cuts boss and pack life fast, and Teleport skips walls and resets bad maps.',
      "Cheap starter gear works: Spirit sword, Spirit Monarch, Lore, Stealth and Ancient's Pledge cover the whole game.",
      'Strong Hell farmer for Countess, Arcane Sanctuary, Summoner, Ruined Temple, Eldritch, Shenk and Pindleskin once you have a sunder charm.',
      "Crack of the Heavens and Infinity's Conviction break lightning immunities and turn the build into a universal damage dealer.",
      'Softcore has no block target, so all spare points go into Vitality for 2 life each.',
    ],
    goodToKnow: [
      'You level with Charged Bolt and Nova to 26, then respec at Akara into Lightning before Nightmare.',
      'Lightning and Chain Lightning use the special 117% FCR breakpoint; 37% and 63% carry the leveling stretch and 105% is enough for Teleport.',
      "Minus enemy lightning resistance is the best damage stat because Lightning Mastery already adds a lot of +% lightning damage.",
      'Strength only unlocks gear and Dexterity stays at base 25; put every other stat point into Vitality.',
      'The level pages end at 75 with 78 skill points. Nightmare and Hell quest points and Nightmare and Hell Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollLightning),
      src(SOURCE.lightningGuide, 264),
      src(SOURCE.normal, 6332),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES, FARM_MILESTONES, QUEST_MILESTONES),
  endgame: ENDGAME,
}
