import type { BuildMilestones, QuestReminder } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const normal = (at: number) => src(SOURCE.scNormal, at)
const nightmare1 = (at: number) => src(SOURCE.scNightmare1, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const d2data = () => src(SOURCE.d2data)

const lamEsenSource = () =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 4,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara free respec.',
    action: 'Clear the Den of Evil in Act 1 Normal and put the skill point into Mace Mastery.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    id: 'early-radament',
    level: 15,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 Normal and put the skill point into Howl.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    id: 'early-charsi-imbue',
    level: 19,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Use the Normal Charsi imbue on a plain white weapon or boots you will keep.',
    derived: true,
    note: 'MrLlamaSC saved the imbue for a weapon to use with Whirlwind later; no specific base is named.',
    sources: [rotwNormal(3031), d2data()],
  },
  {
    id: 'early-izual',
    level: 24,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual on the Plains of Despair in Act 4 Normal and bank the two points for Frenzy and Battle Orders at 24 and 25.',
    derived: true,
    sources: [leveling(), d2data()],
  },
  {
    id: 'early-lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points.',
    action: "Talk to Alkor for the quest, find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar and return it to Alkor; put the 5 points into Vitality.",
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
    sources: [lamEsenSource()],
  },
  {
    id: 'early-larzuk-socket',
    level: 27,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white 4-socket polearm base such as a Bill or save it for a valuable unique.',
    derived: true,
    sources: [nightmare1(2896), nightmare1(3352), normal(17102), d2data()],
  },
  {
    id: 'early-anya',
    level: 30,
    name: 'Anya (Act 5)',
    act: 5,
    reward: '+10% to all resistances and a rare Barbarian item.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances before Nightmare.',
    derived: true,
    sources: [normal(9312)],
  },
]

export const EARLY_QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes: [] }
