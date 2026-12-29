import type { BuildMilestones, CharacterBuild } from '../types'
import { SOURCE, SOURCES, src, ts } from './sources'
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

export const kicksinAssassinSc: CharacterBuild = {
  id: 'kicksin-assassin-sc',
  name: 'Kicksin Assassin',
  classId: 'assassin',
  mode: 'softcore',
  versions: ['d2r', 'd2r-rotw'],
  lastLevel: 75,
  summary:
    'A Softcore Kicksin Assassin that levels with Dragon Talon from level 2 and turns boot damage, Crushing Blow and Open Wounds into boss kills. Fade, Venom, Death Sentry and crowd control carry Hell, and cheap runewords like Black, Duress, Spirit and Sanctuary cover the gear.',
  playstyleTags: [
    'Kicks',
    'Physical damage',
    'Melee',
    'Crushing Blow',
    'Crowd control',
    'Softcore friendly',
    'Boss killer',
    'Solo friendly',
  ],
  overview: {
    why: 'You want a physical kicker that turns boot damage, Crushing Blow and Open Wounds into boss kills. Level with Dragon Talon from level 2, then stack Fade, Venom and Death Sentry and use Cloak of Shadows and Mind Blast to stay safe in melee.',
    strengths: [
      'Kick damage comes from boots and does not need a high-damage weapon.',
      'Crushing Blow and Open Wounds carry high-health bosses and Ubers.',
      'Fade, Cloak of Shadows and Mind Blast give strong melee defenses and crowd control.',
      'Death Sentry corpse explosions clear packs while you kick.',
      'Budget gear works: Black flail, Goblin Toe, Duress, Lore, Spirit and Sanctuary cover the game.',
      'The build is made for Uber Tristram and the Mini Ubers.',
    ],
    goodToKnow: [
      'Kicks use boot damage only; the weapon is a stat stick for Crushing Blow, IAS, +skills and procs.',
      "Deadly Strike does not apply to kicks, so ignore the deadly strike on Guillaume's Face and Gore Rider.",
      "You level kick-first from level 2; an optional respec at 75 trims Burst of Speed into Death Sentry, and Maxroll's trap leveling route is a faster alternative.",
      'Bring a Cannot Be Frozen source and cap fire, lightning and cold resistance at 75% before Hell.',
      'Softcore has no block target, so put spare points into Vitality and raise Strength only for your boots and shield.',
      'Ubers want level 90 or higher because attack rating and character level matter.',
    ],
    sources: [
      src(SOURCE.maxrollKicksin),
      src(SOURCE.maxrollLeveling),
      src(SOURCE.kickGuide, ts(15, 0)),
      src(SOURCE.speedrun, ts(41, 34)),
      src(SOURCE.procsin, ts(3, 47)),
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
