import type { BuildMilestones, LevelNote, QuestReminder } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number) => src(SOURCE.guide, at)
const frostmaiden = (at: number) => src(SOURCE.frostmaiden, at)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const hcNormal = (at: number) => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number) => src(SOURCE.hcNightmare, at)
const hcHell = (at: number) => src(SOURCE.hcHell, at)
const maxFreezing = () => src(SOURCE.maxFreezing)
const maxExploding = () => src(SOURCE.maxExploding)
const maxLeveling = () => src(SOURCE.maxLeveling)
const d2data = () => src(SOURCE.d2data)

const quests: QuestReminder[] = [
  {
    id: 'quest-den-of-evil',
    level: 5,
    name: 'Den of Evil',
    act: 1,
    reward: '+1 skill point and unlocks Akara\'s free respec.',
    action: 'Clear the Den of Evil in Act 1 Normal for the skill point and the free Akara respec.',
    derived: true,
    note: 'The point goes into Fire Arrow on the level plan.',
    sources: [maxLeveling(), d2data()],
  },
  {
    id: 'quest-charsi-imbue',
    level: 19,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Imbue gloves, a helm or boots with Charsi in Act 1 Normal.',
    derived: true,
    note: 'The 2026 Hell run calls gloves interesting while the 2022 Nightmare run suggests a helm or boots and saving the quest for high level is optional.',
    sources: [hcHell(5794), nightmare(2632), d2data()],
  },
  {
    id: 'quest-radament',
    level: 20,
    name: 'Radament',
    act: 2,
    reward: '+1 skill point.',
    action: 'Kill Radament in the Sewers in Act 2 Normal for the skill point.',
    derived: true,
    note: 'The point goes into Exploding Arrow on the level plan.',
    sources: [maxLeveling(), d2data()],
  },
  {
    id: 'quest-lam-esen',
    level: 25,
    name: "Lam Esen's Tome",
    act: 3,
    reward: '+5 stat points.',
    action: "Talk to Alkor for the quest, find Lam Esen's Tome in the Ruined Temple in Kurast Bazaar, and return it to Alkor; put the 5 points into Vitality.",
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
    sources: [hcNormal(5938), d2data()],
  },
  {
    id: 'quest-larzuk-socket',
    level: 27,
    name: 'Larzuk socket reward (Act 5 Quest 1)',
    act: 5,
    reward: 'Adds sockets to one white item, one reward per difficulty.',
    action: 'Use the Normal socket reward on a 3-socket Breast Plate for Peace or save it for a 5-socket bow base.',
    derived: true,
    note: 'Ral plus amethyst plus a white weapon rolls random sockets, and Larzuk guarantees the maximum; a plain 3-socket helm can also be shopped.',
    sources: [hcNightmare(3479), hcHell(16080), hcHell(16273), d2data()],
  },
  {
    id: 'quest-izual',
    level: 30,
    name: 'Izual',
    act: 4,
    reward: '+2 skill points.',
    action: 'Free Izual in the Plains of Despair in Act 4 Normal for two skill points.',
    derived: true,
    note: 'Both points go into Exploding Arrow before the level 49 respec.',
    sources: [maxLeveling(), d2data()],
  },
  {
    id: 'quest-anya',
    level: 30,
    name: 'Anya (Act 5)',
    act: 5,
    reward: '+10% to all resistances and a personalisation.',
    action: 'Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances.',
    derived: true,
    note: 'Easy to forget and one of the best quests; the 2026 Hell run does it late.',
    sources: [nightmare(58), hcHell(13764), d2data()],
  },
  {
    id: 'quest-akara-respec',
    level: 49,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec, one per difficulty.',
    action: 'Use Akara\'s free Nightmare respec at level 49 to switch from pure fire into Freezing Arrow and Immolation Arrow.',
    derived: true,
    note: 'The 2022 softcore and 2026 hardcore runs both respec in Nightmare Act 4 around level 49 to 50 and keep the other two free respecs.',
    sources: [nightmare(8325), hcNightmare(6976), d2data()],
  },
]

