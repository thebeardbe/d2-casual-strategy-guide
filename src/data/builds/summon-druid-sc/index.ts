import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { QUEST_MILESTONES } from './milestones-quests'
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

export const summonDruidSc: CharacterBuild = {
  id: 'summon-druid-sc',
  name: 'Summon Druid',
  classId: 'druid',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Summon Druid that levels as a summoner from level 1, respecs at 26 into the final pet tree, and clears Hell with Ravens, Dire Wolves, Spirit Wolves, Grizzly and Heart of Wolverine. Cheap +skills gear works, and Enigma, Beast and Jalal\'s Mane are the endgame upgrades.',
  playstyleTags: [
    'Summons',
    'Physical damage',
    'Pet army',
    'Crowd control',
    'Beginner friendly',
    'Gear friendly',
    'Hell farmer',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a pet army that tanks and kills while you stay safe and cast Shock Wave when packs get close. Level as a summoner from level 1, respec at 26 into the final pet tree, then stack +skills and upgrade into Jalal\'s Mane, Enigma and Beast to clear Hell.',
    strengths: [
      'Five Ravens, three Dire Wolves, five Spirit Wolves and one Grizzly fight at the same time once the tree is built.',
      'Summoning tree synergies use soft points from gear, so +skills gear is worth double.',
      'Heart of Wolverine adds physical damage and attack rating for the wolves, bear and mercenary.',
      'Cheap starter gear works: Spirit, Lore, Stealth and Ancient\'s Pledge cover most of the leveling.',
      'One-point Werebear and Shock Wave give a stun cone for dangerous packs.',
      'Starter farms are safe on players 1: Mausoleum, Countess, The Pit, Andariel, Stony Tombs, Arachnid Lair, Lower Kurast, Mephisto, Eldritch, Shenk and Pindleskin.',
    ],
    goodToKnow: [
      'You level as a summoner from level 1 and use Akara\'s free respec in Normal before Mephisto at level 26.',
      'The level pages end at 75 with 78 skill points and 375 stat points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
      '+skills is worth double because gear soft points count for Summoning tree synergies; re-summon pets after spending points or swapping gear.',
      'Physical immunes need Decrepify from The Reaper\'s Toll or Lawbringer, plus Bone Break to sunder them.',
      'Strength and Dexterity only unlock gear, and Energy gets no points; put everything else into Vitality.',
      'Softcore has no block target; Hardcore swaps to Stormshield and maxes Oak Sage.',
    ],
    sources: [
      src(SOURCE.mrSummon),
      src(SOURCE.mrLeveling),
      src(SOURCE.mlGuide, ts(2, 33)),
      src(SOURCE.mlNormal, ts(85, 32)),
      src(SOURCE.mlHell, ts(142, 12)),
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
    QUEST_MILESTONES,
    MID_MILESTONES,
    LATE_MILESTONES,
  ),
  endgame: ENDGAME,
}
