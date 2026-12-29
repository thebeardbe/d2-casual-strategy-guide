import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFissure)
const fissureGuide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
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

const firestormSources = [leveling(), normal(4, 1)]
const boulderSources = [leveling(), normal(15, 4)]
const fissureSources = [leveling(), normal(13, 21)]
const fireEndgameSources = [endgame(), leveling()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 5, 'Firestorm', 'offensive', {
      note: 'Firestorm is your first attack and carries early packs and bosses.',
      sources: firestormSources,
    }),
    {
      level: 6,
      skill: 'Firestorm',
      tree: 'offensive',
      note: 'Firestorm keeps building as your opener.',
      sources: firestormSources,
    },
    {
      level: 6,
      skill: 'Firestorm',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Firestorm before Molten Boulder unlocks.',
      sources: [leveling(), normal(4, 1)],
    },
    {
      level: 7,
      skill: 'Molten Boulder',
      tree: 'offensive',
      note: 'One point in Molten Boulder unlocks Fissure and adds knockback and physical damage.',
      sources: boulderSources,
    },
    ...steps(8, 12, 'Firestorm', 'offensive', {
      note: 'Firestorm climbs to 11 while Fissure is still locked.',
      sources: firestormSources,
    }),
    ...steps(13, 15, 'Fissure', 'offensive', {
      note: 'Fissure becomes your main pack clear as soon as it unlocks at level 12.',
      sources: fissureSources,
    }),
    {
      level: 16,
      skill: 'Fissure',
      tree: 'offensive',
      note: 'Fissure keeps building as the main fire skill.',
      sources: fissureSources,
    },
    {
      level: 16,
      skill: 'Firestorm',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Firestorm as the stronger early single-target skill.',
      sources: [leveling(), src(SOURCE.rotwNightmare, ts(1, 27))],
    },
    ...steps(17, 21, 'Fissure', 'offensive', { sources: fissureSources }),
    {
      level: 22,
      skill: 'Fissure',
      tree: 'offensive',
      note: 'Fissure keeps building after the Izual reward.',
      sources: fissureSources,
    },
    {
      level: 22,
      skill: 'Firestorm',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Firestorm to finish the early single-target plan.',
      sources: [leveling(), src(SOURCE.rotwNightmare, ts(102, 13))],
    },
    ...steps(23, 27, 'Fissure', 'offensive', { sources: fissureSources }),
    ...steps(28, 33, 'Firestorm', 'offensive', {
      note: 'Firestorm finishes at 20 by level 33.',
      sources: firestormSources,
    }),
    ...steps(34, 37, 'Fissure', 'offensive', {
      note: 'Fissure climbs to 19 before the level 38 checkpoint.',
      sources: fissureSources,
    }),
  ],
  respecLevel: 38,
  postRespec: [
    {
      level: 38,
      skill: 'Firestorm',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'Firestorm stays at 20. Pure fire does not need a respec; this is the same 41-point fire split a no-respec run has at 38.',
      sources: fireEndgameSources,
    },
    {
      level: 38,
      skill: 'Molten Boulder',
      tree: 'offensive',
      derived: true,
      note: 'One point keeps Fissure unlocked and gives physical damage for fire immunes.',
      sources: fireEndgameSources,
    },
    {
      level: 38,
      skill: 'Fissure',
      tree: 'offensive',
      count: 19,
      derived: true,
      note: 'Fissure stays at 19 here and reaches 20 at level 39.',
      sources: fireEndgameSources,
    },
    {
      level: 38,
      skill: 'Volcano',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Armageddon at level 30 and adds physical damage.',
      sources: fireEndgameSources,
    },
    {
      level: 39,
      skill: 'Fissure',
      tree: 'offensive',
      note: 'Fissure caps at 20 here.',
      sources: fireEndgameSources,
    },
    ...steps(40, 58, 'Volcano', 'offensive', {
      note: 'Volcano climbs to 20 by level 58 and boosts physical damage on Molten Boulder and Armageddon.',
      sources: fireEndgameSources,
    }),
    ...steps(59, 64, 'Armageddon', 'offensive', {
      note: 'Armageddon comes online after Volcano caps and adds fire and physical damage.',
      sources: fireEndgameSources,
    }),
    {
      level: 65,
      skill: 'Raven',
      tree: 'defensive',
      note: 'One point in Raven blinds monsters and unlocks Spirit Wolf.',
      sources: fireEndgameSources,
    },
    {
      level: 66,
      skill: 'Oak Sage',
      tree: 'defensive',
      note: 'One point in Oak Sage gives a life percentage aura and unlocks Dire Wolf.',
      sources: fireEndgameSources,
    },
    {
      level: 67,
      skill: 'Spirit Wolf',
      tree: 'defensive',
      note: 'One point adds spirit wolves and unlocks Dire Wolf.',
      sources: fireEndgameSources,
    },
    {
      level: 68,
      skill: 'Dire Wolf',
      tree: 'defensive',
      note: 'One point adds dire wolves and unlocks Grizzly.',
      sources: fireEndgameSources,
    },
    {
      level: 69,
      skill: 'Grizzly',
      tree: 'defensive',
      note: 'One point gives a bear tank with knockback for bosses and dangerous packs.',
      sources: fireEndgameSources,
    },
    ...steps(70, 75, 'Armageddon', 'offensive', {
      note: 'Armageddon reaches 12 at level 75 and finishes with the Nightmare and Hell quest points.',
      sources: fireEndgameSources,
    }),
  ],
  respecNote:
    "Pure fire does not need a respec. If you spend Akara's free respec at level 38, put the 41 available points (37 level-up plus Den of Evil, Radament and Izual) into the same split a no-respec run already has: 20 Firestorm, 19 Fissure, 1 Molten Boulder and 1 Volcano. This is a safe reset if you misplaced points or tried another tree early. Maxroll's leveling guide respecs to wind before Nightmare Mephisto; skip that respec on this build and stay fire.",
  respecSources: [
    leveling(),
    endgame(),
    normal(5, 3),
    fissureGuide(1, 24),
    hell(168, 32),
    d2data(),
  ],
}
