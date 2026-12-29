import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollNova)
const d2data = (): SourceRef => src(SOURCE.d2data)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const lightningGuide = (at: number): SourceRef => src(SOURCE.lightningGuide, at)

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

const respecSources = [maxroll(), leveling(), d2data()]

function respecStep(
  skill: string,
  tree: SkillTree,
  count: number,
  note?: string,
): SkillStep {
  return {
    level: 75,
    skill,
    tree,
    count,
    ...(note ? { note } : {}),
    derived: true,
    sources: respecSources,
  }
}

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 4, 'Charged Bolt', 'offensive', { sources: [leveling()] }),
    {
      level: 3,
      skill: 'Charged Bolt',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Charged Bolt; the quest level is derived.',
      sources: [leveling()],
    },
    {
      level: 6,
      skill: 'Frost Nova',
      tree: 'offensive',
      note: 'Frost Nova unlocks at 6 and slows packs while your early lightning skills do the damage.',
      sources: [leveling(), d2data()],
    },
    {
      level: 6,
      skill: 'Static Field',
      tree: 'offensive',
      note: 'Maxroll banks the level 5 point so Frost Nova and Static Field both land at 6; Static Field is the prerequisite for Nova.',
      sources: [leveling(), d2data()],
    },
    ...steps(7, 9, 'Static Field', 'offensive', { sources: [leveling()] }),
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
      note: 'One point gives defense and freezes melee attackers that hit you.',
      sources: [leveling()],
    },
    ...steps(12, 17, 'Nova', 'offensive', { sources: [leveling()] }),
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
      sources: [leveling(), d2data()],
    },
    ...steps(19, 26, 'Nova', 'offensive', { sources: [leveling()] }),
    {
      level: 25,
      skill: 'Static Field',
      tree: 'offensive',
      quest: 'izual',
      derived: true,
      note: 'One of the two Izual points goes into Static Field as Maxroll names; placing Izual at 25 is derived.',
      sources: [leveling()],
    },
    {
      level: 25,
      skill: 'Warmth',
      tree: 'defensive',
      quest: 'izual',
      derived: true,
      note: 'The second Izual point goes into Warmth to match the one-point Warmth list; the split is derived.',
      sources: [leveling(), maxroll()],
    },
    ...steps(27, 31, 'Nova', 'offensive', {
      derived: true,
      sources: [maxroll(), d2data()],
    }),
    ...steps(32, 51, 'Lightning Mastery', 'offensive', {
      derived: true,
      note: 'Lightning Mastery unlocks at 30; Nova is maxed first, then Lightning Mastery.',
      sources: [maxroll(), normal(4828), normal(6042), normal(6066), d2data()],
    }),
    ...steps(52, 66, 'Static Field', 'offensive', {
      derived: true,
      note: 'Static Field is Nova\'s only synergy at +5% per hard point and adds radius.',
      sources: [maxroll(), normal(6042), d2data()],
    }),
    {
      level: 67,
      skill: 'Lightning',
      tree: 'offensive',
      derived: true,
      note: 'One point starts the Energy Shield prerequisite chain; Charged Bolt is already met.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 68,
      skill: 'Chain Lightning',
      tree: 'offensive',
      derived: true,
      note: 'Chain Lightning is the second prerequisite for Energy Shield.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 69,
      skill: 'Energy Shield',
      tree: 'defensive',
      derived: true,
      note: 'Energy Shield unlocks with Teleport and Chain Lightning plus level 24; one point is the endgame start.',
      sources: [maxroll(), d2data()],
    },
    ...steps(70, 75, 'Telekinesis', 'defensive', {
      derived: true,
      note: 'Telekinesis cuts Energy Shield\'s mana cost per HP as it rises and reaches 7 at level 75.',
      sources: [maxroll(), d2data()],
    }),
  ],
  respecLevel: 75,
  postRespec: [
    respecStep('Nova', 'offensive', 20, 'Nova is the main damage and first maxed skill.'),
    respecStep('Lightning Mastery', 'offensive', 20, 'Second maxed skill; passive +50% at level 1 and +12% per level.'),
    respecStep('Static Field', 'offensive', 20, 'Third maxed skill for +100% Nova synergy and maximum radius.'),
    respecStep('Telekinesis', 'defensive', 7, 'One point is the Teleport prerequisite and the rest cut Energy Shield mana cost.'),
    respecStep('Energy Shield', 'defensive', 1, 'One point starts the Energy Shield endgame; max it after Telekinesis.'),
    respecStep('Frozen Armor', 'defensive', 1, 'One point gives defense and freezes melee attackers.'),
    respecStep('Warmth', 'defensive', 1, 'One point gives mana regeneration until Insight takes over.'),
    respecStep('Teleport', 'defensive', 1, 'One point is all you need for repositioning and skipping walls.'),
    respecStep('Charged Bolt', 'offensive', 4, 'Leveling leftover; one point is enough for the Lightning prerequisite.'),
    respecStep('Frost Nova', 'offensive', 1, 'Leveling leftover; optional respec can drop it.'),
    respecStep('Lightning', 'offensive', 1, 'One point is the Chain Lightning and Energy Shield prerequisite.'),
    respecStep('Chain Lightning', 'offensive', 1, 'One point is the Energy Shield prerequisite.'),
  ],
  respecNote:
    "No respec is needed: the pre-respec route reaches all 78 points at level 75 with Telekinesis 7 (74 level-up points plus the 4 Normal quest points), matching the final tree. The level 75 respec is optional cleanup only: it keeps the same 78-point list and can drop three Charged Bolt points and the Frost Nova point for the Energy Shield endgame. All three Akara respecs stay free.",
  respecSources: [leveling(), maxroll(), d2data(), lightningGuide(184)],
}
