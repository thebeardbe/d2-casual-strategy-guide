import type { BuildMilestones, GearMilestone, ShopWindow, FarmStop, QuestReminder, LevelNote } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'

const maxrollLeveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.normal, at)
const paladinLeveling = (at: number) => src(SOURCE.paladinLeveling, at)
const guide = (at: number) => src(SOURCE.zealotGuide, at)

const gear: GearMilestone[] = [
  {
    level: 3,
    slot: 'weapon',
    item: 'Scepter',
    ...baseRequirement('Scepter'),
    action: 'Buy a plain Scepter from Akara after the Den of Evil and equip it for better Holy Fire damage and +skills.',
    derived: true,
    note: 'Buy after the Den of Evil; MrLlamaSC buys one before the Cave.',
    sources: [maxrollLeveling(), normal(524)],
  },
  {
    level: 13,
    slot: 'weapon',
    item: 'Steel',
    base: '2-socket Scimitar',
    runewordId: 'steel',
    runes: 'Tir + El',
    ...baseRequirement('2-socket Scimitar'),
    note: 'Tir + El in a white 2-socket Scimitar for fast attacks and Open Wounds while Holy Fire carries the damage.',
    sources: [maxrollLeveling(), normal(1843), normal(1922), paladinLeveling(383), guide(670)],
  },
  {
    level: 13,
    slot: 'helm',
    item: 'Nadir',
    base: '2-socket helm',
    runewordId: 'nadir',
    runes: 'Nef + Tir',
    ...baseRequirement('2-socket helm'),
    optional: true,
    derived: true,
    note: 'Optional Nef + Tir helm for cheap early stats and Cloak of Shadows charges. Save a white 2-socket helm for Lore later.',
    sources: [paladinLeveling(432), maxrollLeveling()],
  },
  {
    level: 17,
    slot: 'body',
    item: 'Stealth',
    base: '2-socket body armor',
    runewordId: 'stealth',
    runes: 'Tal + Eth',
    ...baseRequirement('2-socket body armor'),
    note: 'Tal + Eth in a 2-socket body armor for Faster Run/Walk and Faster Cast Rate.',
    sources: [maxrollLeveling(), normal(1922), normal(6311)],
  },
  {
    level: 19,
    slot: 'helm',
    item: 'Gemmed Cap (2 Ral runes)',
    base: '2-socket white helm',
    ...baseRequirement('2-socket white helm'),
    action: 'Put 2 Ral runes in a 2-socket white helm and equip it for fire resistance.',
    note: 'Two Ral runes in a white 2-socket helm.',
    sources: [maxrollLeveling(), normal(1931)],
  },
  {
    level: 24,
    slot: 'weapon-swap',
    item: 'Staff of Teleportation',
    base: 'staff with Teleport charges',
    ...baseRequirement('staff with Teleport charges'),
    action: 'Equip the Staff of Teleportation you bought from Ormus to get out of trouble and skip walls.',
    note: 'Buy from Ormus in Act 3 Normal.',
    sources: [maxrollLeveling(), normal(5374), normal(5663), normal(6239)],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'early-charsi-bases',
    fromLevel: 2,
    toLevel: 17,
    npc: 'Charsi',
    location: 'Act 1 Normal',
    difficulty: 'normal',
    what: 'White 2-socket body armor, 2-socket helm and 2-socket Scimitar bases. Not magic items.',
    note: 'Check Charsi at the start of each Countess run. MrLlamaSC also finds a 2-socket armor in the Cave.',
    derived: true,
    sources: [maxrollLeveling(), normal(931), normal(1974), paladinLeveling(383)],
  },
  {
    id: 'early-akara-scepter',
    fromLevel: 3,
    toLevel: 5,
    npc: 'Akara',
    location: 'Act 1 Normal',
    difficulty: 'normal',
    what: 'Scepter after Den of Evil; Tome of Town Portal and Tome of Identify if gold allows.',
    note: 'The Scepter is the main pickup. Tomes are optional if gold is tight.',
    derived: true,
    sources: [maxrollLeveling(), normal(524)],
  },
  {
    id: 'early-ormus-teleport-staff',
    fromLevel: 20,
    toLevel: 23,
    npc: 'Ormus',
    location: 'Act 3 Normal, Kurast Docks',
    difficulty: 'normal',
    what: 'Red-backed staves, which require level 24 and can roll Teleport charges. Reset his stock by leaving town or using a waypoint and portal.',
    note: 'Look for level 1 Teleport with 30 or more of 33 charges.',
    sources: [maxrollLeveling(), normal(5374), normal(5663), normal(6239)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'early-normal-countess',
    fromLevel: 8,
    toLevel: 17,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'normal',
    act: 1,
    target: 'Tal, Eth, Tir, El, Ral and Nef runes for Stealth, Steel, a Gemmed Cap and Nadir.',
    why: 'Kill her on players 1 for the best rune chance.',
    players: 'players 1 for the kill',
    derived: true,
    sources: [maxrollLeveling(), normal(1546), normal(1863), normal(1911)],
  },
  {
    id: 'early-normal-andariel',
    fromLevel: 17,
    toLevel: 19,
    name: 'Andariel',
    difficulty: 'normal',
    act: 1,
    target: 'Experience and early uniques or sets.',
    why: 'Kill her on players 3 for experience and to open Act 2.',
    players: 'players 3 recommended',
    derived: true,
    sources: [normal(3367), normal(3383), maxrollLeveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 3,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: "Clear the Den of Evil in Act 1 for the skill point and Akara's free respec.",
    derived: true,
    sources: [maxrollLeveling(), normal(545), normal(691)],
  },
]

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Create the Paladin',
    text: 'Start a Paladin on Normal. Skill and stat points begin at level 2; the first quest skill point is the Den of Evil reward at level 3.',
    sources: [maxrollLeveling(), normal(237)],
  },
  {
    level: 12,
    title: 'One point in Zeal',
    text: 'Keep Zeal at one point while Holy Fire carries the damage. Two quick hits avoid getting locked into a long attack animation early.',
    sources: [guide(172), paladinLeveling(124)],
  },
  {
    level: 20,
    title: 'Ormus staff window opens',
    text: 'Shop Ormus between level 20 and 23 for a red-backed Staff of Teleportation. Equip it at level 24.',
    sources: [maxrollLeveling(), normal(5374), normal(5663)],
  },
]

export const EARLY_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
