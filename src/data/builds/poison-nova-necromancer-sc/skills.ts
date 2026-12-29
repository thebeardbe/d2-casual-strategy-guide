import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const poison = (): SourceRef => src(SOURCE.mrPoison)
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

function respecStep(
  skill: string,
  tree: SkillTree,
  count: number,
  note: string,
  sources: SourceRef[],
): SkillStep {
  return {
    level: 31,
    skill,
    tree,
    count,
    derived: true,
    note,
    sources,
  }
}

const poisonLevelSources = [normal(ms(41, 28)), normal(hms(1, 15, 59)), normal(hms(1, 38, 8))]
const explosionSources = [normal(hms(2, 11, 6)), normal(hms(3, 57, 51)), poison()]
const curseSources = [poison(), guide(ms(2, 9)), normal(hms(1, 0, 6)), d2data()]
const respecSources = [
  poison(),
  leveling(),
  guide(ms(2, 55)),
  normal(hms(4, 12, 4)),
  nightmare(ms(0, 51)),
  d2data(),
]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Teeth',
      tree: 'offensive',
      note: 'One point in Teeth is the prerequisite for Corpse Explosion and gives a ranged filler.',
      sources: [normal(ms(5, 33)), d2data()],
    },
    {
      level: 6,
      skill: 'Poison Dagger',
      tree: 'offensive',
      count: 4,
      derived: true,
      note: 'The points from levels 3, 4 and 5 are saved, so all four points go into Poison Dagger as soon as it unlocks at level 6.',
      sources: [normal(ms(20, 5)), guide(ms(2, 57)), normal(ms(11, 31))],
    },
    ...steps(7, 11, 'Poison Dagger', 'offensive', { sources: poisonLevelSources }),
    {
      level: 11,
      skill: 'Poison Dagger',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Poison Dagger; this keeps the poison route exact through level 11.',
      sources: [leveling(), normal(ms(6, 55)), normal(ms(8, 4))],
    },
    {
      level: 12,
      skill: 'Clay Golem',
      tree: 'defensive',
      note: 'One point in Clay Golem gives a reusable blocker for Normal bosses.',
      sources: [normal(hms(1, 0, 6)), guide(ms(2, 9)), d2data()],
    },
    {
      level: 13,
      skill: 'Iron Maiden',
      tree: 'defensive',
      note: 'One point in Iron Maiden kills Normal bosses with a re-summoned Clay Golem.',
      sources: [normal(hms(1, 0, 6)), normal(hms(1, 1, 24)), d2data()],
    },
    ...steps(14, 16, 'Poison Dagger', 'offensive', { sources: poisonLevelSources }),
    {
      level: 17,
      skill: 'Corpse Explosion',
      tree: 'offensive',
      note: 'One point in Corpse Explosion clears packs and unlocks Poison Explosion.',
      sources: [normal(ms(40, 22)), d2data()],
    },
    {
      level: 17,
      skill: 'Poison Dagger',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Poison Dagger as the single-target poison skill.',
      sources: [leveling(), normal(hms(2, 28, 2))],
    },
    ...steps(18, 26, 'Poison Explosion', 'offensive', {
      note: 'Poison Explosion comes online at 18 and starts to carry packs.',
      sources: explosionSources,
    }),
    {
      level: 26,
      skill: 'Poison Explosion',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Poison Explosion before the level 31 respec.',
      sources: [leveling(), explosionSources[0]],
    },
    ...steps(27, 29, 'Poison Explosion', 'offensive', { sources: explosionSources }),
    {
      level: 30,
      skill: 'Poison Nova',
      tree: 'offensive',
      note: 'Poison Nova unlocks at level 30 and becomes the main pack skill after the respec.',
      sources: [normal(hms(4, 8, 53)), poison()],
    },
  ],
  respecLevel: 31,
  postRespec: [
    respecStep('Teeth', 'offensive', 1, 'One point is the Corpse Explosion prerequisite Maxroll leaves off its printed list.', [poison(), d2data()]),
    respecStep('Corpse Explosion', 'offensive', 1, 'One point keeps corpse cleanup and the Poison Explosion prerequisite.', [poison(), normal(hms(2, 11, 6)), d2data()]),
    respecStep('Poison Dagger', 'offensive', 1, 'One point is the Poison Explosion prerequisite.', [poison(), d2data()]),
    respecStep('Poison Explosion', 'offensive', 1, 'One point unlocks Poison Nova; the respec returns to it after Poison Nova is maxed.', [poison(), d2data()]),
    respecStep('Poison Nova', 'offensive', 15, 'The respec puts 15 points into Poison Nova at level 31; levels 32 to 36 finish it at 20.', [normal(hms(4, 12, 4)), nightmare(ms(0, 51)), poison()]),
    respecStep('Amplify Damage', 'offensive', 1, 'One point is the main physical curse and the root of both curse chains.', [poison(), guide(ms(2, 9)), d2data()]),
    respecStep('Iron Maiden', 'defensive', 1, 'One point kills Normal bosses with Clay Golem and unlocks Life Tap.', [normal(hms(1, 0, 6)), guide(ms(2, 9)), d2data()]),
    respecStep('Life Tap', 'defensive', 1, 'One point heals the mercenary and unlocks Lower Resist.', [poison(), d2data()]),
    respecStep('Weaken', 'defensive', 1, 'One point is the Terror prerequisite.', [curseSources[3]]),
    respecStep('Terror', 'defensive', 1, 'One point unlocks Decrepify and works as a panic button.', [curseSources[3]]),
    respecStep('Decrepify', 'offensive', 1, 'One point slows bosses and unlocks Lower Resist.', [poison(), d2data()]),
    respecStep('Lower Resist', 'offensive', 1, 'One point gives -31% resist all; +skills carry it and the curse chain costs seven points to reach.', [nightmare(ms(2, 1)), nightmare(ms(25, 56)), guide(ms(2, 9)), d2data()]),
    respecStep('Clay Golem', 'defensive', 1, 'One point gives a blocker and unlocks Blood Golem and Golem Mastery.', [normal(hms(1, 0, 6)), poison(), d2data()]),
    respecStep('Blood Golem', 'defensive', 1, 'One point is the Iron Golem prerequisite.', [d2data()]),
    respecStep('Iron Golem', 'defensive', 1, 'One point unlocks Revive; the Starter variant uses Clay Golem instead but still needs Iron Golem for Revive.', [poison(), d2data()]),
    respecStep('Golem Mastery', 'defensive', 1, 'One point unlocks Summon Resist.', [poison(), d2data()]),
    respecStep('Summon Resist', 'defensive', 1, 'One point adds resistances to the golem and revives through +skills.', [poison(), d2data()]),
    respecStep('Bone Armor', 'defensive', 1, 'One point gives a small absorb shield.', [poison(), d2data()]),
    respecStep('Raise Skeleton', 'offensive', 1, 'One point is the Skeleton Mastery prerequisite and the free starting skill.', [d2data(), poison()]),
    respecStep('Skeleton Mastery', 'offensive', 1, 'One point is the Revive prerequisite chain and adds revive life.', [poison(), d2data()]),
    ...steps(32, 36, 'Poison Nova', 'offensive', {
      note: 'Poison Nova reaches 20 at level 36 and is the first skill maxed after the respec.',
      sources: [poison(), nightmare(ms(2, 32))],
    }),
    {
      level: 37,
      skill: 'Raise Skeletal Mage',
      tree: 'offensive',
      note: 'One point is the Revive prerequisite; do not add more points to mages.',
      sources: [poison(), d2data()],
    },
    {
      level: 38,
      skill: 'Revive',
      tree: 'offensive',
      note: 'One point in Revive gives tanky extra bodies for bosses and packs.',
      sources: [poison(), d2data()],
    },
    ...steps(39, 57, 'Poison Explosion', 'offensive', {
      note: 'Poison Explosion climbs to 20 at level 57 and feeds Poison Nova through its synergy.',
      sources: [poison()],
    }),
    ...steps(58, 75, 'Poison Dagger', 'offensive', {
      note: 'Poison Dagger climbs to 19 at level 75; one point at level 76 maxes it.',
      sources: [poison(), normal(hms(2, 11, 6))],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 31. The 34 points are 30 level-up points plus the 4 Normal quest points from Den of Evil, Radament and Izual. The respec puts 15 points into Poison Nova and keeps 1 point in each poison skill, curse, golem, summon and Bone Armor one-pointer, reaching Lower Resist through the seven-point curse chain. All 34 points are spent, every prerequisite is met, and this uses 1 of the game's 3 respecs.",
  respecSources,
}
