import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.guide, at, extra)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const maxFreezing = (): SourceRef => src(SOURCE.maxFreezing)
const maxExploding = (): SourceRef => src(SOURCE.maxExploding)
const maxLeveling = (): SourceRef => src(SOURCE.maxLeveling)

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

const fireLeveling = [d2data(), hcNormal(205), hcNormal(212)]
const explodingLeveling = [d2data(), normal(2265), hcNormal(1206)]
const fireMax = [d2data(), guide(74), maxExploding()]
const respecRefs = [d2data(), nightmare(8325), hcNightmare(6976), maxFreezing(), maxExploding()]
const coldCore = [d2data(), hcNightmare(7349), hell(15733), maxFreezing()]
const lateCore = [d2data(), maxFreezing(), maxExploding(), hell(15729)]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 4, 'Fire Arrow', 'offensive', {
      note: 'Fire Arrow is the first skill and carries the starter bow levels.',
      sources: fireLeveling,
    }),
    {
      level: 5,
      skill: 'Fire Arrow',
      tree: 'offensive',
      derived: true,
      sources: [d2data(), hcNormal(205)],
    },
    {
      level: 5,
      skill: 'Fire Arrow',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Fire Arrow, following the level plan in the guide.',
      sources: [d2data(), maxLeveling()],
    },
    ...steps(6, 9, 'Fire Arrow', 'offensive', {
      derived: true,
      sources: fireLeveling,
    }),
    {
      level: 10,
      skill: 'Magic Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Magic Arrow is the prerequisite that unlocks Multiple Shot.',
      sources: [d2data(), hcNormal(212), normal(1921)],
    },
    {
      level: 11,
      skill: 'Multiple Shot',
      tree: 'offensive',
      derived: true,
      note: 'Multiple Shot is a prerequisite for Exploding Arrow, not the main attack.',
      sources: [d2data(), hcNormal(212), normal(1921)],
    },
    {
      level: 12,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      note: 'Exploding Arrow opens at 12 and its explosion always hits even when the arrow misses.',
      sources: explodingLeveling,
    },
    ...steps(13, 19, 'Exploding Arrow', 'offensive', {
      derived: true,
      sources: explodingLeveling,
    }),
    {
      level: 20,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      derived: true,
      sources: explodingLeveling,
    },
    {
      level: 20,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Exploding Arrow in Act 2 Normal.',
      sources: [d2data(), maxLeveling()],
    },
    ...steps(21, 26, 'Exploding Arrow', 'offensive', {
      derived: true,
      sources: explodingLeveling,
    }),
    {
      level: 27,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      note: 'Critical Strike is a prerequisite for Penetrate and Pierce.',
      sources: [d2data(), hcNormal(6527)],
    },
    {
      level: 28,
      skill: 'Penetrate',
      tree: 'defensive',
      derived: true,
      note: 'Penetrate is the prerequisite that unlocks Pierce at 30.',
      sources: [d2data(), hcNormal(6527)],
    },
    {
      level: 29,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      derived: true,
      sources: explodingLeveling,
    },
    {
      level: 30,
      skill: 'Pierce',
      tree: 'defensive',
      derived: true,
      note: 'Pierce opens at 30 and needs Penetrate.',
      sources: [d2data(), hcNormal(6527)],
    },
    {
      level: 30,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Exploding Arrow before the Nightmare respec.',
      sources: [d2data(), maxLeveling()],
    },
    {
      level: 31,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Exploding Arrow reaches 20 here and carries fire damage through Nightmare.',
      sources: fireMax,
    },
    ...steps(32, 42, 'Fire Arrow', 'offensive', {
      derived: true,
      note: 'Fire Arrow is the Exploding Arrow synergy and reaches 20 at 42.',
      sources: fireMax,
    }),
    {
      level: 43,
      skill: 'Immolation Arrow',
      tree: 'offensive',
      note: 'Immolation Arrow opens at 24 and needs Exploding Arrow; one point sits ready for the respec.',
      sources: [d2data(), normal(6993)],
    },
    ...steps(44, 48, 'Pierce', 'defensive', {
      derived: true,
      note: 'Extra Pierce points before the respec; the respec rebuilds the tree.',
      sources: [d2data(), maxExploding()],
    }),
  ],
  respecLevel: 49,
  postRespec: [
    {
      level: 49,
      skill: 'Magic Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite point for Multiple Shot; the respec keeps one point.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Fire Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite point for Exploding Arrow and Immolation Arrow.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Multiple Shot',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite point for Exploding Arrow.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Exploding Arrow',
      tree: 'offensive',
      derived: true,
      note: 'The printed respec list omits this prerequisite; one point unlocks Immolation Arrow.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Cold Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite point for Ice Arrow; Cold Arrow is also the Freezing Arrow damage synergy.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Ice Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite point for Freezing Arrow; every extra point adds freeze length.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Freezing Arrow',
      tree: 'offensive',
      count: 16,
      derived: true,
      note: 'Main cold skill. The 4 Nightmare quest points finish it to 20 on the Endgame page.',
      sources: coldCore,
    },
    {
      level: 49,
      skill: 'Immolation Arrow',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'Maxed at the respec as the fire damage skill, with Exploding Arrow as its synergy.',
      sources: [d2data(), hcNightmare(7365), maxFreezing()],
    },
    {
      level: 49,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite point for Penetrate.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Penetrate',
      tree: 'defensive',
      derived: true,
      note: 'Prerequisite point for Pierce.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Dodge',
      tree: 'defensive',
      derived: true,
      note: 'First point of the defensive passive line.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Avoid',
      tree: 'defensive',
      derived: true,
      note: 'Needs Dodge.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Evade',
      tree: 'defensive',
      derived: true,
      note: 'Needs Avoid and unlocks Valkyrie with Decoy.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Inner Sight',
      tree: 'defensive',
      derived: true,
      note: 'First link of the Valkyrie prerequisite chain.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Slow Missiles',
      tree: 'defensive',
      derived: true,
      note: 'Needs Inner Sight and unlocks Decoy.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Decoy',
      tree: 'defensive',
      derived: true,
      note: 'Needs Slow Missiles and unlocks Valkyrie.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Valkyrie',
      tree: 'defensive',
      derived: true,
      note: 'One point gives a recastable Valkyrie on top of the Peace proc; it needs Decoy and Evade.',
      sources: respecRefs,
    },
    {
      level: 49,
      skill: 'Pierce',
      tree: 'defensive',
      derived: true,
      note: 'One base point at the respec; the level 65 to 69 points take it to 6 for 67% with Peace.',
      sources: respecRefs,
    },
    ...steps(50, 64, 'Cold Arrow', 'offensive', {
      derived: true,
      note: 'Cold Arrow is the Freezing Arrow damage synergy and reaches 16 at 64; the 4 Hell quest points finish it to 20.',
      sources: coldCore,
    }),
    ...steps(65, 69, 'Pierce', 'defensive', {
      derived: true,
      note: 'Pierce reaches 6 base points here, which is 67% with Peace and 69% with Peace plus Lore.',
      sources: [d2data(), maxFreezing(), maxExploding()],
    }),
    ...steps(70, 75, 'Exploding Arrow', 'offensive', {
      derived: true,
      note: 'Exploding Arrow reaches 7 and feeds Immolation Arrow until after level 75.',
      sources: lateCore,
    }),
  ],
  respecNote:
    "Use Akara's free Nightmare respec at level 49 for 52 points: 48 level-up points plus the 4 Normal quest points. The plan keeps one point in each prerequisite, adds Exploding Arrow for Immolation Arrow, starts Pierce at one and takes Freezing Arrow 16 and Immolation Arrow 20; the respec list in the guide omits Exploding Arrow and was rebalanced to fit exactly 52 points.",
  respecSources: [
    d2data(),
    nightmare(8325),
    nightmare(8360),
    hcNightmare(6976),
    hcNightmare(7344),
    maxFreezing(),
    maxExploding(),
  ],
}
