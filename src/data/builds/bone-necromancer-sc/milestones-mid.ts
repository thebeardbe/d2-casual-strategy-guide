import type { BuildMilestones, GearMilestone, LevelNote, QuestReminder } from '../types'
import { SOURCE, src, ms, hms } from './sources'

const guide = (at: number) => src(SOURCE.mlGuide, at)
const normal = (at: number) => src(SOURCE.mlNormal, at)
const nightmare = (at: number) => src(SOURCE.mlNm, at)
const hell = (at: number) => src(SOURCE.mlHell, at)
const leveling = () => src(SOURCE.mrLeveling)
const bone = () => src(SOURCE.mrBone)
const planner = () => src(SOURCE.mrPlanner)
const repoData = () => src(SOURCE.repoData)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 35,
    slot: 'weapon',
    item: 'White',
    base: 'Bone Wand',
    runes: 'Dol + Io',
    sockets: 2,
    requirement: 'Bone Wand 0 Str / level 0; 2 sockets; Dol + Io; White requires level 35',
    requiredStrength: 0,
    action: 'Make White in a 2-socket white Bone Wand with +2 or +3 Bone Spear.',
    note: 'White gives 20 FCR, +3 Poison and Bone skills and +10 Vitality. MrLlamaSC\'s roll added +3 Bone Spear on top.',
    derived: true,
    sources: [leveling(), nightmare(hms(1, 30, 44)), nightmare(hms(1, 30, 50)), guide(ms(10, 23)), d2data()],
  },
  {
    level: 35,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    sockets: 3,
    requirement: 'Cap 0 Str, Mask 23 Str, Death Mask 55 Str or Crown 55 Str; 3 sockets; Bulwark requires level 35',
    statCheck: 'Mercenary item: the helm base Strength applies to the mercenary, and Bulwark runes require level 35.',
    action: 'Make Bulwark in a 3-socket helm for your mercenary once Shael, Io and Sol are ready.',
    note: 'Bulwark gives life steal and damage reduction. Cure, Ground and Temper are alternative 3-socket helm runewords at level 35.',
    sources: [bone(), leveling(), d2data()],
  },
  {
    level: 37,
    slot: 'offhand',
    item: 'Splendor',
    base: '2-socket necromancer head',
    runes: 'Eth + Lum',
    sockets: 2,
    requirement: 'Any 2-socket necromancer head, such as Demon Head 25 Str / level 18, or a 2-socket shield; Eth + Lum; Splendor requires level 37',
    requiredStrength: 25,
    optional: true,
    action: 'Make Splendor in a 2-socket necromancer head once Eth and Lum are ready.',
    note: 'Splendor gives +1 all skills, 10 FCR and 20 mana, but it costs the resistances of Ancient\'s Pledge.',
    derived: true,
    sources: [leveling(), planner(), d2data()],
  },
  {
    level: 42,
    slot: 'offhand',
    item: 'Homunculus',
    base: 'Heirophant Trophy',
    requirement: 'Heirophant Trophy 58 Str / level 40; Homunculus requires level 42',
    requiredStrength: 58,
    action: 'Equip Homunculus in a Heirophant Trophy once you reach 58 Strength.',
    note: 'Homunculus gives +2 Necromancer skills, +40 all resistances, +20 Energy and 30 FBR.',
    sources: [leveling(), guide(ms(12, 49)), d2data()],
  },
  {
    level: 45,
    slot: 'gloves',
    item: "Trang-Oul's Claws",
    base: 'Heavy Bracers',
    requirement: 'Heavy Bracers 58 Str / level 25; Trang-Oul\'s Claws requires level 45',
    requiredStrength: 58,
    action: 'Equip Trang-Oul\'s Claws once you reach 58 Strength.',
    note: 'Trang-Oul\'s Claws give 20 FCR and +2 Curses, and MrLlamaSC names them the glove for this build.',
    sources: [guide(ms(14, 17)), d2data()],
  },
  {
    level: 46,
    slot: 'body',
    item: 'Skin of the Vipermagi',
    base: 'Serpentskin Armor',
    requirement: 'Serpentskin Armor 43 Str / level 24; Skin of the Vipermagi requires level 29',
    requiredStrength: 43,
    optional: true,
    action: 'Equip Skin of the Vipermagi once it drops.',
    note: 'Skin of the Vipermagi gives +1 all skills, 30 FCR and 20 to 35 all resistances, and the leveling guide calls it the best caster body armor for leveling.',
    derived: true,
    sources: [leveling(), guide(ms(11, 17)), d2data()],
  },
  {
    level: 49,
    slot: 'belt',
    item: "String of Ears or Verdungo's Hearty Cord",
    base: 'Demonhide Sash',
    requirement: 'Demonhide Sash 20 Str / level 24, String of Ears requires level 29; or Mithril Coil 106 Str / level 56, Verdungo\'s Hearty Cord requires level 63',
    requiredStrength: 20,
    action: 'Equip String of Ears for damage reduction and life steal, or Verdungo\'s Hearty Cord once you have 106 Strength for big life.',
    note: 'String of Ears is the low Strength pick and works at 47 Strength. Verdungo\'s Hearty Cord needs 106 Strength.',
    derived: true,
    sources: [guide(ms(12, 21)), bone(), repoData(), d2data()],
  },
  {
    level: 54,
    slot: 'offhand',
    item: 'Spirit Monarch',
    base: '4-socket Monarch',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    requirement: 'Monarch 156 Str / level 54; 4 sockets; Tal + Thul + Ort + Amn; Spirit requires level 25',
    requiredStrength: 156,
    optional: true,
    action: 'Make Spirit in a 4-socket Monarch only if you commit to 156 Strength.',
    note: 'Spirit Monarch gives +2 all skills, 25 to 35 FCR, 55 FHR and big mana. Planned Strength reaches 156 only by moving points from Vitality or getting Strength on gear.',
    sources: [bone(), guide(ms(12, 49)), d2data()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 27,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'Use Akara\'s free respec at level 27 to move into the Bone Spear, Bone Prison, Bone Wall and Corpse Explosion tree.',
    derived: true,
    sources: [leveling(), nightmare(hms(1, 28, 52)), guide(ms(4, 12))],
  },
  {
    id: 'mid-larzuk-socket',
    level: 29,
    name: 'Larzuk socket reward',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use Larzuk\'s Normal socket quest on the white Bone Wand base for White, or on a 4-socket sword base for Spirit.',
    derived: true,
    sources: [leveling(), normal(hms(2, 43, 54))],
  },
  {
    id: 'mid-anya',
    level: 30,
    name: 'Anya',
    act: 5,
    reward: '+10 all resistances and portal access.',
    action: 'Clear the Frozen River and rescue Anya before the Glacial Trail in Act 5 Normal.',
    derived: true,
    sources: [normal(hms(2, 19, 25))],
  },
]

