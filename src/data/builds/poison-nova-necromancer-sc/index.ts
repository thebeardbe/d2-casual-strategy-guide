import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ms } from './sources'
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

export const poisonNovaNecromancerSc: CharacterBuild = {
  id: 'poison-nova-necromancer-sc',
  name: 'Poison Nova Necromancer',
  classId: 'necromancer',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Poison Nova Necromancer that levels poison from level 1 with Poison Dagger and Poison Explosion, respecs at level 31 into the full poison tree, and clears Hell with Lower Resist, Poison Nova, Corpse Explosion and graded gear upgrades.',
  playstyleTags: [
    'Poison caster',
    'Area damage',
    'Corpse Explosion',
    'Curses',
    'Summons as utility',
    'Gear dependent',
    'Slower bosses',
    'Hell farmer',
  ],
  overview: {
    why: 'You want a poison caster that clears packs with Poison Nova and Corpse Explosion while Lower Resist amplifies every damage source. Level with Poison Dagger and Poison Explosion from level 1, respec at 31 for Lower Resist and Poison Nova, and build toward +skills, -enemy poison resistance and Trang-Oul\'s pieces.',
    strengths: [
      'Poison Nova plus Poison Explosion clears dense packs, and Corpse Explosion finishes them.',
      'Lower Resist boosts poison and the fire half of Corpse Explosion, and one point plus +skills covers the curse.',
      'Cheap starter gear works: Spirit, Lore, Stealth, Ancient\'s Pledge and Insight carry the campaign.',
      'One-point Clay Golem, Blood Golem, Iron Golem, Golem Mastery, Summon Resist and Revive give utility blockers and tanks.',
      'Softcore has no block target, so Strength only unlocks gear and every spare point goes into Vitality.',
      'Strong Hell Starter farms in The Pit, Cows, Ruined Temple, Chaos Sanctuary, Diablo, Eldritch and Shenk.',
    ],
    goodToKnow: [
      'The documented route is poison from level 1 with a single respec at level 31. Maxroll\'s leveling guide uses a faster bone route that needs a second respec at 75.',
      'Poison Nova does not stack: a second cast refreshes the 2 second timer but never adds damage per second, so keep casting to refresh it.',
      'Bosses are the weak spot. Use Lower Resist plus repeated Poison Nova, and Corpse Explosion for Andariel.',
      'Strength and Dexterity do not scale poison damage or Corpse Explosion; they only unlock gear.',
      'Cap fire, cold and lightning resistance at 75 before Hell and use Ancient\'s Pledge if a Spirit shield is not ready.',
      'The level pages end at 75 with 78 skill points and 375 stat points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.mlGuide, ms(1, 4)),
      src(SOURCE.mlNormal, ms(20, 5)),
      src(SOURCE.mrPoison),
      src(SOURCE.mrLeveling),
      src(SOURCE.purediabloLam),
      src(SOURCE.icyGuide),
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
