import type { BuildMilestones, LevelNote, QuestReminder } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = () => src(SOURCE.mrLeveling)
const endgame = () => src(SOURCE.mrSummon)
const guide = (minutes: number, seconds: number) => src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number) => src(SOURCE.mlNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.mlNightmare, ts(minutes, seconds))
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'early-den-of-evil',
    level: 5,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: 'Clear the Den of Evil in Act 1 Normal first for the skill point and the free Akara respec.',
    derived: true,
    sources: [leveling(), normal(5, 17)],
  },
  {
    id: 'early-radament',
    level: 20,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 Normal before pushing Act 2 for the skill point.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points, put into Vitality.',
    action: "Talk to Alkor for the quest, find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar, and return it to Alkor for 5 stat points; put them into Vitality.",
    derived: true,
    sources: [src(SOURCE.purediabloLam), normal(78, 36), leveling()],
  },
  {
    id: 'early-akara-respec',
    level: 26,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'Use Akara\'s free respec in Normal before Mephisto to switch from Poison Creeper into the summon tree.',
    derived: true,
    sources: [normal(85, 32), normal(126, 55), endgame()],
  },
  {
    id: 'early-izual',
    level: 28,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual in the Plains of Despair in Act 4 Normal for two skill points before Diablo.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-charsi-imbue',
    level: 20,
    name: 'Charsi imbue',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Keep 3 white pelts in the stash and imbue a white druid pelt at Charsi for a shot at +1 Druid skills.',
    derived: true,
    sources: [leveling()],
  },
  {
    id: 'early-larzuk',
    level: 30,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a white Crystal Sword or Broad Sword base from normal Cows or Act 5 drops for a 4-socket Spirit base.',
    derived: true,
    sources: [leveling(), normal(118, 26), nightmare(98, 21)],
  },
  {
    id: 'early-anya',
    level: 30,
    name: 'Anya (Act 5)',
    act: 5,
    reward: 'Rare class item with a chance at +1 skills, or +10 all resistances.',
    action: 'Wait to take Anya\'s reward until level 30 for a chance at +1 Druid skills on the rare pelt, or take the +10 all resistances.',
    derived: true,
    sources: [leveling(), src(SOURCE.purediabloAnya), nightmare(208, 57)],
  },
]

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Druid start and base stats',
    text: 'Druid starts with 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy and has no free class skill at level 1, so the first skill point lands at level 2.',
    sources: [d2data(), leveling()],
  },
  {
    level: 6,
    title: 'Raven before Spirit Wolf',
    text: 'Summon Spirit Wolf needs Raven 1, so take Raven first even though Spirit Wolf is the pet you want.',
    sources: [d2data(), normal(24, 49)],
  },
  {
    level: 6,
    title: 'Re-summon after spending points',
    text: 'A living pet keeps its old stats, so re-summon it after you put a point in its skill or wear new +skills gear.',
    sources: [normal(5, 35)],
  },
  {
    level: 18,
    title: 'Dire Wolf eats corpses',
    text: 'Dire Wolves double their damage after consuming a corpse, which makes three wolves competitive with the bear.',
    sources: [guide(16, 33), guide(18, 12)],
  },
  {
    level: 24,
    title: 'Teleport staff comes online',
    text: 'Red-background staves require character level 24, so buy the Battle Staff of Teleportation at 20-23 and equip it at 24.',
    sources: [leveling(), normal(73, 51)],
  },
  {
    level: 25,
    title: '+skills is worth double',
    text: 'Summoning tree synergies count soft points from gear, so +All Skills and +Summoning Skills raise both the pet and every synergy.',
    sources: [guide(3, 47), nightmare(86, 44)],
  },
  {
    level: 26,
    title: 'Strength 48',
    text: '48 Strength wears a Broad Sword, the cheapest 4-socket Spirit sword base; 47 also covers a Kite Shield.',
    sources: [normal(85, 56), normal(103, 4), d2data()],
  },
  {
    level: 26,
    title: 'Respec at 26',
    text: 'Take Akara\'s free respec in Normal before Mephisto once Poison Creeper starts to fade; the skill plan shows the 27-point summon tree it moves into.',
    sources: [normal(85, 32), normal(126, 55), d2data()],
  },
  {
    level: 30,
    title: 'Grizzly unlocked',
    text: 'Summon Grizzly is a one-point tank at level 30; cast it on top of dangerous monsters to pull aggro.',
    sources: [d2data(), endgame()],
  },
  {
    level: 30,
    title: 'Anya at 30',
    text: 'Wait to take Anya\'s reward until level 30 for a chance at +1 skills on the rare pelt, or take the +10 all resistances.',
    sources: [leveling(), src(SOURCE.purediabloAnya), nightmare(208, 57)],
  },
  {
    level: 33,
    title: 'No Carrion Vine on the Starter variant',
    text: 'Standard runs 1 point plus the Poison Creeper prerequisite; the Starter variant skips both and spends the 2 points elsewhere.',
    sources: [endgame(), d2data()],
  },
]

export const QUEST_MILESTONES: BuildMilestones = {
  gear: [],
  shops: [],
  farms: [],
  quests,
  notes,
}
