import type { BuildMilestones, FarmStop, GearMilestone, ShopWindow } from '../types'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyRotw = () => src(SOURCE.icyRotw)
const uw = (at: number) => src(SOURCE.uw, at)
const hch = (at: number) => src(SOURCE.hch, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 67,
    slot: 'boots',
    item: 'Wraithstep or Horazon\'s Legacy',
    base: 'Mirrored Boots',
    requirement: 'Mirrored Boots base: 163 Str / level 60; unique or set requires level 67',
    requiredStrength: 163,
    optional: true,
    note: 'Wraithstep adds +1 Chaos Skills, +15 Strength, +15 Dexterity; Horazon\'s Legacy adds Strength, Dexterity, Cannot Be Frozen and magic damage reduction. Both need 163 Strength, an endgame goal with Enigma and charms.',
    sources: [planner(), endgame(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    ...uniqueSetRequirement("Mara's Kaleidoscope"),
    note: '+2 all skills and 20 to 30 all resistances, the top all-round amulet.',
    sources: [planner(), endgame(), d2data()],
  },
  {
    level: 70,
    slot: 'charms',
    item: 'Annihilus',
    ...uniqueSetRequirement('Annihilus'),
    note: '+1 all skills, attributes, resistances and experience.',
    sources: [planner(), endgame(), d2data()],
  },
  {
    level: 71,
    slot: 'belt',
    item: "Gheed's Wager",
    base: 'Troll Belt',
    requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71',
    requiredStrength: 151,
    optional: true,
    note: '20 faster run/walk, 20 FCR, 20 FHR and 15 all resistances. Troll Belt needs 151 Strength, so plan on Enigma and charms or move points later.',
    sources: [planner(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Hellfire Torch and Black Cleft (Magic Sunder)',
    base: 'Charm',
    requirement: 'Charm: no Strength or Dexterity requirement; Hellfire Torch and Magic Sunder charms require level 75',
    statCheck: 'At level 75 a Hellfire Torch and Black Cleft have no Strength or Dexterity requirement, only level 75.',
    note: 'A Warlock Hellfire Torch adds +3 skills, attributes and resistances. Black Cleft sunders Magic Immunes so -enemy magic resistance gear can finish them; new Renewed Sunder charms work too.',
    sources: [planner(), endgame(), icyRotw(), d2data()],
  },
]

const shops: ShopWindow[] = []

const farms: FarmStop[] = [
  {
    id: 'late-hell-eldritch',
    fromLevel: 65,
    toLevel: 75,
    name: 'Eldritch the Rectifier',
    difficulty: 'hell',
    act: 5,
    target: 'Easy repeat experience if you are under level.',
    why: 'A fast waypoint run close to Harrogath that can take you to the mid 70s on players 8.',
    players: 'players 8',
    derived: true,
    sources: [hch(ts(110, 37)), uw(ts(202, 52))],
  },
  {
    id: 'late-hell-countess',
    fromLevel: 66,
    toLevel: 75,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'hell',
    act: 1,
    target: 'Runes for endgame gear and crafting.',
    why: 'She is cold and fire immune, but nothing in the tower is Magic Immune, so Miasma Chains clears it well.',
    derived: true,
    sources: [hch(ts(18, 40)), endgame()],
  },
  {
    id: 'late-hell-worldstone-tz',
    fromLevel: 66,
    toLevel: 75,
    name: 'Worldstone Keep Terror Zone',
    difficulty: 'hell',
    act: 5,
    target: 'Fast Terror Zone experience and loot.',
    why: 'Worldstone Keep is a strong Terror Zone for this build when it rolls.',
    players: 'players 1, players 8 in easy stretches',
    derived: true,
    sources: [hch(ts(0, 40))],
  },
  {
    id: 'late-hell-pit-andariel',
    fromLevel: 70,
    toLevel: 75,
    name: 'The Pit and Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets, jewelry and experience.',
    why: 'Both are starter-friendly Hell stops with good loot and easy layouts for ranged magic damage.',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-chaos',
    fromLevel: 70,
    toLevel: 75,
    name: 'Chaos Sanctuary and Diablo',
    difficulty: 'hell',
    act: 4,
    target: 'All item types, maximum area level and experience.',
    why: 'A high area level stop with strong experience; skip Magic Immune seal bosses or use Sigil: Death and your mercenary.',
    starter: true,
    derived: true,
    sources: [endgame(), hch(ts(103, 6))],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests: [], notes: [] }
