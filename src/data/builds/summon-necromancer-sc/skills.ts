import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'
import { POST_RESPEC } from './skills-post'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const hcNm = (at: number): SourceRef => src(SOURCE.mlHcNm, at)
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

const summonSources = [guide(140), normal(140)]
const skeletonSources = [guide(143), normal(140)]
const masterySources = [guide(204), normal(9029)]
const golemSources = [guide(145), normal(832)]
const ampSources = [guide(147), normal(391)]
const corpseSources = [guide(209), hell(1353)]
const reviveSources = [guide(198), nightmare(68)]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Skeleton Mastery',
      tree: 'offensive',
      note: 'One point in Skeleton Mastery makes your starting Raise Skeleton tougher and stronger from level 2.',
      sources: summonSources,
    },
    {
      level: 3,
      skill: 'Raise Skeleton',
      tree: 'offensive',
      note: 'Keep raising skeletons; the starting wand gives you Raise Skeleton at level 1 for free.',
      sources: skeletonSources,
    },
    ...steps(4, 5, 'Raise Skeleton', 'offensive', { sources: skeletonSources }),
    {
      level: 5,
      skill: 'Raise Skeleton',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Raise Skeleton for an extra skeleton.',
      sources: [leveling(), normal(140)],
    },
    {
      level: 6,
      skill: 'Clay Golem',
      tree: 'defensive',
      note: 'Clay Golem is a cheap blocker and slow; one point is enough.',
      sources: golemSources,
    },
    {
      level: 7,
      skill: 'Amplify Damage',
      tree: 'offensive',
      note: 'Amplify Damage doubles the physical damage of your skeletons and mercenary.',
      sources: ampSources,
    },
    ...steps(8, 15, 'Raise Skeleton', 'offensive', { sources: skeletonSources }),
    {
      level: 16,
      skill: 'Golem Mastery',
      tree: 'defensive',
      note: 'Golem Mastery boosts golem life and speed and unlocks Summon Resist.',
      sources: [guide(190), normal(2546)],
    },
    ...steps(17, 20, 'Raise Skeleton', 'offensive', { sources: skeletonSources }),
    {
      level: 20,
      skill: 'Raise Skeleton',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Raise Skeleton; with the free starting point it reaches 20 at level 22.',
      sources: [leveling(), guide(170)],
    },
    {
      level: 21,
      skill: 'Raise Skeleton',
      tree: 'offensive',
      sources: skeletonSources,
    },
    {
      level: 22,
      skill: 'Raise Skeleton',
      tree: 'offensive',
      note: 'Raise Skeleton is maxed here, counting the free starting skill.',
      sources: [guide(168), ...skeletonSources],
    },
    {
      level: 23,
      skill: 'Skeleton Mastery',
      tree: 'offensive',
      sources: masterySources,
    },
    {
      level: 24,
      skill: 'Summon Resist',
      tree: 'defensive',
      note: 'One point in Summon Resist adds resistances to all your minions; keep it at one.',
      sources: [guide(185), normal(2841)],
    },
    ...steps(25, 27, 'Skeleton Mastery', 'offensive', { sources: masterySources }),
    {
      level: 27,
      skill: 'Skeleton Mastery',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Skeleton Mastery as the next maxed skill.',
      sources: [leveling(), guide(204)],
    },
    {
      level: 28,
      skill: 'Blood Golem',
      tree: 'defensive',
      note: 'One point in Blood Golem is the prerequisite for Iron Golem.',
      sources: [d2data(), normal(8688)],
    },
    {
      level: 29,
      skill: 'Iron Golem',
      tree: 'defensive',
      note: 'One point in Iron Golem unlocks Revive and gives a sturdy golem.',
      sources: [normal(8688), d2data()],
    },
    {
      level: 30,
      skill: 'Raise Skeletal Mage',
      tree: 'offensive',
      note: 'One point is the prerequisite for Revive; do not put more points into mages.',
      sources: [d2data(), guide(170)],
    },
    {
      level: 31,
      skill: 'Revive',
      tree: 'offensive',
      note: 'One point in Revive gives you tanky extra bodies for bosses and packs.',
      sources: reviveSources,
    },
    ...steps(32, 44, 'Skeleton Mastery', 'offensive', {
      note: 'Keep raising Skeleton Mastery; it reaches 20 at level 44.',
      sources: masterySources,
    }),
    {
      level: 45,
      skill: 'Teeth',
      tree: 'offensive',
      note: 'One point in Teeth unlocks Corpse Explosion.',
      sources: [d2data(), guide(209)],
    },
    ...steps(46, 65, 'Corpse Explosion', 'offensive', {
      note: 'Corpse Explosion comes online once Spirit and Insight supply the mana; it reaches 20 at level 65.',
      sources: corpseSources,
    }),
    {
      level: 66,
      skill: 'Revive',
      tree: 'offensive',
      note: 'Extra points in Revive are fine while leveling; the final respec trims it to one.',
      sources: [nightmare(1375), guide(108)],
    },
    {
      level: 67,
      skill: 'Revive',
      tree: 'offensive',
      sources: [nightmare(1375), guide(108)],
    },
    {
      level: 68,
      skill: 'Weaken',
      tree: 'defensive',
      note: 'One point in Weaken is the prerequisite for Terror and Decrepify.',
      sources: [d2data()],
    },
    {
      level: 69,
      skill: 'Terror',
      tree: 'defensive',
      note: 'One point in Terror unlocks Decrepify and gives a panic button.',
      sources: [d2data()],
    },
    {
      level: 70,
      skill: 'Decrepify',
      tree: 'offensive',
      note: 'Decrepify slows bosses and breaks some physical immunes; take it when minions start to struggle.',
      sources: [guide(247), summoner()],
    },
    {
      level: 71,
      skill: 'Iron Maiden',
      tree: 'defensive',
      derived: true,
      note: 'One point in Iron Maiden is a prerequisite for Life Tap in the final tree.',
      sources: [guide(153), d2data()],
    },
    {
      level: 72,
      skill: 'Amplify Damage',
      tree: 'offensive',
      note: 'Extra points widen Amplify Damage so you curse packs faster.',
      sources: [hcNm(12796)],
    },
    {
      level: 73,
      skill: 'Amplify Damage',
      tree: 'offensive',
      sources: [hcNm(12796)],
    },
    {
      level: 74,
      skill: 'Dim Vision',
      tree: 'defensive',
      note: 'One point in Dim Vision blinds ranged packs and dangerous monsters.',
      sources: [guide(124)],
    },
  ],
  respecLevel: 75,
  postRespec: POST_RESPEC,
  respecNote:
    "Use Akara's free respec at level 75 for the final summoner tree. The 78 points are 74 level-up points plus the 4 Normal quest points. Maxroll leaves out the one-point prerequisites Teeth, Clay Golem, Golem Mastery, Summon Resist, Blood Golem, Iron Golem, Raise Skeletal Mage, Revive, Weaken, Terror, Decrepify, Iron Maiden, Life Tap, Lower Resist, Dim Vision, Bone Armor and Bone Spear, so they are included here. The 8 Nightmare and Hell quest skill points go on the Endgame page into Bone Wall 1 and Bone Prison 7, which matches the 86-point respec tree in the guide.",
  respecSources: [summoner(), leveling(), guide(82), guide(802), d2data()],
}
