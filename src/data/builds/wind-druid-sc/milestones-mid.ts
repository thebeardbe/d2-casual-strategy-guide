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
const endgame = () => src(SOURCE.maxrollWind)
const windGuide = (minutes: number, seconds: number) => src(SOURCE.windGuide, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number) =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))

const gear: GearMilestone[] = [
  {
    level: 30,
    slot: 'helm',
    item: 'Rare or magic +Tornado pelt',
    base: 'pelt',
    sockets: 3,
    requirement: 'Pelt base: Wolf Head 16 Str, Hawk Helm 20, Antlers 24, Falcon Mask 28, Spirit Mask 30, Totemic Mask 65 Str',
    statCheck:
      'At level 30 your planned stats are 48 Strength and 20 Dexterity, which fits Wolf Head 16, Hawk Helm 20, Antlers 24, Falcon Mask 28 and Spirit Mask 30. Totemic Mask needs 65 Strength.',
    derived: true,
    note: 'Window is 30 to 38. A +3 Tornado pelt with 2 to 3 sockets can take Ral and Ort for resistances or become Lore. Totemic Mask needs 65 Strength.',
    sources: [nightmare(136, 30)],
  },
  {
    level: 35,
    slot: 'ring',
    item: 'Two FCR rings',
    requirement: 'Ring: no Strength or Dexterity requirement.',
    statCheck: 'No Strength or Dexterity requirement.',
    derived: true,
    note: 'Level 35 to 38 window. Two rings with Faster Cast Rate push your breakpoint before you find unique jewelry.',
    sources: [hell(0, 34), windGuide(9, 59)],
  },
  {
    level: 38,
    slot: 'weapon',
    item: 'Spirit (final)',
    base: '4-socket Crystal Sword',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    ...runewordRequirement('4-socket Crystal Sword', 'spirit', 4),
    note: 'Keeps your Strength target at 43 to 48 after the respec. Crystal Sword at 43 Strength is the cheapest base.',
    sources: [nightmare(25, 38)],
  },
  {
    level: 42,
    slot: 'helm',
    item: "Jalal's Mane",
    base: 'Totemic Mask',
    requirement: 'Totemic Mask base: 65 Str; Jalal\'s Mane requires level 42',
    requiredStrength: 65,
    requiredDexterity: 0,
    note: '+2 Druid skills, 30 all resistances, 30 FHR and mana per kill. Needs 65 Strength, so move points from Vitality when you equip it.',
    sources: [leveling(), windGuide(12, 19)],
  },
  {
    level: 45,
    slot: 'gloves',
    item: 'Magefist',
    ...uniqueSetRequirement('Magefist'),
    note: '20 FCR makes this the core glove slot. Trang-Oul\'s Claws is the alternative at 58 Strength and level 45.',
    sources: [leveling(), windGuide(12, 46)],
  },
]

const shops: ShopWindow[] = []

const farms: FarmStop[] = [
  {
    id: 'mid-flayer-cows-nightmare',
    fromLevel: 30,
    toLevel: 40,
    name: 'Flayer Jungle and Secret Cow Level',
    difficulty: 'nightmare',
    act: 3,
    target: 'Charms with resistances.',
    why: 'Cap cold, fire and lightning resistances at 75 before Hell.',
    derived: true,
    sources: [leveling()],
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
    derived: true,
    note: 'Wait until level 30 so the rare item has a chance at +1 skills.',
    sources: [leveling()],
  },
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 38 to switch from fire to Tornado and Hurricane before Nightmare Mephisto.",
    sources: [leveling(), windGuide(2, 8), rotwNightmare(84, 36)],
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
    title: 'Respec before Mephisto',
    text: 'At the wind respec, cast Hurricane, then Cyclone Armor, then Tornado.',
    sources: [leveling(), endgame()],
  },
  {
    level: 38,
    title: 'Cyclone Armor is not just defence',
    text: 'Cyclone Armor level extends Hurricane duration by 2 seconds per level, so it is also a damage and uptime stat.',
    sources: [nightmare(25, 12)],
  },
  {
    level: 40,
    title: 'Tornado aims badly',
    text: 'Hold the cursor still and reposition slightly. Repeated casts follow the same path.',
    sources: [leveling(), endgame()],
  },
  {
    level: 45,
    title: 'Mana Burn packs',
    text: 'Do not telestomp Mana Burn packs. Cast from range so you keep your mana.',
    sources: [endgame()],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
