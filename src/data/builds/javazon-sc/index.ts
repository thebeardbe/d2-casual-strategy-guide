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

export const javazonSc: CharacterBuild = {
  id: 'javazon-sc',
  name: 'Lightning Fury Javazon',
  classId: 'amazon',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Lightning Fury Javazon that levels with Poison Javelin and Exploding Arrow, respecs at 38 into Lightning Fury and Charged Strike, and clears dense Hell packs with pierce and Conviction support. It is ranged, cheap to start and one of the best Hell farmers once the core gear comes together.',
  playstyleTags: [
    'Lightning damage',
    'Ranged',
    'Javelins',
    'Pack clearer',
    'Boss killer',
    'Fast farmer',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged character that clears whole packs of monsters and melts bosses. Level with Poison Javelin and Exploding Arrow, switch to Lightning Fury and Charged Strike at 38, and farm Hell with pierce and Conviction support.',
    strengths: [
      'Lightning Fury with Pierce clears dense packs faster than almost any other build.',
      'Charged Strike is a strong single-target and boss skill that always hits.',
      'Ranged attacks and Valkyrie keep you out of melee danger.',
      'Cheap javelins and runewords carry the leveling, and the endgame farms are strong.',
      'Works well solo and in groups with Lower Resist and Infinity support.',
    ],
    goodToKnow: [
      'You level with Poison Javelin and Exploding Arrow to 38, then respec into Lightning Fury and Charged Strike at Act 4 Nightmare.',
      'Lightning immunes are the main wall; break them with Lower Resist or Infinity, use Charged Strike, or skip them.',
      'Charged Strike and Lightning Fury have no Attack Rating check, so Strength and Dexterity only unlock gear and block.',
      'Pierce is a core damage stat: Razortail plus the Pierce skill reaches 100% and makes every Fury throw hit more targets.',
      'Javelin stacks run out, so keep a second stack and look for Replenish Quantity or refill at a vendor.',
      'The respec at 38 can wait for Act 4 Nightmare when fire immunes show up; the softcore playthrough respecs at the start of Nightmare at the same level.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.javazonGuide, 44),
      src(SOURCE.normal, 9590),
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
