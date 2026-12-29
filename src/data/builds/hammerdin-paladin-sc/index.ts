import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { SUPPORT_MILESTONES } from './milestones-support'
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

export const hammerdinPaladinSc: CharacterBuild = {
  id: 'hammerdin-paladin-sc',
  name: 'Hammerdin Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'A Blessed Hammer Paladin for Softcore. Level with Holy Fire and Zeal to 19, respec before Mephisto into Blessed Hammer with Concentration, then add Holy Shield and 75% block for Hell.',
  playstyleTags: [
    'Caster',
    'Magic damage',
    'Area damage',
    'Tanky',
    'Solo friendly',
    'Easy to learn',
    'Gear friendly',
    'Strong farmer',
    'Boss killer',
  ],
  lastLevel: 75,
  overview: {
    why: 'You want a caster that clears packs with Blessed Hammer while staying tanky behind Concentration and Holy Shield. Level with Holy Fire and Zeal, respec at 19 before Mephisto, and farm almost anywhere once geared.',
    strengths: [
      'Blessed Hammer deals magic damage and few monsters are immune.',
      'Concentration, Vigor and Blessed Aim scale hammer damage.',
      'Holy Shield plus Spirit Sacred Targe gives 75% block with low Strength.',
      'Spirit, Lore and Insight are cheap and carry the whole playthrough.',
      'Farms Countess, Pit, Andariel, Travincal, Mephisto, Chaos Sanctuary and more.',
    ],
    goodToKnow: [
      'Level with Holy Fire and Zeal to 19, respec before Mephisto into Blessed Hammer and Concentration, and add Holy Shield and max block at the endgame transition.',
      'Hammer damage comes from skill level, the Blessed Aim and Vigor synergies and half of Concentration; Strength and Dexterity only unlock gear and block.',
      'Hammers cannot pass walls, so use a teleport staff in the Maggot Lair and kite monsters into pre-cast hammers.',
      'Aim for 75% Faster Cast Rate minimum and 125% as the next step; two Spirits reach 75% with 30% FCR jewellery.',
      'Cap cold, fire and lightning resistance at 75% before Hell and use Smite, your mercenary or a sunder charm for magic immunes.',
      "Lam Esen's Tome adds 5 stat points in Act 3 Normal and the 8 Nightmare and Hell quest skill points wait for the Endgame page.",
    ],
    sources: [
      src(SOURCE.maxrollLeveling),
      src(SOURCE.maxrollHammerdin),
      src(SOURCE.hammerGuide, 82),
      src(SOURCE.paladinLeveling, 148),
      src(SOURCE.paladinBlock, 342),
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
  ),
  endgame: ENDGAME,
}
