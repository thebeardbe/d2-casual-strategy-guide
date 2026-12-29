import type { BuildMilestones, FarmStop, GearMilestone, LevelNote, QuestReminder, ShopWindow } from '../types'
import { SOURCE, src } from './sources'
import { baseRequirement } from '../itemRequirements'
import { uniqueSetRequirement } from '../uniqueSetRequirements'

const leveling = () => src(SOURCE.maxrollLeveling)
const endgame = () => src(SOURCE.maxrollWarCry)
const scHell = (at: number) => src(SOURCE.scHell, at)
const rotwNormal = (at: number) => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number) => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number) => src(SOURCE.rotwHell, at)
const d2data = () => src(SOURCE.d2data)

const gear: GearMilestone[] = [
  {
    level: 62,
    slot: 'helm',
    item: 'Harlequin Crest',
    ...uniqueSetRequirement('Harlequin Crest'),
    optional: true,
    action: 'Equip Harlequin Crest in a Shako once you have 50 Strength.',
    note: '+2 skills, life, mana and magic find; it needs 7 more Strength than the 43 Strength core.',
    sources: [endgame(), d2data()],
  },
  {
    level: 63,
    slot: 'body',
    item: 'Chains of Honor',
    base: '4-socket body armor',
    runewordId: 'chains-of-honor',
    runes: 'Dol + Um + Ber + Ist',
    sockets: 4,
    ...baseRequirement('4-socket body armor', 4),
    optional: true,
    note: 'Self or mercenary armor option with skills and resistances on a 4-socket base.',
    sources: [endgame(), d2data()],
  },
  {
    level: 65,
    slot: 'body',
    item: 'Enigma',
    base: '3-socket Mage Plate',
    runewordId: 'enigma',
    runes: 'Jah + Ith + Ber',
    ...baseRequirement('3-socket Mage Plate'),
    action: 'Make Enigma in a 3-socket Mage Plate (Jah + Ith + Ber) once you have 55 Strength.',
    note: 'Teleport and +2 skills; Mage Plate is the lowest Strength Enigma base at 55 Strength, with Dusk Shroud 77, Wyrmhide 84, Archon Plate 103 and Wire Fleece 111 as heavier options.',
    sources: [endgame(), d2data()],
  },
  {
    level: 67,
    slot: 'amulet',
    item: "Mara's Kaleidoscope",
    ...uniqueSetRequirement("Mara's Kaleidoscope"),
    optional: true,
    note: '+2 skills, all resistances and stats.',
    sources: [endgame(), d2data()],
  },
  {
    level: 73,
    slot: 'offhand',
    item: 'Stormshield',
    ...uniqueSetRequirement('Stormshield'),
    optional: true,
    action: 'Equip Stormshield in a Monarch once you have 156 Strength and enough Dexterity for block.',
    note: 'Hardcore block option with 130 Dexterity for 75% block; the softcore dual-wield plan skips it.',
    sources: [endgame(), scHell(650), d2data()],
  },
  {
    level: 75,
    slot: 'merc-weapon',
    item: "The Reaper's Toll",
    base: 'Thresher',
    requirement: 'Thresher: 152 Str / 118 Dex / level 75',
    statCheck: 'Mercenary item: the Thresher base Strength, Dexterity and level apply to the mercenary, not your Barbarian.',
    action: "Equip The Reaper's Toll on your Act 2 mercenary.",
    note: '33% Chance to cast Decrepify on striking, which breaks some physical immunes for the mercenary.',
    sources: [endgame(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Bone Break',
    base: 'Grand Charm',
    requirement: 'level 75',
    action: 'Carry Bone Break in your inventory to sunder physical immunes.',
    note: 'Physical immunity sunder charm; pair it with Grim Ward to break physical immunes.',
    sources: [endgame(), d2data()],
  },
  {
    level: 75,
    slot: 'charms',
    item: 'Hellfire Torch',
    base: 'Large Charm',
    requirement: 'level 75',
    optional: true,
    note: '+3 barbarian skills, resistances and stats.',
    sources: [endgame(), d2data()],
  },
]

const shops: ShopWindow[] = [
  {
    id: 'late-hell-act1-belt',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Charsi and Gheed',
    location: 'Act 1 Hell, Rogue Encampment',
    difficulty: 'hell',
    what: 'A plated belt with high life or resistances.',
    note: 'A Hell plated belt with around 100 life or high resistances is a cheap upgrade.',
    derived: true,
    sources: [scHell(208), scHell(219), rotwHell(96), rotwHell(105)],
  },
  {
    id: 'late-hell-merc-helm',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Fara, Drognan or any Act 2 vendor',
    location: 'Act 2 Hell, Lut Gholein',
    difficulty: 'hell',
    what: 'A 3-socket helm for mercenary resistance runes.',
    note: 'Shop any Act 2 vendor for a 3-socket helm and fill it with resistance runes.',
    derived: true,
    sources: [scHell(11153), scHell(11186)],
  },
  {
    id: 'late-hell-flails',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Any weapon vendor',
    location: 'Nightmare or Hell towns',
    difficulty: 'hell',
    what: '3-socket Flails for Black and 4-socket Flails for Heart of the Oak.',
    note: 'Keep a 3-socket Flail and a 4-socket Flail when you see them.',
    derived: true,
    sources: [scHell(11038), scHell(11044)],
  },
  {
    id: 'late-hell-resist-gear',
    fromLevel: 60,
    toLevel: 75,
    npc: 'Elzix, Fara and Gheed',
    location: 'Act 2 or Act 1 Hell',
    difficulty: 'hell',
    what: 'Gloves, belts and boots with life and resistances.',
    note: 'Elzix and Fara stock gloves and belts; check all vendors for resistance boots.',
    derived: true,
    sources: [rotwNightmare(6253), rotwNightmare(11798), rotwNightmare(11975), scHell(208)],
  },
]

const farms: FarmStop[] = [
  {
    id: 'late-hell-countess',
    fromLevel: 60,
    toLevel: 75,
    name: 'The Countess (Forgotten Tower)',
    difficulty: 'hell',
    act: 1,
    target: 'Lem, Ko, runes, keys and charms.',
    why: 'A solid tower character; ghosts are physical immune and cannot be killed by War Cry, but stun still works.',
    derived: true,
    sources: [rotwHell(967), rotwHell(1039), scHell(1200), scHell(1221)],
  },
  {
    id: 'late-nightmare-terror-zones',
    fromLevel: 65,
    toLevel: 75,
    name: 'Nightmare Terror Zones',
    difficulty: 'nightmare',
    act: 1,
    target: 'Experience.',
    why: 'Nightmare Terror Zones are easier than Hell monsters and good for leveling from 65 to 75; Terror Zones rotate through the acts.',
    derived: true,
    sources: [rotwHell(456), rotwHell(502)],
  },
  {
    id: 'late-hell-travincal',
    fromLevel: 71,
    toLevel: 75,
    name: 'Travincal',
    difficulty: 'hell',
    act: 3,
    target: 'Gearing, runes, charms, gems, jewels and gold.',
    why: 'Maxroll marks Travincal as starter-friendly, though the hardcore run still found it a little tough.',
    starter: true,
    derived: true,
    sources: [endgame(), rotwHell(6433), rotwHell(6438)],
  },
]

const quests: QuestReminder[] = [
  {
    id: 'late-anya-hell',
    level: 72,
    name: 'Anya (Hell)',
    act: 5,
    reward: '+10% to all resistances.',
    action: 'Rescue Anya in the Frozen River in Act 5 Hell and talk to her for +10 all resistances before the Ancients.',
    derived: true,
    sources: [scHell(8670), scHell(8699), scHell(8713)],
  },
]

const notes: LevelNote[] = [
  {
    level: 61,
    title: 'Physical immunes in Hell',
    text: 'War Cry cannot damage physical immunes such as ghosts and stone skin bosses, but it still stuns them. Let the mercenary kill them, skip them, or break immunity with Decrepify, Bone Break and Grim Ward later.',
    sources: [scHell(367), scHell(410), rotwHell(1027), rotwHell(1039), endgame()],
  },
  {
    level: 62,
    title: 'Physical immune Corpse Fire',
    text: 'Reroll the Den of Evil if Corpse Fire spawns physical immune, because War Cry cannot damage him. A stun and the mercenary can still handle it, but rerolling is faster.',
    sources: [scHell(443), scHell(467), rotwHell(308), rotwHell(316)],
  },
  {
    level: 65,
    title: 'Battle Orders and Howl order',
    text: 'Maxroll endgame raises Battle Orders before Howl, while the leveling plan uses the leveling order of War Cry, Battle Cry, Taunt and Howl. The 8 Nightmare and Hell quest points finish the level 75 target first.',
    sources: [leveling(), endgame(), rotwHell(6358), rotwHell(6391)],
  },
  {
    level: 70,
    title: 'Softcore and hardcore pacing',
    text: 'The hardcore runs over-leveled to 38 at the end of Normal and 67 at the start of Hell, maxed Battle Orders before damage and had no Find Item points at 74. The softcore playthrough ended Hell at 71 with War Cry and Battle Cry maxed and 3 hard points in Natural Resistance.',
    sources: [rotwNormal(10323), rotwNightmare(10184), rotwHell(6363), rotwHell(6391), scHell(10890), scHell(10956)],
  },
  {
    level: 71,
    title: 'Ancients and Baal',
    text: 'Use the Crushing Blow swap on the Ancients and Baal, keep Battle Cry on Baal and drop him low before switching to War Cry. Baal at level 71 is level 99 and hard to hit, so the fight is long.',
    sources: [scHell(10531), scHell(10839), rotwHell(5174), rotwHell(6186)],
  },
  {
    level: 75,
    title: 'Level 75 and the Endgame page',
    text: 'The leveling plan ends at 75 with 78 skill points spent and the four Normal quest points placed. The Endgame page covers the 8 Nightmare and Hell quest points, the 10 Nightmare and Hell Lam Esen stat points, final skill targets, gear, breakpoints and farming spots.',
    sources: [leveling(), endgame(), scHell(10885)],
  },
]

export const LATE_MILESTONES: BuildMilestones = { gear, shops, farms, quests, notes }
