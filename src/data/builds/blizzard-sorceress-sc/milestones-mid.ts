import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, ShopWindow } from '../types'
import { SOURCE, src, ts } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollBlizzard)
const guide = (minutes: number, seconds: number) => src(SOURCE.blizzardGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number) => src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 29,
    slot: 'body',
    item: 'Skin of the Vipermagi',
    ...uniqueSetRequirement('Skin of the Vipermagi'),
    note: '+1 skills, 30% FCR and 20 to 35 all res on a cheap armor upgrade.',
    sources: [maxroll(), guide(11, 48), d2data()],
  },
  {
    level: 30,
    slot: 'gloves',
    item: 'Coral Heavy Gloves',
    base: 'Heavy Gloves',
    ...baseRequirement('Heavy Gloves'),
    note: 'Shopped fire and lightning resistance gloves; resistances come first while leveling.',
    sources: [leveling(), normal(124, 56)],
  },
  {
    level: 30,
    slot: 'belt',
    item: 'Garnet Belt of the Colossus',
    base: 'Heavy Belt',
    requirement: 'Heavy Belt base: 45 Str / level 0',
    requiredStrength: 45,
    note: 'A shopped resistance belt with life; check Charsi or Gheed in Nightmare.',
    sources: [leveling(), normal(124, 56), d2data()],
  },
  {
    level: 30,
    slot: 'boots',
    item: 'Coral Heavy Boots of Haste',
    base: 'Heavy Boots',
    ...baseRequirement('Heavy Boots'),
    note: 'Faster run/walk plus fire and lightning resistance.',
    sources: [leveling(), normal(124, 56)],
  },
  {
    level: 30,
    slot: 'weapon-swap',
    item: 'Wand of Lower Resistance',
    base: 'Bone Wand',
    ...baseRequirement('Bone Wand'),
    action: 'Shop Akara or Drognan between level 30 and 35 for a red-background wand with Lower Resist charges and keep it on swap.',
    note: 'Buy charges, not a +2 Lower Resist wand; repair charges with one chipped gem and one Ort rune in the cube.',
    derived: true,
    sources: [leveling(), nightmare(87, 40), maxroll()],
  },
  {
    level: 31,
    slot: 'offhand',
    item: "Moser's Blessed Circle",
    base: 'Round Shield',
    requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
    requiredStrength: 53,
    optional: true,
    statCheck: 'Optional: needs 53 Strength. Planned stats at level 31 are 47 Strength, so keep Ancient\'s Pledge until level 54 or move 6 points from Vitality.',
    note: 'Two perfect diamonds give 63 all res; keep Ancient\'s Pledge until you have the Strength.',
    sources: [nightmare(107, 4), d2data()],
  },
  {
    level: 37,
    slot: 'body',
    item: 'Smoke',
    base: '2-socket body armor',
    runewordId: 'smoke',
    runes: 'Nef + Lum',
    sockets: 2,
    ...runewordRequirement('2-socket body armor', 'smoke'),
    optional: true,
    note: 'Nef + Lum for 50 all res and 20% FHR on you or the mercenary; Stealth is fine until a Lum drops.',
    sources: [guide(11, 35), d2data()],
  },
  {
    level: 41,
    slot: 'offhand',
    item: 'Lidless Wall',
    ...uniqueSetRequirement('Lidless Wall'),
    optional: true,
    statCheck: 'Optional: needs 58 Strength. Planned stats at level 41 are 47 Strength, so keep Ancient\'s Pledge until the Strength ramp or move 11 points from Vitality.',
    note: '+1 skills, FCR and mana when your resistances are already covered.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 42,
    slot: 'weapon',
    item: 'The Oculus',
    base: 'Swirling Crystal',
    requirement: 'No Strength or Dexterity requirement; The Oculus requires level 42',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '+3 skills, 30% FCR, 20 all res and magic find; its chance to cast Teleport when struck is dangerous on Hardcore.',
    sources: [guide(8, 43), maxroll(), d2data()],
  },
  {
    level: 45,
    slot: 'gloves',
    item: "Trang-Oul's Claws",
    ...uniqueSetRequirement("Trang-Oul's Claws"),
    optional: true,
    statCheck: 'Optional: needs 58 Strength. Planned stats at level 45 are 47 Strength, so use Magefist until level 55 or move 11 points from Vitality.',
    note: '20% FCR and 30% cold res once you have the Strength.',
    sources: [maxroll(), guide(7, 46), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-res-gear',
    fromLevel: 27,
    toLevel: 40,
    npc: 'Charsi or Gheed',
    location: 'Act 1 Nightmare',
    difficulty: 'nightmare',
    what: 'Coral Heavy Gloves, Garnet Belt of the Colossus, Coral Heavy Boots of Haste and any resistance and life gear.',
    note: 'Lightning and fire resistance come first.',
    derived: true,
    sources: [leveling(), normal(124, 56)],
  },
  {
    id: 'mid-nightmare-lower-resist-wand',
    fromLevel: 30,
    toLevel: 35,
    npc: 'Akara or Drognan',
    location: 'Act 1 or Act 2 Nightmare',
    difficulty: 'nightmare',
    what: 'A red-background wand with Lower Resist charges.',
    note: 'Buy charges, not a +2 Lower Resist wand, before level 36; repair with one chipped gem and one Ort rune.',
    derived: true,
    sources: [leveling(), nightmare(87, 40)],
  },
  {
    id: 'mid-nightmare-elzix',
    fromLevel: 55,
    toLevel: 70,
    npc: 'Elzix',
    location: 'Act 2 Nightmare',
    difficulty: 'nightmare',
    what: '40% faster run/walk boots, life and magic find boots, and resistance gear.',
    note: 'A favorite stop before Hell for boots and life or magic find gear.',
    derived: true,
    sources: [rotwHell(2, 33)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'nightmare-countess',
    fromLevel: 27,
    toLevel: 35,
    name: 'The Countess',
    difficulty: 'nightmare',
    act: 1,
    target: 'Tal, Thul, Ort, Amn and Sol runes.',
    why: 'Spirit and Lore runes plus an extra Ort to recharge the lower resist wand.',
    starter: true,
    derived: true,
    sources: [leveling(), nightmare(7, 27)],
  },
  {
    id: 'nightmare-charms',
    fromLevel: 38,
    toLevel: 45,
    name: 'Flayer Jungle or Nightmare Cows',
    difficulty: 'nightmare',
    act: 3,
    target: 'Charms and runeword bases.',
    why: 'Easy resistance charms to cap resistances before Hell.',
    starter: true,
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'hell-andariel',
    fromLevel: 58,
    toLevel: 75,
    name: 'Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets and jewellery.',
    why: 'A starter-friendly Hell boss for early gear.',
    starter: true,
    derived: true,
    sources: [maxroll()],
  },
  {
    id: 'hell-pindleskin',
    fromLevel: 58,
    toLevel: 75,
    name: 'Pindleskin',
    difficulty: 'hell',
    act: 5,
    target: 'Gear, gold and levels.',
    why: 'A fast starter spot beside the waypoint with good drops.',
    starter: true,
    derived: true,
    sources: [maxroll(), normal(111, 10)],
  },
]

const notes: LevelNote[] = [
  {
    level: 32,
    title: 'Nightmare Chaos: Lord de Seis first',
    text: 'He can spawn cold immune; reset the area if he does.',
    sources: [leveling()],
  },
  {
    level: 36,
    title: 'Lower resist before bosses',
    text: 'The lower resist wand goes onto act bosses and tanky monsters from level 36.',
    sources: [nightmare(87, 40)],
  },
  {
    level: 36,
    title: "Spirit's FCR roll matters",
    text: 'A Spirit sword needs 28% or more FCR to reach 63% with one 10% FCR piece; 35% is the roll to keep for 105% later.',
    sources: [nightmare(17, 41), rotwNightmare(40, 55)],
  },
  {
    level: 40,
    title: 'Cold Mastery stops at -100%',
    text: 'Monster resistance floors at -100%, so extra pierce is wasted until you have a sunder charm; then max it.',
    sources: [nightmare(53, 8), nightmare(86, 18), nightmare(87, 57)],
  },
  {
    level: 53,
    title: 'Do not be under-levelled in Hell',
    text: 'Levels are life and skill points, so close the gap before pushing Hell Act 2.',
    sources: [normal(97, 20)],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests: [], notes }
