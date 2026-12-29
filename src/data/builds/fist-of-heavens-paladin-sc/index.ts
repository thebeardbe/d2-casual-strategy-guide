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

export const fistOfHeavensPaladinSc: CharacterBuild = {
  id: 'fist-of-heavens-paladin-sc',
  name: 'Fist of Heavens Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'A Fist of the Heavens Paladin for Softcore. Level with Holy Bolt from level 6, add Fist of the Heavens at 30 with Conviction and Holy Shield, and finish with dual Spirit and capped resistances for Hell.',
  playstyleTags: [
    'Caster',
    'Lightning damage',
    'Area clear',
    'Undead and demon killer',
    'Tanky',
    'Solo friendly',
    'Gear friendly',
    'Strong farmer',
    'Easy to learn',
  ],
  lastLevel: 75,
  overview: {
    why: 'You want a caster that clears packs with Fist of the Heavens lightning and released Holy Bolts while Conviction and Holy Shield keep it tanky. Level with Holy Bolt from 6, add Fist of the Heavens at 30 and farm Chaos Sanctuary and other demon and undead areas.',
    strengths: [
      'Fist of the Heavens hits the target with lightning and sends piercing Holy Bolts to nearby demons and undead.',
      'Conviction breaks every naturally occurring lightning immune monster and its -150% cap is easy to reach with +skills.',
      'Holy Bolt is cheap, pierces, heals your mercenary and kills magic immune undead.',
      'Spirit, Lore and Insight are cheap and carry the build from Nightmare to Hell.',
      'Chaos Sanctuary, Arcane Sanctuary and the Throne waves are all demon or undead and easy farms.',
    ],
    goodToKnow: [
      "This plan is Fist of the Heavens first: level with Holy Bolt, add Fist of the Heavens at 30 and respec at 50. Maxroll's leveling guide instead levels Holy Fire and Zeal and respecs to Blessed Hammer.",
      'Fist of the Heavens costs 25 mana at every level, so carry mana potions until Lore, Spirit and Insight arrive.',
      'Conviction only boosts the lightning half of Fist of the Heavens, and its -150% resistance cap is skill level 25 including +skills.',
      'Animals are neither demon nor undead, so swap to Fanaticism and let your mercenary kill animal lightning immunes like Eldritch and the Ancients.',
      'Aim for 75% Faster Cast Rate and 48% FHR; one Spirit gives 55% FHR and two Spirits plus one 10% FCR piece reaches 76% FCR.',
      'Cap cold, fire and lightning resistance at 75% before Hell; the Hell entry penalty is -100 all resistances.',
      "Lam Esen's Tome gives 5 stat points in Act 3 Normal and the 8 Nightmare and Hell quest skill points wait for the Endgame page.",
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.hcNormal, 469),
      src(SOURCE.hcNormal, 3374),
      src(SOURCE.hcNightmare, 9241),
      src(SOURCE.scNormal, 5096),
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
