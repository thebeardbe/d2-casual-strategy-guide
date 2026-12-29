import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollSentry)
const guide = (at: number) => src(SOURCE.trapGuide, at)
const startGuide = (at: number) => src(SOURCE.assassinLeveling, at)
const normal = (at: number) => src(SOURCE.rotwNormal, at)
const nightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const hell = (at: number) => src(SOURCE.rotwHell, at)

const gear: GearMilestone[] = [
  {
    level: 17,
    slot: 'body',
    item: 'Stealth',
    base: '2-socket body armor',
    runewordId: 'stealth',
    runes: 'Tal + Eth',
    ...baseRequirement('2-socket body armor'),
    note: 'Tal + Eth in a 2-socket body armor for Faster Run/Walk, Faster Cast Rate and Faster Hit Recovery.',
    sources: [leveling(), normal(1212), guide(666)],
  },
  {
    level: 19,
    slot: 'weapon',
    item: 'Leaf',
    base: 'Short Staff',
    runewordId: 'leaf',
    runes: 'Tir + Ral',
    ...baseRequirement('Short Staff'),
    note: 'Tir + Ral in a 2-socket Short Staff for +3 fire skills and fire damage while you level with Fire Blast and Wake of Fire.',
    sources: [leveling(), normal(2613), normal(3326), guide(620)],
  },
  {
    level: 24,
    slot: 'weapon-swap',
    item: 'Staff of Teleportation',
    base: 'staff with Teleport charges',
    ...baseRequirement('staff with Teleport charges'),
    action: 'Equip the teleport staff you shopped from Ormus at level 24 to escape danger and skip walls.',
    note: 'Shop Ormus between level 20 and 23 for a red-backed staff with Teleport charges; repair charges with an Ort rune and chipped gem.',
    sources: [leveling(), normal(4675), startGuide(490), hell(6914)],
  },
  {
    level: 26,
    slot: 'weapon',
    item: 'Spirit',
    base: '4-socket Crystal Sword',
    runewordId: 'spirit',
    runes: 'Tal + Thul + Ort + Amn',
    sockets: 4,
    ...baseRequirement('4-socket Crystal Sword'),
    action: 'Use the Normal Larzuk socket reward from Act 5 Quest 1 on a white Crystal Sword from the Cow Level, then make Spirit.',
    note: 'Broad Sword needs 48 Strength and Long Sword 55 Strength and 39 Dexterity but is faster for trap laying; Crystal at 43 Strength is the cheapest Hardcore pick.',
    sources: [leveling(), normal(7044), nightmare(564), nightmare(2265), nightmare(1693), guide(587)],
  },
  {
    level: 26,
    slot: 'offhand',
    item: "Ancient's Pledge",
    base: '3-socket Kite Shield',
    runewordId: 'ancients-pledge',
    runes: 'Ral + Ort + Tal',
    ...baseRequirement('3-socket Kite Shield'),
    note: 'Ral + Ort + Tal in a 3-socket Kite Shield for 43 to 48 all resistances; Kite Shield has no movement penalty while Large Shield has 5%.',
    sources: [leveling(), normal(7044), nightmare(2785), nightmare(3627), guide(752)],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'early-charsi-akara-bases',
    fromLevel: 2,
    toLevel: 19,
    npc: 'Charsi and Akara',
    location: 'Act 1 Normal',
    difficulty: 'normal',
    what: 'White 2-socket body armor and 2-socket helms, a 2-socket Short Staff from Akara, tomes and potions. The base items must be non-magic.',
    note: 'Check Charsi at the start of each Countess run. Buy a Short Staff, not a Long Staff, for Leaf.',
    derived: true,
    sources: [leveling(), normal(1212), normal(3326)],
  },
  {
    id: 'early-ormus-teleport-staff',
    fromLevel: 20,
    toLevel: 23,
    npc: 'Ormus',
    location: 'Act 3 Normal, Kurast Docks',
    difficulty: 'normal',
    what: 'Red-backed staves, which require level 24 and can roll Teleport charges. Check for Teleport charges, not +to Teleport.',
    note: 'Maxroll body text names a Battle Staff and its summary a Gnarled Staff; any cheap staff with Teleport charges works. Reset stock with a waypoint and portal.',
    sources: [leveling(), normal(4675), startGuide(490), normal(83)],
  },
  {
    id: 'early-farah-shield-belt',
    fromLevel: 22,
    toLevel: 26,
    npc: 'Farah',
    location: 'Act 2 Normal',
    difficulty: 'normal',
    what: 'A non-magic 3-socket Kite Shield or Large Shield for Ancient\'s Pledge, and a belt upgrade.',
    note: 'Kite Shield is preferred because Large Shield has a 5% movement penalty.',
    derived: true,
    sources: [leveling(), nightmare(2785)],
  },
  {
    id: 'early-lower-resist-wand',
    fromLevel: 30,
    toLevel: 35,
    npc: 'Akara or Drognan',
    location: 'Act 1 or Act 2 Nightmare',
    difficulty: 'nightmare',
    what: 'A Wand of Lower Resistance with charges, on red-background wands. Do not buy a +to Lower Resist wand.',
    note: 'Maxroll shops between level 30 and 35; the Hardcore run delayed this to Act 4 Nightmare with Drognan and still cleared.',
    sources: [leveling(), nightmare(6434), startGuide(490)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'early-normal-countess',
    fromLevel: 8,
    toLevel: 19,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'normal',
    act: 1,
    target: 'Tal, Eth, Tir, Ral and Nef runes for Stealth, Leaf and a gemmed helm.',
    why: 'She is the best early rune source and is not fire immune, so poison and fire work well.',
    players: 'players 1 for the kill',
    derived: true,
    sources: [leveling(), normal(1140), normal(1212)],
  },
  {
    id: 'early-normal-cows',
    fromLevel: 24,
    toLevel: 26,
    name: 'The Secret Cow Level',
    difficulty: 'normal',
    act: 1,
    target: 'A white Crystal Sword or Broad Sword for Spirit and experience to level 25 or 26.',
    why: 'Open it after Baal and use a sword base from here for Larzuk; skip to Nightmare if you already have one.',
    derived: true,
    sources: [leveling(), nightmare(564), guide(394)],
  },
  {
    id: 'early-normal-eldritch',
    fromLevel: 26,
    toLevel: 35,
    name: 'Eldritch the Rectifier (optional)',
    difficulty: 'normal',
    act: 5,
    target: 'Experience before Nightmare.',
    why: 'The Hardcore run reached about level 35 in 10 to 20 minutes on players 8; Maxroll Hardcore suggests 38 to 40 for Nightmare.',
    players: 'players 8',
    derived: true,
    note: 'Optional farm if you want a safer Nightmare start.',
    sources: [normal(6953), normal(7610), leveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 5,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: 'Clear the Den of Evil in Act 1 for the skill point and the free Akara respec.',
    derived: true,
    sources: [leveling(), normal(147), guide(203)],
  },
  {
    id: 'early-radament',
    level: 14,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 for the skill point; Maxroll counts this reward once.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-izual',
    level: 25,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual in the Plains of Despair in Act 4 Normal for two skill points before the level 38 respec.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-larzuk-socket',
    level: 26,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white Crystal or Broad Sword from the Cow Level for a 4-socket Spirit base.',
    derived: true,
    sources: [leveling(), nightmare(1693)],
  },
  {
    id: 'early-anya',
    level: 31,
    name: 'Anya (Act 5)',
    act: 5,
    reward: '+10% to all resistances and a personalisation.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances before Nightmare.',
    derived: true,
    sources: [leveling(), hell(4842)],
  },
]

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Create the Assassin on Hardcore',
    text: 'Traps are ranged and Mind Blast plus Cloak of Shadows are strong safety tools, which makes the Trap Assassin a top Hardcore pick. Start on Normal with base stats 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy.',
    sources: [normal(2), normal(147), endgame()],
  },
  {
    level: 6,
    title: 'Burst of Speed stays up',
    text: 'Burst of Speed speeds up running and trap laying, so recast it whenever it drops. It cannot be active at the same time as Fade.',
    sources: [leveling(), normal(525), startGuide(67)],
  },
  {
    level: 12,
    title: 'Five traps and no next-hit delay',
    text: 'You can keep five traps out at once, and D2R no longer makes the next-hit delay stop you casting all five. Lay all five traps on the same spot for focused fire.',
    sources: [normal(1526), endgame()],
  },
  {
    level: 19,
    title: 'Leaf in a Short Staff',
    text: 'Leaf can come online as soon as you have the Horadric Cube and a 2-socket Short Staff from Akara. Short Staff is preferred over Long Staff because it lays traps faster.',
    sources: [normal(2613), normal(3326), leveling()],
  },
  {
    level: 20,
    title: 'Ormus teleport staff window',
    text: 'Shop Ormus between level 20 and 23 for a red-backed staff with Teleport charges and equip it at level 24. Teleport charges are expensive to repair, so save them for danger.',
    sources: [leveling(), normal(4675)],
  },
  {
    level: 22,
    title: 'Mana is tight',
    text: 'Trap kills do not trigger mana per kill, so the Assassin is mana intensive and wants mana potions and a 3-row belt. Check vendors for a big life belt once you have 25 Strength.',
    sources: [normal(2267), normal(2692), guide(802), startGuide(333)],
  },
  {
    level: 25,
    title: 'Act 2 mercenary in Act 4 Normal',
    text: 'Hire an Act 2 mercenary after entering Act 4 Normal and give him a Pike from Halbu. He handles the Grandvizier of Chaos and Colenzo wave 1 and is worth keeping.',
    sources: [leveling(), normal(6736)],
  },
  {
    level: 26,
    title: 'Spirit base tradeoff and Hardcore safety',
    text: 'Long Sword is the fastest Spirit base for trap laying but 55 Strength and 39 Dexterity cost about 20 stat points, so Hardcore takes Crystal or Broad Sword. Switching to Ancient\'s Pledge plus Spirit as soon as the runes exist trades a little damage for resistances and mana.',
    sources: [nightmare(2265), normal(7044), nightmare(3713), nightmare(1693)],
  },
  {
    level: 31,
    title: 'Normal done and Nightmare entry level',
    text: 'The Hardcore run finished Normal around level 31 to 32 and farmed Nightmare Act 1 to 43 to 45. Maxroll Hardcore suggests 38 to 40 before Nightmare, so use Eldritch or Nightmare Act 1 to close the gap.',
    sources: [nightmare(389), nightmare(544), nightmare(1854), leveling()],
  },
]


export const EARLY_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
