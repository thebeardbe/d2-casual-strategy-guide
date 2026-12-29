import type {
  BuildMilestones,
  FarmStop,
  GearMilestone,
  LevelNote,
  QuestReminder,
  ShopWindow,
} from '../types'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollFissure)
const fireGuide = (minutes: number, seconds: number) => src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.scHell, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))

const gear: GearMilestone[] = [
  {
    level: 37,
    slot: 'body',
    item: 'Smoke',
    base: '2-socket body armor',
    runewordId: 'smoke',
    runes: 'Nef + Lum',
    sockets: 2,
    ...runewordRequirement('2-socket body armor', 'smoke', 2),
    note: '+50 all resistances and 20 FHR for two cheap runes. A Mage Plate base needs 55 Strength and level 25.',
    sources: [endgame(), rotwHell(0, 47)],
  },
  {
    level: 41,
    slot: 'offhand',
    item: 'Lidless Wall',
    ...uniqueSetRequirement('Lidless Wall'),
    note: '+1 skills, 20 FCR and magic find on a budget shield.',
    sources: [endgame()],
  },
  {
    level: 42,
    slot: 'helm',
    item: "Jalal's Mane",
    base: 'Totemic Mask',
    requirement: 'Totemic Mask base: 65 Str / level 41; Jalal\'s Mane requires level 42',
    requiredStrength: 65,
    requiredDexterity: 0,
    note: '+2 Druid skills, 30 all resistances, 30 FHR and mana per kill. Needs 65 Strength, so move points from Vitality when you equip it.',
    sources: [leveling(), fireGuide(12, 30), hell(2, 54)],
  },
  {
    level: 43,
    slot: 'merc-armor',
    item: 'Treachery',
    base: '3-socket body armor',
    runewordId: 'treachery',
    runes: 'Shael + Thul + Lem',
    sockets: 3,
    ...runewordRequirement('3-socket body armor', 'treachery', 3),
    note: 'Mercenary armor for 45 increased attack speed and Fade. A Mage Plate base needs 55 Strength and level 25.',
    sources: [endgame(), leveling()],
  },
  {
    level: 45,
    slot: 'gloves',
    item: "Trang-Oul's Claws",
    ...uniqueSetRequirement("Trang-Oul's Claws"),
    note: '20 FCR and cold resistance. Alternative to Magefist at 58 Strength and level 45.',
    sources: [endgame(), fireGuide(12, 56)],
  },
  {
    level: 45,
    slot: 'boots',
    item: "Aldur's Advance",
    ...uniqueSetRequirement("Aldur's Advance"),
    note: '40 Faster Run/Walk, life and fire resistance. Battle Boots need 95 Strength and level 25.',
    sources: [endgame(), fireGuide(13, 25)],
  },
  {
    level: 51,
    slot: 'body',
    item: "Que-Hegan's Wisdom",
    base: 'Mage Plate',
    requirement: 'Mage Plate base: 55 Str / level 25; Que-Hegan\'s Wisdom requires level 51',
    requiredStrength: 55,
    requiredDexterity: 0,
    note: '+1 skills, 20 FCR and 30 FHR. Mage Plate needs 55 Strength, which the plan reaches at level 60; move points early if you find it.',
    sources: [hell(2, 22), nightmare(141, 51)],
  },
  {
    level: 55,
    slot: 'weapon',
    item: 'Heart of the Oak',
    base: 'Flail',
    runewordId: 'heart-of-the-oak',
    runes: 'Ko + Vex + Pul + Thul',
    sockets: 4,
    ...runewordRequirement('Flail', 'heart-of-the-oak', 4),
    note: '+3 skills, 40 FCR and 30 to 40 all resistances. A Flail needs 35 Dexterity, so move 15 points from Vitality into Dexterity if you use it before Dexterity gear.',
    sources: [endgame(), fireGuide(5, 1)],
  },
  {
    level: 55,
    slot: 'helm',
    item: 'Flickering Flame',
    base: '3-socket helm',
    runewordId: 'flickering-flame',
    runes: 'Nef + Pul + Vex',
    sockets: 3,
    ...runewordRequirement('3-socket helm', 'flickering-flame', 3),
    note: '+3 fire skills, enemy fire resistance pierce and a Resist Fire aura. Ideal base is a 3-socket pelt; Crown needs 55 Strength.',
    sources: [endgame(), nightmare(8, 11)],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-drognan-lower-resist',
    fromLevel: 27,
    toLevel: 56,
    npc: 'Drognan',
    location: 'Lut Gholein, Act 2 Nightmare',
    difficulty: 'nightmare',
    what: 'A wand with Lower Resist charges.',
    note: 'Keep it on weapon swap or in the cube. Recharge with gold or the chipped gem and Ort cube recipe.',
    derived: true,
    sources: [endgame(), hell(13, 28)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'mid-countess-nightmare',
    fromLevel: 36,
    toLevel: 40,
    name: 'The Countess',
    difficulty: 'nightmare',
    act: 1,
    target: 'Tal, Thul, Ort, Amn and Sol runes for Spirit, Lore and Insight.',
    why: 'Nightmare Countess gives the runes for the mid game runewords.',
    players: 'P1 Countess for runes, P8 trash and cows',
    derived: true,
    sources: [leveling(), nightmare(20, 20)],
  },
  {
    id: 'mid-andariel-nightmare',
    fromLevel: 40,
    toLevel: 55,
    name: 'Andariel',
    difficulty: 'nightmare',
    act: 1,
    target: 'Uniques, sets, jewelry and Stone of Jordan.',
    why: 'Andariel always has -50 fire resistance, so Fissure melts her, and she is easy to repeat on players 8.',
    players: 'P8 shown, P1 to P3 faster',
    derived: true,
    sources: [nightmare(59, 5)],
  },
  {
    id: 'mid-mephisto-nightmare',
    fromLevel: 55,
    toLevel: 66,
    name: 'Mephisto',
    difficulty: 'nightmare',
    act: 3,
    target: 'Jalal\'s Mane, Skin of the Vipermagi, Goldwrap, Waterwalk and general gear.',
    why: 'Maxroll calls him one of the best gear stops, and Nightmare Mephisto is close to the Durance waypoint.',
    players: 'Solo run shown',
    derived: true,
    sources: [nightmare(111, 45), hell(2, 50)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-anya',
    level: 30,
    name: 'Anya (Act 5)',
    act: 5,
    reward: '+10% to all resistances and a rare Druid item.',
    action: 'Rescue Anya in the Frozen River and talk to her after level 30 for +10% all resistances and a rare Druid item.',
    note: 'Wait until level 30 so the rare item has a chance at +1 skills.',
    sources: [leveling(), normal(134, 24)],
  },
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'No respec is needed for pure fire. Keep your free respec spare for a point fix or a return from another tree.',
    derived: true,
    sources: [leveling(), normal(5, 3), hell(168, 32), rotwHell(2, 57)],
  },
]

const notes: LevelNote[] = [
  {
    level: 30,
    title: 'Hold the Anya reward',
    text: 'Talk to Anya at level 30 or higher for a chance at +1 skills on the rare Druid item.',
    sources: [leveling()],
  },
  {
    level: 38,
    title: 'No respec needed',
    text: 'Pure fire levels with the same skills it ends on, so save your free respecs. Maxroll\'s generic leveling guide switches to wind here; skip that switch.',
    sources: [leveling(), normal(5, 3), hell(168, 32), rotwHell(2, 57)],
  },
  {
    level: 42,
    title: 'Oak Sage dies quickly',
    text: 'Recast Oak Sage every time it dies. Its life percentage multiplies your life and your gear life.',
    sources: [nightmare(52, 33), endgame()],
  },
  {
    level: 45,
    title: 'Fire immunity tools',
    text: 'Use Lower Resist charges before sunder gear. Volcano, Molten Boulder and Armageddon add physical damage, and you can skip unique packs immune to both fire and physical.',
    sources: [endgame(), hell(4, 10), hell(7, 24), hell(9, 0)],
  },
  {
    level: 51,
    title: 'Mana sustain',
    text: 'Tir runes in Leaf or Spirit give mana after each kill, Lore adds more, and an Insight mercenary covers the rest.',
    sources: [normal(38, 8), nightmare(1, 25), endgame()],
  },
  {
    level: 55,
    title: 'Physical synergy',
    text: 'Volcano adds physical damage to Molten Boulder and Armageddon, so maxing Volcano also helps against fire immunes.',
    sources: [hell(7, 24), hell(9, 0), nightmare(86, 55)],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
