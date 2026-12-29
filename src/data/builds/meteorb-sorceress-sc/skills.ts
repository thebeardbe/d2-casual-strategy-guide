import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.meteorb)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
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

function respecStep(skill: string, tree: SkillTree, count: number, note: string): SkillStep {
  return {
    level: 30,
    skill,
    tree,
    count,
    derived: true,
    note,
    sources: [maxroll(), guide(3, 15), d2data()],
  }
}

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 5, 'Fire Bolt', 'offensive', {
      note: 'Fire Bolt is the safe ranged starter; stand back and cast.',
      sources: [fire(1, 46), normal(6, 0)],
    }),
    {
      level: 3,
      skill: 'Fire Bolt',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes on Fire Bolt; placing the quest at level 3 is derived.',
      sources: [fire(1, 49)],
    },
    {
      level: 6,
      skill: 'Static Field',
      tree: 'offensive',
      note: 'Static Field unlocks at 6 and softens packs; its level 1 radius is tiny.',
      sources: [fire(1, 54), guide(2, 38)],
    },
    ...steps(7, 11, 'Fire Bolt', 'offensive', {
      derived: true,
      note: 'Fire Bolt points fill levels 7 to 11 before Fire Ball unlocks at 12.',
      sources: [fire(2, 0)],
    }),
    {
      level: 12,
      skill: 'Fire Ball',
      tree: 'offensive',
      note: 'Fire Ball unlocks at 12 and is the area skill that carries Normal.',
      sources: [fire(2, 3), normal(43, 5)],
    },
    ...steps(13, 17, 'Fire Ball', 'offensive', {
      derived: true,
      note: 'Keep adding to Fire Ball through Act 1 as packs get bigger.',
      sources: [guide(3, 0)],
    }),
    {
      level: 17,
      skill: 'Telekinesis',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'Radament\'s point buys Telekinesis so the level 18 point can take Teleport; the level placement is derived.',
      sources: [fire(2, 5), guide(2, 56)],
    },
    {
      level: 18,
      skill: 'Teleport',
      tree: 'defensive',
      note: 'Teleport unlocks at 18 with Telekinesis already in place.',
      sources: [fire(2, 10), normal(72, 26), guide(2, 22)],
    },
    ...steps(19, 24, 'Fire Ball', 'offensive', {
      derived: true,
      note: 'Fire Ball stays the main skill while you move through Act 2 and Act 3.',
      sources: [fire(2, 14)],
    }),
    {
      level: 24,
      skill: 'Fire Ball',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go on Fire Ball; placing Izual in Act 4 at level 24 is derived.',
      sources: [guide(2, 56)],
    },
    ...steps(25, 29, 'Fire Ball', 'offensive', {
      derived: true,
      note: 'Fire Ball runs to 19 points before the level 30 point.',
      sources: [guide(3, 0)],
    }),
    {
      level: 30,
      skill: 'Fire Mastery',
      tree: 'offensive',
      note: 'The level 30 point goes into Fire Mastery, the last point before the respec.',
      sources: [guide(3, 4), fire(2, 17)],
    },
  ],
  respecLevel: 30,
  postRespec: [
    respecStep('Warmth', 'defensive', 1, 'One point in Warmth gives passive mana regeneration.'),
    respecStep('Static Field', 'offensive', 1, 'One point stays on Static Field for bosses and tanky packs.'),
    respecStep('Telekinesis', 'defensive', 1, 'Telekinesis is the Teleport prerequisite and a knockback stun.'),
    respecStep('Teleport', 'defensive', 1, 'One point in Teleport covers repositioning and skipping walls.'),
    respecStep('Frozen Armor', 'defensive', 1, 'One point in Frozen Armor freezes melee attackers; ranged monsters are unaffected.'),
    respecStep('Cold Mastery', 'offensive', 1, 'One point in Cold Mastery is the Maxroll baseline for cold pierce.'),
    respecStep('Ice Bolt', 'offensive', 3, 'Three Ice Bolt points cover the Ice Blast prerequisite and start Frozen Orb\'s only synergy.'),
    respecStep('Ice Blast', 'offensive', 1, 'One point in Ice Blast is the Glacial Spike prerequisite.'),
    respecStep('Glacial Spike', 'offensive', 1, 'One point in Glacial Spike is the Blizzard prerequisite and gives mass freeze.'),
    respecStep('Blizzard', 'offensive', 1, 'One point in Blizzard is the Frozen Orb prerequisite.'),
    respecStep('Frost Nova', 'offensive', 1, 'One point in Frost Nova is the second Blizzard prerequisite.'),
    respecStep('Frozen Orb', 'offensive', 20, 'Frozen Orb unlocks at 30 and is the first skill maxed.'),
    ...steps(31, 47, 'Ice Bolt', 'offensive', {
      derived: true,
      note: 'Ice Bolt is maxed second for Frozen Orb\'s +2% cold damage per hard point.',
      sources: [maxroll(), d2data()],
    }),
    {
      level: 48,
      skill: 'Fire Bolt',
      tree: 'offensive',
      derived: true,
      note: 'Fire Bolt starts the Meteor prerequisite chain.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 49,
      skill: 'Fire Ball',
      tree: 'offensive',
      derived: true,
      note: 'Fire Ball is the second Meteor prerequisite.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 50,
      skill: 'Inferno',
      tree: 'offensive',
      derived: true,
      note: 'Inferno starts the Blaze and Fire Wall chain for Meteor.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 51,
      skill: 'Blaze',
      tree: 'offensive',
      derived: true,
      note: 'Blaze is the Fire Wall prerequisite.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 52,
      skill: 'Fire Wall',
      tree: 'offensive',
      derived: true,
      note: 'Fire Wall completes the Meteor prerequisites.',
      sources: [maxroll(), d2data()],
    },
    ...steps(53, 72, 'Meteor', 'offensive', {
      derived: true,
      note: 'Meteor is the fire secondary for cold immunes; it lands before Hell Act 3.',
      sources: [maxroll(), d2data()],
    }),
    ...steps(73, 75, 'Fire Mastery', 'offensive', {
      derived: true,
      note: 'Fire Mastery raises fire damage and sits fourth in the Maxroll order; Fire Ball would be next.',
      sources: [maxroll(), guide(4, 29), d2data()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 30 before Nightmare. The 33 points are 29 level-up points plus the four Normal quest points, and include the Ice Bolt, Ice Blast, Glacial Spike, Blizzard and Frost Nova prerequisites plus the Telekinesis chain that the printed Maxroll list omits. The plan spends every point at 30, so Frozen Orb is already 20 when Nightmare starts.",
  respecSources: [maxroll(), guide(3, 4), guide(3, 15), d2data()],
}
