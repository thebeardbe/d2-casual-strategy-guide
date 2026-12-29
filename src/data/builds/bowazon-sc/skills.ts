import type { SkillPlan, SkillStep, SkillTree, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const d2data = (): SourceRef => src(SOURCE.d2data)
const maxroll = (): SourceRef => src(SOURCE.maxrollStrafe)
const maxrollMulti = (): SourceRef => src(SOURCE.maxrollMultiShot)
const guide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.guide, at, extra)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nm1 = (at: number): SourceRef => src(SOURCE.nightmare1, at)
const nm2 = (at: number): SourceRef => src(SOURCE.nightmare2, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.rotwHcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.rotwHcNightmare, at)
const hcHellPrep = (at: number): SourceRef => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number): SourceRef => src(SOURCE.rotwHcHell, at)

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

const early = [d2data(), hcNormal(132)]
const multiple = [d2data(), hcNormal(667), normal(1127)]
const guided = [d2data(), normal(4463)]
const respecRefs = [d2data(), nm1(5236), nm1(5354), hcNm(4117)]
const late = [d2data(), maxroll(), maxrollMulti()]

export const SKILL_PLAN: SkillPlan = {
  preRespec: [
    {
      level: 2,
      skill: 'Critical Strike',
      tree: 'defensive',
      note: 'Critical Strike is the first point and a prerequisite for Penetrate later.',
      sources: early,
    },
    {
      level: 3,
      skill: 'Magic Arrow',
      tree: 'offensive',
      note: 'Magic Arrow is the free early shot and the prerequisite for Multiple Shot.',
      sources: early,
    },
    {
      level: 4,
      skill: 'Critical Strike',
      tree: 'defensive',
      sources: early,
    },
    {
      level: 5,
      skill: 'Critical Strike',
      tree: 'defensive',
      sources: early,
    },
    {
      level: 5,
      skill: 'Inner Sight',
      tree: 'defensive',
      quest: 'den-of-evil',
      derived: true,
      note: 'The Den of Evil point goes into Inner Sight, the first link of the Valkyrie prerequisite chain.',
      sources: [d2data(), hcNormal(238)],
    },
    {
      level: 6,
      skill: 'Multiple Shot',
      tree: 'offensive',
      note: 'Multiple Shot opens at 6 and needs Magic Arrow.',
      sources: multiple,
    },
    {
      level: 7,
      skill: 'Dodge',
      tree: 'defensive',
      sources: [d2data(), normal(1517)],
    },
    ...steps(8, 11, 'Multiple Shot', 'offensive', {
      derived: true,
      sources: multiple,
    }),
    {
      level: 12,
      skill: 'Avoid',
      tree: 'defensive',
      derived: true,
      note: 'Avoid opens at 12 and needs Dodge.',
      sources: [d2data(), normal(1846)],
    },
    {
      level: 13,
      skill: 'Multiple Shot',
      tree: 'offensive',
      derived: true,
      sources: multiple,
    },
    {
      level: 14,
      skill: 'Multiple Shot',
      tree: 'offensive',
      derived: true,
      sources: multiple,
    },
    {
      level: 14,
      skill: 'Multiple Shot',
      tree: 'offensive',
      quest: 'radament',
      derived: true,
      note: 'The Radament point goes into Multiple Shot before the level 37 respec.',
      sources: [d2data(), normal(4463)],
    },
    {
      level: 15,
      skill: 'Cold Arrow',
      tree: 'offensive',
      derived: true,
      sources: guided,
    },
    {
      level: 16,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      sources: early,
    },
    {
      level: 17,
      skill: 'Slow Missiles',
      tree: 'defensive',
      derived: true,
      note: 'A utility point for the Valkyrie chain; the level 37 respec clears it again.',
      sources: [d2data(), hcHellPrep(964)],
    },
    {
      level: 18,
      skill: 'Guided Arrow',
      tree: 'offensive',
      note: 'Cold Arrow, Guided Arrow and Penetrate all open at 18.',
      sources: guided,
    },
    {
      level: 19,
      skill: 'Guided Arrow',
      tree: 'offensive',
      derived: true,
      sources: guided,
    },
    {
      level: 20,
      skill: 'Guided Arrow',
      tree: 'offensive',
      derived: true,
      sources: guided,
    },
    {
      level: 20,
      skill: 'Penetrate',
      tree: 'defensive',
      quest: 'izual',
      count: 2,
      derived: true,
      note: 'Both Izual points go into Penetrate, which needs Critical Strike.',
      sources: [d2data(), normal(4463)],
    },
    ...steps(21, 23, 'Guided Arrow', 'offensive', {
      derived: true,
      sources: guided,
    }),
    {
      level: 24,
      skill: 'Evade',
      tree: 'defensive',
      derived: true,
      note: 'Evade opens at 24 and needs Avoid; it is also a Valkyrie prerequisite.',
      sources: [d2data(), normal(7871)],
    },
    ...steps(25, 29, 'Guided Arrow', 'offensive', {
      derived: true,
      sources: guided,
    }),
    {
      level: 30,
      skill: 'Pierce',
      tree: 'defensive',
      derived: true,
      note: 'Pierce opens at 30 and needs Penetrate.',
      sources: [d2data(), nm1(2406)],
    },
    ...steps(31, 34, 'Guided Arrow', 'offensive', {
      derived: true,
      sources: guided,
    }),
    ...steps(35, 36, 'Penetrate', 'defensive', {
      derived: true,
      sources: guided,
    }),
  ],
  respecLevel: 37,
  postRespec: [
    {
      level: 37,
      skill: 'Magic Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Multiple Shot; the respec keeps one point.',
      sources: respecRefs,
    },
    {
      level: 37,
      skill: 'Cold Arrow',
      tree: 'offensive',
      derived: true,
      note: 'Prerequisite for Guided Arrow; the respec keeps one point.',
      sources: respecRefs,
    },
    {
      level: 37,
      skill: 'Multiple Shot',
      tree: 'offensive',
      count: 7,
      derived: true,
      note: 'MrLlamaSC takes Multiple Shot to 7 at the level 37 respec and adds the eighth point later.',
      sources: [d2data(), nm1(5236), nm1(5354)],
    },
    {
      level: 37,
      skill: 'Guided Arrow',
      tree: 'offensive',
      count: 20,
      derived: true,
      note: 'Max Guided Arrow at the respec; it is the single-target and boss skill.',
      sources: [d2data(), nm1(5354), guide(916)],
    },
    {
      level: 37,
      skill: 'Critical Strike',
      tree: 'defensive',
      count: 2,
      derived: true,
      note: 'Two points in Critical Strike match the respec call and unlock Penetrate.',
      sources: respecRefs,
    },
    {
      level: 37,
      skill: 'Penetrate',
      tree: 'defensive',
      count: 8,
      derived: true,
      note: 'The rest of the respec pool goes into Penetrate for attack rating; it is maxed later.',
      sources: respecRefs,
    },
    {
      level: 37,
      skill: 'Pierce',
      tree: 'defensive',
      derived: true,
      note: 'One point keeps the Pierce line open; extra points come once Strafe and Penetrate are done.',
      sources: respecRefs,
    },
    ...steps(38, 49, 'Penetrate', 'defensive', {
      derived: true,
      note: 'Push Penetrate to 20 first after the respec for attack rating.',
      sources: late,
    }),
    {
      level: 50,
      skill: 'Multiple Shot',
      tree: 'offensive',
      derived: true,
      note: 'Eighth point in Multiple Shot matches the level 75 target.',
      sources: late,
    },
    {
      level: 51,
      skill: 'Dodge',
      tree: 'defensive',
      derived: true,
      sources: [d2data(), maxroll()],
    },
    {
      level: 52,
      skill: 'Avoid',
      tree: 'defensive',
      derived: true,
      sources: [d2data(), maxroll()],
    },
    {
      level: 53,
      skill: 'Evade',
      tree: 'defensive',
      derived: true,
      sources: [d2data(), maxroll()],
    },
    {
      level: 54,
      skill: 'Inner Sight',
      tree: 'defensive',
      derived: true,
      sources: [d2data(), hcHell(9711)],
    },
    ...steps(55, 68, 'Strafe', 'offensive', {
      derived: true,
      note: 'Strafe comes online for Hell packs and adds attack rating; the RotW line maxes it.',
      sources: [d2data(), hcNm(4117), hcHell(15016), maxroll()],
    }),
    ...steps(69, 73, 'Pierce', 'defensive', {
      derived: true,
      note: "Pierce sits at 6 on the level page; with Peace's +2 that is slvl 8 for 67%. The seventh point (Nightmare/Hell quest) reaches slvl 9 and 69%.",
      sources: [d2data(), maxroll(), nm2(78)],
    }),
    {
      level: 74,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      sources: [d2data(), maxroll(), hcHellPrep(5105)],
    },
    {
      level: 75,
      skill: 'Critical Strike',
      tree: 'defensive',
      derived: true,
      note: 'The last point brings Critical Strike to 4 and the page total to 78.',
      sources: [d2data(), maxroll(), hcHellPrep(5105)],
    },
  ],
  respecNote:
    "Akara's free respec at level 37 (optional on this route) reallocates 40 points: 36 level-up points plus the 4 Normal quest points. It keeps one point in Magic Arrow and Cold Arrow, takes Multiple Shot to 7, maxes Guided Arrow at 20, puts two points in Critical Strike, eight in Penetrate and one in Pierce. MrLlamaSC's respec call is crit, crit, penetrate, Multi Shot to seven, max Guided Arrow and the rest into Penetrate, with Pierce staying at one or two; the exact split here is derived to fit 40 points and the prereq chains.",
  respecSources: [d2data(), nm1(5236), nm1(5289), nm1(5354), maxroll(), maxrollMulti()],
}