const notes: LevelNote[] = [
  {
    level: 27,
    title: 'Why a respec at 27',
    text: 'The level 27 respec moves into Bone Spear, Bone Prison, Corpse Explosion and Bone Wall in one go and uses 1 of the 3 respecs. MrLlamaSC waited until level 46 in Nightmare, but both routes end in the same shape.',
    sources: [leveling(), normal(hms(2, 42, 42)), nightmare(hms(1, 28, 52)), nightmare(hms(1, 32, 41))],
  },
  {
    level: 27,
    title: 'White runeword is a big jump',
    text: 'A White roll with +3 Poison and Bone plus a +3 Bone Spear staffmod takes Bone Spear to a new damage tier.',
    sources: [nightmare(hms(1, 30, 50)), guide(ms(10, 23))],
  },
  {
    level: 30,
    title: 'Necromancer FCR breakpoints',
    text: 'The Necromancer breakpoints are 30, 48, 75 and 125 FCR. Small amounts under a breakpoint do not change your cast frames.',
    sources: [nightmare(hms(2, 52, 46)), guide(ms(6, 36))],
  },
  {
    level: 40,
    title: 'Corpse Explosion and Amplify Damage',
    text: 'Cast Amplify Damage before Corpse Explosion to maximise the physical half of the explosion.',
    sources: [bone()],
  },
  {
    level: 45,
    title: 'Player count and drops',
    text: 'Item, rune and key drops only improve on odd player counts 1, 3, 5 and 7. Even counts add experience and monster difficulty only.',
    sources: [hell(hms(1, 20, 59))],
  },
  {
    level: 50,
    title: 'Wave 2 is the wall',
    text: 'Unravelers are immune to Magic, so curse them with Amplify Damage, kill some Skeleton Mages with Bone Spear and blow the rest up with Corpse Explosion.',
    sources: [leveling(), hell(hms(1, 52, 52))],
  },
]

export const MID_MILESTONES: BuildMilestones = {
  gear,
  shops: [],
  farms: [],
  quests,
  notes,
}
