import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { NOTE_MILESTONES } from './milestones-notes'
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

export const bowazonSc: CharacterBuild = {
  id: 'bowazon-sc',
  name: 'Physical Bowazon',
  classId: 'amazon',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Physical Bowazon that starts with Critical Strike, Multiple Shot and Guided Arrow, takes an optional level 37 respec and then hunts with Strafe and Guided Arrow. It leans on attack rating, pierce and cheap runewords, and becomes a strong ranged Hell farmer once the bow and caster pieces come together.',
  playstyleTags: [
    'Physical bow damage',
    'Ranged',
    'Strafe',
    'Guided Arrow',
    'Attack rating hungry',
    'Glass cannon',
    'Runeword friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged D2R character that plays with real bows from level 1 and scales on attack rating, pierce and attack speed. Level with Critical Strike, Multiple Shot and Guided Arrow, then add Strafe for Hell packs and farm with cheap runewords.',
    strengths: [
      'Guided Arrow always hits and Strafe adds up to 200% attack rating, so bosses and single targets are comfortable.',
      'Pierce with Razortail or a high Pierce skill multiplies every Strafe and Multiple Shot volley.',
      'Cheap early runewords like Stealth, Zephyr, Insight and Peace carry the whole leveling game.',
      'Ranged damage plus Valkyrie and Decoy keeps packs away and makes Hell farming safe in softcore.',
      'The same character handles Mephisto, Cow Level, Chaos Sanctuary and Baal runs once geared.',
    ],
    goodToKnow: [
      'You level physical from level 1 with Critical Strike, Magic Arrow and Multiple Shot; there is no elemental respec route on this page.',
      'Dexterity adds bow damage and attack rating, while Strength only unlocks gear. A bow is two-handed, so there is no shield and no block plan.',
      'Attack rating matters more than raw Dexterity early. Penetrate, Strafe and Angelic pieces carry your hit rate.',
      'Multiple Shot does 75% weapon damage and caps at 24 arrows. Strafe does full weapon damage but roots you in place.',
      'Physical immunes are the main wall: Atma\'s Scarab Amplify Damage breaks 99% of them, with Magic Arrow and one point in Cold Arrow as backup.',
      'The level 37 respec is optional. If you follow the level-by-level plan you can skip it, though the second free respec at Hell is handy if you want to shift Energy or Dexterity.',
    ],
    sources: [
      src(SOURCE.guide, 55),
      src(SOURCE.maxrollStrafe),
      src(SOURCE.maxrollMultiShot),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.rotwHcHell, 15016),
      src(SOURCE.nightmare1, 5236),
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
  milestones: mergeMilestones(EARLY_MILESTONES, NOTE_MILESTONES, MID_MILESTONES, LATE_MILESTONES),
  endgame: ENDGAME,
}
