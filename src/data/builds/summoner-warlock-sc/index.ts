import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { MID_PROGRESS_MILESTONES } from './milestones-mid-farms'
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

export const summonerWarlockSc: CharacterBuild = {
  id: 'summoner-warlock-sc',
  name: 'Summoner Warlock',
  classId: 'warlock',
  mode: 'softcore',
  versions: ['d2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Summoner Warlock that levels as a Goatman demon build from level 2, binds a demon at 30 and clears Hell with maxed Goatman, Demonic Mastery and Bind Demon plus Death Mark and Engorge. Cheap Spirit, Lore, Stealth, Authority and Ancients\' Pledge gear carry the campaign, then Enigma, Obsession or Mang Song\'s Lesson and an Occult Tome finish the build.',
  playstyleTags: [
    'Summoner',
    'Physical damage',
    'Demons',
    'Minion army',
    'Fire splash',
    'Boss killer',
    'Gear friendly',
    'Softcore friendly',
  ],
  overview: {
    why: 'You want a Warlock that lets physical demons do the fighting while you direct them with Death Mark, slow packs with Sigil Lethargy and bind a strong demon pet. Level as a Goatman build from level 2, bind a demon at 30 and finish Hell with cheap runewords and an endgame Book setup.',
    strengths: [
      'Maxed Summon Goatman with Demonic Mastery carries the whole campaign as a safe physical damage dealer.',
      'Bind Demon adds a permanent pet with extra affixes and lets you bring a Cursed demon to break physical immunes.',
      'Sigil Lethargy slows bosses and tough elites, and Blood Oath redirects damage to your demons.',
      'Cheap Spirit, Lore, Stealth, Authority, Ancients\' Pledge and Rhyme gear covers most of the leveling.',
      'Strong Hell farmer for Countess, Andariel, Mephisto, Eldritch, Chaos Sanctuary and Hell Terror Zones.',
      'Only one core tree and few prerequisite points, so the leveling plan needs no respec.',
    ],
    goodToKnow: [
      'Summon Goatman is your first and main damage skill; re-summon him after every new rank and after any skill shrine.',
      'Bind Demon needs both Engorge and Summon Defiler plus their prerequisite chains, so those one-pointers are included in the level plan.',
      'Current data puts extra demons at 5 and 10 hard Demonic Mastery points, and Bind Demon hard points gate Champions at 10, Uniques at 15 and Super Uniques at 20.',
      'Normal quest skill points land on the level pages. The 8 Nightmare and Hell quest skill points and 10 Nightmare and Hell Lam Esen stat points are saved for the Endgame page.',
      'Strength only unlocks gear and Vitality gives 3 life per point; Softcore has no block target, so Dexterity stays at base 20.',
      'Maxroll has no Summoner leveling guide and links the Abyss leveling build; this 1-75 plan follows MrLlamaSC\'s Demon playthrough and the Starter planner.',
    ],
    sources: [
      src(SOURCE.maxrollSummoner),
      src(SOURCE.maxrollPlanner),
      src(SOURCE.maxrollAbyssLeveling),
      src(SOURCE.icyMagic),
      src(SOURCE.normal, ts(1, 56)),
      src(SOURCE.nightmare, ts(41, 28)),
      src(SOURCE.hell, ts(4, 37)),
      src(SOURCE.d2data),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, MID_PROGRESS_MILESTONES, LATE_MILESTONES, {
    gear: [],
    shops: [],
    farms: [],
    quests: [],
    notes: LEVEL_NOTES,
  }),
  endgame: ENDGAME,
}
