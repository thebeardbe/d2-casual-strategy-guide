import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSentry)
const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.trapGuide, at, extra)
const startGuide = (at: number): SourceRef => src(SOURCE.assassinLeveling, at)
const normal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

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

const fireBlastSources = [leveling(), guide(178)]
const burstSources = [leveling(), startGuide(67), normal(525)]
const wakeSources = [leveling(), guide(203), normal(655)]
const lightningSources = [leveling(), endgame()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Fire Blast is your first attack and handles single targets and elites.',
      sources: fireBlastSources,
    },
    ...steps(3, 5, 'Fire Blast', 'offensive', { sources: [leveling()] }),
    {
      level: 5,
      skill: 'Claw Mastery',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Claw Mastery as in Maxroll; the level placement follows the guide order.',
      sources: [leveling(), normal(329)],
    },
    {
      level: 6,
      skill: 'Burst of Speed',
      tree: 'defensive',
      note: 'Burst of Speed speeds up running and trap laying; keep it up at all times.',
      sources: burstSources,
    },
    {
      level: 7,
      skill: 'Burst of Speed',
      tree: 'defensive',
      sources: burstSources,
    },
    {
      level: 8,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'One more point in Fire Blast before Wake of Fire unlocks at level 12.',
      sources: [leveling()],
    },
    ...steps(9, 11, 'Burst of Speed', 'defensive', { sources: [leveling()] }),
    {
      level: 12,
      skill: 'Wake of Fire',
      tree: 'offensive',
      note: 'Wake of Fire is set and forget; it clears packs while Fire Blast handles single targets.',
      sources: wakeSources,
    },
    ...steps(13, 14, 'Wake of Fire', 'offensive', { sources: [leveling()] }),
    {
      level: 14,
      skill: 'Fire Blast',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Fire Blast for single-target and boss damage.',
      sources: [leveling()],
    },
    ...steps(15, 24, 'Wake of Fire', 'offensive', { sources: [leveling()] }),
    {
      level: 25,
      skill: 'Wake of Fire',
      tree: 'offensive',
      sources: [leveling()],
    },
    {
      level: 25,
      skill: 'Fire Blast',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Fire Blast before the level 38 respec.',
      sources: [leveling()],
    },
    ...steps(26, 31, 'Wake of Fire', 'offensive', { sources: [leveling()] }),
    {
      level: 32,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Finish the fire plan with Fire Blast while you level toward the respec.',
      sources: [leveling()],
    },
    ...steps(33, 38, 'Fire Blast', 'offensive', { sources: [leveling()] }),
  ],
  respecLevel: 38,
  postRespec: [
    {
      level: 38,
      skill: 'Cloak of Shadows',
      tree: 'defensive',
      note: 'Blind packs and lower their defense; one point is your walk-past safety tool.',
      sources: [leveling(), hell(6764)],
    },
    {
      level: 38,
      skill: 'Mind Blast',
      tree: 'defensive',
      note: 'Stun or convert packs; this is the core Hardcore safety skill.',
      sources: [leveling(), hell(6764), hell(4540)],
    },
    {
      level: 38,
      skill: 'Burst of Speed',
      tree: 'defensive',
      count: 3,
      note: 'Three points is the Maxroll respec baseline; five is fine if you have spare points.',
      sources: [leveling(), nightmare(6858), hell(285)],
    },
    {
      level: 38,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      count: 15,
      note: 'Main damage trap; max it first after the respec.',
      sources: lightningSources,
    },
    {
      level: 38,
      skill: 'Death Sentry',
      tree: 'offensive',
      count: 9,
      note: 'Nine points gives a good corpse explosion radius; D2R no longer makes it boost Lightning Sentry.',
      sources: [leveling(), nightmare(6938), guide(226)],
    },
    {
      level: 38,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      count: 10,
      note: 'Lightning Sentry synergy; max it after Lightning Sentry.',
      sources: lightningSources,
    },
    {
      level: 38,
      skill: 'Shock Web',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point is needed for Charged Bolt Sentry and Lightning Sentry.',
      sources: [leveling()],
    },
    {
      level: 38,
      skill: 'Fire Blast',
      tree: 'offensive',
      derived: true,
      note: 'Maxroll omits this prerequisite; one point unlocks Shock Web.',
      sources: [leveling()],
    },
    {
      level: 39,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      note: 'Max Lightning Sentry first.',
      sources: lightningSources,
    },
    ...steps(40, 43, 'Lightning Sentry', 'offensive', { sources: lightningSources }),
    {
      level: 44,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      note: 'Max Charged Bolt Sentry next; it is the main Lightning Sentry synergy.',
      sources: lightningSources,
    },
    ...steps(45, 53, 'Charged Bolt Sentry', 'offensive', { sources: lightningSources }),
    {
      level: 54,
      skill: 'Shock Web',
      tree: 'offensive',
      note: 'Max Shock Web third for more Lightning Sentry damage.',
      sources: lightningSources,
    },
    ...steps(55, 72, 'Shock Web', 'offensive', { sources: lightningSources }),
    {
      level: 73,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Leftover points go into Fire Blast for lightning immunes; the Hell run recommends it before more Shock Web.',
      sources: [leveling(), hell(6715), endgame()],
    },
    ...steps(74, 75, 'Fire Blast', 'offensive', { sources: [leveling(), endgame()] }),
  ],
  respecNote:
    "Use Akara's free respec at the start of Act 4 Nightmare at level 38. The 41 points are 37 level-up points plus the four Normal quest points, and include the one-point Shock Web and Fire Blast prerequisites that Maxroll's printed list omits; waiting until around level 57 like the HC run is the safer option.",
  respecSources: [
    leveling(),
    nightmare(6858),
    nightmare(6938),
    guide(226),
    startGuide(125),
    src(SOURCE.maxrollSentry),
  ],
}
