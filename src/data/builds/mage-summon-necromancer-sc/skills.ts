import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'
import { POST_RESPEC } from './skills-post'

const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nm = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const summoner = (): SourceRef => src(SOURCE.mrSummoner)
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

const mastery = [normal(hms(1, 58, 40)), nm(1194), d2data()]
const mage = [normal(561), normal(hms(2, 21, 59)), d2data()]
const golem = [normal(711), d2data()]
const curse = [nm(hms(1, 2, 39)), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Skeleton Mastery',
      tree: 'offensive',
      note: 'One point in Skeleton Mastery makes your free starting Raise Skeleton tougher and stronger from level 2.',
      sources: mastery,
    },
    ...steps(3, 5, 'Skeleton Mastery', 'offensive', {
      note: 'Skeleton Mastery adds +1 hidden mage missile level per point once mages are up.',
      sources: mastery,
    }),
    {
      level: 5,
      skill: 'Skeleton Mastery',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Skeleton Mastery.',
      sources: [leveling(), ...mastery],
    },
    {
      level: 6,
      skill: 'Clay Golem',
      tree: 'defensive',
      note: 'One point in Clay Golem gives a cheap blocker and slow; mages are locked until 12.',
      sources: [golem[0], normal(561), d2data()],
    },
    ...steps(7, 11, 'Skeleton Mastery', 'offensive', { sources: mastery }),
    {
      level: 12,
      skill: 'Raise Skeletal Mage',
      tree: 'offensive',
      note: 'Skeleton mages unlock at 12; keep unsummoning the elements you do not want.',
      sources: [mage[0], nm(ms(29, 1)), d2data()],
    },
    ...steps(13, 20, 'Raise Skeletal Mage', 'offensive', {
      note: 'Keep raising Skeletal Mage; Fire and Lightning are the best elements and one poison is fine.',
      sources: mage,
    }),
    {
      level: 20,
      skill: 'Raise Skeletal Mage',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Raise Skeletal Mage.',
      sources: [leveling(), normal(hms(3, 5, 55)), d2data()],
    },
    ...steps(21, 23, 'Raise Skeletal Mage', 'offensive', { sources: mage }),
    {
      level: 24,
      skill: 'Golem Mastery',
      tree: 'defensive',
      note: 'One point in Golem Mastery unlocks Summon Resist.',
      sources: [normal(hms(3, 5, 9)), d2data()],
    },
    {
      level: 25,
      skill: 'Summon Resist',
      tree: 'defensive',
      note: 'One point in Summon Resist gives the pack its resistances.',
      sources: [normal(hms(3, 10, 3)), d2data()],
    },
    ...steps(26, 28, 'Raise Skeletal Mage', 'offensive', {
      note: 'Keep pushing Raise Skeletal Mage toward 20 for the next mage-count threshold.',
      sources: mage,
    }),
    {
      level: 29,
      skill: 'Blood Golem',
      tree: 'defensive',
      note: 'One point in Blood Golem is the prerequisite for Iron Golem.',
      sources: [d2data()],
    },
    {
      level: 30,
      skill: 'Iron Golem',
      tree: 'defensive',
      note: 'One point in Iron Golem unlocks Fire Golem and Revive.',
      sources: [d2data()],
    },
    {
      level: 30,
      skill: 'Raise Skeletal Mage',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Raise Skeletal Mage before Diablo.',
      sources: [leveling(), normal(hms(3, 14, 16)), d2data()],
    },
    ...steps(31, 32, 'Raise Skeletal Mage', 'offensive', {
      note: 'Raise Skeletal Mage reaches 20 at level 32.',
      sources: [normal(hms(4, 5, 8)), nm(ms(7, 7)), d2data()],
    }),
    {
      level: 33,
      skill: 'Revive',
      tree: 'offensive',
      note: 'One point in Revive gives mage-type revives for bosses and packs.',
      sources: [normal(hms(4, 2, 11)), nm(hms(1, 12, 46)), d2data()],
    },
    ...steps(34, 43, 'Skeleton Mastery', 'offensive', {
      note: 'Push Skeleton Mastery to 20 by level 43; it is worth twice as much per point as Raise Skeletal Mage for mage damage.',
      sources: mastery,
    }),
    {
      level: 44,
      skill: 'Revive',
      tree: 'offensive',
      derived: true,
      note: 'An extra Revive point fills level 44 while the mage core is complete.',
      sources: [normal(hms(4, 2, 11)), d2data()],
    },
    {
      level: 45,
      skill: 'Amplify Damage',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for the whole curse chain; Amplify Damage does nothing for mage damage.',
      sources: curse,
    },
    {
      level: 46,
      skill: 'Weaken',
      tree: 'defensive',
      derived: true,
      note: 'One point in Weaken is the prerequisite for Terror.',
      sources: [d2data()],
    },
    {
      level: 47,
      skill: 'Terror',
      tree: 'defensive',
      derived: true,
      note: 'One point in Terror is the prerequisite for Decrepify.',
      sources: [d2data()],
    },
    {
      level: 48,
      skill: 'Iron Maiden',
      tree: 'defensive',
      derived: true,
      note: 'One point in Iron Maiden is the prerequisite for Life Tap and the Normal boss cheese.',
      sources: [normal(hms(3, 14, 16)), d2data()],
    },
    {
      level: 49,
      skill: 'Life Tap',
      tree: 'defensive',
      derived: true,
      note: 'One point in Life Tap unlocks Lower Resist.',
      sources: [d2data()],
    },
    {
      level: 50,
      skill: 'Decrepify',
      tree: 'defensive',
      derived: true,
      note: 'One point in Decrepify unlocks Lower Resist and slow-locks Baal with Clay Golem.',
      sources: [nm(hms(1, 12, 3)), nm(hms(4, 22, 27)), d2data()],
    },
    {
      level: 51,
      skill: 'Fire Golem',
      tree: 'defensive',
      derived: true,
      note: 'One point in Fire Golem fits the fire theme and gives the golem fire immunity.',
      sources: [nm(hms(3, 19, 27)), hell(hms(3, 57, 42)), d2data()],
    },
    ...steps(52, 65, 'Lower Resist', 'offensive', {
      note: 'Lower Resist is the only damage curse for elemental mages; it reaches 14 by level 65.',
      sources: [nm(ms(27, 37)), nm(hms(1, 2, 39)), hell(hms(4, 32, 47)), d2data()],
    }),
    {
      level: 66,
      skill: 'Dim Vision',
      tree: 'defensive',
      derived: true,
      note: 'One point in Dim Vision blinds ranged packs and dangerous monsters.',
      sources: [leveling(), d2data()],
    },
    ...steps(67, 69, 'Summon Resist', 'defensive', {
      note: 'Extra Summon Resist points raise mage and golem resistances to about 52% all.',
      sources: [hell(hms(4, 32, 23)), d2data()],
    }),
    ...steps(70, 73, 'Revive', 'offensive', {
      note: 'Extra Revive points add more mage-type bodies; one more lands at level 75.',
      sources: [hell(hms(4, 32, 33)), nm(hms(3, 19, 9)), d2data()],
    }),
    {
      level: 74,
      skill: 'Lower Resist',
      tree: 'offensive',
      derived: true,
      note: 'The last Lower Resist leveling point lands at 74 to reach 15.',
      sources: [nm(ms(27, 37)), hell(hms(4, 32, 47)), d2data()],
    },
  ],
  respecLevel: 75,
  postRespec: POST_RESPEC,
  respecNote:
    "No respec is needed on the default path: the level pages already follow the final 78-point mage tree. The 78 spendable on-page points are 74 level-up points plus the 4 Normal quest points, and the free starting Raise Skeleton adds 1 rank for 79 total ranks and 79 allocated including the free start. If you spend Akara's free respec at 75, put the 78 points into the same shape: Skeleton Mastery 20, Raise Skeletal Mage 20, Lower Resist 15, Revive 7, Summon Resist 4, Dim Vision 1, and 1 point each in Clay Golem, Golem Mastery, Blood Golem, Iron Golem, Fire Golem, Amplify Damage, Weaken, Terror, Iron Maiden, Life Tap and Decrepify; the free starting Raise Skeleton still gives Raise Skeleton 1. The Endgame page adds the 8 Nightmare and Hell quest points: 5 into Lower Resist to reach 20 and 3 into Revive to reach 10.",
  respecSources: [
    leveling(),
    summoner(),
    normal(hms(4, 4, 24)),
    nm(hms(1, 1, 29)),
    hell(hms(4, 32, 5)),
    d2data(),
  ],
}
