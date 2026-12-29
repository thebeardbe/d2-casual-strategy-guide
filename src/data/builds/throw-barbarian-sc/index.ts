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

export const throwBarbarianSc: CharacterBuild = {
  id: 'throw-barbarian-sc',
  name: 'Throw Barbarian',
  classId: 'barbarian',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Throw Barbarian that fights at range with Double Throw, Double Swing and Throwing Mastery, keeps Battle Orders up and uses Frenzy stacks, Amplify Damage and pierce to scale damage. It is weapon dependent at the start, but Lacerator, Warshrike, Razortail and Fortitude make it a strong solo elite hunter and key farmer.',
  playstyleTags: [
    'Ranged',
    'Physical damage',
    'Double Throw',
    'Weapon dependent',
    'Party buffs',
    'Gear dependent',
    'Solo friendly',
    'Boss killer',
  ],
  overview: {
    why: 'You want a physical ranged Barbarian that throws from safety with Double Throw while Battle Orders keeps you tanky. Level with Double Throw from level 12, add Battle Orders and warcries, then build toward Lacerator, Warshrike and Fortitude for Hell farming.',
    strengths: [
      'Double Throw is a safe ranged attack with strong single-target physical damage and good scaling from Double Swing and Throwing Mastery.',
      'Battle Orders, Battle Command and Shout make you and your party much tankier.',
      'Throwing Mastery adds attack rating, damage, pierce, no-consume and replenish on crit, which keeps ethereal weapons stocked.',
      'Amplify Damage from Lacerator or Atma\'s Scarab, Grim Ward and Bone Break cover physical immunes.',
      'Find Item turns corpses into extra drops, and the build farms almost anything on any player count.',
    ],
    goodToKnow: [
      'Throwing weapons cannot take runewords and cannot be socketed, so your damage upgrades come from rares, gambles, imbues and Blood crafts.',
      'You stand still while throwing, so attack speed, Frenzy pre-stacks and life matter; use Frenzy on a monster before switching to Double Throw.',
      'Dexterity is a damage stat because every throwing weapon base has 75% Strength and 75% Dexterity scaling, and it also adds attack rating.',
      'Keep cold damage off your gear and mercenary because even 1 cold damage can shatter corpses that Find Item needs.',
      'The Softcore plan carries two throwing weapons and no shield, so there is no block target and Strength only unlocks gear.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.guide, 86),
      src(SOURCE.scNormal, 41),
      src(SOURCE.scHell1, 1046),
      src(SOURCE.scHell2, 3318),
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
