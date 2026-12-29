import type { BuildMilestones, QuestReminder } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.leveling)
const maxroll = () => src(SOURCE.meteorb)
const guide = (minutes: number, seconds: number) => src(SOURCE.mrllamaGuide, ts(minutes, seconds))
const fire = (minutes: number, seconds: number) => src(SOURCE.fireGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'den-of-evil',
    level: 3,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point.',
    action: 'Clear it early, put the point on Fire Bolt and sell the drops for the first shopping trip.',
    sources: [fire(1, 49), normal(3, 39)],
  },
  {
    id: 'radament',
    level: 17,
    name: "Radament's Lair",
    act: 2,
    reward: '+1 skill point.',
    action: 'Take Telekinesis with it so the level 18 point buys Teleport; a missed Telekinesis costs a respec.',
    sources: [fire(2, 5), normal(93, 57)],
  },
  {
    id: 'izual',
    level: 24,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Kill him before Diablo in every difficulty; the Normal points go on Fire Ball.',
    sources: [guide(2, 56), leveling()],
  },
  {
    id: 'lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 attribute points.',
    action: "Talk to Alkor, find Lam Esen's Tome in the Ruined Temple and return it for 5 stat points; put them into Vitality.",
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward); the level 25 placement matches the stat plan.",
    sources: [d2data()],
  },
  {
    id: 'larzuk-socket',
    level: 26,
    name: 'Siege on Harrogath (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Socket a white Crystal Sword or Broad Sword for Spirit; the Nightmare run had spent its socket quest on its Spirit sword.',
    sources: [leveling(), nightmare(48, 32)],
  },
  {
    id: 'ancients-pledge-runes',
    level: 25,
    name: 'Rescue on Mount Arreat (Act 5 Quest 2)',
    act: 5,
    reward: 'Ral, Ort and Tal runes.',
    action: "Put them in a 3-socket shield for Ancient's Pledge, MrLlama's best early shield.",
    sources: [guide(9, 38), fire(9, 53)],
  },
  {
    id: 'anya-res',
    level: 28,
    name: 'Prison of Ice (Anya)',
    act: 5,
    reward: '+10% to all resistances.',
    action: 'Run the Frozen River and talk to Malah for the +10% all resistance scroll before Nightmare.',
    derived: true,
    note: 'The quest is confirmed in the Nightmare and Hell playthroughs; the exact resistance value is a game quest reward.',
    sources: [nightmare(80, 57), nightmare(81, 45), hell(65, 30)],
  },
  {
    id: 'charsi-imbue',
    level: 28,
    name: 'Tools of the Trade (Charsi imbue)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Imbue a circlet or tiara for a 20% FCR helm, or boots.',
    sources: [nightmare(73, 19), nightmare(87, 4), hell(4, 35)],
  },
  {
    id: 'akara-respec-level-30',
    level: 30,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec, one of three.',
    action: "Respec into Frozen Orb: Warmth 1, Static Field 1, Telekinesis 1, Teleport 1, Frozen Armor 1, Cold Mastery 1, Ice Bolt 3, Ice Blast 1, Glacial Spike 1, Blizzard 1, Frost Nova 1 and Frozen Orb 20.",
    derived: true,
    note: 'The exact 33 point split is derived from the Maxroll skill order and the game prerequisite chains.',
    sources: [maxroll(), guide(3, 15), d2data()],
  },
  {
    id: 'hellforge',
    level: 63,
    name: 'Hellforge',
    act: 4,
    reward: 'A Hell rune.',
    action: 'Do it on the way through Act 4; the Hell rune is the reward.',
    derived: true,
    sources: [nightmare(70, 14)],
  },
  {
    id: 'nm-hell-skill-quests',
    level: 36,
    name: 'Nightmare and Hell skill quests',
    act: 1,
    reward: '8 skill points, 4 per difficulty.',
    action: 'Complete all Nightmare skill quests, and in Hell do Radament and Izual; skip the Hell Den of Evil until Meteor is level 10 or higher. Save the 8 points for the Endgame page.',
    sources: [leveling()],
  },
]

export const QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes: [] }
