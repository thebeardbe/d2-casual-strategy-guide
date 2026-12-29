import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const maxrollNewItems = (): SourceRef => src(SOURCE.maxrollNewItems)
const icyPhysical = (): SourceRef => src(SOURCE.icyPhysical)
const icyPhysicalGear = (): SourceRef => src(SOURCE.icyPhysicalGear)
const icyHexPurge = (): SourceRef => src(SOURCE.icyHexPurge)
const icyHexPurgeGear = (): SourceRef => src(SOURCE.icyHexPurgeGear)
const icySkills = (): SourceRef => src(SOURCE.icyPhysicalSkills)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Weapon raw damage',
    why: 'Echoing Strike scales on weapon base damage and ignores weapon speed. A big slow two-hander or a high-damage dagger is what raises your hits.',
    sources: [endgame(), normal(ts(11, 36)), normal(ts(2, 7))],
  },
  {
    name: 'Faster Cast Rate, not Increased Attack Speed',
    why: 'Echoing Strike uses Faster Cast Rate and never attack speed, so IAS does nothing for your blades. Aim for 30% while leveling, 75% on Starter and Magic Find, and 125% on Standard.',
    sources: [icyPhysicalGear(), endgame(), normal(ts(1, 51))],
  },
  {
    name: 'Attack Rating',
    why: 'Since patch 3.2 Echoing Strike relies on Attack Rating. Maxroll spends 50 Dexterity at level 75 and about 100 at level 99, plus flat Attack Rating on gear.',
    sources: [icyPhysical(), endgame(), planner()],
  },
  {
    name: '+Skills and Echoing Strike or Hex Purge staffmods',
    why: '+Warlock and all skills raise your damage. Look for +Hex Purge, +Hex Bane or +Echoing Strike on a dagger, and +Warlock skills on Books and jewelry.',
    sources: [planner(), endgame(), icyHexPurge()],
  },
  {
    name: '+% Magic Skill Damage and -% Enemy Magic Resistance',
    why: 'These stats boost the Hex Purge half of the hybrid. Ars Dul\'Mephistos, Opalvein, Sling, Guardian\'s Light and Gheed\'s Wager are the main sources.',
    sources: [maxrollNewItems(), endgame(), icyHexPurge()],
  },
  {
    name: 'Life and Mana Leech',
    why: 'Life and mana leech both work with Echoing Strike, so leech rings and a Perfect Skull keep you topped up without Energy.',
    sources: [normal(ts(2, 37)), normal(ts(116, 36)), endgame()],
  },
  {
    name: 'Ethereal weapons',
    why: 'Echoing Strike never uses durability, so an ethereal weapon is a straight 50% damage upgrade with no repair problem.',
    sources: [normal(ts(2, 7)), hell(ts(7, 39)), icyPhysicalGear()],
  },
  {
    name: 'Requirement reduction',
    why: 'Levitate cuts item requirements by 2% per level up to 50% at level 25 and stacks with Hel. It turns heavy two-handers and Books into usable gear.',
    sources: [icyPhysical(), d2data(), hell(ts(67, 18)), hell(ts(67, 45))],
  },
  {
    name: 'All Resistances, fire and lightning first',
    why: 'Cap resistances at 75% before Hell, with fire and lightning first for Acts 3 and 4. Ancients\' Pledge, Smoke and charms cover most gaps.',
    sources: [normal(ts(76, 47)), endgame(), icyPhysicalGear()],
  },
  {
    name: 'Cannot Be Frozen',
    why: 'One source of Cannot Be Frozen matters a lot on this build. Rhyme, Raven Frost or a thawing potion covers it.',
    sources: [icyPhysicalGear(), nightmare(ts(3, 25))],
  },
  {
    name: 'Faster Hit Recovery toward 26%',
    why: 'Aim for at least 26% Faster Hit Recovery. The Starter setup has 35% and the Standard setup reaches 74% with charms.',
    sources: [endgame(), icyPhysicalGear()],
  },
  {
    name: 'Teleport until Enigma',
    why: 'A Teleport-charge staff on swap covers walls and danger until Enigma. Blade Warp handles the rest.',
    sources: [endgame(), normal(ts(81, 38)), normal(ts(82, 59))],
  },
  {
    name: 'Cheap runewords first while leveling',
    why: 'Stealth, Ancients\' Pledge, Lore, Rhyme and Insight carry the whole campaign. Do not chase damage stats before these cheap upgrades are in place.',
    derived: true,
    sources: [normal(ts(35, 22)), nightmare(ts(39, 0)), icyPhysicalGear()],
  },
]

