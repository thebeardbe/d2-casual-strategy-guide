import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const icyPhysical = (): SourceRef => src(SOURCE.icyPhysical)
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

const respecSources = [nightmare(ts(41, 43)), icyPhysical(), endgame(), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Summon Goatman',
      tree: 'defensive',
      derived: true,
      note: 'One point gives you a free early tank while Miasma Bolt clears Act 1.',
      sources: [normal(ts(7, 24))],
    },
    {
      level: 3,
      skill: 'Hex Bane',
      tree: 'offensive',
      derived: true,
      note: 'One point unlocks Hex Purge and lowers enemy defense for your attacks.',
      sources: [normal(ts(8, 20))],
    },
    {
      level: 4,
      skill: 'Levitate',
      tree: 'defensive',
      derived: true,
      note: 'Levitate is the prerequisite for Echoing Strike and lowers gear requirements.',
      sources: [normal(ts(8, 20)), normal(ts(8, 50))],
    },
    ...steps(5, 6, 'Levitate', 'defensive', {
      derived: true,
      note: 'More Levitate adds attack rating, damage and lower weapon requirements.',
      sources: [normal(ts(11, 8)), normal(ts(11, 16))],
    }),
    {
      level: 6,
      skill: 'Levitate',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Levitate so Echoing Strike unlocks smoothly at 12.',
      sources: [normal(ts(6, 0))],
    },
    {
      level: 7,
      skill: 'Sigil Lethargy',
      tree: 'defensive',
      derived: true,
      note: 'One point slows dangerous packs and bosses. The video takes it a little later; the placement is worked out.',
      sources: [normal(ts(34, 17)), d2data()],
    },
    ...steps(8, 9, 'Levitate', 'defensive', {
      derived: true,
      note: 'Levitate stays your cheap early investment for damage and requirements.',
      sources: [normal(ts(11, 16))],
    }),
    {
      level: 10,
      skill: 'Cleave',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite chain to Psychic Ward, Eldritch Blast and Mirrored Blades.',
      sources: [normal(ts(13, 43)), d2data()],
    },
    {
      level: 11,
      skill: 'Hex Bane',
      tree: 'offensive',
      derived: true,
      note: 'A second point in Hex Bane is fine filler before Echoing Strike.',
      sources: [normal(ts(11, 16))],
    },
    {
      level: 12,
      skill: 'Echoing Strike',
      tree: 'offensive',
      derived: true,
      note: 'Echoing Strike unlocks at 12 and becomes your main skill. It scales with Faster Cast Rate, not attack speed.',
      sources: [normal(ts(21, 46)), normal(ts(1, 51))],
    },
    {
      level: 13,
      skill: 'Hex Purge',
      tree: 'offensive',
      derived: true,
      note: 'One point in Hex Purge gives early area damage and teaches the Hex Bane combo.',
      sources: [normal(ts(23, 7))],
    },
    ...steps(14, 17, 'Echoing Strike', 'offensive', {
      derived: true,
      note: 'More Echoing Strike raises weapon damage and keeps your packs clearing fast.',
      sources: [normal(ts(23, 40)), normal(ts(29, 36))],
    }),
    {
      level: 18,
      skill: 'Blade Warp',
      tree: 'defensive',
      derived: true,
      note: 'Blade Warp is your mobility skill for walls, bars and doorways.',
      sources: [normal(ts(44, 53)), d2data()],
    },
    {
      level: 19,
      skill: 'Echoing Strike',
      tree: 'offensive',
      derived: true,
      note: 'Keep adding points to Echoing Strike as your main damage.',
      sources: [normal(ts(49, 47))],
    },
    {
      level: 19,
      skill: 'Echoing Strike',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament quest point goes into Echoing Strike.',
      sources: [normal(ts(49, 47))],
    },
    ...steps(20, 25, 'Echoing Strike', 'offensive', {
      derived: true,
      note: 'Dump points into Echoing Strike through Act 2 and Act 3 Normal.',
      sources: [normal(ts(49, 47)), normal(ts(56, 51))],
    }),
    {
      level: 26,
      skill: 'Psychic Ward',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Eldritch Blast and adds a small absorb buffer.',
      sources: [d2data()],
    },
    {
      level: 27,
      skill: 'Eldritch Blast',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Mirrored Blades.',
      sources: [d2data()],
    },
    {
      level: 27,
      skill: 'Echoing Strike',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Echoing Strike so it gets close to 20 before the respec.',
      sources: [normal(ts(113, 51))],
    },
    ...steps(28, 29, 'Echoing Strike', 'offensive', {
      derived: true,
      note: 'Finish Echoing Strike before Mirrored Blades unlocks at 30.',
      sources: [normal(ts(124, 20)), normal(ts(130, 10))],
    }),
    {
      level: 30,
      skill: 'Mirrored Blades',
      tree: 'offensive',
      derived: true,
      note: 'Mirrored Blades unlocks at 30. Its first extra echo arrives at five points.',
      sources: [normal(ts(133, 13)), normal(ts(133, 27))],
    },
    ...steps(31, 39, 'Mirrored Blades', 'offensive', {
      derived: true,
      note: 'Mirrored Blades points add a second echo at five points and a third at ten.',
      sources: [normal(ts(139, 58)), nightmare(ts(4, 22))],
    }),
  ],
  respecLevel: 40,
  postRespec: [
    {
      level: 40,
      skill: 'Echoing Strike',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'Max Echoing Strike at the respec. It is your main weapon-damage skill.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Mirrored Blades',
      tree: 'offensive',
      count: 4,
      derived: true,
      note: 'Four points here build toward the five-point first echo at level 41.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Levitate',
      tree: 'defensive',
      count: 3,
      derived: true,
      note: 'Three points cover Echoing Strike, Blade Warp and gear requirements after the respec.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Summon Goatman',
      tree: 'defensive',
      derived: true,
      note: 'One point starts the demon tree and gives a tank.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Summon Tainted',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Summon Defiler.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Summon Defiler',
      tree: 'defensive',
      derived: true,
      note: 'One point gives you the demon that Bind Demon needs.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Demonic Mastery',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Blood Oath and Consume.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Blood Oath',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Consume.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Death Mark',
      tree: 'defensive',
      derived: true,
      note: 'One point starts the Engorge chain for Bind Demon.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Blood Boil',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Engorge.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Engorge',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Bind Demon.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Bind Demon',
      tree: 'defensive',
      derived: true,
      note: 'One point binds a demon tank and its curse for bosses and dangerous packs.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Consume',
      tree: 'defensive',
      derived: true,
      note: 'One point consumes a demon for extra life and speed before fights.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Cleave',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Psychic Ward and Eldritch Blast.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Psychic Ward',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Eldritch Blast.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Eldritch Blast',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Mirrored Blades.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Blade Warp',
      tree: 'defensive',
      derived: true,
      note: 'One point keeps your mobility until Enigma.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Hex Bane',
      tree: 'offensive',
      derived: true,
      note: 'One point is the prerequisite for Hex Purge and helps the demon package.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Sigil Lethargy',
      tree: 'defensive',
      derived: true,
      note: 'One point slows elites and bosses. Both written guides keep it.',
      sources: respecSources,
    },
    ...steps(41, 56, 'Mirrored Blades', 'offensive', {
      derived: true,
      note: 'Push Mirrored Blades to 20 for five echoes and strong single-target swings.',
      sources: [nightmare(ts(143, 41)), endgame()],
    }),
    ...steps(57, 75, 'Blade Warp', 'offensive', {
      derived: true,
      note: 'Blade Warp is the Echoing Strike synergy, so every point is a direct damage increase.',
      sources: [nightmare(ts(143, 41)), nightmare(ts(151, 6)), hell(ts(7, 39))],
    }),
  ],
  respecNote:
    "Use Akara's free respec in Nightmare at level 40 after crafting Insight. The 43 points are 39 level-up points plus the four Normal quest points from Den of Evil, Radament and Izual. The list keeps every prerequisite, caps Echoing Strike at 20, and puts the rest into Mirrored Blades and the demon one-pointers. Maxroll's printed level 75 tree is a Hex Purge hybrid and is a separate optional respec covered on the Endgame page.",
  respecSources: [nightmare(ts(41, 43)), icyPhysical(), endgame(), planner(), d2data()],
}
