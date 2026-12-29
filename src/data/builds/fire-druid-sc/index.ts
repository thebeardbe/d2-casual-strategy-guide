import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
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

export const fireDruidSc: CharacterBuild = {
  id: 'fire-druid-sc',
  name: 'Fire Druid',
  classId: 'druid',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A pure fire Druid for Softcore. Level with Firestorm, Fissure, Volcano and Armageddon from the start with no respec needed, and use physical damage from Volcano and Molten Boulder when fire immunes show up.',
  playstyleTags: [
    'Caster',
    'Fire damage',
    'Area damage',
    'Packs',
    'Summons',
    'No respec needed',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a fire caster that clears packs with Fissure and keeps Oak Sage and Grizzly up for safety. Level fire from the start with no respec, add Volcano and Armageddon for bosses, and work around fire immunes with physical damage and sunder gear.',
    strengths: [
      'Fissure clears dense packs quickly and Firestorm shreds bosses at point-blank range.',
      'Volcano, Molten Boulder and Armageddon add physical damage so fire immunes are not a hard wall.',
      'Cheap starter gear works: Leaf, Spirit, Lore, Stealth and Ancients\' Pledge carry the campaign.',
      'Oak Sage and one-point summons, especially Grizzly, add life and a tank for bosses.',
      'Pure fire needs no respec and keeps all three free respecs spare.',
      'Strong Starter farms in Stony Tomb, Flayer Jungle, Lower Kurast, Eldritch, Shenk, Pindleskin and Secret Cow Level.',
    ],
    goodToKnow: [
      'Maxroll\'s generic leveling guide respecs to wind before Nightmare Mephisto; skip that respec on this build and stay fire.',
      'Fire immunes are handled with Volcano, Molten Boulder, Armageddon, Lower Resist wand charges, Flame Rift sunder and Infinity Conviction later.',
      'FCR speeds the cast animation but not the fire skill cooldowns. Aim for 99% FCR and at least 29% FHR.',
      'Strength only unlocks gear and Dexterity is gear-only on Softcore; put everything else into Vitality.',
      'The level pages end at 75 with 78 skill points and 375 stat points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.maxrollFissure),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.fireGuide, ts(1, 24)),
      src(SOURCE.scNormal, ts(4, 1)),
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
