import type {
  BuildMilestones,
  FarmStop,
  GearMilestone,
  LevelNote,
  QuestReminder,
  ShopWindow,
} from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement, runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const maxroll = () => src(SOURCE.maxrollPS)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    note: '+2 all skills, life, mana, damage reduction and magic find; the all-round helm and Magic Find variant pick.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 63,
    slot: 'gloves',
    item: 'Laying of Hands',
    base: 'Bramble Mitts',
    requirement: 'Bramble Mitts: 50 Str / level 42; Laying of Hands requires level 63',
    requiredStrength: 50,
    note: '20% increased attack speed and fire resistance against demons; Maxroll lists it as an alternative glove.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 64,
    slot: 'helm',
    item: 'Diadem base',
    base: 'Diadem',
    ...baseRequirement('Diadem'),
    optional: true,
    note: "3-socket circlet class for a magic +Martial Arts or faster cast rate helm; Diadem is also Maxroll's Griffon's Eye base.",
    sources: [maxroll(), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: 'Mage Plate',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    sockets: 3,
    ...runewordRequirement('Mage Plate', 'enigma', 3),
    action: 'Make Enigma in a 3-socket Mage Plate once you have the runes.',
    note: '+2 all skills, Teleport, faster run/walk and Strength per character level; the top armor in the Maxroll Standard setup.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    ...uniqueSetRequirement("Mara's Kaleidoscope"),
    note: '+2 all skills and 20 to 30 all resistances; the top amulet target in the Maxroll Standard setup.',
    sources: [maxroll(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Crack of the Heavens',
    ...uniqueSetRequirement('Crack of the Heavens'),
    note: 'Lightning sunder charm; Maxroll lists it with the Mosaic endgame sets so lightning damage applies to normally immune monsters.',
    sources: [maxroll(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-anya-claws',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Anya',
    location: 'Act 5 Nightmare or Hell',
    difficulty: 'nightmare',
    what: 'White, gray and magic claws, especially claws with +Martial Arts, +Phoenix Strike, +Claws of Thunder, +Weapon Block or +Fade.',
    note: "Anya's claws are usually trash, as the SC Nightmare run jokes, but check them for +Martial Arts and sockets after rescuing her.",
    derived: true,
    sources: [nightmare(13040)],
  },
  {
    id: 'late-hell-vendors',
    fromLevel: 61,
    toLevel: 75,
    npc: 'Charsi, Akara, Elzix and Anya',
    location: 'Hell towns',
    difficulty: 'hell',
    what: 'Resistance rings and amulets, 2-socket helms and armor, 3-socket claws and life belts.',
    note: 'Shop for resistance fillers and socketed bases while you level; check Nightmare and Hell vendors for 2-socket helms and armor.',
    derived: true,
    sources: [hell(34), rotwNormal(8741)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-andariel',
    fromLevel: 61,
    toLevel: 75,
    name: 'Andariel',
    difficulty: 'hell',
    act: 1,
    target: 'Uniques, sets and jewelry.',
    why: 'Starter-friendly Hell boss stop for uniques, sets and jewelry.',
    players: 'players 1',
    starter: true,
    derived: true,
    sources: [maxroll()],
  },
  {
    id: 'late-hell-mephisto',
    fromLevel: 61,
    toLevel: 75,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Uniques, sets, jewelry, runes and bases.',
    why: 'Mephisto is a good farm for this build and a starter-friendly gear stop.',
    players: 'players 1',
    starter: true,
    derived: true,
    sources: [maxroll(), hell(5914), hell(6652)],
  },
  {
    id: 'late-hell-lower-kurast',
    fromLevel: 60,
    toLevel: 75,
    name: 'Lower Kurast',
    difficulty: 'hell',
    act: 3,
    target: 'Runes, bases, charms, gems and jewels.',
    why: 'Lower Kurast chests on players 8 are safe and give runes and bases.',
    players: 'players 8',
    starter: true,
    derived: true,
    sources: [maxroll(), hell(3643)],
  },
  {
    id: 'late-hell-travincal',
    fromLevel: 60,
    toLevel: 75,
    name: 'Travincal council',
    difficulty: 'hell',
    act: 3,
    target: 'Runes, charms, jewels, gems and gold.',
    why: 'Travincal needs care and the Lower Resist wand, and it is a starter-friendly charm and rune stop.',
    players: 'players 1',
    starter: true,
    derived: true,
    sources: [maxroll(), hell(6400), hell(6486)],
  },
  {
    id: 'late-hell-terror-zones',
    fromLevel: 65,
    toLevel: 75,
    name: 'Terror Zones and Hell Cows',
    difficulty: 'hell',
    act: 5,
    target: 'Experience and gear.',
    why: 'Terror zones are god tier for this character and Hell Cows add bases and experience.',
    players: 'players 8',
    starter: true,
    derived: true,
    sources: [rotwNightmare(1382), rotwNormal(8296), rotwHell(232)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-charsi-imbue',
    level: 66,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Save the Charsi imbue for late Hell, then use it on boots, gloves, a helm or a belt for a chance at resistances and life.',
    derived: true,
    sources: [rotwHell(2424), nightmare(13322)],
  },
]

const notes: LevelNote[] = [
  {
    level: 71,
    title: 'Diablo, Ancients and Baal',
    text: "Keep the teleport staff for Diablo's cage and save and exit if trapped. For Baal, charge on the tentacles he spawns and finish on him.",
    sources: [hell(16191), hell(15955), rotwHell(12066)],
  },
  {
    level: 72,
    title: 'Players counts',
    text: 'Use players 8 for areas, cows, Terror Zones and chests, and players 1 for the Countess, Hell Ancients and act bosses. Players 3 on Andariel is fine when leaning on fire.',
    sources: [rotwNormal(159), rotwNormal(1210), rotwNormal(1982), hell(6206), hell(13874)],
  },
  {
    level: 73,
    title: 'Ancients reset rules',
    text: 'The SC Hell run calls this not a good Ancients build; use players 1, drop potions and reset for a better roll. Cloak of Shadows is usable during the fight in current D2R.',
    sources: [hell(12268), hell(13874), hell(10699)],
  },
  {
    level: 74,
    title: 'Treachery and dual Angelic rings',
    text: 'The SC Hell run concluded Treachery and dual Angelic rings would have changed everything, and more levels would fix the attack rating. Without Mosaic, the elemental tree remains the default plan.',
    sources: [hell(16240), hell(16284), hell(16252)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, the Mosaic Ladder note, gear paths, breakpoints and farming spots.',
    sources: [maxroll(), hell(16191), rotwHell(364)],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
