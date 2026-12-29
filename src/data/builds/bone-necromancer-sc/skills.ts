import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.mlGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.mlNormal, at)
const hell = (at: number): SourceRef => src(SOURCE.mlHell, at)
const nightmare = (at: number): SourceRef => src(SOURCE.mlNm, at)
const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const bone = (): SourceRef => src(SOURCE.mrBone)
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
    level: 27,
    skill,
    tree,
    count,
    derived: true,
    note,
    sources,
  }
}

const teethSources = [leveling(), normal(ms(4, 47)), normal(ms(5, 30)), d2data()]
const golemSources = [leveling(), normal(ms(14, 4)), d2data()]
const spearSources = [leveling(), normal(ms(28, 5)), bone(), d2data()]
const prisonSources = [leveling(), bone(), d2data()]
const wallSources = [leveling(), normal(ms(16, 11)), guide(ms(2, 57)), d2data()]
const frontSources = [leveling(), d2data()]
const respecSources = [leveling(), nightmare(hms(1, 28, 52)), nightmare(hms(1, 32, 41)), guide(ms(4, 12)), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 5, 'Teeth', 'offensive', {
      note: 'Teeth is the early filler and the prerequisite for Corpse Explosion.',
      sources: teethSources,
    }),
    {
      level: 5,
      skill: 'Teeth',
      tree: 'offensive',
      quest: 'den-of-evil',
      note: 'The Den of Evil point goes into Teeth.',
      sources: [leveling(), normal(ms(6, 51)), d2data()],
    },
    {
      level: 6,
      skill: 'Clay Golem',
      tree: 'defensive',
      note: 'One point in Clay Golem gives a reusable tank for bosses and archers.',
      sources: golemSources,
    },
    ...steps(7, 10, 'Teeth', 'offensive', {
      note: 'Keep raising Teeth as the single-target filler.',
      sources: teethSources,
    }),
    {
      level: 11,
      skill: 'Amplify Damage',
      tree: 'defensive',
      note: 'One point in Amplify Damage curses packs and unlocks the curse chain. Skip it if your wand already has it.',
      sources: frontSources,
    },
    {
      level: 12,
      skill: 'Iron Maiden',
      tree: 'defensive',
      note: 'One point in Iron Maiden with Clay Golem kills Normal bosses. Skip it if your wand already has it.',
      sources: frontSources,
    },
    ...steps(13, 13, 'Teeth', 'offensive', {
      note: 'The level 13 point finishes the early Teeth stretch.',
      sources: teethSources,
    }),
    {
      level: 14,
      skill: 'Bone Armor',
      tree: 'defensive',
      note: 'One point in Bone Armor is the Bone Wall prerequisite and a small absorb shield.',
      sources: [leveling(), normal(ms(15, 25)), d2data()],
    },
    {
      level: 14,
      skill: 'Bone Wall',
      tree: 'offensive',
      quest: 'radament',
      note: 'The Radament point unlocks Bone Wall, which feeds Teeth and Bone Armor.',
      sources: [leveling(), normal(ms(16, 11)), d2data()],
    },
    ...steps(15, 16, 'Bone Wall', 'offensive', {
      note: 'Bone Wall raises Teeth damage without raising Teeth mana cost.',
      sources: wallSources,
    }),
    {
      level: 17,
      skill: 'Corpse Explosion',
      tree: 'offensive',
      note: 'One point in Corpse Explosion opens Bone Spear at 18.',
      sources: [leveling(), normal(ms(27, 50)), d2data()],
    },
    ...steps(18, 20, 'Bone Spear', 'offensive', {
      note: 'Bone Spear replaces Teeth as the main attack.',
      sources: spearSources,
    }),
    ...steps(21, 26, 'Corpse Explosion', 'offensive', {
      note: 'Corpse Explosion climbs toward 9 before the level 27 respec; the 2 Izual points land at 26.',
      sources: [leveling(), normal(ms(2, 10)), d2data()],
    }),
    {
      level: 26,
      skill: 'Corpse Explosion',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      note: 'Both Izual points go into Corpse Explosion at level 26, before the respec.',
      sources: [leveling(), hell(hms(1, 20, 41)), d2data()],
    },
  ],
  respecLevel: 27,
  postRespec: [
    respecStep('Teeth', 'offensive', 1, 'One point is the Corpse Explosion prerequisite from the printed respec list closure.', [leveling(), d2data()]),
    respecStep('Bone Armor', 'defensive', 1, 'One point is the Bone Wall prerequisite from the printed respec list closure.', [leveling(), d2data()]),
    respecStep('Bone Wall', 'offensive', 1, 'One point is the Bone Prison prerequisite from the printed respec list closure.', [leveling(), d2data()]),
    respecStep('Corpse Explosion', 'offensive', 10, 'The leveling respec puts 10 points in Corpse Explosion for a usable radius.', [leveling(), normal(ms(2, 10)), d2data()]),
    respecStep('Bone Spear', 'offensive', 13, 'The printed respec gives Bone Spear 9 points. The 4 leftover points go here as the first skill in the max order.', [leveling(), d2data()]),
    respecStep('Bone Prison', 'offensive', 3, 'The respec puts 3 points in Bone Prison to trap dangerous targets.', [leveling(), bone(), d2data()]),
    respecStep('Clay Golem', 'defensive', 1, 'The optional Clay Golem point is kept as a blocker.', [leveling(), normal(ms(14, 4)), d2data()]),
    ...steps(28, 34, 'Bone Spear', 'offensive', {
      note: 'Bone Spear reaches 20 at level 34, the first skill maxed after the respec.',
      sources: [leveling(), bone()],
    }),
    ...steps(35, 51, 'Bone Prison', 'offensive', {
      note: 'Bone Prison reaches 20 at level 51 and feeds Bone Spear and Bone Armor.',
      sources: prisonSources,
    }),
    ...steps(52, 70, 'Bone Wall', 'offensive', {
      note: 'Bone Wall reaches 20 at level 70 and feeds Bone Spear, Teeth and Bone Armor.',
      sources: [leveling(), bone()],
    }),
    ...steps(71, 75, 'Teeth', 'offensive', {
      note: 'Teeth reaches 6 at level 75 while the next points finish the leveling order.',
      sources: [leveling(), bone()],
    }),
  ],
  respecNote:
    "Use Akara's free respec at level 27 for 30 points: 26 level-up points plus the 4 Normal quest points from Den of Evil, Radament and Izual. The tree becomes Teeth 1, Bone Armor 1, Bone Wall 1, Corpse Explosion 10, Bone Spear 13, Bone Prison 3 and Clay Golem 1. The printed respec list totals 26 points, so the 4 leftover points go into Bone Spear, the first skill in the max order. All 30 points are spent, every prerequisite is met, and this uses 1 of the game's 3 respecs.",
  respecSources,
}
