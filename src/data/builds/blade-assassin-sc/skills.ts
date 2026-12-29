import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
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

const bladeSentinelSources = [nightmare(58), rotwNormal(9813), maxroll()]
const bladeFurySources = [normal(6544), nightmare(58), rotwNormal(9813), maxroll()]
const bladeShieldSources = [maxroll(), rotwNormal(9388), rotwNightmare(3199)]
const deathSentrySources = [maxroll(), hell2(4352), d2data()]
const respecSources = [maxroll(), d2data()]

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
    {
      level: 2,
      skill: 'Claw Mastery',
      tree: 'defensive',
      note: 'Claw Mastery unlocks Burst of Speed; its attack rating percent does not help the blade skills.',
      sources: [normal(306), rotwNormal(151), d2data()],
    },
    {
      level: 6,
      skill: 'Burst of Speed',
      tree: 'defensive',
      note: 'Burst of Speed speeds up running and Blade Sentinel setup; keep it up.',
      sources: [normal(856), rotwNormal(605), d2data()],
    },
    {
      level: 6,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      count: 3,
      note: 'Blade Sentinel unlocks at level 6; all three saved points plus this level point go here.',
      sources: bladeSentinelSources,
    },
    ...steps(7, 8, 'Blade Sentinel', 'offensive', { sources: bladeSentinelSources }),
    {
      level: 9,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      sources: bladeSentinelSources,
    },
    {
      level: 9,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Blade Sentinel, saved until the skill unlocks at level 6.',
      sources: [normal(382), d2data()],
    },
    ...steps(10, 12, 'Blade Sentinel', 'offensive', { sources: bladeSentinelSources }),
    {
      level: 13,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      sources: bladeSentinelSources,
    },
    {
      level: 13,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Blade Sentinel; take Radament even if you normally skip him.',
      sources: [leveling(), nightmare(6804), d2data()],
    },
    ...steps(14, 18, 'Blade Sentinel', 'offensive', { sources: bladeSentinelSources }),
    {
      level: 19,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      sources: bladeSentinelSources,
    },
    {
      level: 19,
      skill: 'Blade Sentinel',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Blade Sentinel so it reaches 20 at level 19.',
      sources: [normal(5452), d2data()],
    },
    {
      level: 20,
      skill: 'Fire Blast',
      tree: 'offensive',
      derived: true,
      note: 'Fire Blast is the first prerequisite for Wake of Fire and Blade Fury.',
      sources: [normal(5819), d2data()],
    },
    {
      level: 21,
      skill: 'Wake of Fire',
      tree: 'offensive',
      derived: true,
      note: 'Wake of Fire is the second prerequisite for Blade Fury; one point unlocks it at 18.',
      sources: [normal(6544), d2data()],
    },
    {
      level: 22,
      skill: 'Blade Fury',
      tree: 'offensive',
      note: 'Blade Fury unlocks at 18 and is your single-target skill; max it first.',
      sources: bladeFurySources,
    },
    ...steps(23, 41, 'Blade Fury', 'offensive', { sources: bladeFurySources }),
    {
      level: 42,
      skill: 'Blade Shield',
      tree: 'offensive',
      note: 'Blade Shield is maxed for its synergy damage; only cast it with a non-ethereal or repairable weapon.',
      sources: bladeShieldSources,
    },
    ...steps(43, 61, 'Blade Shield', 'offensive', { sources: bladeShieldSources }),
    {
      level: 62,
      skill: 'Shock Web',
      tree: 'offensive',
      derived: true,
      note: 'One point starts the Death Sentry prerequisite chain.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 63,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Lightning Sentry and Death Sentry.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 64,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Death Sentry.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 65,
      skill: 'Death Sentry',
      tree: 'offensive',
      note: 'Death Sentry 6 gives a good corpse explosion radius; push it to 18 in the endgame target.',
      sources: deathSentrySources,
    },
    ...steps(66, 70, 'Death Sentry', 'offensive', { sources: deathSentrySources }),
    {
      level: 71,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Fire Blast adds a Death Sentry shot every third point.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 72,
      skill: 'Fire Blast',
      tree: 'offensive',
      sources: [maxroll(), d2data()],
    },
    {
      level: 73,
      skill: 'Psychic Hammer',
      tree: 'defensive',
      derived: true,
      note: 'One point unlocks Cloak of Shadows.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 74,
      skill: 'Cloak of Shadows',
      tree: 'defensive',
      note: 'Cloak of Shadows blinds packs and lowers their defense; one point is enough.',
      sources: [maxroll(), hell2(6938), d2data()],
    },
  ],
  respecLevel: 75,
  postRespec: [
    respecStep('Claw Mastery', 'defensive', 1, 'One point unlocks Burst of Speed and Weapon Block; the damage percent helps blades, the attack rating percent does not.'),
    respecStep('Burst of Speed', 'defensive', 1, 'One point keeps movement and Blade Sentinel setup fast; extra points are optional comfort.'),
    respecStep('Blade Sentinel', 'offensive', 20, 'Maxed Blade Sentinel is supplemental damage and pseudo AOE.'),
    respecStep('Blade Fury', 'offensive', 20, 'Maxed Blade Fury is your single-target and boss skill.'),
    respecStep('Blade Shield', 'offensive', 20, 'Maxed for its synergy damage; never cast it with an ethereal weapon.'),
    respecStep('Fire Blast', 'offensive', 3, 'Three points add one Death Sentry shot; the endgame target pushes this to 6.'),
    respecStep('Wake of Fire', 'offensive', 1, 'One point is the Blade Fury prerequisite.'),
    respecStep('Shock Web', 'offensive', 1, 'One point is part of the Death Sentry prerequisite chain.'),
    respecStep('Charged Bolt Sentry', 'offensive', 1, 'One point is part of the Death Sentry prerequisite chain.'),
    respecStep('Lightning Sentry', 'offensive', 1, 'One point unlocks Death Sentry.'),
    respecStep('Death Sentry', 'offensive', 6, 'Six points give the corpse explosion clear; the endgame target pushes this to 18.'),
    respecStep('Psychic Hammer', 'defensive', 1, 'One point unlocks Cloak of Shadows.'),
    respecStep('Cloak of Shadows', 'defensive', 1, 'Blinds packs and lowers their defense.'),
    respecStep('Fade', 'defensive', 1, 'Resistances, damage reduction and curse duration reduction for Hell.'),
  ],
  respecNote:
    "No respec is needed to level with blades: every point is spent as you go and the level 75 list is the same one you reach without a respec. Use Akara's free respec at 75 only to clean up extra Burst of Speed, Weapon Block or Dexterity points, or to switch from the fire-trap leveling guide; the 78 points are 74 level-up points plus the 4 Normal quest points.",
  respecSources: [maxroll(), leveling(), nightmare(8664), hell2(3444), d2data()],
}
