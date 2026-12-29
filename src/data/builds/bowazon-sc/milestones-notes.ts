import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollStrafe)
const maxrollMulti = () => src(SOURCE.maxrollMultiShot)
const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.normal, at)
const nm1 = (at: number) => src(SOURCE.nightmare1, at)
const nm2 = (at: number) => src(SOURCE.nightmare2, at)
const hell2 = (at: number) => src(SOURCE.hell2, at)
const hcNormal = (at: number) => src(SOURCE.rotwHcNormal, at)
const hcHellPrep = (at: number) => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number) => src(SOURCE.rotwHcHell, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Critical Strike then Magic Arrow',
    text: 'Critical Strike is the first point and Magic Arrow the second. Multiple Shot opens at 6 and its mana cost climbs with each level, so mana potions matter early.',
    sources: [hcNormal(132), hcNormal(172), hcNormal(429), hcNormal(1250), d2data()],
  },
  {
    level: 6,
    title: 'Multiple Shot and Dodge open',
    text: 'Multiple Shot costs 4 mana plus 1 per level, and Dodge opens at the same time as the first defensive passive.',
    sources: [hcNormal(667), d2data()],
  },
  {
    level: 12,
    title: 'Avoid and Composite Bow',
    text: 'Avoid opens at 12 and Composite Bow at 25 Strength and 35 Dexterity is the natural bow step.',
    sources: [normal(1846), d2data()],
  },
  {
    level: 17,
    title: 'Stealth comes online',
    text: 'Stealth opens at exactly level 17, and Tal runes turn on at the same level for your Gemmed bow or helm.',
    sources: [hcNormal(2997), hcNormal(3002), d2data()],
  },
  {
    level: 18,
    title: 'Three bow skills open at 18',
    text: 'Cold Arrow, Guided Arrow and Penetrate all open together at 18; Guided Arrow is the single-target and boss shot.',
    sources: [d2data(), normal(4463)],
  },
  {
    level: 24,
    title: 'Evade and Strafe open',
    text: 'Evade opens at 24 as a Valkyrie prerequisite, and Strafe also opens at 24 if you want it for packs later.',
    sources: [d2data(), normal(7871), hcNormal(6489)],
  },
  {
    level: 30,
    title: 'Pierce and Valkyrie open',
    text: 'Pierce opens at 30 after Penetrate and Valkyrie opens at 30 after Decoy and Evade; Peace can also proc a level 15 Valkyrie without points.',
    sources: [d2data(), src(SOURCE.nightmare1, 7929)],
  },
  {
    level: 37,
    title: 'The classic Nightmare respec window',
    text: 'The 2023 softcore run respecs at 37 before the tower run, while the Maxroll javelin line respecs at 38. On the physical route the respec is optional and mostly fixes Strength, Dexterity and Energy.',
    sources: [nm1(5236), nm1(5289), leveling()],
  },
  {
    level: 46,
    title: '40% faster run/walk boots',
    text: 'Boots with 40% faster run/walk can spawn from Nightmare vendors from about level 46 and are comfortable to shop at 49.',
    sources: [src(SOURCE.nightmare1, 8360), nm2(1554), d2data()],
  },
  {
    level: 57,
    title: 'Nightmare Baal timing',
    text: 'Nightmare Baal falls at level 57 and a half in the softcore run, while the 2026 hardcore run stays in Nightmare until 64.',
    sources: [nm2(7015), hcHellPrep(13)],
  },
  {
    level: 60,
    title: "Atma's Scarab opens at 60",
    text: "Atma's Scarab becomes usable at level 60 and its Amplify Damage proc is the Strafe spec's answer to physical immunities.",
    sources: [d2data(), maxroll()],
  },
  {
    level: 64,
    title: 'Hell Baal level check',
    text: 'The softcore run reaches Hell Baal at level 64, while the hardcore run enters Hell at 64 and finishes Hell at 79.',
    sources: [hell2(7303), hcHellPrep(13), hcHell(15232)],
  },
  {
    level: 73,
    title: 'Windforce opens at 73',
    text: 'Windforce is usable at level 73 on a Hydra Bow with 134 Strength and 167 Dexterity, the steepest stat cap in the plan.',
    sources: [d2data()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The level page ends with 78 skill points and 375 stat points allocated, including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final gear, breakpoints and farm spots.',
    derived: true,
    sources: [maxroll(), maxrollMulti(), normal(13730), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests: [], notes }
