import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollLightning)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)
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

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Charged Bolt',
      tree: 'offensive',
      note: 'Charged Bolt is your first attack; stand back so the bolts shotgun into packs.',
      sources: [leveling()],
    },
    {
      level: 3,
      skill: 'Charged Bolt',
      tree: 'offensive',
      sources: [leveling()],
    },
    {
      level: 3,
      skill: 'Charged Bolt',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Charged Bolt; the quest level is derived.',
      sources: [leveling()],
    },
    ...steps(4, 4, 'Charged Bolt', 'offensive', { sources: [leveling()] }),
    {
      level: 5,
      skill: 'Charged Bolt',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll banks the level 5 point for Frost Nova and Static Field at 6; this plan spends it on Charged Bolt because every pre-respec point is wiped at 26.',
      sources: [leveling()],
    },
    {
      level: 6,
      skill: 'Frost Nova',
      tree: 'offensive',
      note: 'Frost Nova unlocks at 6 and its slow helps you kite packs while Charged Bolt does the damage.',
      sources: [leveling()],
    },
    {
      level: 7,
      skill: 'Static Field',
      tree: 'offensive',
      derived: true,
      note: 'Static Field unlocks at 6 and is the prerequisite for Nova; this plan takes it at 7 after spending the level 5 point.',
      sources: [leveling(), d2data()],
    },
    ...steps(8, 9, 'Static Field', 'offensive', { sources: [leveling()] }),
    {
      level: 10,
      skill: 'Telekinesis',
      tree: 'defensive',
      note: 'Telekinesis unlocks at 10 and is the prerequisite for Teleport.',
      sources: [leveling(), d2data()],
    },
    {
      level: 11,
      skill: 'Frozen Armor',
      tree: 'defensive',
      note: 'One point gives a small defense and freeze bonus when monsters hit you.',
      sources: [leveling()],
    },
    {
      level: 12,
      skill: 'Nova',
      tree: 'offensive',
      note: 'Nova is mana hungry at level 12; lean on Static Field until level 13.',
      sources: [leveling()],
    },
    ...steps(13, 17, 'Nova', 'offensive', { sources: [leveling()] }),
    {
      level: 18,
      skill: 'Nova',
      tree: 'offensive',
      sources: [leveling()],
    },
    {
      level: 18,
      skill: 'Teleport',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: "Radament's skill point goes into Teleport at 18; the placement is derived.",
      sources: [leveling(), normal(2473)],
    },
    ...steps(19, 26, 'Nova', 'offensive', { sources: [leveling()] }),
    {
      level: 25,
      skill: 'Static Field',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Static Field; placing Izual at 25 is derived.',
      sources: [leveling()],
    },
  ],
  respecLevel: 26,
  postRespec: [
    {
      level: 26,
      skill: 'Telekinesis',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll one-pointer and prerequisite for Teleport.',
      sources: [endgame(), d2data()],
    },
    {
      level: 26,
      skill: 'Teleport',
      tree: 'defensive',
      note: 'One point is all you need for repositioning and skipping walls.',
      sources: [endgame(), d2data()],
    },
    {
      level: 26,
      skill: 'Static Field',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll one-pointer and prerequisite for Nova.',
      sources: [endgame(), d2data()],
    },
    {
      level: 26,
      skill: 'Frozen Armor',
      tree: 'defensive',
      note: 'One point is the Maxroll respec baseline for defense.',
      sources: [endgame()],
    },
    {
      level: 26,
      skill: 'Warmth',
      tree: 'defensive',
      note: 'One point gives mana regeneration until the mercenary Insight takes over.',
      sources: [endgame()],
    },
    {
      level: 26,
      skill: 'Nova',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Thunder Storm and a Lightning and Chain Lightning synergy.',
      sources: [endgame(), d2data()],
    },
    {
      level: 26,
      skill: 'Charged Bolt',
      tree: 'offensive',
      count: 3,
      derived: true,
      note: 'Three points cover the Lightning prerequisite and two synergy points; the Maxroll list omits the prerequisite one-pointers and this split fills the 29 points.',
      sources: [endgame(), d2data()],
    },
    {
      level: 26,
      skill: 'Lightning',
      tree: 'offensive',
      count: 20,
      note: 'First maxed skill in the Maxroll order.',
      sources: [endgame()],
    },
    ...steps(27, 29, 'Charged Bolt', 'offensive', { sources: [endgame(), d2data()] }),
    {
      level: 30,
      skill: 'Lightning Mastery',
      tree: 'offensive',
      note: 'Lightning Mastery unlocks at 30; the first point is +50% lightning damage.',
      sources: [endgame(), normal(6332), d2data()],
    },
    ...steps(31, 49, 'Lightning Mastery', 'offensive', { sources: [endgame(), d2data()] }),
    {
      level: 50,
      skill: 'Chain Lightning',
      tree: 'offensive',
      derived: true,
      note: 'Chain Lightning is taken at 50 after Lightning Mastery; it is also the prerequisite for Thunder Storm.',
      sources: [endgame(), d2data()],
    },
    {
      level: 51,
      skill: 'Thunder Storm',
      tree: 'offensive',
      derived: true,
      note: 'The last one-pointer; do not use it in Arcane Sanctuary because the mini-stun breaks up Specter lines.',
      sources: [endgame(), nightmare(6471)],
    },
    ...steps(52, 70, 'Chain Lightning', 'offensive', { sources: [endgame(), d2data()] }),
    ...steps(71, 75, 'Charged Bolt', 'offensive', { sources: [endgame(), d2data()] }),
  ],
  respecNote:
    "Use Akara's free respec at level 26 before Nightmare. The 29 points are 25 level-up points plus the four Normal quest points, and they spend every point: Telekinesis 1, Teleport 1, Static Field 1, Frozen Armor 1, Warmth 1, Nova 1, Charged Bolt 3 and Lightning 20. The Charged Bolt points cover the Lightning prerequisite and two synergy points, and the Nova and Static Field points cover the Thunder Storm prerequisite.",
  respecSources: [leveling(), endgame(), d2data(), guide(206)],
}
