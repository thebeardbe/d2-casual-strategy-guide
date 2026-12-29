import type { BuildMilestones, QuestReminder } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollBlizzard)
const guide = (minutes: number, seconds: number) => src(SOURCE.blizzardGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number) => src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number) => src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'den-of-evil',
    level: 3,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point.',
    action: 'Clear the Den of Evil on players 1 for the skill point; in Hell skip it until Meteor is level 10 or higher.',
    derived: true,
    sources: [leveling(), normal(6, 12)],
  },
  {
    id: 'radament',
    level: 18,
    name: "Radament's Lair",
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament for the extra point when you can spend it on Nova and Teleport.',
    derived: true,
    sources: [leveling(), normal(50, 53)],
  },
  {
    id: 'izual',
    level: 25,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Kill Izual before Diablo in every difficulty for two skill points.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points, put into Vitality.',
    action: "Talk to Alkor for the quest, find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar, and return it to Alkor for 5 stat points; put them into Vitality.",
    derived: true,
    sources: [d2data()],
  },
  {
    id: 'ancients-pledge-runes',
    level: 21,
    name: 'Rescue on Mount Arreat (Act 5 Quest 2)',
    act: 5,
    reward: 'Ral, Ort and Tal runes.',
    action: "Put the Ral, Ort and Tal runes from Act 5 quest 2 into a 3-socket shield for Ancient's Pledge.",
    derived: true,
    sources: [leveling(), guide(12, 41)],
  },
  {
    id: 'larzuk-socket',
    level: 25,
    name: 'Siege on Harrogath (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white Crystal Sword, Broad Sword or Long Sword for Spirit; save it for Spirit rather than the mercenary polearm.',
    derived: true,
    sources: [leveling(), normal(116, 2), rotwNormal(118, 39)],
  },
  {
    id: 'anya-res',
    level: 25,
    name: 'Prison of Ice (Anya)',
    act: 5,
    reward: '+10% to all resistances.',
    action: 'Rescue Anya in the Frozen River and talk to Malah for the +10% all resistance scroll before Nightmare.',
    derived: true,
    sources: [normal(99, 45), normal(101, 12)],
  },
  {
    id: 'charsi-imbue',
    level: 18,
    name: 'Tools of the Trade (Charsi imbue)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Imbue boots, a circlet or a tiara, or save the imbue for boots or a belt when you have nothing better.',
    derived: true,
    sources: [normal(125, 22), nightmare(106, 24), rotwHell(49, 29)],
  },
  {
    id: 'akara-respec-normal',
    level: 26,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec, one per difficulty.',
    action: "Respec into Blizzard before Nightmare: Ice Bolt 1, Ice Blast 7, Glacial Spike 9, Frost Nova 1, Frozen Armor 1, Blizzard 3, Static Field 5, Telekinesis 1 and Teleport 1.",
    sources: [leveling()],
  },
  {
    id: 'nm-hell-skill-quests',
    level: 36,
    name: 'Nightmare and Hell skill quests',
    act: 1,
    reward: '8 skill points, 4 per difficulty.',
    action: 'Complete all Nightmare skill quests and in Hell do Radament and Izual; skip the Hell Den of Evil until Meteor is level 10 or higher. Save the 8 points for the Endgame page.',
    sources: [leveling()],
  },
  {
    id: 'hellforge',
    level: 64,
    name: 'Hellforge',
    act: 4,
    reward: 'A Hell rune, an Um in the 2025 Hell run.',
    action: 'Put an Um rune in a 3-socket helm for all resistances or build Crescent Moon for the mercenary.',
    derived: true,
    sources: [hell(38, 22), hell(39, 28)],
  },
  {
    id: 'akara-respec-endgame',
    level: 75,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec, second of three.',
    action: 'Respec at 75 into the pure cold endgame list once you have the 8 Nightmare and Hell quest points.',
    sources: [maxroll(), leveling()],
  },
]

export const QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes: [] }
