import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollLightningStrike)
const patch = (): SourceRef => src(SOURCE.patch24)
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

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Fire Arrow',
      tree: 'offensive',
      note: 'Fire Arrow is your first skill and handles Act 1 before Poison Javelin unlocks at level 6.',
      sources: [leveling()],
    },
    ...steps(3, 5, 'Fire Arrow', 'offensive', { sources: [leveling()] }),
    {
      level: 5,
      skill: 'Magic Arrow',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Magic Arrow as in Maxroll; it unlocks Multiple Shot at 11.',
      sources: [leveling(), d2data()],
    },
    {
      level: 6,
      skill: 'Poison Javelin',
      tree: 'offensive',
      note: 'Poison Javelin is the strongest early skill and one point is the prerequisite chain entry for Lightning Bolt.',
      sources: [leveling(), normal(778), d2data()],
    },
    ...steps(7, 10, 'Poison Javelin', 'offensive', { sources: [leveling(), normal(778), d2data()] }),
    {
      level: 11,
      skill: 'Multiple Shot',
      tree: 'offensive',
      note: 'Multiple Shot is a prerequisite for Exploding Arrow and needs Magic Arrow.',
      sources: [leveling(), d2data()],
    },
    {
      level: 12,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      note: 'Exploding Arrow comes online at 12 and carries single targets and packs; it needs Fire Arrow and Multiple Shot.',
      sources: [leveling(), d2data()],
    },
    ...steps(13, 13, 'Exploding Arrow', 'offensive', { sources: [leveling(), d2data()] }),
    {
      level: 14,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      sources: [leveling(), d2data()],
    },
    {
      level: 14,
      skill: 'Fire Arrow',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Fire Arrow as in Maxroll; the level placement follows the guide order.',
      sources: [leveling()],
    },
    ...steps(15, 20, 'Exploding Arrow', 'offensive', { sources: [leveling(), d2data()] }),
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
    ...steps(21, 26, 'Exploding Arrow', 'offensive', { sources: [leveling(), d2data()] }),
    ...steps(27, 27, 'Exploding Arrow', 'offensive', { sources: [leveling(), d2data()] }),
    ...steps(28, 31, 'Exploding Arrow', 'offensive', { sources: [leveling(), d2data()] }),
    ...steps(32, 38, 'Fire Arrow', 'offensive', { sources: [leveling()] }),
  ],
  respecLevel: 38,
  postRespec: [
    {
      level: 38,
      skill: 'Charged Strike',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'Boss and single-target skill; max it at the respec. It needs Power Strike and Lightning Bolt, and since patch 2.4 its synergies are Power Strike, Lightning Bolt and Lightning Strike at +14% each.',
      sources: [leveling(), endgame(), patch(), guide(418)],
    },
    {
      level: 38,
      skill: 'Lightning Strike',
      tree: 'offensive',
      count: 10,
      derived: true,
      note: 'Derived respec: the printed 9 Lightning Fury points become Lightning Strike, the third Charged Strike synergy and the endgame density skill. Lightning Strike needs Charged Strike.',
      sources: [leveling(), endgame(), patch(), d2data()],
    },
    {
      level: 38,
      skill: 'Pierce',
      tree: 'defensive',
      count: 2,
      derived: true,
      note: 'Two points now; Maxroll prints 5 but the last three are Nightmare quest points saved for the Endgame page. Pierce needs Penetrate and Critical Strike.',
      sources: [leveling(), d2data()],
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
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Poison Javelin',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Lightning Bolt.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Power Strike',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Charged Strike and is maxed second after the respec.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Lightning Bolt',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Charged Strike and is maxed third after the respec.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Penetrate.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Penetrate',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Pierce.',
      sources: [leveling(), d2data()],
    },
    {
      level: 39,
      skill: 'Lightning Strike',
      tree: 'offensive',
      note: 'Max Lightning Strike first after the respec; it is the density skill and a +14% Charged Strike synergy.',
      sources: [leveling(), endgame(), patch()],
    },
    ...steps(40, 48, 'Lightning Strike', 'offensive', {
      sources: [leveling(), endgame(), patch()],
    }),
    {
      level: 49,
      skill: 'Power Strike',
      tree: 'offensive',
      note: 'Max Power Strike second for Charged Strike and Lightning Strike synergy damage.',
      sources: [leveling(), endgame(), patch()],
    },
    ...steps(50, 67, 'Power Strike', 'offensive', {
      sources: [leveling(), endgame(), patch()],
    }),
    {
      level: 68,
      skill: 'Lightning Bolt',
      tree: 'offensive',
      note: 'Put the last level points into Lightning Bolt, the third Charged Strike synergy; the 8 Nightmare and Hell quest points on the Endgame page finish it to 10.',
      sources: [leveling(), endgame(), patch()],
    },
    ...steps(69, 75, 'Lightning Bolt', 'offensive', {
      sources: [leveling(), endgame(), patch()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 38 for 41 points: 37 level-up points plus the 4 Normal quest points. The printed Maxroll list assumes Nightmare quest points, so this plan starts Pierce at 2, puts 20 in Charged Strike, swaps the 9 Lightning Fury points for Lightning Strike, and adds the 6 omitted prerequisites as one-point steps.",
  respecSources: [leveling(), endgame(), patch(), normal(13420), nightmare(1056), d2data()],
}
