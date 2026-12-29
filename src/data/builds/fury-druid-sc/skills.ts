import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFury)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = (): SourceRef => src(SOURCE.d2data)

interface StepOptions {
  count?: number
  quest?: string
  note?: string
  derived?: boolean
  sources: SourceRef[]
}

function steps(
  from: number,
  to: number,
  skill: string,
  tree: SkillTree,
  options: StepOptions,
): SkillStep[] {
  const out: SkillStep[] = []
  for (let level = from; level <= to; level += 1) {
    out.push({
      level,
      skill,
      tree,
      ...(options.count !== undefined ? { count: options.count } : {}),
      ...(options.quest ? { quest: options.quest } : {}),
      ...(options.note ? { note: options.note } : {}),
      ...(options.derived ? { derived: true } : {}),
      sources: options.sources,
    })
  }
  return out
}

const werewolfSources = [rotwNormal(10, 3), rotwNormal(31, 17), normal(5, 2)]
const lycanthropySources = [rotwNormal(31, 29), guide(1, 30), normal(5, 2)]
const feralRageSources = [guide(5, 40), normal(14, 32), rotwHell(0, 53)]
const furySources = [endgame(), guide(6, 18), hell(71, 11)]

const level75Tree: SkillStep[] = [
  {
    level: 75,
    skill: 'Werewolf',
    tree: 'combat',
    count: 20,
    derived: true,
    note: 'Max Werewolf first; it gives attack speed, attack rating and life.',
    sources: werewolfSources,
  },
  {
    level: 75,
    skill: 'Lycanthropy',
    tree: 'combat',
    count: 20,
    derived: true,
    note: 'Max Lycanthropy for 5% more life and longer Werewolf duration per point.',
    sources: lycanthropySources,
  },
  {
    level: 75,
    skill: 'Fury',
    tree: 'combat',
    count: 20,
    derived: true,
    note: 'Max Fury as the main damage skill; it has no synergies.',
    sources: furySources,
  },
  {
    level: 75,
    skill: 'Feral Rage',
    tree: 'combat',
    count: 15,
    derived: true,
    note: 'The leftover points go here for the 20 second red ball and life steal.',
    sources: feralRageSources,
  },
  {
    level: 75,
    skill: 'Rabies',
    tree: 'combat',
    derived: true,
    note: 'One point is the mandatory prerequisite for Fury; Maxroll omits it from the printed list.',
    sources: [d2data(), guide(4, 3)],
  },
  {
    level: 75,
    skill: 'Oak Sage',
    tree: 'defensive',
    derived: true,
    note: 'One point unlocks Heart of Wolverine and also opens the Summon Grizzly chain.',
    sources: [d2data(), endgame()],
  },
  {
    level: 75,
    skill: 'Heart of Wolverine',
    tree: 'defensive',
    derived: true,
    note: 'One point on the level pages; the Endgame points take it to 3 for more physical damage and attack rating.',
    sources: [endgame(), guide(1, 47)],
  },
]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Werewolf',
      tree: 'combat',
      note: 'Shift into Werewolf immediately; each point improves attack speed and gives 15% attack rating.',
      sources: werewolfSources,
    },
    {
      level: 3,
      skill: 'Werewolf',
      tree: 'combat',
      note: 'Werewolf keeps building as your first attack.',
      sources: werewolfSources,
    },
    {
      level: 3,
      skill: 'Werewolf',
      tree: 'combat',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Werewolf for faster frames and more attack rating.',
      sources: [leveling(), rotwNormal(10, 3)],
    },
    ...steps(4, 6, 'Werewolf', 'combat', {
      note: 'Six points in Werewolf take a large axe from 13 to 10 frames with no IAS on gear.',
      sources: werewolfSources,
    }),
    {
      level: 7,
      skill: 'Lycanthropy',
      tree: 'combat',
      note: 'First Lycanthropy point once Werewolf has bought the early frames.',
      sources: lycanthropySources,
    },
    ...steps(8, 10, 'Werewolf', 'combat', { sources: werewolfSources }),
    {
      level: 11,
      skill: 'Lycanthropy',
      tree: 'combat',
      note: 'A little extra life and duration while you wait for Feral Rage at 12.',
      sources: lycanthropySources,
    },
    {
      level: 12,
      skill: 'Feral Rage',
      tree: 'combat',
      note: 'Feral Rage unlocks at 12; hit once to start the red ball, then refresh it every 20 seconds.',
      sources: feralRageSources,
    },
    ...steps(13, 17, 'Werewolf', 'combat', {
      note: 'Keep raising Werewolf toward the attack speed breakpoints.',
      sources: werewolfSources,
    }),
    {
      level: 18,
      skill: 'Rabies',
      tree: 'combat',
      derived: true,
      note: 'One point in Rabies is the mandatory prerequisite for Fury; Maxroll leaves it off its printed list.',
      sources: [d2data(), guide(4, 3)],
    },
    {
      level: 19,
      skill: 'Oak Sage',
      tree: 'defensive',
      note: 'One point in Oak Sage unlocks Heart of Wolverine and later the Grizzly chain.',
      sources: [d2data(), guide(1, 47)],
    },
    {
      level: 19,
      skill: 'Feral Rage',
      tree: 'combat',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Feral Rage for stronger life steal on the red ball.',
      sources: [leveling(), guide(5, 40)],
    },
    {
      level: 20,
      skill: 'Heart of Wolverine',
      tree: 'defensive',
      note: 'One point in Heart of Wolverine gives physical damage and attack rating to you, your mercenary and your summons.',
      sources: [endgame(), guide(1, 47)],
    },
    ...steps(21, 24, 'Werewolf', 'combat', {
      note: 'Werewolf climbs toward 20.',
      sources: werewolfSources,
    }),
    {
      level: 25,
      skill: 'Werewolf',
      tree: 'combat',
      sources: werewolfSources,
    },
    {
      level: 26,
      skill: 'Werewolf',
      tree: 'combat',
      note: 'Werewolf reaches 20 at level 26.',
      sources: werewolfSources,
    },
    {
      level: 27,
      skill: 'Lycanthropy',
      tree: 'combat',
      note: 'Lycanthropy becomes the next skill to max.',
      sources: lycanthropySources,
    },
    {
      level: 27,
      skill: 'Lycanthropy',
      tree: 'combat',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Lycanthropy for life and duration.',
      sources: [leveling(), ...lycanthropySources],
    },
    ...steps(28, 29, 'Lycanthropy', 'combat', { sources: lycanthropySources }),
    {
      level: 30,
      skill: 'Fury',
      tree: 'combat',
      note: 'Fury unlocks at 30 and becomes your main damage skill: up to 5 hits on one target or 5 targets.',
      sources: furySources,
    },
    ...steps(31, 49, 'Fury', 'combat', {
      note: 'Fury climbs to 20 at level 49.',
      sources: furySources,
    }),
    ...steps(50, 62, 'Lycanthropy', 'combat', {
      note: 'Lycanthropy climbs to 20 at level 62.',
      sources: lycanthropySources,
    }),
    ...steps(63, 74, 'Feral Rage', 'combat', {
      note: 'Feral Rage gets the leftover points for life steal and a longer red ball refresh.',
      sources: feralRageSources,
    }),
  ],
  respecLevel: 75,
  postRespec: level75Tree,
  respecNote:
    "No respec is needed on the default path: the level pages already follow the 78-point tree. If you spend Akara's free respec at 75, put all 78 points back into the same shape: 20 Werewolf, 20 Lycanthropy, 20 Fury, 15 Feral Rage, 1 Rabies, 1 Oak Sage and 1 Heart of Wolverine. Rabies is the prerequisite for Fury that Maxroll leaves off its printed list. The Endgame page adds the 8 Nightmare and Hell quest skill points: Raven 1, Summon Spirit Wolf 1, Summon Dire Wolf 1, Summon Grizzly 1, Werebear 1, Maul 1 and Heart of Wolverine +2. With Oak Sage already at 1 on the level pages, the full Summon Grizzly chain costs 5 points. The optional Hell switch to Oak Sage is a tanky alternative to Heart of Wolverine.",
  respecSources: [endgame(), guide(1, 30), guide(6, 18), hell(9, 48), rotwHell(172, 36), d2data()],
}
