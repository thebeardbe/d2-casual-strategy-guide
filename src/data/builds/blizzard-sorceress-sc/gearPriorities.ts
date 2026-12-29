import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlizzard)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.blizzardGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.hell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNightmare, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+x to All Skills, Sorceress Skills or Cold Skills',
    why: 'Every point raises Blizzard, its three synergies and Cold Mastery at once.',
    sources: [maxroll(), leveling()],
  },
  {
    name: 'Faster Cast Rate to the next breakpoint',
    why: 'Aim for 37% early, 63% through Nightmare and Hell, and 105% for the endgame builds.',
    sources: [leveling(), maxroll()],
  },
  {
    name: 'Resistances, lightning and fire first',
    why: 'Cap lightning and fire first while leveling, then cold and poison for 75% all res before Nightmare and Hell.',
    sources: [leveling(), normal(124, 37)],
  },
  {
    name: '+x% Cold Skill Damage and -x% Enemy Cold Resistance',
    why: "Death's Fathom, Nightwing's Veil and Rainbow Facets are the endgame damage stats.",
    sources: [maxroll()],
  },
  {
    name: 'Faster Hit Recovery to at least 60%',
    why: 'Survivability stat once damage and resistances are covered; Spirit sword alone gives 55%.',
    sources: [maxroll()],
  },
  {
    name: 'Life, Strength, Dexterity and mana on gear',
    why: 'Gear stats cut the hard points you must spend, and every Strength point saved is a Vitality point.',
    sources: [maxroll(), guide(5, 21)],
  },
  {
    name: 'Mana and mana per kill',
    why: "Blizzard and Teleport are mana hungry; Lore's +10 Energy, a Tir helm and the mercenary's Insight cover it.",
    sources: [guide(13, 21), guide(13, 33), maxroll()],
  },
  {
    name: 'Magic Find on a swap or a second setup',
    why: 'Swap to more magic find before the target dies; about 300% is reachable cheaply with three Tal Rasha pieces and War Traveler.',
    sources: [maxroll(), guide(9, 48)],
  },
  {
    name: 'Resistances, life leech, damage and Cannot Be Frozen on the mercenary',
    why: 'He is the cold immune killer, so his gear matters.',
    sources: [maxroll()],
  },
  {
    name: 'A cold sunder charm for Hell',
    why: 'Cold Rupture breaks all cold immunities to 95% and makes max Cold Mastery worth it.',
    sources: [maxroll()],
  },
  {
    name: 'Open sockets early',
    why: "Larzuk's Act 5 quest 1 gives the 4-socket sword for Spirit; 2-socket helms and 3-socket shields carry Stealth, Lore and Ancient's Pledge.",
    sources: [normal(116, 2), leveling()],
  },
  {
    name: 'Not FCR for Blizzard cooldown',
    why: "FCR speeds the cast animation only; the Blizzard cooldown is fixed.",
    sources: [maxroll(), d2data()],
  },
]

export const KEEP: string[] = [
  '4-socket swords: Crystal Sword (43 Strength, preferred), Broad Sword (48 Strength) and Long Sword (55 Strength and 39 Dexterity). Ethereal is fine because a caster never swings.',
  'A 4-socket Monarch (156 Strength, level 54) for Spirit shield; Aegis (219 Strength) and Ward (185 Strength) are the only other non-paladin shields that reach 4 sockets.',
  "3-socket shields: Large Shield (34 Strength), Kite Shield (47 Strength), Gothic Shield (60 Strength) and Dragon Shield (91 Strength) for Ancient's Pledge.",
  '2-socket helms: Cap (0 Strength), Skull Cap (15), Mask (23), Bone Helm (25), Helm (26) and Crown (55) for Lore and a Gemmed Cap with Ral or Tir.',
  '3-socket helms for Bulwark, Ground, Temper, Cure and Hearth (all level 35) and for a 15 all res jewel plus perfect ruby.',
  '2-socket white body armor for Stealth (Quilted 12 Strength up to Studded 27 Strength), 3-socket body armor for Treachery or Duress on the mercenary, and 4-socket Dusk Shroud (77 Strength), Wyrmhide (84), Scarab Husk (95), Archon Plate (103) or Wire Fleece (111) for Fortitude and Chains of Honor.',
  '4 and 5-socket polearms: Bill, Partizan or Halberd early, then Thresher (152 Strength, 118 Dexterity), Giant Thresher (188/140), Cryptic Axe (165/103) and Colossus Voulge (210/55) for Insight, Obedience and Infinity.',
  'Magic wands with red backgrounds in Nightmare for Lower Resist charges, a Wand of the Apprentice for 10% FCR and a Wand of the Magus for FCR while leveling.',
  'Magic and rare boots, gloves, belts and amulets with resistances and life; shopping is the cheapest gear source in this build.',
  "Uniques: Skin of the Vipermagi (43 Str / level 29), Magefist (45 Str / level 23), Moser's Blessed Circle (53 Str / level 31), The Oculus (level 42), Lidless Wall (58 Str / level 41), Trang-Oul's Claws (58 Str / level 45), Harlequin Crest (50 Str / level 62), Sandstorm Trek (91 Str / level 64), Mara's Kaleidoscope (level 67), Nightwing's Veil (96 Str effective / level 67), Death's Fathom (level 73), Ormus' Robes (77 Str / level 75), Arachnid Mesh (50 Str / level 80), Stone of Jordan (level 29), Bul-Kathos' Wedding Band (level 58), War Traveler (95 Str / level 42), Chance Guards (25 Str / level 15), Goldwrap (45 Str / level 27), Snowclash (88 Str / level 42) and Verdungo's Hearty Cord (106 Str / level 63).",
  "Set pieces: Tal Rasha's Fine-Spun Cloth (58 Str / level 53), Tal Rasha's Lidless Eye (level 65), Tal Rasha's Adjudication (level 67), Tal Rasha's Horadric Crest (55 Str / level 66), Aldur's Advance (95 Str / level 45), Natalya's Soul (65 Str / level 25) and Immortal King's Detail (110 Str / level 29).",
  'Charms: Gheed\'s Fortune (level 62), Hellfire Torch (level 75), Annihilus (level 70), Cold Rupture (level 75), cold skill grand charms and any small charm with resist, life or mana.',
  'Mercenary keepers: Insight, Obedience, Treachery, Duress, Fortitude, Infinity, Andariel\'s Visage, Vampire Gaze, Tal Rasha\'s Horadric Crest, Crown of Thieves, Stealskull, Rockstopper, Duriel\'s Shell and Shaftstop.',
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  leveling(),
  guide(16, 20),
  normal(102, 2),
  normal(115, 10),
  normal(116, 2),
  normal(117, 22),
  normal(124, 56),
  nightmare(87, 40),
  rotwNormal(118, 23),
  rotwNightmare(16, 18),
  rotwHell(2, 33),
  hell(80, 30),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, shields, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the sword, shield and staff bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which swords, shields and bases to keep',
  keepIntro: 'Keep these bases and socketed items for Spirit, Ancient\'s Pledge, Lore, Chains of Honor and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
