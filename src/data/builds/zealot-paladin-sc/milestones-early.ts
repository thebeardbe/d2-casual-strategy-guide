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
    action: 'Buy a plain Scepter from Akara after the Den of Evil and equip it.',
    derived: true,
    note: 'Level 3 placement is derived from buying a scepter after the Den of Evil; MrLlamaSC buys a plain scepter before the Cave.',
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
    note: 'Tir + El in a white 2-socket Scimitar. Maxroll creates it at level 13; MrLlamaSC farms the runes from the Countess.',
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
    note: 'Optional Nef + Tir helm while farming the Countess; save a white 2-socket helm for Lore later. Level 13 is a derived placement around Countess farming.',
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
    note: 'Tal + Eth. Maxroll creates it at 17; MrLlamaSC makes one from Countess runes in Act 3 Normal.',
    sources: [maxrollLeveling(), normal(1922), normal(6311)],
  },
  {
    level: 19,
    slot: 'helm',
    item: 'Gemmed Cap (2 Ral runes)',
    base: '2-socket white helm',
    ...baseRequirement('2-socket white helm'),
    action: 'Put 2 Ral runes in a 2-socket white helm and equip it.',
    note: 'Two Ral runes in a white 2-socket helm for fire resistance. Maxroll lists Ral as a Countess target for a fire resist helm.',
    sources: [maxrollLeveling(), normal(1931)],
  },
  {
    level: 24,
    slot: 'weapon-swap',
    item: 'Staff of Teleportation',
    base: 'staff with Teleport charges',
    ...baseRequirement('staff with Teleport charges'),
    action: 'Equip the Staff of Teleportation you bought from Ormus.',
    note: 'Shop Ormus in Act 3 Normal between level 20 and 23 and equip the staff at 24. MrLlamaSC wants level 1 Teleport with 30+ charges if possible.',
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
    what: 'White 2-socket body armor, 2-socket helm and 2-socket Scimitar. Not magic items.',
    note: 'Check Charsi at the start of each Countess run. MrLlamaSC shops open-socket bases and finds a 2-socket armor in the Cave. The level window is derived from the early Normal pacing.',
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
    note: 'Maxroll buys a Scepter at Akara after Den of Evil; MrLlamaSC buys a plain scepter for the early Cave. The 3-5 level window is derived from that sequence.',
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
    what: 'Red-backed staves, which have a level 24 requirement and can roll Teleport charges. Leave town or use a waypoint and portal to reset his stock.',
    note: 'MrLlamaSC looks for level 24 requirement staves and wants level 1 Teleport with 30+ of 33 charges. Buy between level 20 and 23 and equip at 24.',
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
    why: 'MrLlamaSC kills her on players 1 for the best rune chance; Maxroll farms her for the key early runeword runes.',
    players: 'players 1 for the kill',
    derived: true,
    note: 'The 8-17 level range is a derived farming window around the early Countess stretch.',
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
    why: 'MrLlamaSC recommends killing Andariel on players 3; Maxroll kills her to open Act 2.',
    players: 'players 3 recommended',
    derived: true,
    note: 'The 17-19 level range is a derived window around the Act 1 clear.',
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
    action: 'Put the skill point into Resist Fire per Maxroll. MrLlamaSC notes the respec can be saved for later.',
    derived: true,
    note: 'Placed at level 3 as the first quest point in the Normal route.',
    sources: [maxrollLeveling(), normal(545), normal(691)],
  },
]

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Create the Paladin',
    text: 'Start a Paladin on Normal. Skill and stat points begin at level 2; the first quest skill point is the Den of Evil reward covered at level 3.',
    sources: [maxrollLeveling(), normal(237)],
  },
  {
    level: 12,
    title: 'One point in Zeal',
    text: 'Keep Zeal at one point while Holy Fire carries the damage. MrLlamaSC says two quick hits avoid getting locked into a long attack animation early.',
    sources: [guide(172), paladinLeveling(124)],
  },
  {
    level: 20,
    title: 'Ormus staff window opens',
    text: 'Check Ormus in Act 3 Normal between level 20 and 23 for a red-backed Staff of Teleportation and equip it at level 24.',
    sources: [maxrollLeveling(), normal(5374), normal(5663)],
  },
]

export const EARLY_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
