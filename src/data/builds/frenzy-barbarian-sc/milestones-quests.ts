import type { BuildMilestones, QuestReminder } from '../types'
import { SOURCE, lamEsenSource, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const guide = (at: number) => src(SOURCE.barbGuide, at)
const scNormal = (at: number) => src(SOURCE.scNormal, at)
const scNightmare = (at: number) => src(SOURCE.scNightmare, at)
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 5,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: 'Clear the Den of Evil in Act 1 Normal and put the skill point into Mace Mastery.',
    derived: true,
    sources: [scNormal(101), guide(119), d2data()],
  },
  {
    id: 'early-radament',
    level: 17,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 Normal and put the skill point into Mace Mastery.',
    derived: true,
    sources: [scNormal(3080), guide(119), d2data()],
  },
  {
    id: 'early-charsi-imbue',
    level: 20,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Save the Normal Charsi imbue for a white weapon or boots you plan to keep; the playthrough skipped it.',
    derived: true,
    note: 'No specific imbue target is named for this build, so treat it as optional.',
    sources: [scNormal(9295), leveling()],
  },
  {
    id: 'early-izual',
    level: 23,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual on the Plains of Despair in Act 4 Normal and put the two points into Mace Mastery and Increased Stamina.',
    derived: true,
    sources: [scNormal(5460), d2data()],
  },
  {
    id: 'early-akara-respec',
    level: 24,
    name: 'Akara respec',
    act: 1,
    reward: 'One free respec per difficulty.',
    action: 'Use the Normal Akara respec at level 24 to switch into Frenzy and the one-point warcries.',
    derived: true,
    sources: [scNormal(6587), scNormal(6781), scNormal(6792), d2data()],
  },
  {
    id: 'early-lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points.',
    action: "Find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar and return it to Alkor; put the 5 points into Vitality.",
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
    sources: [lamEsenSource()],
  },
  {
    id: 'early-larzuk-socket',
    level: 30,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal Larzuk reward on a white War Scepter, Knout or Divine Scepter for Honour.',
    derived: true,
    note: 'The playthrough used the Normal and Nightmare socket quests on Honour bases.',
    sources: [scNightmare(15340), scNightmare(20496), d2data()],
  },
  {
    id: 'early-anya',
    level: 30,
    name: 'Anya (Act 5 Quest 3)',
    act: 5,
    reward: '+10% to all resistances and a rare Barbarian item.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances before Nightmare.',
    derived: true,
    note: "Anya's rescue reward is +10% to all resistances.",
    sources: [scNormal(6220), d2data()],
  },
]

export const QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes: [] }
