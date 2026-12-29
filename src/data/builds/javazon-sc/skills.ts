import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.javazonGuide, at, extra)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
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

const fireSources = [leveling()]
const poisonSources = [leveling(), normal(708)]
const explodingSources = [leveling(), d2data()]
const respecPrereq = [leveling(), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Fire Arrow',
      tree: 'offensive',
      note: 'Fire Arrow is your first skill and handles Act 1 before Poison Javelin unlocks at level 6.',
      sources: fireSources,
    },
    ...steps(3, 5, 'Fire Arrow', 'offensive', { sources: fireSources }),
    {
      level: 5,
      skill: 'Magic Arrow',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Magic Arrow as in Maxroll; the level placement follows the guide order.',
      sources: [leveling(), d2data()],
    },
    {
      level: 6,
      skill: 'Poison Javelin',
      tree: 'offensive',
      note: 'Poison Javelin is the strongest early skill; one point is also a prerequisite for Lightning Bolt.',
      sources: poisonSources,
    },
    ...steps(7, 10, 'Poison Javelin', 'offensive', { sources: poisonSources }),
    {
      level: 11,
      skill: 'Multiple Shot',
      tree: 'offensive',
      note: 'Multiple Shot is a prerequisite for Exploding Arrow and uses the Magic Arrow point from the Den of Evil.',
      sources: [leveling(), d2data()],
    },
    {
      level: 12,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      note: 'Exploding Arrow comes online at 12 and carries single targets and packs; it needs Fire Arrow and Multiple Shot.',
      sources: explodingSources,
    },
    ...steps(13, 13, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    ...steps(14, 14, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    {
      level: 14,
      skill: 'Fire Arrow',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Fire Arrow as in Maxroll; the level placement follows the guide order.',
      sources: [leveling()],
    },
    ...steps(15, 20, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    {
      level: 20,
      skill: 'Fire Arrow',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Fire Arrow before the level 38 respec, as in Maxroll.',
      sources: [leveling()],
    },
    ...steps(21, 26, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    ...steps(27, 27, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    ...steps(28, 31, 'Exploding Arrow', 'offensive', { sources: explodingSources }),
    ...steps(32, 38, 'Fire Arrow', 'offensive', { sources: fireSources }),
  ],
  respecLevel: 38,
  postRespec: [
    {
      level: 38,
      skill: 'Lightning Fury',
      tree: 'offensive',
      count: 9,
      note: 'Main pack-clearing skill; max it first after the respec. It needs Plague Javelin, which needs Lightning Bolt and Poison Javelin.',
      sources: [leveling(), endgame(), guide(44)],
    },
    {
      level: 38,
      skill: 'Charged Strike',
      tree: 'offensive',
      count: 19,
      note: 'Single-target and boss skill; one more point at 50 maxes it. It needs Power Strike and Lightning Bolt.',
      sources: [leveling(), endgame(), guide(424)],
    },
    {
      level: 38,
      skill: 'Pierce',
      tree: 'defensive',
      count: 3,
      derived: true,
      note: 'Three points now, finished to 5 at 74-75; the printed Maxroll list assumes Nightmare quest points that are not on the level pages. Pierce needs Penetrate and Critical Strike.',
      sources: [leveling(), guide(662), d2data()],
    },
    {
      level: 38,
      skill: 'Dodge',
      tree: 'defensive',
      note: 'One point for the passive defensive line.',
      sources: [leveling(), endgame()],
    },
    {
      level: 38,
      skill: 'Avoid',
      tree: 'defensive',
      note: 'One point; Avoid needs Dodge.',
      sources: [leveling(), endgame(), d2data()],
    },
    {
      level: 38,
      skill: 'Evade',
      tree: 'defensive',
      note: 'One point; Evade needs Avoid.',
      sources: [leveling(), endgame(), d2data()],
    },
    {
      level: 38,
      skill: 'Jab',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point in Jab unlocks Power Strike.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Poison Javelin',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Lightning Bolt.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Power Strike',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Charged Strike and leftover points raise it after 75.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Lightning Bolt',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Charged Strike and Lightning Fury and it is maxed third on the leveling page.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Plague Javelin',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Lightning Fury.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Penetrate.',
      sources: respecPrereq,
    },
    {
      level: 38,
      skill: 'Penetrate',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Pierce.',
      sources: respecPrereq,
    },
    {
      level: 39,
      skill: 'Lightning Fury',
      tree: 'offensive',
      note: 'Max Lightning Fury first after the respec.',
      sources: [leveling(), endgame()],
    },
    ...steps(40, 49, 'Lightning Fury', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 50,
      skill: 'Charged Strike',
      tree: 'offensive',
      note: 'Finish Charged Strike at 20.',
      sources: [leveling(), endgame()],
    },
    {
      level: 51,
      skill: 'Lightning Bolt',
      tree: 'offensive',
      note: 'Max Lightning Bolt third for Lightning Fury and Charged Strike synergy damage.',
      sources: [leveling(), endgame(), nightmare(124)],
    },
    ...steps(52, 69, 'Lightning Bolt', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 70,
      skill: 'Power Strike',
      tree: 'offensive',
      note: 'Put leftover points into Power Strike, the last Maxroll max-out skill before 75.',
      sources: [leveling(), endgame()],
    },
    ...steps(71, 73, 'Power Strike', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 74,
      skill: 'Pierce',
      tree: 'defensive',
      derived: true,
      note: 'The last two points bring Pierce from 3 to 5 and match the printed Maxroll respec list at level 75.',
      sources: [leveling(), guide(662), d2data()],
    },
    ...steps(75, 75, 'Pierce', 'defensive', {
      derived: true,
      sources: [leveling(), guide(662), d2data()],
    }),
  ],
  respecNote:
    'Use Akara\'s free respec at level 38 for 41 points: 37 level-up points plus the 4 Normal quest points, including the 7 one-point prerequisites Maxroll leaves off its printed list. The printed list assumes Nightmare quest points, so Pierce starts at 3 here and the last two points go into Pierce at 74-75.',
  respecSources: [
    leveling(),
    endgame(),
    normal(65),
    nightmare(56),
    guide(44),
    d2data(),
  ],
}
