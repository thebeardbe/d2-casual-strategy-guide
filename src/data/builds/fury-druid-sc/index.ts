import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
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

export const furyDruidSc: CharacterBuild = {
  id: 'fury-druid-sc',
  name: 'Fury Druid',
  classId: 'druid',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Fury Werewolf that levels as a melee Druid from level 1 with no mandatory respec, maxes Werewolf, Fury, Lycanthropy and Feral Rage, and finishes Hell with cheap two-handers, Death\'s set and Crescent Moon before upgrading into Jalal\'s Mane, Metamorphosis and Eternity or Breath of the Dying.',
  playstyleTags: [
    'Melee',
    'Shapeshifting',
    'Physical damage',
    'Two handed weapons',
    'Crushing blow',
    'No respec needed',
    'Gear friendly',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a fast two-handed melee Druid that shifts into Werewolf, spins Feral Rage for life steal and clears packs with Fury. Level melee from level 1 with no required respec, lean on crushing blow and Cannot Be Frozen, then upgrade into Jalal\'s Mane, Metamorphosis and a big two-hander for Hell.',
    strengths: [
      'Werewolf and Feral Rage carry early levels with fast frames and life steal.',
      'Fury unlocks at 30 and hits up to 5 times on one target or 5 targets.',
      'Cheap gear works: Steel, Malice, Stealth, Lore, Death\'s set and Crescent Moon cover most of the game.',
      'Crushing blow from Black, Ribcracker, Goblin Toe, Duress and Gore Rider handles bosses.',
      'Heart of Wolverine adds damage and attack rating for you, your mercenary and your Grizzly.',
      'Starter farms are safe on players 1: Countess, The Pit, Andariel, Stony Tomb, Arachnid Lair, Eldritch and Shenk.',
    ],
    goodToKnow: [
      'You level as a melee Druid from level 1 and need no respec before the endgame; the optional Hell respec to Oak Sage is the tanky alternative.',
      'Fury requires one point in Rabies, and Summon Grizzly costs 5 points in total including Raven, Oak Sage, Summon Spirit Wolf and Summon Dire Wolf.',
      'Cannot Be Frozen is mandatory; Death\'s Guard, Raven Frost, Rhyme or a Shael or Cham socket cover it.',
      'Shapeshifted block uses slow hit recovery frames, so the plan runs two-handers and ignores block.',
      'The level pages end at 75 with 78 skill points and 375 stat points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
      "MrLlamaSC's Hardcore Nightmare video for RotW (aIHhK6Llw1Q) is unavailable, so that stage is not cited.",
    ],
    sources: [
      src(SOURCE.maxrollFury),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.furyGuide, ts(1, 30)),
      src(SOURCE.rotwNormal, ts(19, 49)),
      src(SOURCE.scEndgame, ts(9, 48)),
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
