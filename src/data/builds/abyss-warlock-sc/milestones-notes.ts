import type { LevelNote } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const icyLevel = () => src(SOURCE.icyLevel)
const icyRotw = () => src(SOURCE.icyRotw)
const icySkills = () => src(SOURCE.icySkills)
const uw = (at: number) => src(SOURCE.uw, at)
const hcn = (at: number) => src(SOURCE.hcn, at)
const hcnm = (at: number) => src(SOURCE.hcnm, at)
const hch = (at: number) => src(SOURCE.hch, at)
const d2data = () => src(SOURCE.d2data)

export const LEVEL_NOTES: LevelNote[] = [
  {
    level: 1,
    title: 'Miasma Bolt from the start',
    text: 'Miasma Bolt is your starting skill and your only attack until Miasma Chains unlocks at level 12. Your base stats are 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy.',
    sources: [leveling(), icyRotw(), d2data()],
  },
  {
    level: 6,
    title: 'Strangling Gas Potion',
    text: 'Toss a Strangling Gas Potion into a pack before blasting with Miasma Bolt to add area damage for free.',
    sources: [leveling()],
  },
  {
    level: 8,
    title: '25 Strength belt',
    text: 'At 25 Strength you can wear a 12-potion belt, which helps on long Countess and Act 2 runs.',
    sources: [uw(ts(9, 32)), leveling()],
  },
  {
    level: 12,
    title: 'Miasma Chains takes over',
    text: 'Anchor Miasma Chains on an enemy or fire it at the ground ahead and run mobs through it. Up to ten chains can be active at once.',
    sources: [leveling(), d2data()],
  },
  {
    level: 17,
    title: 'Stealth is the first breakpoint',
    text: 'Tal and Eth in a 2-socket Hard Leather Armor give faster run/walk, cast rate and hit recovery from level 17.',
    sources: [leveling(), uw(ts(10, 51))],
  },
  {
    level: 18,
    title: 'Blade Warp mobility',
    text: 'Blade Warp travels through bars and doorways but not solid walls. Keep moving during its short delay to stay safe.',
    sources: [leveling(), uw(ts(115, 35))],
  },
  {
    level: 20,
    title: 'Mana is fine without Energy',
    text: 'Miasma skills are not mana hungry, so do not put points into Energy. Drink mana potions and let Spirit cover your pool later.',
    sources: [uw(ts(47, 0)), icySkills()],
  },
  {
    level: 24,
    title: 'Teleport staff timing',
    text: 'Shop Ormus between level 20 and 23 for a red-background staff with Teleport charges, then equip it on weapon swap at level 24.',
    sources: [leveling(), hcn(ts(67, 54))],
  },
  {
    level: 25,
    title: 'Normal Lam Esen points go into Strength',
    text: 'Normal Lam Esen\'s Tome gives 5 stat points at level 25. Put them into Strength so you reach 48 for a Kite Shield and Broad Sword Spirit base.',
    derived: true,
    sources: [leveling(), icyLevel()],
  },
  {
    level: 30,
    title: 'Abyss locks packs down',
    text: 'Abyss gives immediate crowd control and damage. Drop it on charging packs and bosses, then use Miasma Chains for the rest.',
    sources: [leveling(), hcnm(ts(10, 20))],
  },
  {
    level: 40,
    title: 'Level 40 respec',
    text: 'The respec at 40 asks for 48 total Strength and 35 total Dexterity with the rest in Vitality. The level page uses 43 points, and 35 Dexterity is for later gear rather than this stretch.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    level: 50,
    title: 'Magic Immunes in Hell',
    text: 'Hell has Magic Immune monsters, especially in Act 5. Skip them on the way to Baal or use Sigil: Death fire splash, Consume and a Might mercenary.',
    sources: [leveling(), endgame(), hch(ts(147, 2))],
  },
  {
    level: 66,
    title: 'Hell players count',
    text: 'Hell on players 1 is comfortable once fire, lightning and cold resistance are capped. The build clears most packs from range and only Wave 2 needs special handling.',
    sources: [hch(ts(0, 8)), uw(ts(225, 13))],
  },
  {
    level: 72,
    title: 'Wave 2 in Baal\'s Throne',
    text: 'Put Sigil: Death under the Horadrim Ancients, kill the Frost Skeleton Mages and let the fire explosions finish the pack. Summon a Goatman for aggro and bring an Act 2 mercenary.',
    sources: [leveling(), hch(ts(127, 52)), hch(ts(129, 0))],
  },
  {
    level: 74,
    title: 'Mercenary in Hell',
    text: 'The mercenary slows mobs so they do not run into chains, so many Hell stretches are faster without one until Wave 2. Patch 3.3 fixes chain blocking.',
    sources: [hch(ts(99, 40)), hch(ts(100, 30))],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear paths, breakpoints and farming spots.',
    sources: [leveling(), endgame(), d2data()],
  },
]
