import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { LEVEL_NOTES } from './milestones-notes'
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

export const bloodBoilWarlockSc: CharacterBuild = {
  id: 'blood-boil-warlock-sc',
  name: 'Blood Boil Warlock',
  classId: 'warlock',
  mode: 'softcore',
  versions: ['d2r-rotw'],
  lastLevel: 75,
  summary:
    "A Softcore Blood Boil Warlock that levels as a Demon-tree summoner from level 2 with no respec, using Summon Goatman, Summon Tainted and Blood Boil with Engorge to clear Hell with fire and physical damage. Cheap Stealth, Leaf, Spirit, Lore, Authority and Ancients' Pledge gear carries the campaign, then Enigma, Obsession or Mang Song's Lesson, an Ars Book and a fire sunder finish the build.",
  playstyleTags: [
    'Caster',
    'Summoner hybrid',
    'Fire damage',
    'Physical damage',
    'Area damage',
    'Ranged',
    'Demon army',
    'Gear friendly',
    'Softcore friendly',
  ],
  overview: {
    why: 'You want a Warlock that clears packs by boiling demon life for fire and physical area damage while Summon Tainted and Goatman do the ranged and boss work. Level the Demon tree from level 2 with no respec, add Engorge at 24 for the Blood Boil loop, and finish Hell with cheap runewords and a fire sunder.',
    strengths: [
      'Blood Boil hits an area around every demon and has no cast delay, so FCR speeds it up.',
      'Summon Tainted adds strong ranged Fire damage and carries boss fights while Blood Boil clears packs.',
      'Summon Goatman and Blood Oath keep packs off you, and Engorge heals demons while adding damage reduction, life steal and attack speed.',
      "Cheap Stealth, Leaf, Spirit, Lore, Authority, Ancients' Pledge and Rhyme gear carries the whole campaign.",
      'Blood Boil is split fire and physical, so the physical half grinds fire immunes like the Countess and Hell Ancients.',
      'The leveling route takes the Demon tree from level 2 with no respec, and the 8 Nightmare and Hell quest points all go into Engorge.',
    ],
    goodToKnow: [
      'Blood Boil is cast-speed limited with no cast delay and scales with FCR; aim for 75% first and 125% later.',
      'Blood Boil and Summon Tainted are both Fire skills, so +Fire skills from Leaf and later Flickering Flame boost both.',
      'Sunder charms work for the Tainted, but -% enemy fire resistance and +% fire damage only scale Blood Boil, not the Tainted\'s fireballs.',
      'Spread demons out because overlapping demons only produce one Blood Boil explosion.',
      'The plan follows MrLlamaSC\'s no-respec Demon playthrough for levels 1-75 and uses Maxroll Standard as the level 99 target; Maxroll has no Blood Boil leveling guide.',
      'Normal quest skill points land on the level pages. The 8 Nightmare and Hell quest skill points and the 10 Nightmare and Hell Lam Esen stat points are saved for the Endgame page.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollPlanner),
      src(SOURCE.icyBB),
      src(SOURCE.icySkills),
      src(SOURCE.icyOverview),
      src(SOURCE.normal, ts(0, 50)),
      src(SOURCE.hell, ts(74, 11)),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES, {
    gear: [],
    shops: [],
    farms: [],
    quests: [],
    notes: LEVEL_NOTES,
  }),
  endgame: ENDGAME,
}
