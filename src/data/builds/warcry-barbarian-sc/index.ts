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

export const warcryBarbarianSc: CharacterBuild = {
  id: 'warcry-barbarian-sc',
  name: 'Warcry Singer Barbarian',
  classId: 'barbarian',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore War Cry Singer Barbarian that levels as a Double Swing melee Barbarian, respecs at 31 into War Cry and dual Spirit Crystal Swords, and clears packs with area damage and stun while keeping Battle Orders up. It is cheap to start, strong at crowd control and a good Travincal, Pindleskin and Pit farmer once geared.',
  playstyleTags: [
    'Caster',
    'Physical damage',
    'Area stun',
    'Crowd control',
    'Party buffs',
    'Cheap gear',
    'Softcore friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a caster Barbarian that stuns whole packs with War Cry, buffs you and your party with Battle Orders and starts cheap with two Spirit swords. Level as a Double Swing melee Barbarian, switch at level 31 and blast area damage from there.',
    strengths: [
      'War Cry damages and stuns whole packs, and Battle Cry lowers enemy defense and damage.',
      'Battle Orders and Battle Command make you and your party much tankier.',
      'Cheap to start: dual Spirit Crystal Swords, Lore, Stealth and Rhyme cover the core.',
      'Strong crowd control and a solid Travincal, Pindleskin and Pit farmer once geared.',
      'Physical damage plus stun is safe and forgiving on Softcore.',
    ],
    goodToKnow: [
      'War Cry is a level 30 skill, so you level as a Double Swing and Frenzy melee Barbarian to 30 and respec at 31 after Normal Cows.',
      'Damage is physical, so Hell physical immunes cannot be hurt by War Cry; stun them and let the mercenary kill them or break immunity with Decrepify, Bone Break and Grim Ward.',
      'War Cry is mana hungry; Insight on an Act 2 mercenary, Battle Orders and mana per kill carry your casting costs.',
      'Faster Cast Rate is the main speed stat, with 63, 105 and 200 breakpoints; attack speed does nothing for War Cry.',
      'Dual Spirit Crystal Swords are the cheap core, with Heart of the Oak as the damage upgrade and Spirit Monarch or Stormshield only if you invest heavy Strength.',
    ],
    sources: [
      src(SOURCE.maxrollWarCry),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.barbGuide, 103),
      src(SOURCE.scNormal, 29),
      src(SOURCE.scHell, 367),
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
