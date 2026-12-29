import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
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

function finalStep(
  skill: string,
  count: number,
  note: string,
  derived: boolean,
  sources: SourceRef[],
): SkillStep {
  return {
    level: 75,
    skill,
    tree: 'defensive',
    count,
    note,
    ...(derived ? { derived: true } : {}),
    sources,
  }
}

const respecSources = [endgame(), planner(), hell(ts(74, 11)), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Summon Goatman',
      tree: 'defensive',
      note: 'Summon Goatman is your first demon and your early tank while Miasma Bolt clears packs.',
      sources: [normal(ts(0, 50)), normal(ts(2, 26)), d2data()],
    },
    ...steps(3, 7, 'Demonic Mastery', 'defensive', {
      note: 'Demonic Mastery climbs to five hard points, which unlocks the second Goatman.',
      sources: [normal(ts(7, 15)), normal(ts(8, 26)), d2data()],
    }),
    {
      level: 7,
      skill: 'Demonic Mastery',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Demonic Mastery, finishing the sixth hard point before Blood Oath.',
      sources: [normal(ts(8, 26)), d2data()],
    },
    {
      level: 8,
      skill: 'Blood Oath',
      tree: 'defensive',
      note: 'One point in Blood Oath is the fire synergy for Blood Boil and redirects part of the damage you take to your demons.',
      sources: [normal(ts(8, 34)), normal(ts(10, 22)), d2data()],
    },
    {
      level: 9,
      skill: 'Death Mark',
      tree: 'defensive',
      note: 'One point in Death Mark unlocks Blood Boil and sends your demons onto a marked target.',
      sources: [normal(ts(8, 38)), normal(ts(13, 7)), d2data()],
    },
    ...steps(10, 12, 'Demonic Mastery', 'defensive', {
      note: 'Demonic Mastery keeps climbing toward the third demon at ten hard points.',
      sources: [normal(ts(16, 29)), d2data()],
    }),
    ...steps(13, 18, 'Summon Tainted', 'defensive', {
      note: 'Summon Tainted unlocks at level 12 and becomes your main ranged damage after you re-summon it.',
      sources: [normal(ts(19, 1)), normal(ts(22, 53)), d2data()],
    }),
    {
      level: 18,
      skill: 'Summon Tainted',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Summon Tainted for a second point in the same stretch.',
      sources: [normal(ts(16, 35)), d2data()],
    },
    ...steps(19, 20, 'Blood Boil', 'defensive', {
      note: 'Blood Boil unlocks at level 18 and scales its physical half with Engorge and its fire half with Blood Oath.',
      sources: [normal(ts(40, 17)), d2data()],
    }),
    ...steps(21, 22, 'Demonic Mastery', 'defensive', {
      note: 'Demonic Mastery reaches eleven hard points here, past the third demon threshold.',
      sources: [normal(ts(53, 26)), d2data()],
    }),
    ...steps(23, 24, 'Blood Boil', 'defensive', { sources: [normal(ts(92, 23)), d2data()] }),
    {
      level: 25,
      skill: 'Engorge',
      tree: 'defensive',
      note: 'Engorge unlocks at level 24 and turns Blood Boil into a repeatable loop.',
      sources: [normal(ts(73, 11)), normal(ts(75, 34)), d2data()],
    },
    ...steps(26, 27, 'Blood Boil', 'defensive', { sources: [normal(ts(99, 49)), d2data()] }),
    ...steps(28, 31, 'Summon Tainted', 'defensive', {
      note: 'Summon Tainted keeps climbing toward its twenty point cap.',
      sources: [normal(ts(125, 35)), normal(ts(128, 1)), d2data()],
    }),
    {
      level: 31,
      skill: 'Blood Boil',
      tree: 'defensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Blood Boil, taking it to eight around level 31.',
      sources: [normal(ts(122, 27)), d2data()],
    },
    ...steps(32, 39, 'Summon Tainted', 'defensive', {
      note: 'Summon Tainted finishes at nineteen by level 39.',
      sources: [nightmare(ts(7, 15)), nightmare(ts(16, 35)), d2data()],
    }),
    ...steps(40, 50, 'Blood Boil', 'defensive', {
      note: 'Blood Boil climbs from eight to nineteen through Nightmare Acts 2 to 5.',
      sources: [nightmare(ts(16, 37)), nightmare(ts(68, 17)), d2data()],
    }),
    ...steps(51, 59, 'Demonic Mastery', 'defensive', {
      note: 'Cap Demonic Mastery at twenty for maximum demon damage.',
      sources: [nightmare(ts(96, 7)), nightmare(ts(107, 55)), d2data()],
    }),
    {
      level: 60,
      skill: 'Summon Tainted',
      tree: 'defensive',
      note: 'The last Summon Tainted point finishes the skill at twenty.',
      sources: [nightmare(ts(16, 35)), hell(ts(75, 12)), d2data()],
    },
    {
      level: 61,
      skill: 'Levitate',
      tree: 'defensive',
      derived: true,
      note: 'One point in Levitate is the prerequisite for Echoing Strike and Blade Warp.',
      sources: [endgame(), d2data()],
    },
    {
      level: 62,
      skill: 'Echoing Strike',
      tree: 'defensive',
      derived: true,
      note: 'One point in Echoing Strike is the prerequisite for Blade Warp.',
      sources: [endgame(), d2data()],
    },
    {
      level: 63,
      skill: 'Blade Warp',
      tree: 'defensive',
      derived: true,
      note: 'One point in Blade Warp gives line-of-sight mobility until Enigma replaces it.',
      sources: [endgame(), hell(ts(45, 48)), d2data()],
    },
    ...steps(64, 74, 'Engorge', 'defensive', {
      note: 'Engorge is the physical synergy for Blood Boil, so the rest of the leveling points go here.',
      sources: [nightmare(ts(71, 50)), hell(ts(76, 11)), d2data()],
    }),
    {
      level: 75,
      skill: 'Blood Boil',
      tree: 'defensive',
      note: 'The level 75 point finishes Blood Boil at twenty and completes the 78-point no-respec tree.',
      sources: [hell(ts(75, 18)), normal(ts(40, 17)), d2data()],
    },
  ],
  respecLevel: 75,
  postRespec: [
    finalStep(
      'Blood Boil',
      20,
      'The level 75 Blood Boil point finishes Blood Boil at twenty and matches the no-respec Demon tree from the playthrough.',
      false,
      [hell(ts(75, 18)), normal(ts(40, 17)), d2data()],
    ),
    finalStep(
      'Demonic Mastery',
      20,
      'Demonic Mastery stays at twenty on the playthrough tree; Maxroll Standard uses ten hard points and still gets three demons.',
      false,
      [nightmare(ts(107, 55)), endgame(), d2data()],
    ),
    finalStep(
      'Summon Tainted',
      20,
      'Summon Tainted stays at twenty as the ranged fire half of the build.',
      false,
      [hell(ts(75, 12)), d2data()],
    ),
    finalStep(
      'Engorge',
      12,
      'Engorge is at twelve on the level pages; the 8 Nightmare and Hell quest points take it to twenty on the Endgame page.',
      true,
      respecSources,
    ),
    finalStep('Summon Goatman', 1, 'One point unlocks Demonic Mastery, Death Mark and Summon Tainted.', true, [
      normal(ts(0, 50)),
      d2data(),
    ]),
    finalStep('Blood Oath', 1, 'One point covers the fire synergy and the demon damage redirect.', false, [
      normal(ts(10, 22)),
      d2data(),
    ]),
    finalStep('Death Mark', 1, 'One point unlocks Blood Boil and moves demons onto targets.', false, [
      normal(ts(13, 7)),
      d2data(),
    ]),
    finalStep('Levitate', 1, 'One point is the prerequisite for Echoing Strike and Blade Warp.', true, [
      endgame(),
      d2data(),
    ]),
    finalStep('Echoing Strike', 1, 'One point is the prerequisite for Blade Warp.', true, [
      endgame(),
      d2data(),
    ]),
    finalStep('Blade Warp', 1, 'One point gives mobility until Enigma replaces it.', true, [
      endgame(),
      hell(ts(45, 48)),
      d2data(),
    ]),
  ],
  respecNote:
    "No respec is needed on this route: the level 75 Blood Boil point finishes Blood Boil at twenty, so the level pages reach the same 78-point Demon build you get by spending points as you go, with 74 level-up points plus the four Normal quest points from Den of Evil, Radament and Izual. Keep Akara's free respec charges unused as a safety net. The 8 Nightmare and Hell quest skill points are saved for the Endgame page and all 8 go into Engorge (12 to 20), which matches the playthrough's finished 86-point tree. Maxroll's level 75 Starter planner instead uses Demonic Mastery 10, Blood Oath 3, Sigil Death 6 and no Blade Warp; its prose asks for one point in Bind Demon, which is impossible because Bind Demon needs Engorge and Summon Defiler plus their prerequisite chain. Maxroll Standard and Icy Veins endgame trees are level 99 targets and are covered on the Endgame page.",
  respecSources: [endgame(), planner(), hell(ts(74, 11)), d2data()],
}
