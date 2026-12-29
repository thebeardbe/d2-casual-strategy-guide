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

export const martialArtsAssassinSc: CharacterBuild = {
  id: 'martial-arts-assassin-sc',
  name: 'Martial Arts Assassin',
  classId: 'assassin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore elemental Martial Arts Assassin that levels with Fists of Fire, respecs at level 41 in Act 1 Nightmare into Phoenix Strike, Claws of Thunder and Blades of Ice, and clears Hell with dual claws and crowd control. Mosaic is disabled on Ladder in Season 16, so the default plan keeps the no-Mosaic elemental tree and treats dual Mosaic as an offline or non-Ladder target.',
  playstyleTags: [
    'Martial Arts',
    'Elemental damage',
    'Melee',
    'Charge up combos',
    'Crowd control',
    'Softcore friendly',
    'Claw user',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a melee Assassin that stacks elemental charges and releases them with finishers while freezing packs and blinding danger. Level with Fists of Fire, respec at the end of Act 1 Nightmare into Phoenix Strike, Claws of Thunder and Blades of Ice, and keep Cloak of Shadows and Mind Blast ready.',
    strengths: [
      'Phoenix Strike charge 3 freezes non-unique packs and Claws of Thunder clears them.',
      'Dual claws build two charges per attack and Dragon Claw spends two at once.',
      'Mind Blast, Cloak of Shadows and freezing charges give strong crowd control.',
      'Fists of Fire carries Normal and Blades of Ice or Fists of Fire scale with Phoenix Strike.',
      'Mana after each kill works because the hits are melee attacks, so Energy is not needed.',
      'Cheap claws and runewords like Pattern, Stealth, Lore and Rhyme carry the leveling.',
    ],
    goodToKnow: [
      'You level as elemental Martial Arts from level 6 with Fists of Fire and respec at the end of Act 1 Nightmare at level 41.',
      'The level 41 respec uses 44 points and includes one-point prerequisites the SC video did not name.',
      'Finishers always hit while you have a charge, so attack rating only matters for building charges; Claw Mastery, Blessed Aim and Angelic pieces fix it.',
      'Mosaic is disabled on Ladder in Season 16 and can be built Non-Ladder and in Single Player; the 2026 RotW runs skip it.',
      'Cannot Be Frozen is mandatory, so keep Rhyme, The Spirit Shroud, Raven Frost or the Death\'s Hand and Death\'s Guard pair in mind.',
      'Cap cold, fire and lightning resistance at 75% before Hell, and use thawing and antidote potions for the last gaps.',
    ],
    sources: [
      src(SOURCE.maxrollPS),
      src(SOURCE.scNormal, 1103),
      src(SOURCE.scNormal, 6291),
      src(SOURCE.scNightmare, 4834),
      src(SOURCE.scHell, 16191),
      src(SOURCE.rotwNormal, 6079),
      src(SOURCE.rotwHell, 12504),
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
