import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollEndgame)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 31,
    slot: 'offhand',
    item: "Moser's Blessed Circle",
    base: 'Round Shield',
    requirement: "Round Shield 53 Str / level 25; Moser's Blessed Circle requires level 31",
    requiredStrength: 53,
    optional: true,
    action: 'Socket the Round Shield with two perfect diamonds for resistances.',
    note: 'A cheap resistance shield with two sockets, but it needs 53 Strength, which costs 6 points over the post-respec 47 Strength baseline.',
    sources: [guide(1300), leveling(), d2data()],
  },
  {
    level: 32,
    slot: 'belt',
    item: 'Razortail',
    base: 'Sharkskin Belt',
    requirement: 'Sharkskin Belt 20 Str / level 25; Razortail requires level 32',
    requiredStrength: 20,
    action: 'Equip Razortail as soon as it drops.',
    note: '33% piercing attack pushes the Pierce skill to 100%, which is what makes Lightning Fury clear packs.',
    sources: [guide(662), guide(664), d2data()],
  },
  {
    level: 37,
    slot: 'body',
    item: 'Smoke',
    base: '2-socket Quilted Armor',
    runewordId: 'smoke',
    runes: 'Nef + Lum',
    sockets: 2,
    requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
    requiredStrength: 12,
    optional: true,
    derived: true,
    action: 'Make Smoke in a 2-socket Quilted Armor if your resistances are short.',
    note: '50 all resistances for the Hell push; Stealth is fine until a Lum drops or you need the resistances.',
    sources: [guide(1048), rotwHell(82), leveling(), d2data()],
  },
  {
    level: 41,
    slot: 'gloves',
    item: 'Shopped Heavy Gloves of Alacrity',
    base: 'Heavy Gloves',
    requirement: 'Heavy Gloves 0 Str; shop at level 41 for 20% increased attack speed',
    requiredStrength: 0,
    action: 'Shop Charsi or Gheed in Nightmare Act 1 for 20% increased attack speed Heavy Gloves at level 41, or all glove bases at 44.',
    note: 'Attack speed raises Lightning Fury and Charged Strike damage more than weapon damage; 20% IAS gloves are the main breakpoint piece.',
    sources: [leveling(), hell(71), d2data()],
  },
  {
    level: 42,
    slot: 'weapon',
    item: "Titan's Revenge",
    base: 'Ceremonial Javelin',
    requirement: "Ceremonial Javelin 25 Str / 109 Dex / level 26; Titan's Revenge requires level 42",
    requiredStrength: 25,
    requiredDexterity: 109,
    action: 'Move points into Dexterity to reach 109 and equip Titan\'s Revenge.',
    note: '+Javelin and Spear skills, faster run/walk, life and mana steal and replenish quantity; reaching 109 Dexterity early costs a lot of Vitality.',
    sources: [leveling(), endgame(), normal(591), normal(9590), d2data()],
  },
  {
    level: 43,
    slot: 'merc-armor',
    item: 'Treachery',
    base: '3-socket Mage Plate',
    runewordId: 'treachery',
    runes: 'Shael + Thul + Lem',
    sockets: 3,
    requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
    requiredStrength: 55,
    statCheck: 'Mercenary item: the Mage Plate base needs 55 Strength on the mercenary, not on your Amazon.',
    action: 'Make Treachery in a 3-socket Mage Plate for your mercenary.',
    note: '45% increased attack speed and Fade keep the mercenary alive and swinging while you throw from range.',
    sources: [guide(1524), endgame(), d2data()],
  },
  {
    level: 45,
    slot: 'ring',
    item: 'Raven Frost',
    requirement: "Raven Frost requires level 45; rings have no Strength or Dexterity requirement",
    statCheck: 'Rings have no Strength or Dexterity requirement.',
    action: 'Equip Raven Frost when it drops.',
    note: "Cannot Be Frozen plus cold absorb and mana frees the shield slot from Rhyme so you can use Ancient's Pledge.",
    sources: [leveling(), d2data()],
  },
  {
    level: 47,
    slot: 'belt',
    item: "Thundergod's Vigor",
    base: 'War Belt',
    requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47",
    requiredStrength: 110,
    optional: true,
    action: 'Use Thundergod\'s Vigor as a boss and Burning Souls swap if you can reach 110 Strength.',
    note: '+3 Lightning Fury and lightning absorb for Burning Souls; 110 Strength is a big cost, so it is optional.',
    sources: [guide(666), endgame(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-resistance-gear',
    fromLevel: 27,
    toLevel: 38,
    npc: 'Charsi or Gheed',
    location: 'Act 1 Nightmare',
    difficulty: 'nightmare',
    what: 'Coral Belt of the Mammoth, Russet Heavy Boots of Haste and Heavy Gloves of Readiness.',
    note: 'Lightning and fire resistance come first; life is a bonus.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'mid-lower-resist-wand',
    fromLevel: 30,
    toLevel: 35,
    npc: 'Akara or Drognan',
    location: 'Act 1 or Act 2 Nightmare',
    difficulty: 'nightmare',
    what: 'A Wand of Lower Resistance with charges on red-background wands.',
    note: 'Check for Level x Lower Resist charges, not +1 to Lower Resist skill; wands cost 60,000 to 200,000 gold.',
    sources: [leveling(), nightmare(3736), guide(1882)],
  },
  {
    id: 'mid-ias-gloves',
    fromLevel: 41,
    toLevel: 44,
    npc: 'Charsi or Gheed',
    location: 'Act 1 Nightmare',
    difficulty: 'nightmare',
    what: 'Gloves with 20% increased attack speed: only check Heavy Gloves at level 41, and all glove bases at level 44.',
    note: 'Heavy Gloves of Alacrity are the cheap target; resistance gloves are the alternative.',
    sources: [leveling(), hell(71), d2data()],
  },
]

const farms: FarmStop[] = [
  {
    id: 'mid-andariel-nightmare',
    fromLevel: 38,
    toLevel: 50,
    name: 'Andariel',
    difficulty: 'nightmare',
    act: 1,
    target: 'Jewellery and medium uniques, with a chance at Stone of Jordan.',
    why: 'A quick farm next to the Catacombs waypoint.',
    players: 'players 1',
    derived: true,
    sources: [rotwNightmare(2912)],
  },
  {
    id: 'mid-nightmare-cows',
    fromLevel: 54,
    toLevel: 66,
    name: 'The Secret Cow Level',
    difficulty: 'nightmare',
    act: 5,
    target: 'Charms, runes, gems, jewels and runeword bases.',
    why: 'A lot of good charms and base items drop here before the Hell push; do not kill the Cow King.',
    players: 'players 8',
    derived: true,
    sources: [hell(112), leveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 38 to switch from Exploding Arrow to Lightning Fury and Charged Strike.",
    sources: [leveling(), normal(65), nightmare(56), guide(44), d2data()],
  },
]

const notes: LevelNote[] = [
  {
    level: 35,
    title: 'Switch to Lightning Fury around 35-36',
    text: 'Lightning Fury is usable at 30 but feels weak at one point; 34 to 36 is the earliest comfortable point to switch, and the level 38 respec makes it complete.',
    sources: [nightmare(115), normal(8283), leveling()],
  },
  {
    level: 38,
    title: 'Respec at the start of Nightmare',
    text: 'Maxroll assumes level 38 and calls it the earliest level for the respec; the softcore playthrough finished Normal at 38 and respecs at the start of Nightmare.',
    sources: [leveling(), nightmare(22), nightmare(56), normal(65)],
  },
  {
    level: 42,
    title: "Titan's Revenge costs Dexterity",
    text: "Titan's Revenge is usable at 42, but a Ceremonial Javelin needs 109 Dexterity, which takes a lot of points out of Vitality.",
    sources: [leveling(), d2data()],
  },
  {
    level: 45,
    title: 'Raven Frost frees the shield slot',
    text: "Raven Frost gives Cannot Be Frozen at 45, which lets you replace Rhyme with Ancient's Pledge for more resistances.",
    sources: [leveling(), guide(1263), d2data()],
  },
  {
    level: 46,
    title: 'Hardcore comparison',
    text: 'The 2026 Hardcore run respecs later at 46 in Nightmare Act 1, but it still enters Hell at 66 like the softcore run.',
    sources: [rotwNightmare(2814), rotwHell(27)],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
