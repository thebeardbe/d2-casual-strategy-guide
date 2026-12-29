import type { BuildMilestones, FarmStop, GearMilestone, QuestReminder } from '../types'
import { uniqueSetRequirement } from '../uniqueSetRequirements'
import { SOURCE, src, ts } from './sources'

const maxroll = () => src(SOURCE.maxrollSummoner)
const planner = () => src(SOURCE.maxrollPlanner)
const hcPlanner = () => src(SOURCE.maxrollHcPlanner)
const abyss = () => src(SOURCE.maxrollAbyssLeveling)
const normal = (at: number) => src(SOURCE.normal, at)
const nightmare = (at: number) => src(SOURCE.nightmare, at)
const hell = (at: number) => src(SOURCE.hell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 69,
    slot: 'weapon',
    item: 'Obsession',
    base: 'Archon Staff',
    runewordId: 'obsession',
    runes: 'Zod + Ist + Lem + Lum + Io + Nef',
    sockets: 6,
    requirement: 'Archon Staff base: 34 Str / level 66; Obsession requires level 69',
    requiredStrength: 34,
    note: '+4 all skills, 65 FCR, 60 FHR and 70 all resistances; the guide calls it significantly easier to gear than Mang Song\'s Lesson.',
    sources: [maxroll(), planner(), d2data()],
  },
  {
    level: 70,
    slot: 'charms',
    item: 'Annihilus',
    ...uniqueSetRequirement('Annihilus'),
    note: '+1 all skills, +20 all stats, 20 all resistances and experience.',
    sources: [planner(), d2data()],
  },
  {
    level: 71,
    slot: 'belt',
    item: "Gheed's Wager",
    base: 'Troll Belt',
    requirement: 'Troll Belt base: 151 Str / level 62; unique requires level 71',
    requiredStrength: 151,
    optional: true,
    note: '20 FRW, 20 FCR, 20 FHR and 15 all resistances; Troll Belt needs 151 Strength, so plan on Enigma and charms.',
    sources: [maxroll(), planner(), d2data()],
  },
  {
    level: 73,
    slot: 'offhand',
    item: "Ars Tor'Baalos",
    base: 'Blasphemous Compendium',
    requirement: 'Blasphemous Compendium base: 95 Str / level 60; unique requires level 73',
    requiredStrength: 95,
    optional: true,
    note: '+2 Demon skills, +3 Demonic Mastery, +4 Blood Boil, +3 Engorge, +3 Consume, 10% damage reduction and life per level.',
    sources: [hcPlanner(), maxroll(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Bone Break (physical sunder)',
    base: 'Charm',
    requirement: 'Charm: no Strength or Dexterity requirement; physical sunder charm requires level 75',
    statCheck: 'At level 75 a Charm has no Strength or Dexterity requirement, only level 75.',
    note: 'Sunders Physical Immunity and makes monsters take 10% more damage; Crafted Bone Break is also level 75.',
    sources: [maxroll(), planner(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Hellfire Torch',
    ...uniqueSetRequirement('Hellfire Torch'),
    derived: true,
    note: 'Use a Warlock Hellfire Torch for +3 Warlock skills, +20 all stats and 20 all resistances; the guide lists a Paladin torch as a placeholder.',
    sources: [planner(), maxroll(), d2data()],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-eldritch',
    fromLevel: 68,
    toLevel: 75,
    name: 'Eldritch the Rectifier and Terror Zones',
    difficulty: 'hell',
    act: 5,
    target: 'Levels to 75 and extra loot.',
    why: 'The playthrough finished Hell at 71 and topped up to 75 on Hell Eldritch or Terror Zones; players 8 gives fast experience.',
    players: 'players 8',
    derived: true,
    sources: [hell(ts(102, 55)), hell(ts(103, 3)), abyss()],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-hellforge-hell',
    level: 70,
    name: 'Hellforge (Hell)',
    act: 4,
    reward: 'Hell Hellforge rune.',
    action: 'Complete the Hellforge in Act 4 Hell for a rune; the playthrough got a Gul here.',
    derived: true,
    sources: [hell(ts(72, 43))],
  },
  {
    id: 'late-akara-respec',
    level: 75,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: "No respec is needed on the Demon leveling route; keep the free respec for a cleanup or for switching from Maxroll's Abyss route into this tree.",
    derived: true,
    note: 'Bound demons are lost on respec, so rebind after any respec.',
    sources: [maxroll(), normal(ts(74, 28)), nightmare(ts(184, 50))],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops: [], farms, quests, notes: [] }
