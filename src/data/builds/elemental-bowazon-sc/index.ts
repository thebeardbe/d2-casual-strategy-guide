import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { MID_MILESTONES } from './milestones-mid'
import { LATE_MILESTONES } from './milestones-late'
import { NOTE_MILESTONES } from './milestones-notes'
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

export const elementalBowazonSc: CharacterBuild = {
  id: 'elemental-bowazon-sc',
  name: 'Elemental Bowazon',
  classId: 'amazon',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Elemental Bowazon that levels with Fire Arrow and Exploding Arrow, takes one Akara respec at level 49 in Nightmare Act 4, then hunts with Freezing Arrow and Immolation Arrow. It stacks bow skills, attack speed, pierce and mana sustain on cheap runewords before the top-end Faith or Ice bows.',
  playstyleTags: [
    'Cold and fire bow damage',
    'Ranged',
    'Freezing Arrow',
    'Immolation Arrow',
    'Bow skills',
    'Attack speed',
    'Pierce',
    'Mana hungry',
    'Glass cannon',
    'Cheap runewords',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a ranged Amazon that shoots cold and fire arrows from level 1 and never has to stand next to a monster. Level as a fire Exploding Arrow archer, respec once in Nightmare Act 4, then freeze packs with Freezing Arrow and burn cold immunes with Immolation Arrow.',
    strengths: [
      'Both arrows deal full weapon damage in an area and the explosion lands even when the arrow misses, so attack rating is not required for damage.',
      'Freezing Arrow plus Cold Arrow and Immolation Arrow plus Exploding Arrow give two damage types for Hell immunities.',
      'Freezing Arrow still freezes monsters in Hell and adds real safety.',
      'Cheap runewords carry the whole game: Stealth, Zephyr, Edge, Lore, Peace, Insight and Melody.',
      'One free Akara respec in Nightmare Act 4 moves the fire leveling build straight into the dual-element endgame.',
    ],
    goodToKnow: [
      'Explosions ignore attack rating, but the arrow still rolls a hit check to pierce. Keep some attack rating on gear and charms.',
      'Strength only unlocks gear and Dexterity mostly meets bow caps; Vitality takes the spare points because the build has no shield.',
      'Mana is the real early tax. Freezing Arrow costs 36 plus 1 per level, so Energy points, mana per kill and Insight all help.',
      'The level 49 respec is the only planned respec. The 2022 run maxed Exploding Arrow and Fire Arrow while newer runs max Immolation Arrow with Exploding Arrow as its synergy.',
      'Some bosses roll both cold and fire immune. Skip them or let the Valkyrie and mercenary finish them.',
      "Maxroll's current pages want 100+ Energy while both playthroughs finished on 10 to 25. Pick the mana pool you like and take the points from Vitality.",
    ],
    sources: [
      src(SOURCE.maxFreezing),
      src(SOURCE.maxExploding),
      src(SOURCE.guide, 56),
      src(SOURCE.guide, 235),
      src(SOURCE.frostmaiden, 300),
      src(SOURCE.normal, 139),
      src(SOURCE.nightmare, 8325),
      src(SOURCE.hcNightmare, 7365),
      src(SOURCE.hcNightmare, 7636),
      src(SOURCE.hell, 34),
      src(SOURCE.hell, 236),
      src(SOURCE.hell, 701),
      src(SOURCE.hell, 15740),
      src(SOURCE.hcHell, 15978),
      src(SOURCE.maxLeveling),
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
  milestones: mergeMilestones(EARLY_MILESTONES, MID_MILESTONES, LATE_MILESTONES, NOTE_MILESTONES),
  endgame: ENDGAME,
}
