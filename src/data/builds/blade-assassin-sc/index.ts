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

export const bladeAssassinSc: CharacterBuild = {
  id: 'blade-assassin-sc',
  name: 'Blade Assassin',
  classId: 'assassin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Blade Assassin that levels with Blade Sentinel from level 6 and Blade Fury from 18, adds Death Sentry for corpse explosion clear, and uses Fade, Cloak of Shadows and Mind Blast for defense. Softcore has no block target, so Strength and Dexterity only unlock gear and attack rating while spare points and the Lam Esen points go into Vitality.',
  playstyleTags: [
    'Blade skills',
    'Physical damage',
    'Melee and ranged',
    'Death Sentry',
    'Crowd control',
    'Softcore friendly',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a physical Assassin that throws blades from range and melts packs with Death Sentry corpse explosions. Level with Blade Sentinel from level 6 and Blade Fury from 18, add Fade and crowd control, and keep Strength and Dexterity only for gear and attack rating.',
    strengths: [
      'Blade Fury is strong single-target physical damage once your attack rating is fixed.',
      'Blade Sentinel adds supplemental damage and pseudo AOE while you move.',
      'Death Sentry corpse explosions clear packs after the first kill.',
      'Fade, Cloak of Shadows and Mind Blast give resistances and strong crowd control.',
      'The Countess, Lower Kurast, Mephisto, Eldritch and Shenk are starter-friendly farms.',
      "Cheap Cleglaw's, Angelic, Hsarus' and Sigon's pieces carry the early game and Stealth plus Insight go a long way.",
    ],
    goodToKnow: [
      'No respec is required: the plan levels with blades from level 6, and the level 75 respec is optional cleanup.',
      'Blade Fury applies crushing blow, open wounds and leech while Blade Sentinel does not.',
      'Attack rating is the real bottleneck, so stack flat attack rating before damage mods.',
      'Blade Shield uses weapon durability, so never cast it with an ethereal weapon such as ethereal Plague.',
      'Softcore has no block target, so Strength and Dexterity are for gear and attack rating and spare points go into Vitality.',
      'Blade Fury is a fixed 5 frames per attack with a wind-up; Burst of Speed is mostly for movement and Blade Sentinel setup.',
      'Cap cold, fire and lightning resistance at 75% before Hell and keep a physical immunity answer such as Decrepify, Amplify Damage or Bone Break.',
    ],
    sources: [
      src(SOURCE.maxrollBlade),
      src(SOURCE.scNormal, 122),
      src(SOURCE.scNormal, 501),
      src(SOURCE.scHell1, 900),
      src(SOURCE.rotwNormal, 9771),
      src(SOURCE.rotwNightmare, 2970),
      src(SOURCE.scNightmare, 8664),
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
