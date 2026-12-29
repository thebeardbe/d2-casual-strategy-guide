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

export const boneNecromancerSc: CharacterBuild = {
  id: 'bone-necromancer-sc',
  name: 'Bone Necromancer',
  classId: 'necromancer',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Bone Necromancer that levels Teeth and Clay Golem, respecs at level 27 into Bone Spear, Bone Prison, Bone Wall and Corpse Explosion, and clears Hell with Bone Spear, Corpse Explosion and Bone Prison while building toward the Maxroll S16 endgame tree.',
  playstyleTags: [
    'Bone caster',
    'Magic damage',
    'Corpse Explosion',
    'Bone Prison control',
    'One-point curses',
    'Gear dependent',
    'Hell farmer',
    'Softcore friendly',
  ],
  overview: {
    why: 'You want a ranged Magic caster that clears packs with Bone Spear and Corpse Explosion and traps bosses in Bone Prison. Level with Teeth and Clay Golem, respec at 27 into the bone tree, and build toward +skills, 75% or 125% FCR and Enigma.',
    strengths: [
      'Bone Spear and Bone Spirit deal Magic damage, and most monsters have little Magic Damage Reduction.',
      'Corpse Explosion deals 70 to 120% of a corpse\'s life as fire and physical, so magic immunes still die off other bodies.',
      'Bone Prison traps act bosses and dangerous packs, and Bone Wall adds absorb and blocks corridors.',
      'Cheap starter gear works: Stealth, Lore, Spirit, Ancient\'s Pledge and Insight carry the campaign.',
      'Softcore has no block target, so Strength only unlocks gear and every spare point goes into Vitality.',
      'Strong Hell Starter farms in Mausoleum, The Pit, Andariel, Stony Tombs, Ancient Tunnels, Arcane Sanctuary, Lower Kurast, Mephisto, Eldritch, Shenk, Pindleskin and Cows.',
    ],
    goodToKnow: [
      'Teeth does not shotgun: one projectile hits one target, so switch to Bone Spear at 18.',
      'The level plan uses Maxroll\'s one respec at 27 with Corpse Explosion 10. Moving to the exact S16 endgame tree needs a second respec at 75 or keeping Corpse Explosion and finishing Teeth before Bone Spirit.',
      'Cast Amplify Damage before Corpse Explosion to boost its physical half, and use Bone Prison carefully because it aggros monsters from off-screen.',
      'Bosses are easy to trap in Bone Prison and kill with Bone Spear, but do not enter Hell before level 60 with positive resistances.',
      'The 2024 playthrough ended Hell at level 67, so levels 68 to 75 come from Maxroll.',
      'The level pages end at 75 with 78 skill points and 375 stat points. Nightmare and Hell quest points and Lam Esen points belong on the Endgame page.',
    ],
    sources: [
      src(SOURCE.mlGuide, ms(1, 7)),
      src(SOURCE.mlNormal, ms(0, 46)),
      src(SOURCE.mrBone),
      src(SOURCE.mrLeveling),
      src(SOURCE.purediabloLam),
      src(SOURCE.mlHell, hms(2, 8, 12)),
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
