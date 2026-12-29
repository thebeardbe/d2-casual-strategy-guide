import type { BuildMilestones, QuestReminder } from '../types'
import { SOURCE, src } from './sources'

const leveling = () => src(SOURCE.maxrollLeveling)
const maxroll = () => src(SOURCE.maxrollLightning)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'den-of-evil',
    level: 3,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point.',
    action: 'Clear the Den of Evil on players 1 for the skill point; in Hell a lightning sorceress can clear it because it has cold and fire immunes but not lightning immunes.',
    derived: true,
    sources: [leveling(), hell(302)],
  },
  {
    id: 'radament',
    level: 18,
    name: "Radament's Lair",
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament for the extra point when you can spend it on Nova and Teleport.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'izual',
    level: 25,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Kill Izual before Diablo in every difficulty for two skill points; on the leveling page the points go into Static Field.',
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
    sources: [nightmare(3918), d2data()],
  },
  {
    id: 'ancients-pledge-runes',
    level: 21,
    name: 'Rescue on Mount Arreat (Act 5 Quest 2)',
    act: 5,
    reward: 'Ral, Ort and Tal runes.',
    action: "Put the Ral, Ort and Tal runes from Act 5 quest 2 into a 3-socket Large Shield (34 Strength) or Kite Shield (47 Strength) for Ancient's Pledge.",
    derived: true,
    sources: [leveling(), normal(6007), normal(6906)],
  },
  {
    id: 'larzuk-socket',
    level: 25,
    name: 'Siege on Harrogath (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white Crystal Sword, Broad Sword or Long Sword for Spirit; an Act 5 Normal sword gets 4 sockets, while a Crystal Sword past Black Marsh in Nightmare can get 6, so prefer Broad or Long Sword there.',
    derived: true,
    sources: [leveling(), normal(5739), normal(6843), d2data()],
  },
  {
    id: 'anya-res',
    level: 25,
    name: 'Prison of Ice (Anya)',
    act: 5,
    reward: '+10% to all resistances.',
    action: 'Run the Frozen River and talk to Malah for the +10% all resistance scroll before Nightmare.',
    derived: true,
    sources: [normal(6221), normal(6229)],
  },
  {
    id: 'charsi-imbue',
    level: 40,
    name: 'Tools of the Trade (Charsi imbue)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Save the imbue for a belt, boots or a circlet when you have nothing better; MrLlama imbues a Demonhide Sash in Nightmare.',
    derived: true,
    sources: [nightmare(3590)],
  },
  {
    id: 'nihlathak-skip',
    level: 29,
    name: "Nihlathak's personalization",
    act: 5,
    reward: 'Item personalization.',
    action: 'Skip it, it does not help the character.',
    derived: true,
    sources: [normal(6250), normal(6268)],
  },
  {
    id: 'akara-respec-normal',
    level: 26,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec, one of three.',
    action: "Respec into the Lightning tree before Nightmare: Telekinesis 1, Teleport 1, Static Field 1, Frozen Armor 1, Warmth 1, Nova 1, Charged Bolt 3 and Lightning 20.",
    derived: true,
    sources: [leveling(), maxroll(), d2data()],
  },
  {
    id: 'nm-hell-skill-quests',
    level: 36,
    name: 'Nightmare and Hell skill quests',
    act: 1,
    reward: '8 skill points, 4 per difficulty.',
    action: 'Complete all Nightmare skill quests and all Hell skill quests; the lightning build can do the Hell Den of Evil. Save the 8 points for the Endgame page.',
    derived: true,
    sources: [leveling(), nightmare(4329), hell(302), hell(2994)],
  },
  {
    id: 'nightmare-hellforge',
    level: 55,
    name: 'Hellforge',
    act: 4,
    reward: 'A rune, up to Um in Nightmare and Gul in Hell.',
    action: 'Nightmare Forge caps at Um, which makes Crescent Moon; a Hell Fal opens Obedience.',
    derived: true,
    sources: [nightmare(4419), nightmare(4482), hell(3133), hell(3139)],
  },
]

export const QUEST_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes: [] }
