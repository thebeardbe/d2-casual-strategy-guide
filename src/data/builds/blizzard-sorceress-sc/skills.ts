import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollBlizzard)
const d2data = (): SourceRef => src(SOURCE.d2data)
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))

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
      note: 'Maxroll banks the level 5 point; this plan spends it on Charged Bolt because all pre-respec points are wiped at 26.',
      sources: [leveling()],
    },
    {
      level: 6,
      skill: 'Static Field',
      tree: 'offensive',
      note: 'Static Field unlocks at 6 and softens packs; its level 1 radius is tiny.',
      sources: [leveling()],
    },
    {
      level: 7,
      skill: 'Frost Nova',
      tree: 'offensive',
      derived: true,
      note: 'Frost Nova follows Static Field here; Maxroll pairs both at 6 using the banked point.',
      sources: [leveling()],
    },
    ...steps(8, 9, 'Static Field', 'offensive', { sources: [leveling()] }),
    {
      level: 10,
      skill: 'Telekinesis',
      tree: 'defensive',
      note: 'Telekinesis unlocks at 10 and is the prerequisite for Teleport.',
      sources: [leveling()],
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
      note: 'Maxroll notes Nova is mana heavy at level 12; lean on Static Field until level 13.',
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
      sources: [leveling(), normal(50, 53)],
    },
    ...steps(19, 24, 'Nova', 'offensive', { sources: [leveling()] }),
    {
      level: 25,
      skill: 'Nova',
      tree: 'offensive',
      sources: [leveling()],
    },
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
    {
      level: 26,
      skill: 'Nova',
      tree: 'offensive',
      sources: [leveling()],
    },
  ],
  respecLevel: 26,
  postRespec: [
    {
      level: 26,
      skill: 'Ice Bolt',
      tree: 'offensive',
      derived: true,
      note: "Mandatory prerequisite for Ice Blast that Maxroll's printed respec list omits.",
      sources: [leveling(), d2data()],
    },
    {
      level: 26,
      skill: 'Ice Blast',
      tree: 'offensive',
      count: 7,
      note: 'Maxroll respec core; single-target damage between Blizzard casts.',
      sources: [leveling()],
    },
    {
      level: 26,
      skill: 'Glacial Spike',
      tree: 'offensive',
      count: 9,
      note: 'Maxroll respec core; freezes packs and feeds Blizzard.',
      sources: [leveling()],
    },
    {
      level: 26,
      skill: 'Frost Nova',
      tree: 'offensive',
      derived: true,
      note: "Mandatory prerequisite for Blizzard that Maxroll's printed respec list omits.",
      sources: [leveling(), d2data()],
    },
    {
      level: 26,
      skill: 'Frozen Armor',
      tree: 'defensive',
      note: 'One point is the Maxroll respec baseline for defense.',
      sources: [leveling()],
    },
    {
      level: 26,
      skill: 'Blizzard',
      tree: 'offensive',
      count: 3,
      note: 'Blizzard unlocks at 24 and becomes your main skill from here on.',
      sources: [leveling()],
    },
    {
      level: 26,
      skill: 'Static Field',
      tree: 'offensive',
      count: 5,
      note: 'Five points softens bosses and tanky packs through the rest of the game.',
      sources: [leveling()],
    },
    {
      level: 26,
      skill: 'Telekinesis',
      tree: 'defensive',
      derived: true,
      note: "Mandatory prerequisite for Teleport that Maxroll's printed respec list omits.",
      sources: [leveling(), d2data()],
    },
    {
      level: 26,
      skill: 'Teleport',
      tree: 'defensive',
      note: 'One point is all you need for repositioning and skipping walls.',
      sources: [leveling()],
    },
    ...steps(27, 29, 'Blizzard', 'offensive', { sources: [leveling()] }),
    {
      level: 30,
      skill: 'Cold Mastery',
      tree: 'offensive',
      note: 'Cold Mastery unlocks at 30; you have Blizzard 6 and Cold Mastery 1 here.',
      sources: [leveling(), d2data()],
    },
    ...steps(31, 44, 'Blizzard', 'offensive', { sources: [leveling(), d2data()] }),
    ...steps(45, 51, 'Glacial Spike', 'offensive', { sources: [leveling(), d2data()] }),
    {
      level: 52,
      skill: 'Fire Bolt',
      tree: 'offensive',
      derived: true,
      note: 'First prerequisite for the Meteor answer to cold immunes.',
      sources: [leveling(), d2data()],
    },
    {
      level: 53,
      skill: 'Inferno',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Blaze and Fire Wall.',
      sources: [leveling(), d2data()],
    },
    {
      level: 54,
      skill: 'Fire Ball',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Meteor.',
      sources: [leveling(), d2data()],
    },
    {
      level: 55,
      skill: 'Blaze',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Fire Wall.',
      sources: [leveling(), d2data()],
    },
    {
      level: 56,
      skill: 'Fire Wall',
      tree: 'offensive',
      derived: true,
      note: 'Final prerequisite for Meteor.',
      sources: [leveling(), d2data()],
    },
    {
      level: 57,
      skill: 'Fire Mastery',
      tree: 'offensive',
      note: 'One point raises fire damage while Meteor builds.',
      sources: [leveling(), d2data()],
    },
    {
      level: 58,
      skill: 'Meteor',
      tree: 'offensive',
      note: 'Meteor is your fire secondary for cold immunes.',
      sources: [leveling(), d2data()],
    },
    ...steps(59, 72, 'Meteor', 'offensive', { sources: [leveling(), d2data()] }),
    ...steps(73, 75, 'Glacial Spike', 'offensive', { sources: [leveling(), d2data()] }),
  ],
  respecNote:
    "Use Akara's free respec at level 26 before Nightmare. The 29 points are 25 level-up points plus the four Normal quest points, and include the one-point Ice Bolt, Frost Nova and Telekinesis prerequisites Maxroll's printed list omits. The plan spends every point each level, so Blizzard is 6 and Cold Mastery is 1 at level 30.",
  respecSources: [leveling(), endgame(), d2data()],
}
