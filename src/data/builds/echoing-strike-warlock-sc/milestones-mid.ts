import type { BuildMilestones, FarmStop, GearMilestone, QuestReminder, ShopWindow } from '../types'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyPhysicalGear = () => src(SOURCE.icyPhysicalGear)
const icyHexPurgeGear = () => src(SOURCE.icyHexPurgeGear)
const maxrollNewItems = () => src(SOURCE.maxrollNewItems)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 40,
    slot: 'weapon',
    item: 'Insight',
    base: '4-socket Bill',
    runewordId: 'insight',
    runes: 'Ral + Tir + Tal + Sol',
    sockets: 4,
    ...runewordRequirement('4-socket Bill', 'insight', 4),
    statCheck: 'At level 40 you have 90 Strength; Levitate 3 lowers a Bill from 95 to about 90 Strength, so it fits.',
    note: 'Insight gives 35% Faster Cast Rate and Meditation. A Partizan needs 113 Strength and 67 Dexterity but rolls four sockets at item level 26 to 40.',
    sources: [normal(ts(110, 17)), nightmare(ts(39, 0)), planner(), d2data()],
  },
  {
    level: 45,
    slot: 'gloves',
    item: "Trang-Oul's Claws",
    ...uniqueSetRequirement("Trang-Oul's Claws"),
    note: '20% Faster Cast Rate, +2 skill tab, 30 cold resistance and 25% poison skill damage. It is in the Standard, Magic Find and Ubers setups.',
    sources: [planner(), endgame(), icyPhysicalGear(), d2data()],
  },
  {
    level: 45,
    slot: 'ring',
    item: 'Raven Frost',
    ...uniqueSetRequirement('Raven Frost'),
    optional: true,
    note: 'Cannot Be Frozen is important on a caster that casts Echoing Strike nonstop. Icy Veins calls out one source of Cannot Be Frozen.',
    sources: [icyPhysicalGear(), d2data()],
  },
  {
    level: 50,
    slot: 'helm',
    item: "Hellwarden's Will",
    base: 'Death Mask',
    requirement: 'Death Mask base: 55 Str / level 25; unique requires level 50',
    requiredStrength: 55,
    note: '+1 all skills, 20% Faster Cast Rate, enemy magic and fire resistance pierce and mana after each kill.',
    sources: [maxrollNewItems(), icyHexPurgeGear(), icyPhysicalGear(), d2data()],
  },
  {
    level: 50,
    slot: 'ring',
    item: 'Sling or Opalvein',
    requirement: 'Ring: no Strength or Dexterity requirement; unique requires level 50',
    optional: true,
    note: 'Sling adds 10% Faster Cast Rate, enemy magic resistance pierce and magic find. Opalvein adds 10% Faster Cast Rate, resistances and life and mana after each kill.',
    sources: [maxrollNewItems(), planner(), d2data()],
  },
  {
    level: 54,
    slot: 'amulet',
    item: 'Entropy Locket',
    requirement: 'Amulet: no Strength or Dexterity requirement; unique requires level 54',
    optional: true,
    note: '5% to 10% Faster Cast Rate, 5% to 10% magic skill damage and 25% to 40% lightning resistance.',
    sources: [maxrollNewItems(), d2data()],
  },
  {
    level: 54,
    slot: 'weapon-swap',
    item: 'Spirit Monarch (swap)',
    base: '4-socket Monarch',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    ...runewordRequirement('4-socket Monarch', 'spirit', 4),
    optional: true,
    note: 'Pairs with Call to Arms on swap. Monarch needs 156 Strength, the highest requirement in the build, so wait for Enigma and charms.',
    sources: [planner(), endgame(), d2data()],
  },
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    optional: true,
    note: '+2 all skills, life, mana, damage reduction and magic find. Shako needs 50 Strength.',
    sources: [planner(), endgame(), icyPhysicalGear(), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: 'Mage Plate',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    ...runewordRequirement('Mage Plate', 'enigma'),
    note: 'Teleport, +2 all skills and Strength per level. Mage Plate needs 55 Strength, which the plan meets at level 65.',
    sources: [endgame(), planner(), d2data()],
  },
  {
    level: 65,
    slot: 'offhand',
    item: 'Occult Tome with +Warlock skills',
    base: 'Occult Tome',
    requirement: 'Occult Tome base: 82 Str / level 49; rare or magic Book with +Warlock skills',
    requiredStrength: 82,
    optional: true,
    note: 'An Occult Tome off hand for one-handed setups. Levitate 3 lowers it to about 77 Strength, so 110 total Strength fits easily.',
    derived: true,
    sources: [icyPhysicalGear(), endgame(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-vendors',
    fromLevel: 45,
    toLevel: 65,
    npc: 'Charsi and Nightmare vendors',
    location: 'Act 1 and Act 5 Nightmare',
    difficulty: 'nightmare',
    what: 'Faster Cast Rate rings, resistance rings, gloves, boots and belts.',
    note: 'Check the armour and jewelry vendors between runs. Craft a caster belt or gloves if you find a good base.',
    derived: true,
    sources: [nightmare(ts(58, 4)), nightmare(ts(61, 8)), nightmare(ts(93, 47))],
  },
]

const farms: FarmStop[] = [
  {
    id: 'mid-nm-cows',
    fromLevel: 32,
    toLevel: 40,
    name: 'Nightmare Secret Cow Level',
    difficulty: 'nightmare',
    act: 1,
    target: '4-socket polearm bases for Insight.',
    why: 'Nightmare cows give plenty of polearm and sword bases with four sockets, plus runes and charms.',
    derived: true,
    sources: [nightmare(ts(0, 26)), nightmare(ts(1, 41))],
  },
  {
    id: 'mid-nm-stony-field',
    fromLevel: 32,
    toLevel: 40,
    name: 'Stony Field',
    difficulty: 'nightmare',
    act: 1,
    target: 'Early Nightmare experience and drops.',
    why: 'A safe open field close to the waypoint for Echoing Strike.',
    derived: true,
    sources: [nightmare(ts(8, 26))],
  },
  {
    id: 'mid-nm-countess',
    fromLevel: 35,
    toLevel: 65,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'nightmare',
    act: 1,
    target: 'Ral, Tir, Tal, Sol and later Lum and Shael runes.',
    why: 'She is the best rune source for Insight and the endgame runewords.',
    players: 'players 1 for runes',
    derived: true,
    sources: [nightmare(ts(14, 4)), nightmare(ts(17, 12)), nightmare(ts(19, 23)), nightmare(ts(31, 57))],
  },
  {
    id: 'mid-nm-pitspawn',
    fromLevel: 40,
    toLevel: 50,
    name: 'Pitspawn Fouldog',
    difficulty: 'nightmare',
    act: 1,
    target: 'Repeatable single-target experience and drops.',
    why: 'A quick repeatable farm close to the waypoint after the respec.',
    derived: true,
    sources: [nightmare(ts(45, 27))],
  },
  {
    id: 'mid-nm-baal',
    fromLevel: 55,
    toLevel: 65,
    name: 'Baal and the Waves',
    difficulty: 'nightmare',
    act: 5,
    target: 'Experience and gear before Hell.',
    why: 'Nightmare Baal runs are good experience and gear before you step into Hell.',
    players: 'players 1 to 8 depending on clear speed',
    derived: true,
    sources: [nightmare(ts(149, 41)), nightmare(ts(153, 31))],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 40,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 40 after crafting Insight for the physical Echoing Strike tree.",
    note: 'The level page respec uses 43 points. Nightmare and Hell quest skill points are saved for the Endgame page.',
    derived: true,
    sources: [nightmare(ts(41, 43))],
  },
  {
    id: 'mid-hellforge',
    level: 54,
    name: 'Hellforge',
    act: 4,
    reward: 'A rune reward and a Perfect Gem.',
    action: 'Smash the Hellforge in Act 4 Nightmare for your rune reward.',
    derived: true,
    sources: [normal(ts(112, 40)), nightmare(ts(124, 30))],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes: [] }
