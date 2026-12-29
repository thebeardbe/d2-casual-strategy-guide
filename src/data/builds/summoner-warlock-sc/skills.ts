import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollSummoner)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const abyss = (): SourceRef => src(SOURCE.maxrollAbyssLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)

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

function finalStep(
  skill: string,
  count: number,
  note: string,
  derived: boolean,
  sources: SourceRef[],
  tree: SkillTree = 'defensive',
): SkillStep {
  return {
    level: 75,
    skill,
    tree,
    count,
    note,
    ...(derived ? { derived: true } : {}),
    sources,
  }
}

const goatSources = [normal(ts(1, 56)), maxroll()]
const respecSources = [maxroll(), planner(), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Summon Goatman',
      tree: 'offensive',
      note: 'Summon Goatman is your first demon and your only real damage for the early levels.',
      sources: goatSources,
    },
    ...steps(3, 4, 'Summon Goatman', 'offensive', { sources: goatSources }),
    {
      level: 5,
      skill: 'Summon Goatman',
      tree: 'offensive',
      sources: goatSources,
    },
    {
      level: 5,
      skill: 'Summon Goatman',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Summon Goatman; it reaches rank 5 here and learns Cleave.',
      sources: [maxroll(), abyss(), normal(ts(8, 32))],
    },
    ...steps(6, 18, 'Summon Goatman', 'offensive', { sources: [normal(ts(9, 14)), maxroll()] }),
    {
      level: 17,
      skill: 'Sigil Lethargy',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Sigil Lethargy for the slow and defense shred; the level is shifted to match the act.',
      sources: [maxroll(), normal(ts(16, 58))],
    },
    {
      level: 19,
      skill: 'Death Mark',
      tree: 'offensive',
      note: 'Death Mark sends your demons onto a target and shreds its Defense.',
      sources: [normal(ts(16, 58)), maxroll()],
    },
    {
      level: 20,
      skill: 'Blood Boil',
      tree: 'defensive',
      note: 'One point is the prerequisite for Engorge. It costs 15% of a demon life per cast, so do not spam it before Engorge exists.',
      sources: [normal(ts(47, 37)), d2data()],
    },
    {
      level: 21,
      skill: 'Summon Tainted',
      tree: 'defensive',
      note: 'One point is the prerequisite for Summon Defiler.',
      sources: [d2data(), maxroll()],
    },
    {
      level: 22,
      skill: 'Demonic Mastery',
      tree: 'offensive',
      note: 'Demonic Mastery buffs all demons and raises the demon cap at 5 and 10 hard points in current data.',
      sources: [normal(ts(2, 52)), maxroll(), d2data()],
    },
    ...steps(23, 23, 'Demonic Mastery', 'offensive', { sources: [maxroll(), d2data()] }),
    {
      level: 24,
      skill: 'Engorge',
      tree: 'offensive',
      note: 'Engorge consumes a corpse to heal your demons and grant life steal and attack speed.',
      sources: [normal(ts(111, 19)), maxroll(), d2data()],
    },
    {
      level: 25,
      skill: 'Blood Oath',
      tree: 'defensive',
      note: 'Blood Oath redirects part of the damage you take to your demons.',
      sources: [normal(ts(59, 24)), maxroll()],
    },
    {
      level: 26,
      skill: 'Demonic Mastery',
      tree: 'offensive',
      sources: [maxroll(), d2data()],
    },
    {
      level: 27,
      skill: 'Summon Defiler',
      tree: 'defensive',
      note: 'One point gives Shared Damage and is required for Bind Demon.',
      sources: [d2data(), nightmare(ts(42, 6))],
    },
    {
      level: 28,
      skill: 'Demonic Mastery',
      tree: 'offensive',
      sources: [maxroll(), d2data()],
    },
    {
      level: 28,
      skill: 'Summon Goatman',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Summon Goatman; it reaches 20 here.',
      sources: [maxroll(), normal(ts(139, 23))],
    },
    {
      level: 29,
      skill: 'Demonic Mastery',
      tree: 'offensive',
      note: 'Rank 5 gives a second demon in current data.',
      sources: [d2data(), maxroll()],
    },
    {
      level: 30,
      skill: 'Bind Demon',
      tree: 'offensive',
      note: 'Bind Demon unlocks at 30, needs both Engorge and Summon Defiler, and binds one demon as a permanent pet.',
      sources: [normal(ts(196, 5)), nightmare(ts(41, 28)), d2data()],
    },
    ...steps(31, 44, 'Demonic Mastery', 'offensive', { sources: [maxroll(), d2data()] }),
    {
      level: 45,
      skill: 'Demonic Mastery',
      tree: 'offensive',
      note: 'Demonic Mastery reaches 20 here for three demons.',
      sources: [maxroll(), d2data()],
    },
    ...steps(46, 63, 'Bind Demon', 'offensive', { sources: [maxroll(), normal(ts(199, 53)), d2data()] }),
    {
      level: 64,
      skill: 'Bind Demon',
      tree: 'offensive',
      note: 'Bind Demon reaches 20: all four affixes and Super Uniques become bindable.',
      sources: [maxroll(), d2data()],
    },
    {
      level: 65,
      skill: 'Levitate',
      tree: 'defensive',
      note: 'One point unlocks Echoing Strike and Blade Warp.',
      sources: [d2data(), maxroll()],
    },
    {
      level: 66,
      skill: 'Echoing Strike',
      tree: 'defensive',
      note: 'One point is the prerequisite for Blade Warp.',
      sources: [d2data(), maxroll()],
    },
    {
      level: 67,
      skill: 'Blade Warp',
      tree: 'defensive',
      note: 'One point gives line-of-sight mobility until Enigma.',
      sources: [maxroll(), normal(ts(70, 26))],
    },
    ...steps(68, 74, 'Engorge', 'offensive', { sources: [maxroll(), normal(ts(111, 19))] }),
  ],
  respecLevel: 75,
  postRespec: [
    finalStep('Summon Goatman', 20, 'Max Summon Goatman; it is the main damage and carries Crushing Blow from Death Mark.', false, [planner(), maxroll()], 'offensive'),
    finalStep('Demonic Mastery', 20, 'Max Demonic Mastery for demon damage and the three-demon cap at 10 points.', false, [planner(), maxroll(), d2data()], 'offensive'),
    finalStep('Bind Demon', 20, 'Max Bind Demon: 10 points binds Champions, 15 Uniques and 20 Super Uniques.', false, [planner(), maxroll(), d2data()], 'offensive'),
    finalStep('Engorge', 9, 'Nine points here; the 8 Nightmare and Hell quest points take Engorge to 10 on the Endgame page.', true, respecSources, 'offensive'),
    finalStep('Death Mark', 1, 'One point for the Defense shred and Crushing Blow synergy; the 8 Nightmare and Hell quest points take Death Mark to 8.', false, [planner(), maxroll(), d2data()], 'offensive'),
    finalStep('Blood Boil', 1, 'One point is the prerequisite for Engorge.', true, respecSources),
    finalStep('Summon Tainted', 1, 'One point is the prerequisite for Summon Defiler.', true, respecSources),
    finalStep('Summon Defiler', 1, 'One point for Shared Damage and the Bind Demon prerequisite.', true, respecSources),
    finalStep('Blood Oath', 1, 'One point redirects damage to your demons; dump extra points here after the core is done.', false, [planner(), maxroll()]),
    finalStep('Sigil Lethargy', 1, 'One point slows bosses and tough elites and shreds their Defense.', false, [planner(), maxroll()]),
    finalStep('Levitate', 1, 'One point is the prerequisite for Echoing Strike and Blade Warp.', true, respecSources),
    finalStep('Echoing Strike', 1, 'One point is the prerequisite for Blade Warp.', true, respecSources),
    finalStep('Blade Warp', 1, 'One point gives mobility until Enigma replaces it.', false, [planner(), maxroll()]),
  ],
  respecNote:
    "No respec is needed on the Demon leveling route: every point is spent in order and the level 75 list is the same 78-point tree you reach without a respec (74 level-up points plus the 4 Normal quest points). Use Akara's free respec at 75 only to clean up points, or if you leveled with Maxroll's Abyss route and need to switch into Summoner. Bind Demon needs both Engorge and Summon Defiler plus their prerequisite chains, so those one-pointers are included. The 8 Nightmare and Hell quest skill points are saved for the Endgame page: 1 Engorge and 7 Death Mark, which matches Maxroll's 86-point Starter tree.",
  respecSources: [
    maxroll(),
    planner(),
    abyss(),
    d2data(),
    normal(ts(196, 5)),
    nightmare(ts(184, 50)),
  ],
}
