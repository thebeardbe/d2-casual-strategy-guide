import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ms, hms } from './sources'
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

export const mageSummonNecromancerSc: CharacterBuild = {
  id: 'mage-summon-necromancer-sc',
  name: 'Mage Summon Necromancer',
  classId: 'necromancer',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Mage Summon Necromancer that levels skeleton mages from level 1 with no respec, maxes Raise Skeletal Mage, Skeleton Mastery and Lower Resist, and clears Hell with cheap Spirit, Lore, Stealth and Ancient\'s Pledge gear.',
  playstyleTags: [
    'Summons',
    'Elemental damage',
    'Ranged army',
    'Lower Resist',
    'No respec needed',
    'Gear friendly',
    'Mercenary reliant',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a Necromancer whose damage comes from a ranged pack of skeleton mages. Level the mage skills from level 1, keep Clay Golem and the mercenary between you and the monsters, curse with Lower Resist, and upgrade into +skills gear for Hell.',
    strengths: [
      'Skeleton mages attack from range behind Clay Golem and the mercenary, which keeps Softcore forgiving.',
      'Raise Skeletal Mage and Skeleton Mastery have no other damage synergies, so the 41-point core is simple to build.',
      'Lower Resist is the mage damage curse and scales with +skills and spare points.',
      'Cheap gear works: Spirit, Lore, Stealth, Ancient\'s Pledge and a teleport staff cover most of the leveling.',
      'Sunder charms break immunities for the whole mage pack, and +skills raises mage count and damage together.',
      'Softcore has no block target, so Strength only unlocks gear and all spare points go into Vitality.',
    ],
    goodToKnow: [
      'Maxroll has no mage summoner guide, so mage-specific skills, stats and gear come from the MrLlamaSC playthroughs; Maxroll supplies class-generic rules, breakpoints and farming stops.',
      'This is a no-respec plan: level the mage package from level 1 and follow the same 78-point tree at level 75, with the 8 Nightmare and Hell quest points saved for the Endgame page.',
      'The playthrough uses variant rules: no melee summons, no Corpse Explosion, mage-type revives only and no Act 2 mercenary after Normal. Corpse Explosion is the first optional swap if you drop them.',
      'Mages attack with attack speed, not cast speed, and their element is random, so unsummon the ones you do not want.',
      'Amplify Damage does nothing for elemental mages, while Lower Resist does. Keep Amplify Damage at one point only as a prerequisite.',
      'The level pages end at 75 with 78 skill points and 375 stat points including the 5 Normal Lam Esen points; Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
      'You need a mercenary at the start of a game session to get the first corpse and raise the pack.',
    ],
    sources: [
      src(SOURCE.mlNormal, ms(9, 21)),
      src(SOURCE.mlNm, ms(53, 7)),
      src(SOURCE.mlHell, hms(4, 32, 5)),
      src(SOURCE.mrLeveling),
      src(SOURCE.mrSummoner),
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
  milestones: mergeMilestones(
    EARLY_MILESTONES,
    MID_MILESTONES,
    LATE_MILESTONES,
    SHOP_MILESTONES,
    FARM_MILESTONES,
  ),
  endgame: ENDGAME,
}
