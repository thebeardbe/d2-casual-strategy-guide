import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { ENDGAME } from './endgame'
import { PHASES } from './phases'
import { GEAR_PRIORITIES, SCEPTERS, SCEPTER_SOURCES } from './gearPriorities'

function mergeMilestones(...parts: BuildMilestones[]): BuildMilestones {
  return {
    gear: parts.flatMap((part) => part.gear),
    shops: parts.flatMap((part) => part.shops),
    farms: parts.flatMap((part) => part.farms),
    quests: parts.flatMap((part) => part.quests),
    notes: parts.flatMap((part) => part.notes),
  }
}

export const zealotPaladinSc: CharacterBuild = {
  id: 'zealot-paladin-sc',
  name: 'Zealot Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'A physical Zealot Paladin for Softcore. You level with Holy Fire and one point in Zeal to 29, respec at 30 into Fanaticism, Zeal and Sacrifice, then build into a fast melee boss killer that reaches the endgame setup at 75.',
  playstyleTags: [
    'Melee',
    'Physical damage',
    'Fast attacks',
    'Tanky',
    'Boss killer',
    'Easy to learn',
    'Gear dependent',
    'Solo friendly',
  ],
  lastLevel: 75,
  overview: {
    why: 'You want a straightforward melee character that runs up and deletes monsters with fast swings. The Zealot keeps it simple: turn on Fanaticism, Zeal through packs and Smite bosses when you need reliable damage.',
    strengths: [
      'Fast melee damage that clears packs and bosses well.',
      'Easy to learn and forgiving while leveling with Holy Fire.',
      'Strong boss killer with Crushing Blow and Smite.',
      'Farms most areas and can take on Ubers with the right gear.',
    ],
    goodToKnow: [
      'You level with Holy Fire to 29, respec at 30 into Fanaticism, Zeal and Sacrifice, and reach the endgame setup at 75.',
      'Your damage is physical only, so keep Decrepify or Bone Break in mind for physical immunes.',
      'You are gear dependent once Fanaticism takes over, especially on weapon damage and attack speed.',
      'Normal-difficulty level pages assign only the four Normal quest skill points; Nightmare and Hell quest points are covered in the endgame plan.',
    ],
    sources: [
      src(SOURCE.maxrollZealot),
      src(SOURCE.zealotGuide, 1139),
      src(SOURCE.zealotGuide, 1152),
      src(SOURCE.maxrollLeveling),
    ],
  },
  howToUse: [
    'Advice marked derived is inferred from the cited sources or from the level pacing, not stated word for word by a source.',
    'Level pages assign only the four Normal-difficulty quest skill points (Den of Evil +1, Radament +1, Izual +2). The Nightmare and Hell versions add 4 further points in the endgame remaining plan.',
    'Every guide section cites its sources. Open a source to jump to the matching video timestamp or read the article.',
    'When sources disagree, the newer source wins and the notes call out older differences so you can choose.',
    'Base item Strength, Dexterity and level requirements come from the blizzhackers d2data files.',
  ],
  phases: PHASES,
  gearPriorities: GEAR_PRIORITIES,
  scepters: SCEPTERS,
  scepterSources: SCEPTER_SOURCES,
  sources: SOURCES,
  skillPlan: SKILL_PLAN,
  statPlan: STAT_PLAN,
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES),
  endgame: ENDGAME,
}
