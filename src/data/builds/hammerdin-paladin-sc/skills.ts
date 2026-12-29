import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollHammerdin)
const guide = (at: number): SourceRef => src(SOURCE.hammerGuide, at)
const paladinLv = (at: number): SourceRef => src(SOURCE.paladinLeveling, at)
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

const postRespecSynergies: SkillStep[] = []
for (let level = 38; level <= 70; level += 1) {
  const vigorTurn = (level - 38) % 2 === 0
  postRespecSynergies.push({
    level,
    skill: vigorTurn ? 'Vigor' : 'Concentration',
    tree: vigorTurn ? 'defensive' : 'offensive',
    derived: true,
    ...(level === 38
      ? {
          note: 'Alternate Vigor and Concentration from here. The 8 Nightmare and Hell quest points are saved for the Endgame page.',
        }
      : {}),
    sources: [leveling(), endgame(), guide(250)],
  })
}

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Might',
      tree: 'offensive',
      note: 'Might is the prerequisite for Holy Fire and Blessed Aim.',
      sources: [leveling(), paladinLv(84)],
    },
    {
      level: 3,
      skill: 'Sacrifice',
      tree: 'combat',
      note: 'One point for Zeal later.',
      sources: [leveling(), paladinLv(88)],
    },
    {
      level: 4,
      skill: 'Resist Fire',
      tree: 'defensive',
      note: 'Resist Fire is the Holy Fire damage synergy.',
      sources: [leveling()],
    },
    {
      level: 4,
      skill: 'Resist Fire',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Resist Fire in the Maxroll leveling plan.',
      sources: [leveling(), paladinLv(90)],
    },
    ...steps(5, 5, 'Resist Fire', 'defensive', { sources: [leveling()] }),
    ...steps(6, 9, 'Holy Fire', 'offensive', { sources: [leveling()] }),
    {
      level: 10,
      skill: 'Smite',
      tree: 'combat',
      note: 'One point unlocks Charge now and Holy Shield later.',
      sources: [leveling(), d2data()],
    },
    {
      level: 12,
      skill: 'Charge',
      tree: 'combat',
      note: 'Uses the saved level 11 point.',
      sources: [leveling(), paladinLv(114)],
    },
    {
      level: 12,
      skill: 'Zeal',
      tree: 'combat',
      note: 'One point for the Holy Fire stretch.',
      sources: [leveling(), paladinLv(114)],
    },
    ...steps(13, 15, 'Holy Fire', 'offensive', { sources: [leveling()] }),
    {
      level: 15,
      skill: 'Resist Fire',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Resist Fire in the Maxroll leveling plan.',
      sources: [leveling()],
    },
    ...steps(16, 19, 'Holy Fire', 'offensive', { sources: [leveling()] }),
  ],
  respecLevel: 19,
  postRespec: [
    {
      level: 19,
      skill: 'Might',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Blessed Aim in D2.',
      sources: [leveling(), d2data()],
    },
    {
      level: 19,
      skill: 'Blessed Aim',
      tree: 'offensive',
      count: 8,
      note: 'Maxroll puts 8 points here at the level 19 respec.',
      sources: [leveling()],
    },
    {
      level: 19,
      skill: 'Holy Bolt',
      tree: 'combat',
      derived: true,
      note: 'Prerequisite for Blessed Hammer in D2. Maxroll leaves it off the printed list.',
      sources: [leveling(), d2data()],
    },
    {
      level: 19,
      skill: 'Blessed Hammer',
      tree: 'combat',
      count: 2,
      note: 'Two points at the respec; max Blessed Hammer first.',
      sources: [leveling(), guide(250), d2data()],
    },
    {
      level: 19,
      skill: 'Smite',
      tree: 'combat',
      derived: true,
      note: 'Prerequisite for Charge and Holy Shield in D2.',
      sources: [leveling(), d2data()],
    },
    {
      level: 19,
      skill: 'Charge',
      tree: 'combat',
      note: 'One point for mobility and a Holy Shield prerequisite.',
      sources: [leveling()],
    },
    {
      level: 19,
      skill: 'Concentration',
      tree: 'offensive',
      note: 'One point at the respec; keep it active whenever you cast.',
      sources: [leveling(), endgame()],
    },
    {
      level: 19,
      skill: 'Prayer',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite for Cleansing in D2.',
      sources: [d2data()],
    },
    {
      level: 19,
      skill: 'Defiance',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite for Vigor in D2.',
      sources: [d2data()],
    },
    {
      level: 19,
      skill: 'Cleansing',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite for Vigor in D2.',
      sources: [d2data()],
    },
    {
      level: 19,
      skill: 'Vigor',
      tree: 'defensive',
      count: 2,
      note: 'Maxroll puts 2 points here at the respec.',
      sources: [leveling()],
    },
    ...steps(20, 37, 'Blessed Hammer', 'combat', {
      sources: [leveling(), guide(250)],
    }),
    {
      level: 25,
      skill: 'Vigor',
      tree: 'defensive',
      quest: 'izual',
      derived: true,
      note: 'One Normal Izual point goes into Vigor.',
      sources: [leveling()],
    },
    {
      level: 25,
      skill: 'Blessed Aim',
      tree: 'offensive',
      quest: 'izual',
      derived: true,
      note: 'One Normal Izual point goes into Blessed Aim.',
      sources: [leveling()],
    },
    ...postRespecSynergies,
    ...steps(71, 73, 'Concentration', 'offensive', {
      derived: true,
      note: 'Finish Concentration to 20 after Vigor.',
      sources: [leveling(), endgame(), guide(250)],
    }),
    ...steps(74, 75, 'Blessed Aim', 'offensive', {
      derived: true,
      note: 'Blessed Aim starts after Vigor and Concentration are maxed.',
      sources: [leveling(), endgame(), guide(250)],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 19 before Mephisto to switch from Holy Fire to Blessed Hammer. The 20 points are 18 level-up points plus the Normal Den of Evil and Radament points, and include the Holy Bolt, Might, Prayer, Defiance, Cleansing and Smite prerequisites. Normal Izual adds two more points at level 25; Nightmare and Hell quest points wait for the Endgame page.",
  respecSources: [leveling(), guide(214), paladinLv(148), d2data()],
}
