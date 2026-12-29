import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const endgame = (): SourceRef => src(SOURCE.mrSummon)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNightmare, ts(minutes, seconds))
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

const creeperSources = [leveling(), guide(2, 33), normal(5, 31)]
const spiritWolfSources = [leveling(), guide(2, 45), d2data()]
const oakSources = [leveling(), guide(2, 58), d2data()]
const direWolfSources = [leveling(), guide(3, 2), normal(86, 33), nightmare(18, 29)]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 5, 'Poison Creeper', 'offensive', {
      note: 'Poison Creeper is your first pet and carries early packs; re-summon it after each level so it uses the new level.',
      sources: creeperSources,
    }),
    {
      level: 5,
      skill: 'Poison Creeper',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Poison Creeper before the other pets unlock.',
      sources: creeperSources,
    },
    {
      level: 6,
      skill: 'Raven',
      tree: 'offensive',
      note: 'Raven unlocks Summon Spirit Wolf at 6; take Raven first even though Spirit Wolf is the pet you want.',
      sources: [guide(2, 45), normal(24, 49), d2data()],
    },
    {
      level: 7,
      skill: 'Summon Spirit Wolf',
      tree: 'offensive',
      note: 'One point unlocks Summon Dire Wolf at 18 and adds cold damage plus attack rating and defense.',
      sources: spiritWolfSources,
    },
    {
      level: 8,
      skill: 'Oak Sage',
      tree: 'defensive',
      note: 'Oak Sage adds +5% maximum life per level and unlocks Summon Dire Wolf and Heart of Wolverine.',
      sources: oakSources,
    },
    ...steps(9, 17, 'Poison Creeper', 'offensive', { sources: creeperSources }),
    {
      level: 18,
      skill: 'Summon Dire Wolf',
      tree: 'offensive',
      note: 'Summon Dire Wolf unlocks at 18; the wolves double their damage after eating a corpse.',
      sources: [guide(3, 2), guide(16, 33), d2data()],
    },
    ...steps(19, 20, 'Poison Creeper', 'offensive', { sources: creeperSources }),
    {
      level: 20,
      skill: 'Summon Dire Wolf',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Summon Dire Wolf for the level 26 respec budget.',
      sources: [leveling(), d2data()],
    },
    ...steps(21, 24, 'Poison Creeper', 'offensive', { sources: creeperSources }),
    {
      level: 25,
      skill: 'Summon Dire Wolf',
      tree: 'offensive',
      note: 'Summon Dire Wolf reaches 3 before the respec and stays the main physical pet.',
      sources: direWolfSources,
    },
  ],
  respecLevel: 26,
  postRespec: [
    {
      level: 26,
      skill: 'Raven',
      tree: 'offensive',
      count: 5,
      note: 'Five Ravens hits the pet cap; each Raven blinds and deals physical damage.',
      sources: [endgame(), normal(86, 33), d2data()],
    },
    {
      level: 26,
      skill: 'Oak Sage',
      tree: 'defensive',
      note: 'One point is the prerequisite for Summon Dire Wolf and Heart of Wolverine.',
      sources: [leveling(), normal(70, 28), d2data()],
    },
    {
      level: 26,
      skill: 'Summon Spirit Wolf',
      tree: 'offensive',
      note: 'One point is the prerequisite for Summon Dire Wolf.',
      sources: [leveling(), normal(76, 49), d2data()],
    },
    {
      level: 26,
      skill: 'Summon Dire Wolf',
      tree: 'offensive',
      count: 20,
      note: 'Maxed at the respec; three Dire Wolves are your main physical damage and give +15% life per level to the other pets.',
      sources: [endgame(), normal(86, 33), nightmare(18, 29)],
    },
    {
      level: 27,
      skill: 'Raven',
      tree: 'offensive',
      note: 'Raven is first in the Maxroll max order and reaches 20 at level 45.',
      sources: [endgame(), normal(86, 39)],
    },
    {
      level: 28,
      skill: 'Raven',
      tree: 'offensive',
      sources: [endgame(), normal(86, 39)],
    },
    {
      level: 28,
      skill: 'Raven',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Raven before Diablo.',
      sources: [leveling(), endgame()],
    },
    {
      level: 29,
      skill: 'Werebear',
      tree: 'combat',
      note: 'One point gives Werebear form for Shock Wave and a life and defense buff.',
      sources: [endgame(), nightmare(9, 24), d2data()],
    },
    {
      level: 30,
      skill: 'Summon Grizzly',
      tree: 'offensive',
      note: 'Summon Grizzly unlocks at 30 and is a one-point tank; cast it on top of dangerous packs.',
      sources: [endgame(), guide(6, 23), d2data()],
    },
    {
      level: 31,
      skill: 'Maul',
      tree: 'combat',
      derived: true,
      note: 'Maxroll leaves this prerequisite for Shock Wave off its printed one-point list.',
      sources: [d2data(), endgame()],
    },
    {
      level: 32,
      skill: 'Shock Wave',
      tree: 'combat',
      note: 'One point stuns packs while the pets work; staying in Werebear form lowers your pet damage.',
      sources: [endgame(), guide(6, 23), d2data()],
    },
    {
      level: 33,
      skill: 'Poison Creeper',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll leaves this prerequisite for Carrion Vine off its printed list; the Starter variant skips both.',
      sources: [d2data(), endgame()],
    },
    {
      level: 34,
      skill: 'Carrion Vine',
      tree: 'defensive',
      note: 'One point is an optional life-on-corpse pet; skip it on the Starter variant.',
      sources: [endgame(), nightmare(61, 6)],
    },
    ...steps(35, 45, 'Raven', 'offensive', {
      note: 'Raven climbs to 20 by level 45; the flock blinds and adds direct physical damage.',
      sources: [endgame(), normal(86, 39)],
    }),
    ...steps(46, 64, 'Summon Grizzly', 'offensive', {
      note: 'Summon Grizzly is third in the Maxroll max order and reaches 20 at level 64.',
      sources: [endgame(), d2data()],
    }),
    ...steps(65, 75, 'Summon Spirit Wolf', 'offensive', {
      note: 'Summon Spirit Wolf is fourth in the max order and finishes with the Nightmare and Hell quest points.',
      sources: [endgame(), d2data()],
    }),
  ],
  respecNote:
    "Use Akara's free respec in Normal before Mephisto at level 26. The 27 points are 25 level-up points plus Den of Evil and Radament, and go into Raven 5, Oak Sage 1, Summon Spirit Wolf 1 and Summon Dire Wolf 20, which is the full level 26 budget. Maxroll's printed list also omits Maul, Poison Creeper and Werewolf prerequisites; the leveling plan adds Maul at 31 and Poison Creeper at 33, and the Endgame page adds Werewolf 1 before Lycanthropy. The respec replaces the 20 Poison Creeper points once the creeper starts to fade.",
  respecSources: [
    endgame(),
    normal(85, 32),
    normal(86, 26),
    normal(126, 55),
    d2data(),
  ],
}
