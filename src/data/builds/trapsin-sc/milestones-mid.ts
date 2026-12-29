import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell = (at: number) => src(SOURCE.scHell, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)

const gear: GearMilestone[] = [
  {
    level: 42,
    slot: 'merc-weapon',
    item: 'Insight',
    base: '4-socket Bill',
    runewordId: 'insight',
    runes: 'Ral + Tir + Tal + Sol',
    sockets: 4,
    requirement: 'Bill 95 Str / level 25; Insight requires level 27',
    requiredStrength: 95,
    statCheck: 'Mercenary item: the Bill base needs 95 Strength and level 25 on the mercenary, and the runes need level 27, not on your Assassin.',
    note: 'Ral + Tir + Tal + Sol in a 4-socket polearm; a white Bill from Lower Kurast is the standard base.',
    sources: [rotwNightmare(5992), leveling()],
  },
  {
    level: 45,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket Winged Helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    ...baseRequirement('3-socket Winged Helm'),
    statCheck: 'Mercenary item: the Winged Helm base needs 115 Strength and level 25 on the mercenary, and the runes need level 35, not on your Assassin.',
    note: 'Shael + Io + Sol for 6% life steal, 13% damage reduction, replenish life and life; an affordable mercenary helm.',
    sources: [rotwNightmare(7622), endgame()],
  },
  {
    level: 45,
    slot: 'body',
    item: 'Smoke',
    base: '2-socket body armor',
    runewordId: 'smoke',
    runes: 'Nef + Lum',
    ...baseRequirement('2-socket body armor'),
    optional: true,
    derived: true,
    note: 'Nef + Lum for all resistances if your armor is still Stealth and a Lum has dropped; Stealth is fine until then.',
    sources: [leveling(), hell(104), endgame()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-resist-shopping',
    fromLevel: 46,
    toLevel: 65,
    npc: 'Nightmare vendors (Charsi, Gheed, Elzix)',
    location: 'Nightmare towns',
    difficulty: 'nightmare',
    what: 'Boots, gloves, belts, rings and amulets with life and resistances; sell and re-shop for upgrades.',
    note: 'Treat boots, gloves and belts as resistance carriers first, so chase life and resists before damage mods.',
    derived: true,
    sources: [nightmare(2559), nightmare(290)],
  },
  {
    id: 'mid-hell-vendor-gear',
    fromLevel: 61,
    toLevel: 75,
    npc: 'Hell vendors (Charsi, Akara, Elzix, Anya)',
    location: 'Hell towns',
    difficulty: 'hell',
    what: '30 cold resistance gloves, big-life belts, resistance rings and IAS gloves.',
    note: 'The SC Hell run started Hell with a 100 life belt, a 29 lightning and 23 fire resistance ring, and 40 life IAS gloves.',
    derived: true,
    sources: [hell(104), hell(125), hell(197)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'mid-nm-countess',
    fromLevel: 32,
    toLevel: 45,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'nightmare',
    act: 1,
    target: 'Tal, Thul, 2 Ort, Amn and Sol for Spirit and Lore, plus experience.',
    why: 'Nightmare Countess runes drive the Spirit and Lore upgrades and the farm also gives levels into the 40s.',
    players: 'players 1 for the kill',
    derived: true,
    sources: [leveling(), nightmare(487), nightmare(1546)],
  },
  {
    id: 'mid-nm-flayer-jungle',
    fromLevel: 40,
    toLevel: 51,
    name: 'Flayer Jungle',
    difficulty: 'nightmare',
    act: 3,
    target: 'Experience and charms.',
    why: 'Players 7 or 8 Flayer Jungle gives fast safe experience and charms before Hell.',
    players: 'players 7 to 8',
    derived: true,
    sources: [nightmare(4011), nightmare(3925), leveling()],
  },
  {
    id: 'mid-nm-lower-kurast',
    fromLevel: 50,
    toLevel: 61,
    name: 'Lower Kurast',
    difficulty: 'nightmare',
    act: 3,
    target: 'Runes, runeword bases, charms, gems, jewels and a white Bill for Insight.',
    why: 'The super chests are safe and give bases and runes; a white Bill from here makes Insight at Larzuk.',
    derived: true,
    sources: [nightmare(4383), rotwNightmare(5979)],
  },
  {
    id: 'mid-nm-mephisto',
    fromLevel: 45,
    toLevel: 55,
    name: 'Mephisto',
    difficulty: 'nightmare',
    act: 3,
    target: 'Uniques, sets and resistance gear after the respec.',
    why: 'Nightmare Mephisto is the main gear farm before Hell and is easy for traps once Lightning Sentry is online.',
    players: 'players 3 for Mephisto',
    derived: true,
    sources: [nightmare(5017), hell(4050)],
  },
  {
    id: 'mid-nm-eldritch-terror-zones',
    fromLevel: 55,
    toLevel: 70,
    name: 'Eldritch and Nightmare Terror Zones',
    difficulty: 'nightmare',
    act: 5,
    target: 'Safe experience and charms on the way to Hell.',
    why: 'Nightmare Terror Zones are safe leveling, and Nightmare Eldritch can take you to level 70 if you want extra levels before Hell.',
    players: 'players 8',
    derived: true,
    sources: [nightmare(6461), nightmare(7631), leveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 38 to switch from fire traps to Lightning Sentry, Death Sentry and the one-point prerequisites.",
    sources: [leveling(), nightmare(4908), guide(226)],
  },
]

const notes: LevelNote[] = [
  {
    level: 32,
    title: 'Nightmare entry level target',
    text: 'The SC Normal run finished at level 31 and started Nightmare at 33. Maxroll suggests 38 to 40 for Nightmare, so use Eldritch or Nightmare Act 1 to close the gap.',
    sources: [normal(7503), nightmare(238), normal(6670), leveling()],
  },
  {
    level: 35,
    title: 'Lore and resists',
    text: 'Make Lore from Ort and Sol as soon as Nightmare Countess gives them; +1 skills and lightning resistance are worth the 2-socket helm. Keep shopping resist boots, gloves and a belt while you level.',
    sources: [nightmare(3643), leveling(), nightmare(2559)],
  },
  {
    level: 38,
    title: 'Respec timing option',
    text: 'Maxroll puts the respec at level 38 to 40 at the start of Act 4 Nightmare, while the SC Nightmare run respeced at level 51 in Act 3 before Mephisto. Waiting is the slower and safer alternative.',
    sources: [leveling(), nightmare(4088), nightmare(4908), guide(226)],
  },
  {
    level: 38,
    title: 'Respec point count',
    text: 'The level 38 respec uses 41 points: 37 level-up points plus the four Normal quest points. It includes four one-point prerequisites Maxroll\'s printed list omits and starts Charged Bolt Sentry at 8, with the last two points at levels 39 and 40; waiting to 40 lets you take the full 43-point list at once.',
    derived: true,
    sources: [leveling()],
  },
  {
    level: 38,
    title: 'Lower Resist wand use',
    text: 'A Wand of Lower Resistance breaks some lightning immunes and adds boss damage; shop it between level 30 and 35 and use it on Act bosses from level 36. Repair its charges with one chipped gem and one Ort rune in the cube.',
    sources: [leveling(), nightmare(5461), nightmare(5519), nightmare(3643), hell(5317)],
  },
  {
    level: 40,
    title: 'Holy Freeze mercenary in Nightmare',
    text: 'Hire an Act 2 Desert Mercenary with Holy Freeze in Nightmare Act 2 for crowd control. Give him Insight, Bulwark and spare armor, or a Kelpie Snare for boss slow.',
    sources: [leveling(), endgame(), nightmare(2608), nightmare(5992), rotwNightmare(7622)],
  },
  {
    level: 45,
    title: 'Rhyme or Ancient\'s Pledge',
    text: 'Ancient\'s Pledge is the default shield because resistances are easier to keep. Rhyme is optional for Cannot Be Frozen; Softcore has no block target, so Dexterity stays at base unless you move to claws or a block shield.',
    sources: [endgame(), nightmare(5272), guide(726)],
  },
  {
    level: 50,
    title: 'Cap resistances before Hell',
    text: 'Have cold, fire and lightning resistance capped at 75% when you enter Hell, and check the character screen after entering the difficulty. Nightmare Flayer Jungle and Nightmare Cows are the charm farms to use for resistances.',
    sources: [leveling(), nightmare(3925), nightmare(4383), hell(197)],
  },
  {
    level: 65,
    title: 'Enter Hell at 61 to 65',
    text: 'Maxroll suggests level 65 or higher for Hell, while the SC Nightmare run finished at 61 and entered Hell. On Softcore 61 to 65 is fine once cold, fire and lightning resistance are capped.',
    sources: [leveling(), nightmare(7631), hell(104)],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
