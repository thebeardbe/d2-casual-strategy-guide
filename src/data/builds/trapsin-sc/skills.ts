import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSentry)
const guide = (at: number): SourceRef => src(SOURCE.trapGuide, at)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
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

const fireBlastSources = [leveling(), normal(450)]
const burstSources = [leveling(), guide(65)]
const wakeSources = [leveling(), guide(213)]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Fire Blast is your first attack; aim it at the middle of a pack.',
      sources: fireBlastSources,
    },
    ...steps(3, 5, 'Fire Blast', 'offensive', { sources: [leveling()] }),
    {
      level: 5,
      skill: 'Claw Mastery',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Claw Mastery, the prerequisite for Burst of Speed.',
      sources: [leveling(), normal(273)],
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
      note: 'Wake of Fire unlocks at 12 and becomes your main pack clear.',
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
      skill: 'Claw Mastery',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll leaves this one-point prerequisite for Burst of Speed off its printed respec list.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Psychic Hammer',
      tree: 'defensive',
      derived: true,
      note: 'Maxroll leaves this one-point prerequisite for Cloak of Shadows off its printed respec list.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Burst of Speed',
      tree: 'defensive',
      count: 3,
      note: 'Three points is Maxroll\'s respec baseline; keep Burst of Speed up at all times.',
      sources: [leveling(), nightmare(4917)],
    },
    {
      level: 38,
      skill: 'Cloak of Shadows',
      tree: 'defensive',
      note: 'Blind packs and lower their defense; one point is enough.',
      sources: [leveling(), endgame()],
    },
    {
      level: 38,
      skill: 'Mind Blast',
      tree: 'defensive',
      note: 'Stun or convert packs; one point is your core crowd control.',
      sources: [leveling(), nightmare(5041)],
    },
    {
      level: 38,
      skill: 'Fire Blast',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Shock Web and later gives you fire damage for lightning immunes.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Shock Web',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Charged Bolt Sentry and Lightning Sentry; it is maxed late.',
      sources: [leveling(), d2data()],
    },
    {
      level: 38,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      count: 8,
      derived: true,
      note: 'Lightning Sentry synergy. Two points are deferred to levels 39 and 40 to complete Maxroll\'s printed 10.',
      sources: [leveling(), endgame()],
    },
    {
      level: 38,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      count: 15,
      note: 'Main damage trap; max it first after the respec.',
      sources: [leveling(), endgame()],
    },
    {
      level: 38,
      skill: 'Death Sentry',
      tree: 'offensive',
      count: 9,
      note: 'Nine points gives a good corpse explosion radius; in D2R Death Sentry does not boost Lightning Sentry.',
      sources: [leveling(), normal(61), nightmare(4978)],
    },
    {
      level: 39,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      note: 'Add the first deferred Charged Bolt Sentry point.',
      sources: [leveling(), endgame()],
    },
    {
      level: 40,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      note: 'Completes Maxroll\'s printed 10 points in Charged Bolt Sentry.',
      sources: [leveling(), endgame()],
    },
    {
      level: 41,
      skill: 'Lightning Sentry',
      tree: 'offensive',
      note: 'Max Lightning Sentry next; it reaches 20 at level 45.',
      sources: [leveling(), endgame()],
    },
    ...steps(42, 45, 'Lightning Sentry', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 46,
      skill: 'Charged Bolt Sentry',
      tree: 'offensive',
      note: 'Max Charged Bolt Sentry next; it is the main Lightning Sentry synergy.',
      sources: [leveling(), endgame()],
    },
    ...steps(47, 55, 'Charged Bolt Sentry', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 56,
      skill: 'Shock Web',
      tree: 'offensive',
      note: 'Max Shock Web third for more Lightning Sentry damage.',
      sources: [leveling(), endgame()],
    },
    ...steps(57, 74, 'Shock Web', 'offensive', { sources: [leveling(), endgame()] }),
    {
      level: 75,
      skill: 'Fire Blast',
      tree: 'offensive',
      note: 'Last point goes into Fire Blast for lightning immunes; the Hell run recommends it for the Ancients.',
      sources: [leveling(), endgame(), hell(5904)],
    },
  ],
  respecNote:
    "Use Akara's free respec at the start of Act 4 Nightmare at level 38. The 41 points are 37 level-up points plus the four Normal quest points, and include the one-point Claw Mastery, Psychic Hammer, Fire Blast and Shock Web prerequisites Maxroll's printed list omits. Charged Bolt Sentry starts at 8 and gets the last two points at levels 39 and 40; waiting until level 40 lets you take the full 43-point printed list at once. The SC Nightmare run respeced at 51 in Act 3 as a slower alternative.",
  respecSources: [
    leveling(),
    nightmare(4088),
    nightmare(4917),
    guide(226),
    d2data(),
  ],
}
