import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const guide = (at: number) => src(SOURCE.guide, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const ubersPrep = (at: number) => src(SOURCE.ubersPrep, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    note: '+2 all skills, 50% magic find, 10% damage reduction and life and mana per level; a strong all-round and magic find helm.',
    sources: [endgame(), d2data()],
  },
  {
    level: 63,
    slot: 'gloves',
    item: 'Laying of Hands',
    ...uniqueSetRequirement('Laying of Hands'),
    note: '20% IAS, 350% damage to demons and 50% fire resistance; the endgame glove target.',
    sources: [guide(635), guide(641), endgame()],
  },
  {
    level: 63,
    slot: 'belt',
    item: "Verdungo's Hearty Cord",
    ...uniqueSetRequirement("Verdungo's Hearty Cord"),
    optional: true,
    note: '30-40 Vitality, 10-15% damage reduction and 10% FHR for a big life buffer when you do not need Razortail pierce.',
    sources: [guide(646), guide(650), endgame()],
  },
  {
    level: 65,
    slot: 'amulet',
    item: "Highlord's Wrath",
    requirement: 'level 65',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '20% IAS, +1 all skills, Deadly Strike per level and 35 lightning resistance; the endgame amulet target.',
    sources: [guide(596), guide(602), endgame(), d2data()],
  },
  {
    level: 68,
    slot: 'helm',
    item: "Arreat's Face",
    base: 'Slayer Guard',
    requirement: 'Slayer Guard 118 Str / level 42',
    requiredStrength: 118,
    note: '+2 barbarian skills, +2 combat skills, 20% attack rating, 30% FHR, life steal, +20 Strength and Dexterity and 30 all resistances.',
    sources: [guide(587), guide(596), endgame(), d2data()],
  },
  {
    level: 68,
    slot: 'weapon',
    item: 'Lacerator',
    base: 'Winged Axe',
    requirement: 'Winged Axe 96 Str / 122 Dex / level 68',
    requiredStrength: 96,
    requiredDexterity: 122,
    note: '33% chance to cast level 3 Amplify Damage on striking, 30% IAS, 33% Open Wounds, Prevent Monster Heal and replenish quantity; ethereal is ideal.',
    sources: [guide(517), guide(533), guide(558), endgame(), d2data()],
  },
  {
    level: 70,
    slot: 'boots',
    item: 'Gore Rider',
    base: 'War Boots',
    requirement: 'War Boots 125 Str / level 47',
    requiredStrength: 125,
    note: '15% Deadly Strike, 15% Crushing Blow, 10% Open Wounds and 30% faster run/walk; requirements reduce by 25% on the item.',
    sources: [guide(603), guide(607), endgame(), d2data()],
  },
  {
    level: 70,
    slot: 'weapon',
    item: 'Gimmershred',
    base: 'Flying Axe',
    requirement: 'Flying Axe 88 Str / 108 Dex / level 70',
    requiredStrength: 88,
    requiredDexterity: 108,
    note: 'Elemental fire, lightning and cold damage for physical immunes, 30% IAS and a 60 stack; keep it as a swap rather than a main weapon.',
    sources: [endgame(), normal(2889), hell1(1430), d2data()],
  },
  {
    level: 75,
    slot: 'weapon',
    item: 'Warshrike',
    base: 'Winged Knife',
    requirement: 'Winged Knife 45 Str / 142 Dex / level 75',
    requiredStrength: 45,
    requiredDexterity: 142,
    note: '50% Pierce, 50% Deadly Strike, 30% IAS and replenish quantity; pairs with Lacerator for crits and pierce.',
    sources: [guide(564), guide(585), endgame(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Bone Break',
    requirement: 'level 75',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: 'Physical sunder charm sets physical immune monsters to 95% physical resistance so Amplify Damage and Grim Ward can lower it further.',
    sources: [endgame(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-hell-vendors',
    fromLevel: 61,
    toLevel: 75,
    npc: 'Hell vendors and Elzix',
    location: 'Act 1 to Act 5 Hell',
    difficulty: 'hell',
    what: 'Rings, amulets, boots, gloves and belts with life, resistances, attack rating and faster run/walk.',
    note: 'Fill resistance and life gaps from vendors while you wait for Highlord\'s, Raven Frost, Laying of Hands and Gore Rider.',
    derived: true,
    sources: [hell2(3218), hell2(3223), hell2(3265)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-countess',
    fromLevel: 60,
    toLevel: 75,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'hell',
    act: 1,
    target: 'Keys of Terror, Lem, Ko and Pul runes.',
    why: 'Hell Countess is the main key and mid rune stop for this build.',
    derived: true,
    sources: [hell2(8501), hell2(15222), endgame()],
  },
  {
    id: 'late-hell-eldritch',
    fromLevel: 60,
    toLevel: 75,
    name: 'Eldritch the Rectifier',
    difficulty: 'hell',
    act: 5,
    target: 'Experience, gear and gold.',
    why: 'A quick repeatable Hell stop; the playthrough used players 7 for levels here.',
    players: 'players 7',
    derived: true,
    sources: [hell2(3463), hell2(16160), hell2(17081)],
  },
  {
    id: 'late-hell-pindleskin',
    fromLevel: 60,
    toLevel: 75,
    name: 'Pindleskin',
    difficulty: 'hell',
    act: 5,
    target: 'Gearing and gold.',
    why: 'A short run from the waypoint with good drop chances and no keys needed.',
    derived: true,
    sources: [hell2(3356), endgame()],
  },
  {
    id: 'late-hell-keys',
    fromLevel: 70,
    toLevel: 75,
    name: 'Key droppers (Countess, Summoner, Nihlathak)',
    difficulty: 'hell',
    act: 1,
    target: 'Keys of Terror, Hate and Destruction.',
    why: 'Key runs prepare Ubers; keep two respecs banked in case you want a Howl build for Nihlathak.',
    derived: true,
    sources: [ubersPrep(228), ubersPrep(2801), hell2(7222), hell2(8118)],
  },
  {
    id: 'late-hell-pit',
    fromLevel: 70,
    toLevel: 75,
    name: 'The Pit',
    difficulty: 'hell',
    act: 1,
    target: 'All item types, maximum area level and experience.',
    why: 'A starter-friendly Hell area with maximum area level drops.',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
  {
    id: 'late-hell-travincal',
    fromLevel: 70,
    toLevel: 75,
    name: 'Travincal',
    difficulty: 'hell',
    act: 3,
    target: 'Gearing, runes, charms, gems, jewels and gold.',
    why: 'A starter-friendly council farm for charms, jewels and runes.',
    starter: true,
    derived: true,
    sources: [endgame()],
  },
]

const quests: QuestReminder[] = []

const notes: LevelNote[] = [
  {
    level: 63,
    title: 'Attack rating is the quiet wall',
    text: 'Throwing Mastery and Double Throw add a lot of attack rating at level 20, but you still want attack rating on rings, amulet and charms; the Angelic set is the budget fix while leveling.',
    sources: [guide(946), guide(961), hell1(3378), hell2(3265), endgame()],
  },
  {
    level: 65,
    title: 'Physical immunes in Hell',
    text: 'Use Lacerator or Atma\'s Scarab for Amplify Damage, Grim Ward on corpses for nearby monsters, and Bone Break at level 75; Grim Ward does not work on elites and is weaker until Find Potion is high.',
    sources: [endgame(), nightmare2(5167), nightmare2(6798), d2data()],
  },
  {
    level: 68,
    title: 'Frenzy stacks feed Double Throw',
    text: 'Frenzy stacks up to 9 times and adds attack speed to Double Throw while active; only IAS on your primary weapon counts, and the average of both weapon speeds matters.',
    sources: [endgame(), src(SOURCE.maxrollAttackSpeed), guide(127), hell1(10286)],
  },
  {
    level: 70,
    title: 'Player counts and solo hunting',
    text: 'The build farms almost anything on any player count but shines at solo elite hunting on players 1. The playthrough used players 7 for Eldritch in Hell.',
    sources: [hell2(16160), hell2(17081), endgame()],
  },
  {
    level: 71,
    title: 'Two respecs stay banked',
    text: 'After the optional level 30 respec you still have Nightmare and Hell respecs. Keep them banked; a Howl respec is only worth it if you plan to farm Nihlathak.',
    sources: [hell2(14110), hell2(16926), ubersPrep(3837), ubersPrep(3849), rotwHell(1260)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and the 4 Normal quest points placed. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear paths, breakpoints and farming spots.',
    sources: [endgame(), d2data()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
