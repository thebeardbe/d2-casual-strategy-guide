import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, hms } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { SHOP_MILESTONES } from './milestones-shops'
import { FARM_MILESTONES } from './milestones-farms'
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

export const summonNecromancerSc: CharacterBuild = {
  id: 'summon-necromancer-sc',
  name: 'Summon Necromancer',
  classId: 'necromancer',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Summon Necromancer that levels as a summoner from level 1 with Raise Skeleton and Skeleton Mastery, respecs at level 75 into the final tree, and clears Hell with skeletons, Amplify Damage, Corpse Explosion and a Might mercenary.',
  playstyleTags: [
    'Summons',
    'Physical and fire damage',
    'Crowd control',
    'Safe starter',
    'Gear friendly',
    'Mercenary reliant',
    'Hell farmer',
    'Solo friendly',
  ],
  overview: {
    why: 'You want an army of skeletons to tank and kill while you curse packs and blow up corpses. Level as a summoner from level 1, keep your minions alive with golems and revives, and upgrade into +skills gear and a Might mercenary.',
    strengths: [
      'Skeletons, Clay Golem and revives keep monsters off you and make Softcore forgiving.',
      'Amplify Damage doubles physical damage for the whole army and the physical half of Corpse Explosion.',
      'Cheap starter gear works: Spirit, Lore, Stealth and Ancient\'s Pledge cover most of the leveling.',
      'Strong Hell farmer for Mausoleum, The Pit, Cows, Stony Tombs, Lower Kurast, Mephisto, Eldritch, Shenk and Pindleskin.',
      '+skills gear scales the whole kit at once, from skeleton count to curse radius and Corpse Explosion.',
      'Softcore has no block target, so Strength only unlocks gear and all spare points go into Vitality.',
    ],
    goodToKnow: [
      'You level as a Summoner from level 1 and never need the Maxroll bone leveling route, though that route is faster and uses a level 27 respec.',
      'The level 75 respec spends 78 points on the core three maxed skills and their one-point prerequisites; the 8 Nightmare and Hell quest points go on the Endgame page.',
      'Corpse Explosion is mana-hungry early, so wait for Spirit mana and +skills before leaning on it.',
      'Amplify Damage, Decrepify, Dim Vision and Lower Resist are one-point tools in the final tree; be careful with points in Revive and Skeleton Mages.',
      'Cap fire, cold and lightning resistance at 75% before Hell and use Ancient\'s Pledge if a Spirit shield is not ready.',
      'Strength and Dexterity do not scale skeleton or Corpse Explosion damage; they only unlock gear.',
    ],
    sources: [
      src(SOURCE.mlGuide, 82),
      src(SOURCE.mlNormal, 140),
      src(SOURCE.mrLeveling),
      src(SOURCE.mrSummoner),
      src(SOURCE.purediabloLam),
      src(SOURCE.mlNormal, hms(2, 53, 13)),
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
    SHOP_MILESTONES,
    FARM_MILESTONES,
  ),
  endgame: ENDGAME,
}