const notes: LevelNote[] = [
  {
    level: 1,
    title: 'Fire Arrow first',
    text: 'Fire Arrow is the only skill worth taking early and the starter javelins carry the first levels.',
    sources: [hcNormal(103), hcNormal(205), d2data()],
  },
  {
    level: 5,
    title: 'Rubies in the bow',
    text: 'Rubies raise Exploding Arrow\'s explosion, so keep every ruby you see.',
    sources: [normal(452), d2data()],
  },
  {
    level: 6,
    title: 'Prerequisite skills open',
    text: 'Cold Arrow, Multiple Shot and Dodge open at 6; Multiple Shot is only a prerequisite here, not the plan.',
    sources: [d2data(), maxFreezing()],
  },
  {
    level: 10,
    title: 'Two prerequisite points',
    text: 'Magic Arrow and Multiple Shot are the two prerequisite points before Exploding Arrow at 12.',
    sources: [hcNormal(212), normal(1921), d2data()],
  },
  {
    level: 12,
    title: 'Explosion always hits',
    text: 'Exploding Arrow opens at 12 and its explosion always lands even when the arrow misses.',
    sources: [normal(2265), d2data()],
  },
  {
    level: 17,
    title: 'Stealth and Tal',
    text: 'Stealth turns on at 17 and Tal runes turn on at the same level.',
    sources: [hcNormal(2005), d2data()],
  },
  {
    level: 18,
    title: 'Cold Arrow and Penetrate open',
    text: 'Ice Arrow and Penetrate open at 18; Cold Arrow is the Freezing Arrow damage synergy and Ice Arrow adds freeze length.',
    sources: [d2data(), hcNightmare(7349), hell(15733)],
  },
  {
    level: 24,
    title: 'Immolation Arrow, Evade and Decoy open',
    text: 'Immolation Arrow, Evade and Decoy open at 24. The 2022 run preferred Exploding Arrow while the 2026 run later chose Immolation Arrow.',
    sources: [normal(6993), hcNightmare(7365), d2data()],
  },
  {
    level: 25,
    title: 'Eldritch minimum level',
    text: 'You must be at least level 25 to gain experience from Eldritch in Act 5 Normal.',
    sources: [normal(10525), hcNormal(8321), d2data()],
  },
  {
    level: 30,
    title: 'Pierce and Valkyrie open',
    text: 'Pierce opens at 30 after Critical Strike and Penetrate, and Valkyrie opens after Decoy and Evade. Peace can also proc a level 15 Valkyrie without points.',
    sources: [hcNormal(6527), hcNightmare(390), d2data()],
  },
  {
    level: 35,
    title: 'Shopping skill gloves',
    text: 'The earliest realistic bow skill glove rolls are +2 around level 40 and +3 in the 50s.',
    sources: [nightmare(3382), nightmare(11753), d2data()],
  },
  {
    level: 45,
    title: 'Stag Bow and level 45 gear',
    text: 'Stag Bow needs 45 Dexterity and opens Melody or Zephyr bases; Raven Frost, Aldur\'s Advance and Dwarf Star become usable at 45.',
    sources: [hcNightmare(6988), hell(7535), d2data()],
  },
  {
    level: 47,
    title: 'Valkyrie chain',
    text: 'The 2022 Nightmare run starts the Valkyrie chain with Evade and Inner Sight around level 47.',
    sources: [nightmare(7993), d2data()],
  },
  {
    level: 49,
    title: 'Respec window',
    text: 'Akara\'s free respec in Nightmare Act 4 is the level 49 switch from pure fire to Freezing Arrow and Immolation Arrow.',
    sources: [nightmare(8325), hcNightmare(6976), d2data()],
  },
  {
    level: 56,
    title: 'Reflex Bow and skill gloves',
    text: 'Reflex Bow needs 60 Dexterity and +3 bow and crossbow skills gloves can roll from about level 55 to 56.',
    sources: [hell(1288), hell(15712), d2data()],
  },
  {
    level: 63,
    title: 'Hell entry timing',
    text: 'The 2026 hardcore run leaves Nightmare at 63 while the 2022 softcore run enters Hell at 55.',
    sources: [hcNightmare(10366), hell(62), d2data()],
  },
  {
    level: 67,
    title: 'Strength-heavy endgame boots and helm',
    text: 'Horazon\'s Legacy needs 163 Strength and Nightwing\'s Veil 192 Strength, so the normal 60 Strength plan does not wear them.',
    sources: [d2data(), maxExploding(), frostmaiden(581)],
  },
  {
    level: 70,
    title: "M'avina's Caster and Hell pace",
    text: "M'avina's Caster opens at 108 Strength and 152 Dexterity; the 2022 Hell run finishes at 70.",
    sources: [guide(440), hell(15697), d2data()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The level page ends with 78 skill points and 375 stat points allocated, including the 5 Normal Lam Esen points. The 8 Nightmare and Hell quest skill points and 10 Nightmare and Hell Lam Esen stat points live on the Endgame page.',
    derived: true,
    sources: [maxFreezing(), maxExploding(), hcNormal(5938), d2data()],
  },
]

export const NOTE_MILESTONES: BuildMilestones = { gear: [], shops: [], farms: [], quests, notes }
