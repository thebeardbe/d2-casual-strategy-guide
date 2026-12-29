import type { BuildMilestones, FarmStop, GearMilestone, ShopWindow } from '../types'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const endgame = () => src(SOURCE.maxrollEndgame)
const planner = () => src(SOURCE.maxrollPlanner)
const icyPhysicalGear = () => src(SOURCE.icyPhysicalGear)
const icyHexPurgeGear = () => src(SOURCE.icyHexPurgeGear)
const maxrollNewItems = () => src(SOURCE.maxrollNewItems)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 67,
    slot: 'boots',
    item: 'Wraithstep',
    base: 'Mirrored Boots',
    requirement: 'Mirrored Boots base: 163 Str / level 60; unique requires level 67',
    requiredStrength: 163,
    optional: true,
    statCheck: 'At level 67 you have 110 Strength; Levitate 3 lowers Mirrored Boots to about 153 Strength, so plan on Enigma and charms or move points later.',
    note: '+1 Warlock skill tab, 30 faster run/walk, 20 Faster Hit Recovery and +15 Dexterity and Energy.',
    sources: [maxrollNewItems(), planner(), endgame(), d2data()],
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
    level: 69,
    slot: 'weapon',
    item: 'Void',
    base: '3-socket Kriss',
    runes: 'Thul + Zod + Ist',
    sockets: 3,
    requirement: 'Kriss base: 45 Dex / level 0; Void requires level 69',
    requiredDexterity: 45,
    optional: true,
    derived: true,
    note: '+2 all skills, 40% Faster Cast Rate, 10% to 15% magic skill damage and level 4 Decrepify charges. The level 69 requirement comes from Zod.',
    sources: [maxrollNewItems(), planner(), endgame(), d2data()],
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
    statCheck: 'At level 71 you have 110 Strength; Levitate 3 lowers a Troll Belt to about 142 Strength, so plan on Enigma and charms or move points later.',
    note: '10% to 20% faster run/walk, Faster Cast Rate and Faster Hit Recovery, enemy magic resistance pierce and fire resistance.',
    sources: [maxrollNewItems(), icyHexPurgeGear(), d2data()],
  },
  {
    level: 75,
    slot: 'helm',
    item: 'Rare Diadem with Guardian\'s Light',
    base: 'Diadem',
    requirement: 'Diadem base: no Strength or Dexterity requirement / level 64; Guardian\'s Light jewel requires level 75',
    optional: true,
    derived: true,
    note: 'A rare Diadem with +2 Warlock skills, 20% Faster Cast Rate and resistances. Socket Ber and Guardian\'s Light for damage reduction, magic skill damage and magic pierce.',
    sources: [planner(), maxrollNewItems(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Hellfire Torch and Black Cleft (Magic Sunder)',
    base: 'Charm',
    requirement: 'Charm: no Strength or Dexterity requirement; Hellfire Torch and Magic Sunder charms require level 75',
    statCheck: 'At level 75 a Hellfire Torch and Black Cleft have no Strength or Dexterity requirement, only level 75.',
    note: 'A Warlock Hellfire Torch adds +3 skills, attributes and resistances. Black Cleft breaks Magic Immunes for the Hex Purge hybrid; physical variants use a physical sunder instead.',
    sources: [planner(), endgame(), icyHexPurgeGear(), icyPhysicalGear(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-hell-vendors',
    fromLevel: 65,
    toLevel: 75,
    npc: 'Charsi, Anya and other Hell vendors',
    location: 'Hell towns',
    difficulty: 'hell',
    what: 'Gloves, boots, belts and helms with resistances, life and faster run/walk.',
    note: 'Five minutes of shopping can replace several leveling slots with resistance gear before Hell Acts 4 and 5.',
    derived: true,
    sources: [hell(ts(15, 21)), hell(ts(15, 52))],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-countess',
    fromLevel: 65,
    toLevel: 75,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'hell',
    act: 1,
    target: 'Hell runes for Insight, Enigma and endgame runewords.',
    why: 'A quick rune stop close to the waypoint; nothing in the tower is physical immune.',
    players: 'players 1',
    derived: true,
    sources: [hell(ts(12, 19)), hell(ts(12, 21)), endgame()],
  },
  {
    id: 'late-hell-pit',
    fromLevel: 65,
    toLevel: 75,
    name: 'The Pit',
    difficulty: 'hell',
    act: 1,
    target: 'All item types, high area level and experience.',
    why: 'A starter-friendly Hell area with high area level and easy kiting for a ranged build.',
    players: 'players 8 in open stretches',
    starter: true,
    derived: true,
    sources: [endgame(), hell(ts(12, 19))],
  },
  {
    id: 'late-hell-arcane',
    fromLevel: 65,
    toLevel: 75,
    name: 'Arcane Sanctuary',
    difficulty: 'hell',
    act: 2,
    target: 'Experience, charms and runes.',
    why: 'A great zone for this build. Magic damage from the Hex Purge hybrid handles the physical immune ghosts.',
    players: 'players 1',
    derived: true,
    sources: [hell(ts(12, 19)), hell(ts(28, 44)), hell(ts(29, 18))],
  },
  {
    id: 'late-hell-mephisto',
    fromLevel: 65,
    toLevel: 75,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Shako, SoJ, big weapons and other uniques.',
    why: 'A fantastic place to farm with a safe layout and strong drops.',
    players: 'players 1',
    derived: true,
    sources: [hell(ts(50, 52)), hell(ts(51, 17)), endgame()],
  },
  {
    id: 'late-hell-eldritch',
    fromLevel: 65,
    toLevel: 75,
    name: 'Eldritch the Rectifier',
    difficulty: 'hell',
    act: 5,
    target: 'Catch-up experience and gold.',
    why: 'A fast waypoint run close to Harrogath for levels on the way to 75.',
    players: 'players 1 to 8',
    derived: true,
    sources: [hell(ts(67, 9)), hell(ts(67, 13)), endgame()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests: [], notes: [] }
