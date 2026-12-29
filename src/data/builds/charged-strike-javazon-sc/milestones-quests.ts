import type { BuildMilestones, FarmStop, QuestReminder } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.javazonGuide, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const ubersPrep1 = (at: number) => src(SOURCE.ubersPrep1, at)
const javazon2025Normal = (at: number) => src(SOURCE.javazon2025Normal, at)
const d2data = () => src(SOURCE.d2data)

const farms: FarmStop[] = [
  {
    id: 'early-normal-countess',
    fromLevel: 8,
    toLevel: 19,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'normal',
    act: 1,
    target: 'Tal, Eth, Ral and Tir runes, plus tower boss packs.',
    why: 'Stealth and early runeword runes come from here, and the tower holds up to about level 17 before experience falls off.',
    players: 'players 1 for the Countess kill, players 8 for experience',
    derived: true,
    sources: [normal(778), normal(1539), normal(6033), leveling()],
  },
  {
    id: 'early-normal-cows',
    fromLevel: 25,
    toLevel: 38,
    name: 'The Secret Cow Level and Cow King',
    difficulty: 'normal',
    act: 5,
    target: 'Levels to 25 and 38, plus Death\'s Hand and Death\'s Guard.',
    why: 'Fast Normal experience, and the Cow King has the best chances at the Death\'s pieces; he can be killed more than once.',
    players: 'players 8',
    derived: true,
    sources: [normal(10158), normal(11495), normal(10172), leveling()],
  },
  {
    id: 'early-normal-eldritch',
    fromLevel: 25,
    toLevel: 40,
    name: 'Eldritch the Rectifier',
    difficulty: 'normal',
    act: 5,
    target: 'Experience, gearing and gold.',
    why: 'He sits next to the waypoint, so resets are fast and he can be farmed to level 40.',
    derived: true,
    sources: [leveling()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 5,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: 'Clear the Den of Evil in Act 1 Normal for the skill point and the free Akara respec.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-radament',
    level: 14,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 Normal for the skill point.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-charsi-imbue',
    level: 19,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Use the Normal Charsi imbue on a plain white Amazon javelin for +Javelin and Spear skills or plain white boots for faster run/walk, not gloves.',
    derived: true,
    sources: [hell(75), hell(113), hell(2580), guide(952), d2data()],
  },
  {
    id: 'early-izual',
    level: 20,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual in the Plains of Despair in Act 4 Normal for two skill points before the level 38 respec.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points.',
    action: "Talk to Alkor for the quest, find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar, and return it to Alkor for 5 stat points; put them into Vitality.",
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
    sources: [javazon2025Normal(6618), leveling()],
  },
  {
    id: 'early-larzuk-socket',
    level: 27,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white 3-socket Monarch for the fourth socket and Spirit, or save it for a Shako.',
    derived: true,
    sources: [ubersPrep1(812), normal(8883), d2data()],
  },
  {
    id: 'early-anya',
    level: 30,
    name: 'Anya (Act 5)',
    act: 5,
    reward: '+10% to all resistances and a personalisation.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances before Nightmare.',
    derived: true,
    note: 'The personalisation reward for an Amazon is a bow.',
    sources: [leveling(), hell(777)],
  },
  {
    id: 'mid-akara-respec',
    level: 38,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "Use Akara's free respec at level 38 to switch from Exploding Arrow to Charged Strike and Lightning Strike.",
    sources: [leveling(), nightmare(1056), normal(13420), d2data()],
  },
]

export const QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms, quests, notes: [] }
