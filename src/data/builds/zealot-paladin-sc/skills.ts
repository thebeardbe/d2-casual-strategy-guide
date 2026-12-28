import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.zealotGuide, at, extra)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollZealot)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)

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

const resistFireSources = [guide(164), leveling()]
const holyFireSources = [guide(168), leveling()]
const holyFireKeepSources = [guide(181), leveling()]
const respecSources = [guide(204), guide(213), endgame()]
const utilitySources = [endgame(), guide(292)]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Might',
      tree: 'offensive',
      sources: [guide(145), leveling()],
    },
    {
      level: 3,
      skill: 'Sacrifice',
      tree: 'combat',
      sources: [guide(153), leveling()],
    },
    {
      level: 3,
      skill: 'Resist Fire',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'Den of Evil quest point. MrLlamaSC says the Den of Evil point can go into Sacrifice; Maxroll leveling puts it in Resist Fire, which is the useful Holy Fire synergy.',
      sources: [leveling(), normal(691)],
    },
    ...steps(4, 5, 'Resist Fire', 'defensive', { sources: resistFireSources }),
    ...steps(6, 11, 'Holy Fire', 'offensive', { sources: holyFireSources }),
    {
      level: 12,
      skill: 'Zeal',
      tree: 'combat',
      note: 'One point only: two quick hits avoid attack lock while Holy Fire carries the damage.',
      sources: [guide(172), leveling()],
    },
    ...steps(13, 18, 'Holy Fire', 'offensive', { sources: holyFireKeepSources }),
    {
      level: 19,
      skill: 'Holy Fire',
      tree: 'offensive',
      sources: holyFireKeepSources,
    },
    {
      level: 19,
      skill: 'Resist Fire',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'Radament quest point placed at level 19 in Act 2 Normal and put into Resist Fire per the Maxroll leveling guide.',
      sources: [leveling()],
    },
    ...steps(20, 26, 'Holy Fire', 'offensive', { sources: holyFireKeepSources }),
    {
      level: 27,
      skill: 'Resist Fire',
      tree: 'defensive',
      derived: true,
      note: 'Holy Fire hits the 20 point cap at level 26, so the level 27 point goes to Resist Fire. MrLlamaSC says to keep pumping Holy Fire through 29 in the guide, but D2 caps skills at 20 and the playthrough shifts to Resist Fire once Holy Fire is maxed.',
      sources: [guide(181), normal(2853), leveling()],
    },
    {
      level: 27,
      skill: 'Resist Fire',
      tree: 'defensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Izual grants two skill points in Act 4 Normal; both go into Resist Fire because it is the Holy Fire synergy and the route is about to respec at 30.',
      sources: [leveling(), normal(2853)],
    },
    ...steps(28, 29, 'Resist Fire', 'defensive', {
      derived: true,
      note: 'Continues the Resist Fire synergy until the level 30 respec.',
      sources: [guide(181), normal(2853), leveling()],
    }),
  ],
  respecLevel: 30,
  postRespec: [
    {
      level: 30,
      skill: 'Might',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Blessed Aim, Concentration and Fanaticism in D2.',
      sources: [endgame()],
    },
    {
      level: 30,
      skill: 'Blessed Aim',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Concentration and Fanaticism in D2.',
      sources: [endgame()],
    },
    {
      level: 30,
      skill: 'Concentration',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Fanaticism in D2.',
      sources: [endgame()],
    },
    {
      level: 30,
      skill: 'Sacrifice',
      tree: 'combat',
      derived: true,
      note: 'One point for Zeal and its damage synergy, then maxed after Zeal.',
      sources: [guide(240), endgame()],
    },
    {
      level: 30,
      skill: 'Smite',
      tree: 'combat',
      derived: true,
      note: 'One point wonder for bosses and prerequisite for Holy Shield in D2.',
      sources: [endgame()],
    },
    {
      level: 30,
      skill: 'Zeal',
      tree: 'combat',
      count: 7,
      derived: true,
      note: 'Opens with 7 Zeal at the respec, then finishes maxing it next.',
      sources: [guide(240), endgame()],
    },
    {
      level: 30,
      skill: 'Fanaticism',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'MrLlamaSC maxes Fanaticism first. Maxroll lists Zeal first in its endgame order; the leveling route follows MrLlamaSC and still maxes all three.',
      sources: [guide(253), endgame()],
    },
    {
      level: 30,
      skill: 'Holy Shield',
      tree: 'combat',
      count: 1,
      derived: true,
      note: 'One point early so block can be checked with Holy Shield on. MrLlamaSC usually adds more in Nightmare.',
      sources: [guide(217), endgame()],
    },
    ...steps(31, 43, 'Zeal', 'combat', {
      derived: true,
      note: 'Finish maxing Zeal after Fanaticism.',
      sources: [guide(271), endgame()],
    }),
    {
      level: 44,
      skill: 'Charge',
      tree: 'combat',
      derived: true,
      note: 'One point for mobility. The playthrough takes Charge around level 42; the exact level here is a derived placement in the 40s.',
      sources: [endgame(), nightmare(4027), guide(292)],
    },
    {
      level: 45,
      skill: 'Prayer',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite for Cleansing and Vigor in D2.',
      sources: [endgame()],
    },
    {
      level: 46,
      skill: 'Cleansing',
      tree: 'defensive',
      derived: true,
      note: 'One point utility from Maxroll final plan, placed in the 40s with MrLlamaSC utility comment.',
      sources: utilitySources,
    },
    {
      level: 47,
      skill: 'Vigor',
      tree: 'defensive',
      derived: true,
      note: 'One point mobility from Maxroll final plan, placed in the 40s with MrLlamaSC utility comment.',
      sources: utilitySources,
    },
    ...steps(48, 66, 'Sacrifice', 'combat', {
      derived: true,
      note: 'Max Sacrifice after Zeal for Zeal damage synergy.',
      sources: [guide(271), endgame()],
    }),
    ...steps(67, 75, 'Holy Shield', 'combat', {
      derived: true,
      note: 'Remaining points to level 75 go into Holy Shield; max it next, then Defiance and/or Resist Lightning per Maxroll.',
      sources: [endgame()],
    }),
  ],
  respecNote:
    'At level 30 use the Akara respec from Den of Evil to leave Holy Fire for Fanaticism, Zeal and Sacrifice. The generic Maxroll Paladin leveling guide respecs at 19 into Blessed Hammer; that is a different leveling route and is not used for this Zealot. The 33 points at level 30 are 29 level-up points plus the four Normal-difficulty quest points from Den of Evil, Radament and Izual.',
  respecSources: [...respecSources, src(SOURCE.maxrollLeveling)],
}
