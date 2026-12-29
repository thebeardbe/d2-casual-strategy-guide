import type { BuildMilestones, LevelNote } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.smiterGuide, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNm = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const hcUbers = (at: number) => src(SOURCE.hcUbers, at)
const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSmiter)
const blocking = (at: number) => src(SOURCE.blocking, at)
const d2data = () => src(SOURCE.d2data)

const notes: LevelNote[] = [
  {
    level: 3,
    title: 'Smite always hits',
    text: 'Smite always hits, cannot be blocked by monsters and knocks back eligible targets. It also stuns, so stand still and stun-lock packs.',
    sources: [hcNormal(47), hcNormal(73)],
  },
  {
    level: 24,
    title: 'Smite damage formula',
    text: 'Smite base damage is shield damage plus Holy Shield damage plus flat Damage +x such as Grief. That total is multiplied by Smite % damage, auras and non-weapon enhanced damage, and Strength adds 1% per point.',
    sources: [endgame(), hcNormal(76), guide(403)],
  },
  {
    level: 24,
    title: 'Holy Shield duration',
    text: 'Holy Shield lasts 30 seconds at one point and minutes with +skills. Recast it before combat and cast it on weapon swap with your highest +skills.',
    sources: [blocking(1551), endgame()],
  },
  {
    level: 25,
    title: 'Weapon speed, range and durability',
    text: 'Smite uses weapon speed, range and durability from your equipped weapon. Smite drains durability fast, so repair regularly.',
    sources: [endgame(), hcNormal(133)],
  },
  {
    level: 29,
    title: 'Shield progression rule',
    text: 'No normal-tier paladin shield beats a Spiked Shield for Smite. Once exceptional paladin shields drop they take over, and elite bases carry the endgame.',
    sources: [hcNormal(1743), hcNormal(410)],
  },
  {
    level: 30,
    title: 'What does not apply to Smite',
    text: 'On-weapon damage and modifiers, +min/+max damage, +% damage to undead and demons, Critical Strike, Deadly Strike, elemental damage and life or mana steal do not apply to Smite. Life Tap works, and Crushing Blow and Open Wounds apply.',
    sources: [endgame(), hcNormal(167), hcNormal(203)],
  },
  {
    level: 30,
    title: 'Players count',
    text: 'Use /players 8 in easy areas and lower it in harder ones. The HC run farmed cows at /players 1 and kept Hell at /players 1-3.',
    sources: [hcNormal(477), hcNm(243), hcHell(6967)],
  },
  {
    level: 36,
    title: 'Physical immunes',
    text: 'You have no easy way to kill physical immunes. Use Smite knockback to open an escape route, and do not rely on Bone Break, which is not recommended for this build.',
    sources: [endgame()],
  },
  {
    level: 30,
    title: 'Mercenary in Ubers',
    text: 'Your mercenary is not worth keeping alive in Ubers. Outside Ubers a Might or Holy Freeze mercenary adds damage and crowd control.',
    sources: [endgame(), guide(1077), guide(1094)],
  },
  {
    level: 40,
    title: 'Block is a character-screen check',
    text: 'Activate Holy Shield before checking your Chance to Block, and aim for the 75% cap. The character screen shows your shield, class base and Holy Shield block.',
    sources: [guide(384), blocking(1140)],
  },
  {
    level: 40,
    title: 'Running caps block and zeroes defense',
    text: 'Maximum block is 75%, but while running it is capped at 25% and defense is zero. Fight from a standstill when you need block.',
    sources: [blocking(291)],
  },
  {
    level: 40,
    title: 'Life Tap mechanics',
    text: 'Life Tap is cast at cast rate and heals 50% of final physical damage after damage reduction. It does nothing against a physical immune target.',
    sources: [endgame()],
  },
  {
    level: 48,
    title: 'Crushing Blow timing',
    text: 'Crushing Blow is needed for Ubers and is nice against bosses, but it is not needed to clear Hell. It scales off current life, so finish the last sliver of a boss with raw Smite damage.',
    sources: [hcNm(5003), hcUbers(2538)],
  },
  {
    level: 48,
    title: 'Prevent Monster Heal on bosses',
    text: 'Prevent Monster Heal does not work on Uber bosses. Use Open Wounds from Duress, Dracul\'s Grasp, Steel or Malice to stop boss healing.',
    sources: [endgame(), hcUbers(3560)],
  },
  {
    level: 48,
    title: 'Open Wounds on a budget',
    text: 'Steel is preferred over Malice because of its attack speed. The HC Ubers run juggled Steel and Duress before settling on Duress.',
    sources: [guide(629), hcUbers(905), hcUbers(3560)],
  },
  {
    level: 56,
    title: 'Crescent Moon off-list option',
    text: 'The HC run considered Crescent Moon for the mercenary or even for itself because Smite can proc its on-striking Static Field. Maxroll does not list Crescent Moon.',
    sources: [hcNm(12350), hcHell(10328)],
  },
  {
    level: 64,
    title: 'Slow target on bosses',
    text: 'The General\'s Tan Do Li Ga slows bosses by 50% with 20% IAS and 5% mana steal. 48% slow is enough to interrupt every interruptible attack, while Diablo\'s clone and mana burn cannot be interrupted.',
    sources: [hcHell(13662), hcUbers(2054), d2data()],
  },
  {
    level: 64,
    title: 'Life Tap wand',
    text: 'Shop a Life Tap charge wand and keep it on weapon swap for boss fights. Cast Life Tap on the boss, then swap back to Smite with Fanaticism.',
    sources: [guide(699), hcUbers(3141), endgame()],
  },
  {
    level: 64,
    title: 'Salvation as a travel aura',
    text: 'One point in Salvation can be flashed while charging through dangerous areas. You lose Fanaticism, but you survive the trip.',
    sources: [hcHell(160)],
  },
  {
    level: 75,
    title: 'Uber Mephisto lightning resistance',
    text: 'Uber Mephisto\'s Conviction is about -125% lightning resistance. The HC run aimed for 300% lightning resistance, and 309% because his maximum lightning resistance was 84%, so stack resistance gear and Resist Lightning before that fight.',
    sources: [hcUbers(3876), hcUbers(3844)],
  },
  {
    level: 75,
    title: 'Softcore vs Hardcore differences',
    text: 'The 2026 playthrough sources are Hardcore: they used /players 8, Nightmare Terror Zones and entered Hell at 64, and the HC Hell run ended at 73% block. This softcore plan uses 75% block and full-damage gear.',
    sources: [endgame(), leveling(), hcHell(13891)],
  },
]

export const NOTE_MILESTONES: BuildMilestones = {
  gear: [],
  shops: [],
  farms: [],
  quests: [],
  notes,
}
