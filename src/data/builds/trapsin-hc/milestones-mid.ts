import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const startGuide = (at: number) => src(SOURCE.assassinLeveling, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

const gear: GearMilestone[] = [
  {
    level: 35,
    slot: 'helm',
    item: 'Lore',
    base: '2-socket helm',
    runewordId: 'lore',
    runes: 'Ort + Sol',
    ...baseRequirement('2-socket helm'),
    note: 'Ort + Sol in a 2-socket helm for +1 skills and lightning resistance; the mana per kill on it does nothing for traps.',
    sources: [leveling(), nightmare(1647), guide(794)],
  },
  {
    level: 42,
    slot: 'merc-weapon',
    item: 'Insight',
    base: '4-socket Bill',
    runewordId: 'insight',
    runes: 'Ral + Tir + Tal + Sol',
    sockets: 4,
    requirement: 'Bill 95 Str / level 25',
    requiredStrength: 95,
    statCheck: 'Mercenary item: the Bill base needs 95 Strength and level 25 on the mercenary, not on your Assassin.',
    note: 'Ral + Tir + Tal + Sol in a 4-socket polearm; a white Bill from Lower Kurast is the standard Hardcore base.',
    sources: [nightmare(5992), nightmare(3758), leveling()],
  },
  {
    level: 45,
    slot: 'merc-helm',
    item: 'Bulwark',
    base: '3-socket Winged Helm',
    runewordId: 'bulwark',
    runes: 'Shael + Io + Sol',
    ...baseRequirement('3-socket Winged Helm'),
    statCheck: 'Mercenary item: the Winged Helm base needs 115 Strength and level 25 on the mercenary, not on your Assassin.',
    note: 'Shael + Io + Sol for 6% life steal, 13% damage reduction, replenish life and life; an affordable Hardcore mercenary helm.',
    sources: [nightmare(7622), nightmare(7833), leveling()],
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
    sources: [leveling(), guide(680), hell(3467), hell(3536)],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'mid-nightmare-vendors',
    fromLevel: 32,
    toLevel: 45,
    npc: 'Charsi or Gheed',
    location: 'Act 1 Nightmare',
    difficulty: 'nightmare',
    what: 'Gloves, boots and belts with life and resistances. Target Heavy Gloves of Readiness for IAS, Coral Belt of the Mammoth for life and lightning resistance, and Russet Heavy Boots of Haste for faster run/walk.',
    note: 'Lightning and fire resistances come first; 20 IAS gloves with light resistance are a good find for trap laying.',
    derived: true,
    sources: [leveling(), nightmare(9135)],
  },
  {
    id: 'mid-nightmare-resist-shopping',
    fromLevel: 46,
    toLevel: 65,
    npc: 'Nightmare vendors (Charsi, Gheed, Elzix)',
    location: 'Nightmare towns',
    difficulty: 'nightmare',
    what: 'Boots, gloves, belts, rings and amulets with life and resistances; sell and re-shop for upgrades.',
    note: 'RotW Hardcore treated boots, gloves and belts as pure resistance carriers, so chase life and resists before damage mods.',
    derived: true,
    sources: [nightmare(9135), nightmare(8953)],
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
    target: 'Tal, Thul, Ort and Amn for Spirit, Ort and Sol for Lore, plus experience.',
    why: 'Nightmare Countess runes drive the Spirit and Lore upgrades and the farm also gave the Hardcore run levels 43 to 45.',
    players: 'players 1 for the kill',
    derived: true,
    sources: [leveling(), nightmare(1012), nightmare(1854), nightmare(1296)],
  },
  {
    id: 'mid-nm-act1-terror-zones',
    fromLevel: 32,
    toLevel: 45,
    name: 'Nightmare Act 1 and Terror Zones',
    difficulty: 'nightmare',
    act: 1,
    target: 'Experience and charms from easy Act 1 Nightmare areas and Nightmare Terror Zones.',
    why: 'Act 1 Nightmare is easy leveling for traps, and Nightmare Terror Zones are safer than Hell Terror Zones.',
    players: 'players 8 in easy areas',
    derived: true,
    sources: [nightmare(86), nightmare(895)],
  },
  {
    id: 'mid-nm-flayer-jungle',
    fromLevel: 46,
    toLevel: 60,
    name: 'Flayer Jungle',
    difficulty: 'nightmare',
    act: 3,
    target: 'Experience and charms to cap cold, fire and lightning resistance before Hell.',
    why: 'Players 8 Flayer Jungle gives fast safe experience and Maxroll Hardcore names it as a charm farm.',
    players: 'players 8',
    derived: true,
    sources: [nightmare(5868), leveling()],
  },
  {
    id: 'mid-nm-lower-kurast',
    fromLevel: 50,
    toLevel: 62,
    name: 'Lower Kurast',
    difficulty: 'nightmare',
    act: 3,
    target: 'Runes, runeword bases, charms, gems, jewels and a white Bill for Insight.',
    why: 'The super chests are safe, need no keys for an Assassin, and a white Bill from here makes Insight at Larzuk.',
    derived: true,
    sources: [nightmare(5979), hell(2437)],
  },
  {
    id: 'mid-nm-mephisto',
    fromLevel: 55,
    toLevel: 65,
    name: 'Mephisto',
    difficulty: 'nightmare',
    act: 3,
    target: 'Uniques, sets and resistance gear with about 100% magic find.',
    why: 'Nightmare Mephisto is the main gear farm before Hell and is easy for a trap build once Lightning Sentry is online.',
    derived: true,
    sources: [nightmare(5610), hell(3185)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 38 to switch from fire traps to Lightning Sentry and Death Sentry.",
    sources: [leveling(), nightmare(6858), guide(226), startGuide(125)],
  },
]

const notes: LevelNote[] = [
  {
    level: 32,
    title: 'Nightmare entry level target',
    text: 'Maxroll Hardcore suggests level 38 to 40 for Nightmare, while the Hardcore run entered at 31 to 32 and farmed Nightmare Act 1 to 43 to 45. Treat 38 to 40 as the safe target and reach at least 40 before Act 2 Nightmare.',
    sources: [leveling(), nightmare(389), nightmare(544), nightmare(1854)],
  },
  {
    level: 35,
    title: 'Lore and resists',
    text: 'Make Lore from Ort and Sol as soon as Nightmare Countess gives them; +1 skills and lightning resistance are worth the 2-socket helm. Keep shopping resist boots, gloves and a belt while you level.',
    sources: [nightmare(1647), leveling(), nightmare(9135)],
  },
  {
    level: 38,
    title: 'Respec timing option',
    text: 'Maxroll puts the respec at level 38 at the start of Act 4 Nightmare, while the Hardcore run waited until about level 57 after farming. Waiting is the safer option if you want more levels and gear before switching.',
    sources: [leveling(), nightmare(6858), guide(226), startGuide(125)],
  },
  {
    level: 38,
    title: 'Rhyme or Ancient\'s Pledge',
    text: 'Ancient\'s Pledge is the default Hardcore shield because resistances are easier to keep. Rhyme is optional for Cannot Be Frozen and block if you can cover resistances elsewhere, and thawing potions handle being frozen.',
    sources: [nightmare(5303), hell(92), guide(726), endgame()],
  },
  {
    level: 38,
    title: 'Lower Resist wand use',
    text: 'A Wand of Lower Resistance breaks some lightning immunes and adds boss damage; Maxroll shops it between level 30 and 35 and uses it on Act bosses from level 36. Repair its charges with one chipped gem and one Ort rune in the cube.',
    sources: [leveling(), nightmare(6434), hell(5301)],
  },
  {
    level: 40,
    title: 'Holy Freeze mercenary in Nightmare',
    text: 'Hire an Act 2 Desert Mercenary with Holy Freeze in Nightmare Act 2 for crowd control and safety. Give him Insight, Bulwark and spare armor, or a Kelpie Snare for boss slow.',
    sources: [nightmare(4160), nightmare(3758), nightmare(7622)],
  },
  {
    level: 50,
    title: 'Cap resistances before Hell',
    text: 'Have cold, fire and lightning resistance capped at 75% when you enter Hell, and check the character screen after entering the difficulty. Nightmare Flayer Jungle and Nightmare Cows are the charm farms Maxroll Hardcore names for resistances.',
    sources: [leveling(), nightmare(5868), hell(2)],
  },
  {
    level: 65,
    title: 'Enter Hell at 65 or higher',
    text: 'The Hardcore run finished Nightmare at level 65 and entered Hell with Spirit, Lore, Ancient\'s Pledge, Stealth and resistance gear. Maxroll Hardcore also targets 65 or higher for Hell.',
    sources: [nightmare(8953), hell(2), leveling()],
  },
]

export const MID_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
