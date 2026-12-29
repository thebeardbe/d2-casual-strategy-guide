import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'

const maxroll = () => src(SOURCE.maxrollBlade)
const leveling = () => src(SOURCE.maxrollLeveling)
const nightmare = (at: number) => src(SOURCE.scNightmare, at)
const hell1 = (at: number) => src(SOURCE.scHell1, at)
const hell2 = (at: number) => src(SOURCE.scHell2, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 65,
    slot: 'amulet',
    item: "Highlord's Wrath or Mara's Kaleidoscope",
    base: 'Amulet',
    requirement: "level 65 for Highlord's Wrath; level 67 for Mara's Kaleidoscope",
    statCheck: 'At level 65 there is no Strength or Dexterity requirement.',
    optional: true,
    note: "+1 skills, IAS and deadly strike on Highlord's Wrath, or +2 skills and all resistance on Mara's Kaleidoscope.",
    sources: [maxroll(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-hell-vendors',
    fromLevel: 64,
    toLevel: 75,
    npc: 'Hell vendors (Charsi, Akara, Elzix, Anya)',
    location: 'Hell towns',
    difficulty: 'hell',
    what: 'Resistance and life boots, gloves, belts, rings and amulets; 3-socket Kite Shields, 2-socket claws, 3-socket Flails and 4-row belts if still needed.',
    note: 'The SC Hell run mostly used drops; shop for resistance and life gaps before Acts 4 and 5.',
    derived: true,
    sources: [nightmare(2519), rotwNormal(3949), rotwNightmare(354), d2data()],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-eldritch-shenk',
    fromLevel: 64,
    toLevel: 75,
    name: 'Eldritch the Rectifier and Shenk the Overseer',
    difficulty: 'hell',
    act: 5,
    target: 'Gearing, gold and experience.',
    why: 'Starter-friendly fast reset farm; the SC Hell run used Eldritch and Shenk.',
    players: 'players 1 to 8',
    starter: true,
    derived: true,
    sources: [maxroll(), hell2(4075), hell2(6624), rotwHell(3988)],
  },
  {
    id: 'late-hell-lower-kurast',
    fromLevel: 64,
    toLevel: 75,
    name: 'Lower Kurast',
    difficulty: 'hell',
    act: 3,
    target: 'Runes, runeword bases, charms, gems and gold.',
    why: 'Starter-friendly super chest stop on players 7 to 8; the SC Hell run refilled gold here quickly.',
    players: 'players 7 to 8',
    starter: true,
    derived: true,
    sources: [maxroll(), hell2(6624), hell2(6775)],
  },
  {
    id: 'late-hell-pindleskin',
    fromLevel: 68,
    toLevel: 75,
    name: 'Pindleskin',
    difficulty: 'hell',
    act: 5,
    target: 'Gearing, gold and experience.',
    why: 'Fast experience loop with no travel; players 3 adds nothing for his own drops.',
    players: 'players 1 to 3',
    derived: true,
    sources: [maxroll(), hell2(6624), hell2(4529)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-charsi-imbue',
    level: 68,
    name: 'Charsi imbue (Act 1 Quest 3)',
    act: 1,
    reward: 'Imbues one normal item into a rare item, one reward per difficulty.',
    action: 'Use the Nightmare or Hell Charsi imbue on a claw, boots, gloves or a helm, or save it for a higher level.',
    derived: true,
    sources: [maxroll()],
  },
  {
    id: 'late-akara-respec',
    level: 75,
    name: 'Akara respec',
    act: 1,
    reward: 'Free respec unlocked by Den of Evil, one per difficulty.',
    action: 'No respec is required for the blade route; use the free respec at 75 only to clean up extra Burst of Speed, Weapon Block or Dexterity points, or to switch from the fire-trap leveling guide to blades.',
    derived: true,
    note: 'The 2023 SC run skipped two Hell respec temptations and never respeced.',
    sources: [nightmare(8664), hell2(3444), leveling(), d2data()],
  },
]

const notes: LevelNote[] = [
  {
    level: 64,
    title: 'Hell start and physical immunes',
    text: 'In Hell Blade Fury is the real damage and Blade Sentinel is supplemental because its attack rating is poor. Fight one pack at a time, keep a safe corner and skip physical-immune monsters until you have Decrepify, Amplify Damage or a Bone Break charm.',
    sources: [hell1(900), hell1(489), hell1(2860), hell2(4673), maxroll()],
  },
  {
    level: 65,
    title: 'Cap resistances and Cannot Be Frozen',
    text: "Cap cold, fire and lightning at 75% before pushing Hell and use thawing and antidote potions for gaps; rescue Anya in Hell for another +10% all resistances. Rhyme, Wisdom, Raven Frost or Hearth cover Cannot Be Frozen.",
    sources: [hell1(3121), hell2(4600), maxroll(), nightmare(1321)],
  },
  {
    level: 66,
    title: 'Cloak of Shadows and Mind Blast',
    text: 'Cloak of Shadows blinds packs and lowers their defense while Mind Blast stuns and converts enemies. Alternate conversions so a chain stays converted, and use both on physical-immune seal bosses.',
    sources: [hell2(6938), rotwHell(7099), maxroll()],
  },
  {
    level: 67,
    title: 'Death Sentry is the AOE',
    text: 'Drop one or two Death Sentries after the first monster dies: corpse explosion deals 40 to 80% of monster base life split fire and physical, cannot be blocked and does not scale with player count. Death Sentry shoots every 31 frames and gets one extra shot per 3 Fire Blast points, up to 11 shots.',
    sources: [maxroll(), hell2(4352), hell2(88)],
  },
  {
    level: 68,
    title: 'Blade Fury frames and wind-up',
    text: 'Blade Fury attacks at a fixed 5 frames per attack with a short wind-up even when frozen, so attack speed only speeds up Blade Sentinel and setup. Stand still only in a safe pocket or behind a blocker.',
    sources: [rotwNormal(8086), rotwNightmare(8680), rotwHell(3522), hell1(1074), hell1(3357)],
  },
  {
    level: 69,
    title: 'Ancients tactics',
    text: 'Stand across the brazier from Talic so he does not whirlwind, or drag one Ancient behind a pillar against Madawc. Reset on Stone Skin, Lightning Enchanted, Teleport or Extra Fast and stack potions in the cube.',
    sources: [nightmare(8422), hell2(4717), hell2(5022), rotwHell(8959)],
  },
  {
    level: 70,
    title: 'Wave 5 and Baal clone',
    text: 'Drag wave 5 Minions of Destruction out and fight Baal without them, because they cannot be converted. Run away for about 8 seconds to despawn the Baal clone, and remember the real Baal teleports and its Demon name is shifted.',
    sources: [hell2(6595), hell2(6792), rotwNormal(9616), rotwHell(10017)],
  },
  {
    level: 73,
    title: 'Blade Shield durability warning',
    text: 'Blade Shield is the only blade skill that uses weapon durability, so never cast it with an ethereal weapon such as an ethereal Plague Scissors Suwayyah. Max it for synergy damage and keep it off ethereal weapons.',
    sources: [maxroll(), rotwNormal(9388), rotwNightmare(3199)],
  },
  {
    level: 74,
    title: 'Physical immunity answers',
    text: "Use The Reaper's Toll Decrepify, Atma's Scarab Amplify Damage or a Bone Break sunder charm, which breaks all physical immunes to 95% resistance and pairs with a curse. Decrepify and Amplify Damage also raise physical damage.",
    sources: [maxroll(), d2data()],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points and 375 stat points including the 5 Normal Lam Esen points. The Endgame page covers the 8 Nightmare and Hell quest skill points, the 10 Nightmare and Hell Lam Esen stat points, final skill and stat targets, gear paths, breakpoints and farming spots.',
    derived: true,
    sources: [maxroll(), d2data()],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
