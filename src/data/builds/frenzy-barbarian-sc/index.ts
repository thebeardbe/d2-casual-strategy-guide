import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_GEAR } from './milestones-early'
import { EARLY_SUPPORT_MILESTONES } from './milestones-early-support'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_GEAR } from './milestones-late'
import { LATE_SUPPORT_MILESTONES } from './milestones-late-support'
import { QUEST_MILESTONES } from './milestones-quests'
import { NOTE_MILESTONES } from './milestones-notes'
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

export const frenzyBarbarianSc: CharacterBuild = {
  id: 'frenzy-barbarian-sc',
  name: 'Frenzy Barbarian',
  classId: 'barbarian',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Frenzy Barbarian that dual-wields one-handed weapons, builds Frenzy stacks for attack speed and movement, then spends them on Double Swing. Battle Orders, Battle Cry and a Might mercenary carry the defense, and dual Honour maces or dual Grief Phase Blades make it a strong Chaos Sanctuary, Pit and Travincal farmer.',
  playstyleTags: [
    'Melee',
    'Physical damage',
    'Dual wield',
    'Frenzy stacks',
    'Weapon dependent',
    'Party buffs',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a fast dual-wield Barbarian that builds Frenzy stacks and blends them with Double Swing for single-target damage. Level with Mace Mastery and Flails, switch into Frenzy at 24 and build toward dual Honour or dual Grief Phase Blades.',
    strengths: [
      'Frenzy gives attack speed and movement speed stacks while Double Swing is the fast single-target payoff.',
      'Battle Orders, Battle Command, Shout and Battle Cry make you and your party much tankier and more accurate.',
      'One point Berserk, Grim Ward, Bone Break and the mercenary Decrepify cover physical immunes.',
      'Honour is cheap and carries the leveling route, while dual Grief Phase Blades are a top endgame target.',
      'Strong farmer for Chaos Sanctuary, The Pit, Travincal, Eldritch and Terror Zones once geared.',
    ],
    goodToKnow: [
      'Frenzy needs two one-handed weapons, so you cannot carry a shield and there is no block target.',
      'Refresh Frenzy every 6.4 seconds with one point in Increased Stamina so your stacks do not drop.',
      'Attack Rating matters a lot because a missed first Frenzy swing makes the second swing use the first weapon speed and hit values.',
      'Physical immunes need Berserk, Bone Break, Grim Ward or the mercenary Decrepify from The Reaper\'s Toll.',
      'The softcore plan over-levels in Nightmare to about 60 or 61 before Hell and keeps Lam Esen points in Vitality.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.barbGuide, 250),
      src(SOURCE.scNormal, 6587),
      src(SOURCE.scHell, 13012),
      src(SOURCE.maxrollAttackSpeed),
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
  milestones: mergeMilestones(
    { gear: EARLY_GEAR, shops: [], farms: [], quests: [], notes: [] },
    EARLY_SUPPORT_MILESTONES,
    MID_MILESTONES,
    { gear: LATE_GEAR, shops: [], farms: [], quests: [], notes: [] },
    LATE_SUPPORT_MILESTONES,
    QUEST_MILESTONES,
    NOTE_MILESTONES,
  ),
  endgame: ENDGAME,
}