export const KEEP: string[] = [
  'Daggers for Void: Kriss (45 Dexterity, level 0, 3 sockets), Blade (35 Strength and 51 Dexterity, 3 sockets) and Legend Spike (65 Strength and 67 Dexterity, level 66, 3 sockets). Keep any 3-socket white or magic dagger with +Hex Purge, +Echoing Strike or +Mirrored Blades.',
  'Two-handed weapons for the leveling route: Maul 69 Strength, Great Maul 99 Strength, Martel de Fer 169 Strength at level 25, Thunder Maul 253 Strength at level 65, Poleaxe 62 Strength, Bardiche 40 Strength, Bill 95 Strength at level 25, Partizan 113 Strength and 67 Dexterity at level 23 and Colossus Voulge 210 Strength and 55 Dexterity at level 48. Keep any ethereal two-hander with high damage.',
  'Sword bases for Spirit and Call to Arms: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, and Bastard Sword 62 Strength at level 26. Ethereal is fine for Call to Arms.',
  'Books and shields: Codex 18 Strength at level 12, Burnt Text 38 Strength at level 24, Occult Tome 82 Strength at level 49 and Blasphemous Grimoire 106 Strength at level 65. Keep 2-socket Books for Rhyme, any +Warlock skills Book and a 3-socket Kite Shield 47 Strength or Large Shield 34 Strength for Ancients\' Pledge.',
  'Helm bases: Skull Cap 15 Strength for Lore, War Hat 20 Strength for Peasant Crown, Crown 55 Strength and Death Mask 55 Strength at level 25 for Bulwark, Cure or Hellwarden\'s Will, and a Diadem at level 64 for the rare endgame circlet.',
  'Body armor bases: 2-socket Hard Leather 20 Strength for Stealth, and 3-socket Mage Plate 55 Strength at level 25 for Enigma.',
  'Mercenary polearms: Partizan 113 Strength and 67 Dexterity at level 23 for early Insight, Thresher 152 Strength and 118 Dexterity at level 53, and Giant Thresher 188 Strength and 140 Dexterity at level 66 or Cryptic Axe 165 Strength and 103 Dexterity at level 59 for endgame Insight.',
  'Runes to keep: Tal and Eth for Stealth, Ral and Ort and Tal for Ancients\' Pledge, Ort and Sol for Lore, Shael and Eth for Rhyme, Tal and Thul and Ort and Amn for Spirit, Ral and Tir and Tal and Sol for Insight, Shael and Io plus Sol or Tal for Bulwark or Cure, Jah and Ith and Ber for Enigma, Amn and Ral and Mal and Ist and Ohm for Call to Arms, Thul and Zod and Ist for Void, and Lum and Pul plus a Perfect Emerald for exceptional to elite weapon upgrades.',
  'Gems and crafting: a Perfect Skull in the weapon gives life and mana leech. Save a Perfect Amethyst for a caster belt or glove craft, and keep chipped gems plus an Ort rune to recharge Teleport charges.',
  'Charms: Warlock skiller Grand Charms, life and resistance small charms, Gheed\'s Fortune, a Warlock Hellfire Torch, Annihilus and one sunder charm: Black Cleft for the Hex Purge hybrid or a physical sunder for the physical build.',
  'Jewelry keeps: 10% Faster Cast Rate rings with resistances or Attack Rating, Raven Frost, Sling, Opalvein, Entropy Locket, Mara\'s Kaleidoscope and Highlord\'s Wrath.',
  'Set items to watch for: Bane\'s Garments at level 8 (Bane\'s Oathmaker Kriss, Bane\'s Wraithskin Hard Leather Armor, Bane\'s Authority Light Belt) and Horazon\'s Splendor (Hold level 48, Dominion 55, Secrets 57, Countenance 62, Legacy 67).',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  planner(),
  maxrollNewItems(),
  icyPhysical(),
  icyPhysicalGear(),
  icyHexPurge(),
  icyHexPurgeGear(),
  icySkills(),
  normal(ts(2, 7)),
  normal(ts(33, 52)),
  normal(ts(74, 41)),
  normal(ts(121, 33)),
  normal(ts(122, 0)),
  normal(ts(125, 17)),
  normal(ts(142, 6)),
  nightmare(ts(3, 25)),
  nightmare(ts(90, 0)),
  nightmare(ts(152, 28)),
  hell(ts(7, 39)),
  hell(ts(52, 57)),
  hell(ts(65, 14)),
  hell(ts(67, 18)),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on daggers, two-handers, Books and armor, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the weapon, Book and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which daggers, two-handers and gear to keep',
  keepIntro: 'Keep these bases, runes and crafts for Echoing Strike, the Hex Purge endgame and your mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
