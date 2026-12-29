import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src } from './sources'
import { SKILL_PLAN } from './skills'
import { STAT_PLAN } from './stats'
import { PHASES } from './phases'
import { EARLY_MILESTONES } from './milestones-early'
import { EARLY_QUEST_MILESTONES } from './milestones-early-quests'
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

export const whirlwindBarbarianSc: CharacterBuild = {
  id: 'whirlwind-barbarian-sc',
  name: 'Whirlwind Barbarian',
  classId: 'barbarian',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Whirlwind Barbarian that levels as a Double Swing and Frenzy melee Barbarian, switches to Whirlwind at 31 and clears Hell with spinning physical damage, Battle Orders buffs and a Might mercenary. It is item dependent from the start, but Obedience or dual Grief Phase Blades make it a strong Chaos Sanctuary, Pit and Travincal farmer.',
  playstyleTags: [
    'Melee',
    'Physical damage',
    'Spin to win',
    'Weapon dependent',
    'Party buffs',
    'Crowd control',
    'Gear dependent',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a physical melee Barbarian that spins through packs with Whirlwind while Battle Orders keeps you tanky. Level as Double Swing and Frenzy to 30, switch at 31 and build toward Obedience or dual Grief Phase Blades.',
    strengths: [
      'Whirlwind hits everything around you while moving, so packs and bosses both die to one skill.',
      'Battle Orders, Battle Command, Shout and Battle Cry make you and your party much tankier and more accurate.',
      'Obedience and Insight are cheap polearm runewords that carry Hell, and dual Grief Phase Blades are a strong endgame target.',
      'One point Berserk, Grim Ward, Bone Break and a Decrepify mercenary cover physical immunes.',
      'Strong farmer for Chaos Sanctuary, The Pit, Travincal and Eldritch once geared.',
    ],
    goodToKnow: [
      'You cannot drink potions while spinning, and Whirlwind costs 12.5 to 13 mana per spin, so Insight, mana leech and plus mana charms matter.',
      'Whirlwind can miss, and chance to hit scales with your character level as well as attack rating, so stay over-leveled and stack attack rating.',
      'Physical immunes need Berserk, Bone Break, Grim Ward or the mercenary Decrepify from The Reaper\'s Toll.',
      'Attack speed matters for long spins: 4 frames is the fastest one-handed tick and a Phase Blade needs 13% IAS; short whirlwinds still hit frames 4 and 8.',
      'The softcore plan carries no shield and has no block target, so Strength and Dexterity only unlock your weapon and armor bases.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.barbGuide, 180),
      src(SOURCE.scNormal, 221),
      src(SOURCE.scHell, 10331),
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
  milestones: mergeMilestones(EARLY_MILESTONES, EARLY_QUEST_MILESTONES, MID_MILESTONES, LATE_MILESTONES, NOTE_MILESTONES),
  endgame: ENDGAME,
}
