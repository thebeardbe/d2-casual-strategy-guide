import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { runewordRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const guide = (at: number) => src(SOURCE.guide, at)
const endgame = () => src(SOURCE.maxrollEndgame)
const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const nightmare2 = (at: number) => src(SOURCE.scNightmare2, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const ubersPrep = (at: number) => src(SOURCE.ubersPrep, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 32,
    slot: 'belt',
    item: 'Razortail',
    base: 'Sharkskin Belt',
    requirement: 'Sharkskin Belt 20 Str / level 32',
    requiredStrength: 20,
    note: '33% piercing attack plus 15 Dexterity and 10 maximum damage pushes your pierce toward the 100% target with Throwing Mastery.',
    sources: [endgame(), nightmare1(985), d2data()],
  },
  {
    level: 35,
    slot: 'helm',
    item: 'Hearth',
    base: '3-socket helm',
    runewordId: 'hearth',
    runes: 'Shael + Io + Thul',
    ...runewordRequirement('3-socket helm', 'hearth'),
    note: 'Cannot Be Frozen, cold resistance and cold absorb; this is the go-to fix because a double throw build carries no shield for Rhyme.',
    sources: [nightmare1(3879), nightmare1(3887), rotwHell(14896), endgame()],
  },
  {
    level: 35,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    ...runewordRequirement('3-socket helm', 'bulwark'),
    statCheck: 'Mercenary item: a 3-socket helm base; Bulwark requires level 35 on the mercenary.',
    note: '10-15% damage reduction, 4-6% life steal, 5% life and replenish life make this a cheap mercenary survival helm.',
    sources: [nightmare1(3867), nightmare1(3889), endgame()],
  },
  {
    level: 40,
    slot: 'merc-weapon',
    item: 'Insight',
    base: '4-socket Bill',
    runewordId: 'insight',
    runes: 'Ral + Tir + Tal + Sol',
    sockets: 4,
    requirement: 'Bill 95 Str / level 25; Insight requires level 27',
    requiredStrength: 95,
    statCheck: 'Mercenary item: a Bill base needs 95 Strength and level 25 on the mercenary, not on your Barbarian.',
    note: 'Meditation aura solves mana so Double Throw never drains you; a white Bill is the standard base.',
    sources: [nightmare2(2044), hell2(3305), leveling()],
  },
  {
    level: 43,
    slot: 'body',
    item: 'Treachery',
    base: '3-socket body armor',
    runewordId: 'treachery',
    runes: 'Shael + Thul + Lem',
    ...runewordRequirement('3-socket body armor', 'treachery'),
    note: '45% IAS, Fade for resistances and damage reduction, and Venom on striking; a strong armor once a Lem drops.',
    sources: [rotwHell(14930), ubersPrep(12223), endgame()],
  },
  {
    level: 44,
    slot: 'weapon',
    item: 'Deathbit',
    base: 'Battle Dart',
    requirement: 'Battle Dart 25 Str / 52 Dex / level 44',
    requiredStrength: 25,
    requiredDexterity: 52,
    note: '40% Deadly Strike, 130-180% enhanced damage, 200-450 attack rating, life and mana steal, and replenish quantity.',
    sources: [guide(799), guide(818), endgame(), d2data()],
  },
  {
    level: 45,
    slot: 'ring',
    item: 'Raven Frost',
    ...uniqueSetRequirement('Raven Frost'),
    note: 'Cannot Be Frozen, attack rating and Dexterity, but it adds 15-45 cold damage which can shatter corpses; use it only if Hearth is not covering CBF.',
    sources: [guide(641), guide(646), endgame()],
  },
  {
    level: 46,
    slot: 'weapon',
    item: 'Ethereal Harpoon',
    base: 'Harpoon',
    requirement: 'Harpoon: 25 Str / 118 Dex / level 25',
    requiredStrength: 25,
    requiredDexterity: 118,
    note: 'Ethereal Harpoons hit harder and stay stocked because Throwing Mastery replenishes quantity on critical strikes; they are fast at -10 weapon speed.',
    sources: [nightmare1(7824), nightmare1(7846), nightmare1(7865), d2data()],
  },
  {
    level: 47,
    slot: 'merc-armor',
    item: 'Duress',
    base: '3-socket body armor',
    runewordId: 'duress',
    runes: 'Shael + Um + Thul',
    ...runewordRequirement('3-socket body armor', 'duress'),
    statCheck: 'Mercenary item: 3-socket body armor base; Duress requires level 47 on the mercenary.',
    note: 'Crushing Blow, Open Wounds, resistances and FHR for cheap on the mercenary.',
    sources: [nightmare2(1243), hell2(3298), leveling()],
  },
  {
    level: 57,
    slot: 'weapon',
    item: 'The Scalper',
    base: 'Francisca',
    requirement: 'Francisca 25 Str / 80 Dex / level 57',
    requiredStrength: 25,
    requiredDexterity: 80,
    note: '20% IAS, 33% Open Wounds, 150-200% enhanced damage, life steal, mana per kill and replenish quantity.',
    sources: [guide(799), endgame(), d2data()],
  },
  {
    level: 59,
    slot: 'body',
    item: 'Fortitude',
    base: '4-socket body armor',
    runewordId: 'fortitude',
    runes: 'El + Sol + Dol + Lo',
    sockets: 4,
    requirement:
      'Dusk Shroud 77 Str / level 49, Wyrmhide 84 Str / level 50, Scarab Husk 95 Str / level 51, Wire Fleece 111 Str / level 53, Archon Plate 103 Str / level 63; Fortitude requires level 59',
    note: '300% enhanced damage on the armor, big life and 25-30 all resistances; the endgame armor target.',
    sources: [guide(630), guide(635), endgame()],
  },
  {
    level: 60,
    slot: 'amulet',
    item: "Atma's Scarab",
    requirement: 'level 60',
    requiredStrength: 0,
    requiredDexterity: 0,
    note: '5% chance to cast level 2 Amplify Damage on striking gives you a second way to break physical immunities alongside Lacerator.',
    sources: [guide(962), guide(965), endgame()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-vendors',
    fromLevel: 31,
    toLevel: 45,
    npc: 'Charsi or Gheed',
    location: 'Act 1 Nightmare',
    difficulty: 'nightmare',
    what: 'Gloves, boots and belts with life and resistances; IAS gloves and FRW boots with fire or lightning resistance are good finds.',
    note: 'Chase life, resistances and attack speed over damage mods on these slots.',
    derived: true,
    sources: [leveling(), rotwHell(14991)],
  },
  {
    id: 'mid-malah-throwing-weapons',
    fromLevel: 30,
    toLevel: 45,
    npc: 'Malah',
    location: 'Act 5 Normal or Nightmare',
    difficulty: 'normal',
    what: 'Throwing weapons with +Warcries, such as a Sounding Javelin, plus wands for resistance swaps.',
    note: 'Check every throwing weapon she sells; a cruel or plus skills javelin can bridge your weapon gap.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'mid-elzix-boots',
    fromLevel: 32,
    toLevel: 60,
    npc: 'Elzix',
    location: 'Act 2 Nightmare',
    difficulty: 'nightmare',
    what: 'Boots with 30-40% faster run/walk and fire or lightning resistance.',
    note: 'Look for 40 FRW and 40 fire or lightning resistance boots while you wait for Gore Rider.',
    derived: true,
    sources: [rotwHell(14991), rotwHell(14996)],
  },
  {
    id: 'mid-gambling',
    fromLevel: 30,
    toLevel: 60,
    npc: 'Any vendor',
    location: 'Nightmare towns',
    difficulty: 'nightmare',
    what: 'Throwing weapons, circlets and boots.',
    note: 'Gamble throwing weapons for rare or magic upgrades because runewords cannot be made in throwing bases.',
    derived: true,
    sources: [hell1(1039), hell1(1042), endgame()],
  },
]

const farms: FarmStop[] = [
  {
    id: 'mid-nm-countess',
    fromLevel: 31,
    toLevel: 45,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'nightmare',
    act: 1,
    target: 'Shael, Io, Thul, Amn, Sol, Lem and Ko runes.',
    why: 'Nightmare Countess runes drive Peace, Hearth, Bulwark, Treachery and Insight.',
    derived: true,
    sources: [nightmare1(2266), endgame()],
  },
  {
    id: 'mid-nm-lower-kurast',
    fromLevel: 33,
    toLevel: 55,
    name: 'Lower Kurast',
    difficulty: 'nightmare',
    act: 3,
    target: 'Runes, runeword bases, charms, gems and jewels.',
    why: 'The super chests are a safe rune and base stop between quests and can supply a white Bill for Insight.',
    derived: true,
    sources: [nightmare1(11330), endgame()],
  },
  {
    id: 'mid-nm-eldritch-pindle',
    fromLevel: 44,
    toLevel: 60,
    name: 'Eldritch the Rectifier and Pindleskin',
    difficulty: 'nightmare',
    act: 5,
    target: 'Experience, gear and gold.',
    why: 'Eldritch and Pindleskin are the easiest Nightmare farm for a Barbarian.',
    derived: true,
    sources: [leveling(), endgame()],
  },
  {
    id: 'mid-nm-baal-waves',
    fromLevel: 44,
    toLevel: 60,
    name: 'Nightmare Baal waves',
    difficulty: 'nightmare',
    act: 5,
    target: 'Experience and drops from the Throne of Destruction waves.',
    why: 'Kill the waves only; Baal himself is not worth the time for leveling.',
    derived: true,
    sources: [leveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-charsi-imbue',
    level: 35,
    name: 'Charsi imbue',
    act: 1,
    reward: 'Turns one white normal item into a rare, one reward per difficulty.',
    action: 'Imbue a white exceptional throwing base such as a War Javelin, Harpoon, Hurlbat or Flying Axe for a chance at a rare weapon.',
    derived: true,
    sources: [nightmare1(1294), nightmare1(4330), rotwNightmare(14656), rotwNightmare(19580)],
  },
]

const notes: LevelNote[] = [
  {
    level: 31,
    title: 'Nightmare entry level',
    text: 'Finish Normal around level 27-30 and top up on Normal Act 5 on players 5 to 8 if you are under-levelled before Nightmare.',
    sources: [nightmare1(64), nightmare1(328), normal(10668)],
  },
  {
    level: 35,
    title: 'Cannot Be Frozen without a shield',
    text: 'With no shield you cannot use Rhyme, so Hearth, Wisdom or a Raven Frost are your Cannot Be Frozen options.',
    sources: [rotwNormal(8559), rotwNormal(8567), endgame()],
  },
  {
    level: 38,
    title: 'Weapon speed matters',
    text: 'Flying Axe hits hardest but its +10 weapon speed throws slower than a -10 Winged Axe. Compare average throw damage and weapon speed before upgrading.',
    sources: [hell1(10191), hell1(10286), hell1(10296), d2data()],
  },
  {
    level: 45,
    title: 'Ethereal throwing weapons are fine',
    text: 'Critical strikes from Throwing Mastery and Peace replenish quantity, so ethereal throwing weapons stay stocked and hit harder.',
    sources: [nightmare1(7824), nightmare1(7846), nightmare1(7865), endgame()],
  },
  {
    level: 60,
    title: 'Your physical immunity answers',
    text: 'Use Lacerator or Atma\'s Scarab for Amplify Damage, Grim Ward on corpses, and Gimmershred as an elemental fallback; Bone Break becomes available at level 75.',
    sources: [endgame(), normal(2889), nightmare2(6798), d2data()],
  },
  {
    level: 60,
    title: 'Keep cold damage off your gear',
    text: 'Even 1 cold damage can shatter corpses that Find Item needs, so keep cold damage off your mercenary and only use Gimmershred as a physical immunity swap.',
    sources: [endgame(), guide(641), normal(2889)],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
