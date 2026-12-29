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
    level: 55,
    slot: 'weapon',
    item: 'Heart of the Oak',
    base: 'Flail',
    runewordId: 'heart-of-the-oak',
    runes: 'Ko + Vex + Pul + Thul',
    sockets: 4,
    ...runewordRequirement('Flail', 'heart-of-the-oak', 4),
    note: '+3 skills, 40 FCR and 30 to 40 all resistances. A Flail needs 35 Dexterity, so move 15 points from Vitality into Dexterity if you use it before Dexterity gear.',
    sources: [endgame(), windGuide(4, 49)],
  },
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    note: '+2 skills, life, mana, damage reduction and magic find on a Shako.',
    sources: [endgame(), windGuide(5, 27)],
  },
  {
    level: 64,
    slot: 'boots',
    item: 'Sandstorm Trek',
    base: 'Scarabshell Boots',
    requirement: 'Scarabshell Boots base: 91 Str; Sandstorm Trek requires level 64',
    requiredStrength: 91,
    requiredDexterity: 0,
    note: 'FHR, Strength, Vitality and maximum poison resistance. Needs 91 Strength, so move points from Vitality when you equip it.',
    sources: [windGuide(6, 42)],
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
    note: 'Teleport, +2 skills, Strength per level and magic find. Mage Plate needs 55 Strength and level 25; Dusk Shroud needs 77 Strength and level 49.',
    sources: [endgame(), windGuide(6, 19)],
  },
]

const shops: ShopWindow[] = []

const farms: FarmStop[] = [
  {
    id: 'late-mephisto-hell',
    fromLevel: 60,
    toLevel: 75,
    name: 'Mephisto',
    difficulty: 'hell',
    act: 3,
    target: 'Uniques and sets.',
    why: 'Close to the waypoint, fast to kill and easy to repeat.',
    players: 'P1',
    starter: true,
    sources: [hell(61, 28), hell(61, 45)],
  },
  {
    id: 'late-eldritch-pit-travincal',
    fromLevel: 70,
    toLevel: 75,
    name: 'Eldritch, The Pit and Travincal',
    difficulty: 'hell',
    act: 5,
    target: 'Runes, all item types and gold.',
    why: 'The endgame summary names these three as the Enigma fund and gear stops.',
    players: 'P5 to P8 once geared',
    starter: true,
    derived: true,
    sources: [endgame(), leveling()],
  },
  {
    id: 'late-baal-waves',
    fromLevel: 71,
    toLevel: 75,
    name: 'Throne of Destruction and Baal waves',
    difficulty: 'hell',
    act: 5,
    target: 'All item types and maximum area level.',
    why: 'The final leveling stretch with maximum area level drops.',
    players: 'P8 waves, P1 Baal',
    derived: true,
    sources: [endgame(), nightmare(135, 12)],
  },
]

const quests: QuestReminder[] = []

const notes: LevelNote[] = [
  {
    level: 55,
    title: 'Physical immunes',
    text: 'Skip physical immunes unless the merc has Decrepify. Bone Break solves it later.',
    sources: [endgame()],
  },
  {
    level: 62,
    title: 'FCR matters for wind, not fire',
    text: 'Fire has small cooldowns. Wind wants 99% or 163% Faster Cast Rate.',
    sources: [endgame(), rotwNightmare(62, 40)],
  },
  {
    level: 65,
    title: 'Oak Sage dies often',
    text: 'Recast Oak Sage every time it dies. It gives +5% maximum life per level to you, your mercenary and your summons.',
    sources: [endgame()],
  },
  {
    level: 70,
    title: 'Telestomping',
    text: 'Teleport directly onto the pack, then hold Tornado. This is how you aim it.',
    sources: [endgame()],
  },
  {
    level: 75,
    title: 'Thawing potions',
    text: 'One thawing potion gives 50 cold resistance for 30 seconds. Drink 20 for 10 minutes.',
    sources: [nightmare(138, 3)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points and 375 stat points spent. The Endgame page covers the 8 Nightmare and Hell quest points, the extra Lam Esen points, final gear and farming.',
    sources: [leveling(), endgame()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
