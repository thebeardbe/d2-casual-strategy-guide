import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const d2data = (): SourceRef => src(SOURCE.d2data)
const normalHc = (at: number): SourceRef => src(SOURCE.hcn, at)
const nightmareHc = (at: number): SourceRef => src(SOURCE.hcnm, at)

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

const bolt = (): SourceRef => leveling()
const chains = (): SourceRef => src(SOURCE.maxrollLeveling)
const respecSources = [leveling(), endgame(), d2data()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    ...steps(2, 11, 'Miasma Bolt', 'offensive', { sources: [bolt(), normalHc(ts(4, 58))] }),
    {
      level: 5,
      skill: 'Miasma Bolt',
      tree: 'offensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Miasma Bolt, your only attack in Act 1.',
      sources: [leveling(), normalHc(ts(4, 58))],
    },
    ...steps(12, 15, 'Miasma Chains', 'offensive', { sources: [chains()] }),
    {
      level: 14,
      skill: 'Sigil Lethargy',
      tree: 'defensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Sigil: Lethargy, a slow for Duriel and dangerous packs.',
      sources: [leveling(), normalHc(ts(36, 20))],
    },
    {
      level: 16,
      skill: 'Levitate',
      tree: 'defensive',
      note: 'One point in Levitate unlocks Echoing Strike and Blade Warp.',
      sources: [leveling(), d2data()],
    },
    {
      level: 17,
      skill: 'Echoing Strike',
      tree: 'defensive',
      note: 'One point is the prerequisite for Blade Warp.',
      sources: [leveling(), d2data()],
    },
    {
      level: 18,
      skill: 'Blade Warp',
      tree: 'defensive',
      note: 'Blade Warp is a line-of-sight teleport that crosses bars and doorways.',
      sources: [leveling(), src(SOURCE.uw, ts(115, 35))],
    },
    ...steps(19, 23, 'Miasma Chains', 'offensive', { sources: [chains()] }),
    {
      level: 24,
      skill: 'Enhanced Entropy',
      tree: 'offensive',
      note: 'Enhanced Entropy widens Miasma Chains and unlocks Abyss at level 30.',
      sources: [leveling(), d2data()],
    },
    {
      level: 25,
      skill: 'Miasma Chains',
      tree: 'offensive',
      sources: [chains()],
    },
    {
      level: 25,
      skill: 'Miasma Chains',
      tree: 'offensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Miasma Chains for stronger area damage.',
      sources: [leveling()],
    },
    ...steps(26, 27, 'Miasma Chains', 'offensive', { sources: [chains()] }),
    ...steps(28, 29, 'Miasma Chains', 'offensive', { sources: [chains()] }),
    {
      level: 30,
      skill: 'Abyss',
      tree: 'offensive',
      note: 'Abyss unlocks at 30 for bosses and elites and locks charging packs in place.',
      sources: [leveling(), nightmareHc(ts(10, 20))],
    },
    ...steps(31, 33, 'Miasma Chains', 'offensive', { sources: [chains()] }),
    {
      level: 34,
      skill: 'Abyss',
      tree: 'offensive',
      derived: true,
      note: 'One point moves here so Miasma Chains stays under the 20 point cap in the Nightmare block.',
      sources: [leveling(), d2data()],
    },
    ...steps(35, 40, 'Abyss', 'offensive', { sources: [leveling()] }),
  ],
  respecLevel: 40,
  postRespec: [
    {
      level: 40,
      skill: 'Summon Goatman',
      tree: 'defensive',
      note: 'One point starts the demon tree and gives a meat shield for packs and bosses.',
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
      note: 'One point gives the magic damage buff you consume before boss fights.',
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
      skill: 'Consume',
      tree: 'defensive',
      derived: true,
      note: 'One point consumes a demon for magic damage and life before bosses.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Levitate',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Echoing Strike and Blade Warp.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Echoing Strike',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Blade Warp.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Blade Warp',
      tree: 'defensive',
      note: 'One point keeps line-of-sight mobility until Enigma arrives.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Sigil Lethargy',
      tree: 'defensive',
      note: 'One point slows dangerous enemies and unlocks Sigil: Rancor.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Sigil Rancor',
      tree: 'defensive',
      derived: true,
      note: 'One point is the prerequisite for Sigil: Death.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Sigil Death',
      tree: 'defensive',
      note: 'One point adds Fire splash damage for Hell Magic Immunes.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Miasma Bolt',
      tree: 'offensive',
      note: 'One point keeps Miasma Bolt available as a prerequisite and filler.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Miasma Chains',
      tree: 'offensive',
      count: 20,
      note: 'Max Miasma Chains at the respec; it is your main pack clear all the way through Hell.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Enhanced Entropy',
      tree: 'offensive',
      note: 'One point unlocks Abyss and widens your area skills.',
      sources: respecSources,
    },
    {
      level: 40,
      skill: 'Abyss',
      tree: 'offensive',
      count: 9,
      note: 'Nine points gives strong boss and elite damage at the respec.',
      sources: respecSources,
    },
    ...steps(41, 48, 'Abyss', 'offensive', { sources: [leveling(), endgame()] }),
    ...steps(49, 62, 'Miasma Bolt', 'offensive', { sources: [leveling()] }),
    ...steps(63, 69, 'Sigil Death', 'defensive', { sources: [leveling()] }),
    ...steps(70, 75, 'Enhanced Entropy', 'offensive', { sources: [leveling()] }),
  ],
  respecNote:
    "Use Akara's free respec at level 40 after the Nightmare quests. The 43 points are 39 level-up points plus the four Normal quest points from Den of Evil, Radament and Izual. Maxroll's 47-point list includes four Nightmare quest points; this plan saves those for the Endgame page, keeps every one-point prerequisite, caps Miasma Chains at 20, and takes Abyss to 9 and Miasma Bolt to 1 so the total fits exactly.",
  respecSources: [leveling(), endgame(), d2data()],
}
