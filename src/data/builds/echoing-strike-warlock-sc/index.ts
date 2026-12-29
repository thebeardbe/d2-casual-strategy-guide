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

export const echoingStrikeWarlockSc: CharacterBuild = {
  id: 'echoing-strike-warlock-sc',
  name: 'Echoing Strike Warlock',
  classId: 'warlock',
  mode: 'softcore',
  versions: ['d2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Echoing Strike Warlock that levels with Echoing Strike from level 12, respecs at level 40 into the physical tree, and clears Hell with fast physical blades plus a demon tank. Cheap Stealth, Ancients\' Pledge, Insight and ethereal weapons carry the campaign, then Void, Enigma and a caster Book finish the build, with an optional level 75 respec into Maxroll\'s Hex Purge hybrid.',
  playstyleTags: [
    'Melee hybrid',
    'Physical damage',
    'Magic damage',
    'Faster Cast Rate',
    'Ethereal weapons',
    'Life leech',
    'Demon tank',
    'Gear friendly',
    'Softcore friendly',
  ],
  overview: {
    why: 'You want a Warlock that hits hard with Echoing Strike, ignores weapon speed and turns ethereal two-handers into endgame weapons. Level with Echoing Strike from 12, respec into the physical tree at 40, and optionally switch to Maxroll\'s Hex Purge hybrid at 75 for Hell farming.',
    strengths: [
      'Echoing Strike scales on weapon damage and Faster Cast Rate, so a big slow ethereal weapon is ideal.',
      'Weapons never lose durability, so every ethereal drop is a free 50% damage upgrade.',
      'Life and mana leech both work with Echoing Strike and keep you topped up without Energy.',
      'Blade Warp gives mobility through walls, bars and doorways until Enigma.',
      'The demon package adds a tank, a boss-pulling curse and Consume buffs for bosses.',
      'Strong Hell farmer for Countess, the Pit, Arcane Sanctuary, Mephisto, Cows and Chaos Sanctuary.',
    ],
    goodToKnow: [
      'Echoing Strike uses Faster Cast Rate, not Increased Attack Speed. Attack speed only matters for Mirrored Blades and Cleave.',
      'You level with the physical Echoing Strike tree and respec at level 40 after Insight. At 75 you can optionally respec into Maxroll\'s Hex Purge hybrid with 1 Echoing Strike.',
      'Strength only unlocks gear, and Dexterity handles gear and Attack Rating since patch 3.2. Softcore has no block target, so spare points go into Vitality for 3 life each.',
      'Normal quest skill points land on the level pages. The 8 Nightmare and Hell quest skill points and the 10 Nightmare and Hell Lam Esen stat points are saved for the Endgame page.',
      'Cap fire, lightning and cold resistance at 75% before Hell. Physical immune ghosts in Arcane Sanctuary need the bound demon curse or the Hex Purge hybrid.',
      'Maxroll has no Echoing Strike leveling guide and links the Abyss leveling build; this level plan follows MrLlamaSC\'s Echoing Strike playthrough instead.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollPlanner),
      src(SOURCE.icyPhysical),
      src(SOURCE.icyHexPurge),
      src(SOURCE.normal, ts(1, 51)),
      src(SOURCE.nightmare, ts(41, 43)),
      src(SOURCE.hell, ts(7, 39)),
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
