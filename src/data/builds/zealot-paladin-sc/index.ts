import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { ENDGAME } from './endgame'
import { PHASES } from './phases'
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

export const zealotPaladinSc: CharacterBuild = {
  id: 'zealot-paladin-sc',
  name: 'Zealot Paladin',
  classId: 'paladin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  summary:
    'A physical Zealot Paladin for Softcore. Level with Holy Fire and one point in Zeal to 29, respec at 30 into Fanaticism, Zeal and Sacrifice, then build into a fast boss killer by 75.',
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
    why: 'You want a simple melee character that charges in and deletes monsters with fast swings. Turn on Fanaticism, Zeal through packs and Smite bosses when you need reliable damage.',
    strengths: [
      'Fast melee damage that clears packs and bosses.',
      'Easy to learn and forgiving while leveling with Holy Fire.',
      'Strong boss killer with Crushing Blow and Smite.',
      'Farms most areas once geared.',
      'Can take on Ubers with the right gear.',
    ],
    goodToKnow: [
      'You level with Holy Fire to 29, respec at 30 into Fanaticism, Zeal and Sacrifice, and reach the endgame setup at 75.',
      'Your damage is physical only, so keep Decrepify or Bone Break in mind for physical immunes.',
      'You are gear dependent once Fanaticism takes over.',
      'Weapon damage and attack speed matter most, so upgrade your weapon when you can.',
      'Zeal does not use Faster Cast Rate; only chase FCR for a Teleport swap.',
    ],
    sources: [
      src(SOURCE.maxrollZealot),
      src(SOURCE.zealotGuide, 1139),
      src(SOURCE.zealotGuide, 1152),
      src(SOURCE.maxrollLeveling),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES),
  endgame: ENDGAME,
}
