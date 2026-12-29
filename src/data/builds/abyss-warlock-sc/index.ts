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

export const abyssWarlockSc: CharacterBuild = {
  id: 'abyss-warlock-sc',
  name: 'Abyss Warlock',
  classId: 'warlock',
  mode: 'softcore',
  versions: ['d2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Abyss Warlock that levels with Miasma Bolt and Miasma Chains, respecs at 40 into the full Chaos, Demon and Sigil kit, and clears Hell with magic damage plus Sigil: Death fire splash. Cheap Spirit, Lore, Stealth and Ancients\' Pledge gear carries the campaign, then Void, Enigma and a caster Book finish the build.',
  playstyleTags: [
    'Caster',
    'Magic damage',
    'Ranged',
    'Area damage',
    'Boss killer',
    'Crowd control',
    'Gear friendly',
    'Softcore friendly',
  ],
  overview: {
    why: 'You want a ranged magic caster that clears packs with Miasma Chains and melts bosses with Abyss. Level with Chaos skills, respec at 40 into the full kit, and finish Hell with cheap runewords and a strong endgame caster setup.',
    strengths: [
      'Miasma Chains clears whole packs from range and can anchor up to ten chains.',
      'Abyss adds strong single-target damage and crowd control for bosses and elites.',
      'Sigil: Death adds fire splash to handle Magic Immune monsters.',
      'Cheap Spirit, Lore, Stealth and Ancients\' Pledge gear carries the campaign.',
      'Consume and Summon Defiler add magic damage before boss fights.',
      'Strong Hell farmer for Countess, Andariel, Cows, Mephisto, Chaos Sanctuary and Terror Zones.',
    ],
    goodToKnow: [
      'You level with Miasma Bolt and Miasma Chains, then respec at level 40 into Chaos, Demon and Sigil skills.',
      'Strength and Dexterity only unlock gear; all damage comes from skills, +skills, +% magic damage and -enemy magic resistance.',
      'Maxroll\'s printed respec includes Nightmare quest points; this plan uses 43 points at 40 and saves Nightmare and Hell quest points for the Endgame page.',
      'Cap fire, lightning and cold resistance at 75% before Hell, and skip Magic Immune packs or use Sigil: Death while you wait for Black Cleft.',
      'FCR speeds up your casts but does not reduce spell cooldowns; aim for 75% first and 125% later.',
      'Softcore has no block target, so spare points go into Vitality for 3 life each.',
    ],
    sources: [
      src(SOURCE.maxrollEndgame),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.icyMagic),
      src(SOURCE.icyRotw),
      src(SOURCE.uw, ts(124, 19)),
      src(SOURCE.hch, ts(0, 8)),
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
