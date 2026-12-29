import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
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

export const chargedStrikeJavazonSc: CharacterBuild = {
  id: 'charged-strike-javazon-sc',
  name: 'Charged Strike Javazon',
  classId: 'amazon',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Charged Strike Javazon that levels with Poison Javelin and Exploding Arrow, respecs at 38 into Charged Strike and Lightning Strike, and melts bosses and dense Hell packs with lightning bolts, Lower Resist and Infinity support. It is ranged, cheap to start and one of the fastest Uber boss killers once the gear comes together.',
  playstyleTags: [
    'Lightning damage',
    'Ranged',
    'Javelins',
    'Boss killer',
    'Pack clearer',
    'Ubers capable',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged boss killer that is cheap to start and can take down Ubers. Level with Poison Javelin and Exploding Arrow, respec at 38 into Charged Strike and Lightning Strike, and melt bosses with bolts that always hit.',
    strengths: [
      'Charged Strike is one of the best boss and single-target skills in the game and its bolts always hit.',
      'Lightning Strike clears spread-out packs and is a Charged Strike synergy.',
      'Ranged attacks and Valkyrie keep you out of melee danger.',
      'Cheap javelins and runewords carry the leveling, and the endgame farms are strong.',
      'Lower Resist, Infinity and Crack of the Heavens break lightning immunes and the build can take on Ubers.',
    ],
    goodToKnow: [
      'You level with Poison Javelin and Exploding Arrow to 38, then respec into Charged Strike and Lightning Strike.',
      'Lightning immunes are the main wall; break them with Lower Resist, Infinity or Crack of the Heavens, use Jab or the mercenary, or skip them.',
      "Charged Strike's bolts always release and Lightning Strike needs no Attack Rating check, so Strength and Dexterity only unlock gear and block.",
      'Position yourself at 3, 6, 9 or 12 o\'clock on bosses so more Charged Strike bolts land.',
      'Javelin stacks run out, so keep a second stack and look for Replenish Quantity or refill at a vendor.',
      'The level 38 respec can wait for Act 4 Nightmare when fire immunes show up; the softcore playthrough respecs at the start of Nightmare around the same level.',
    ],
    sources: [
      src(SOURCE.maxrollLightningStrike),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.javazonGuide, 418),
      src(SOURCE.normal, 13420),
      src(SOURCE.patch24),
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
    EARLY_MILESTONES,
    MID_MILESTONES,
    LATE_MILESTONES,
    QUEST_MILESTONES,
    NOTE_MILESTONES,
  ),
  endgame: ENDGAME,
}
