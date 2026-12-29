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

export const novaSorceressSc: CharacterBuild = {
  id: 'nova-sorceress-sc',
  name: 'Nova Sorceress',
  classId: 'sorceress',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Nova Sorceress that levels as a Nova caster from level 12, maxes Nova, Lightning Mastery and Static Field, and clears Hell by softening packs with Static Field, Teleporting in and burning everything around her with Nova. The level pages stay Vitality-based with 0 Dexterity and put 156 Strength into a Spirit Monarch, while the Endgame page adds the Energy Shield variant with a self-wield Infinity Scythe and 105% FCR.',
  playstyleTags: [
    'Lightning caster',
    'Close-range area damage',
    'Teleport mobility',
    'Static Field',
    'Energy Shield endgame',
    'Boss killer',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a fast close-range lightning caster that deletes whole screens with Nova and Static Field, Teleports through walls and turns a big mana pool into a second life bar with Energy Shield. Level with Charged Bolt and Nova, max Nova first, then Lightning Mastery and Static Field, and add Energy Shield once you have the mana gear.',
    strengths: [
      'Nova hits every enemy around you and puts most packs into hit recovery, so packs melt once your damage is online.',
      'Static Field removes 25% of current life per cast and works on non-lightning-immune act bosses, so bosses drop fast.',
      'Teleport mobility skips walls, resets bad maps and keeps you out of danger.',
      'Cheap starter gear works: Spirit sword, Stealth, Lore, Ancient\'s Pledge and Insight cover the whole game.',
      'Static Field is Nova\'s only synergy at +5% per hard point, so 20 points in Static Field doubles Nova damage and maxes its radius.',
      "Crack of the Heavens and Infinity's Conviction break lightning immunities and make Hell farming smooth.",
    ],
    goodToKnow: [
      'Nova is a close-range area attack, so Teleport into packs, reposition constantly and stay aggressive.',
      'Nova uses the standard sorceress FCR frames: aim for 37%, 63% while leveling and 105% for the endgame.',
      'Minus enemy lightning resistance is the best damage stat because Lightning Mastery already adds a lot of +% lightning damage.',
      'Strength only unlocks gear and Dexterity stays at base 25 on the level pages; the Energy Shield Standard variant moves spare points into Energy.',
      'The level pages end at 75 with 78 skill points. Nightmare and Hell quest points (8) and Nightmare and Hell Lam Esen points (10) belong on the Endgame page.',
      "Maxroll's leveling guide respecs at 26 into Blizzard, but the 1 to 26 route is already Nova and reaches 78 points with Telekinesis 7 at level 75, so no respec is needed; the level 75 respec is optional cleanup only, and all three Akara respecs stay free.",
    ],
    sources: [
      src(SOURCE.maxrollNova),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.normal, 1291),
      src(SOURCE.nightmare, 4067),
      src(SOURCE.hell, 3004),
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
