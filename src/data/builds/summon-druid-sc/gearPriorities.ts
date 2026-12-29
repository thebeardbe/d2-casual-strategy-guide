import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.mrLeveling)
const endgame = (): SourceRef => src(SOURCE.mrSummon)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.mlHell, ts(minutes, seconds))
const runeLevels = (): SourceRef => src(SOURCE.runeLevels)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Summoning Skills and +All Skills first',
    why: 'Every point in the summon tree also boosts the other pets because this is the one tree where soft points from gear count. Check every item for +2 skills before anything else.',
    sources: [guide(3, 47), nightmare(86, 44), guide(9, 43), guide(13, 1)],
  },
  {
    name: '+Dire Wolf, +Grizzly, +Raven and +Heart of Wolverine on pelts and amulets',
    why: 'These staffmods are worth as much as +All Skills for the pets themselves; Grizzly and Raven add direct damage to the zoo.',
    sources: [endgame(), d2data()],
  },
  {
    name: 'Heart of Wolverine level',
    why: 'Adds +7% physical damage and attack rating per point to wolves, bear, mercenary and party. It does not affect Ravens.',
    sources: [endgame(), d2data()],
  },
  {
    name: 'Faster Cast Rate to 99% then 163%',
    why: 'FCR only speeds the casting animation, so it is a mobility stat for Enigma Teleport, not a damage stat. 46% and 68% are the acceptable early stops.',
    sources: [endgame(), src(SOURCE.mrBreakpoints)],
  },
  {
    name: 'Faster Hit Recovery to 63%',
    why: 'Aim for the 63% FHR breakpoint with a one-handed swinging weapon such as a sword or Flail once damage and resistances are set.',
    sources: [endgame(), src(SOURCE.mrBreakpoints)],
  },
  {
    name: 'Resistances, fire and lightning first',
    why: 'Cap fire, lightning and cold at 75% before Hell. Hardcore stacks 175 total in Hell; Softcore has no resist overcap plan.',
    sources: [endgame(), leveling(), nightmare(59, 56)],
  },
  {
    name: 'Life, Vitality and gear attributes',
    why: 'Maxroll\'s Standard rule is enough Strength for gear and all remaining points in Vitality for 2 life each. Dexterity stays at base 20 unless a base such as a Flail needs 35.',
    sources: [endgame(), guide(6, 53), normal(86, 13), d2data()],
  },
  {
    name: 'Damage reduction and life for Hardcore',
    why: 'Stormshield plus Enigma reaches 43% damage reduction, close to the 50% cap, and Thundergod\'s Vigor covers Burning Souls. Softcore has no block target.',
    sources: [endgame(), d2data()],
  },
  {
    name: 'Magic Find second',
    why: 'You can reach a few hundred magic find without sacrificing much +skills. The Magic Find variant swaps grand charms for magic find charms and takes magic find jewelry.',
    sources: [guide(9, 15), endgame()],
  },
  {
    name: 'A Teleport source before Enigma',
    why: 'A Teleport charge staff on weapon swap or a Teleport charge amulet lets you reposition the zoo before you make Enigma.',
    sources: [endgame(), leveling(), normal(67, 51)],
  },
  {
    name: 'Physical immunity tools',
    why: "The Reaper's Toll or Lawbringer on the mercenary gives Decrepify, and Bone Break sunders physical immunes to 95% physical resistance so Decrepify can break them.",
    sources: [endgame(), hell(13, 9), d2data()],
  },
  {
    name: 'Mercenary survivability first, then damage',
    why: 'Your mercenary needs maximum resistances, life leech, a high damage weapon, defense or damage reduction; ethereal gear is preferred because it does not lose durability.',
    sources: [endgame()],
  },
  {
    name: 'Cost efficiency',
    why: 'Big life, resistances and a rare with +skills and resistances are solid and cheap. Gold is tight early because Teleport charges are expensive to repair.',
    sources: [guide(13, 32), normal(88, 31)],
  },
]

export const KEEP: string[] = [
  'Druid pelts: Wolf Head 16 Str / level 3, Hawk Helm 20 / 6, Antlers 24 / 12, Alpha Helm 44 / 26, Hunter\'s Guise 56 / 29, Totemic Mask 65 / 41, Blood Spirit 86 / 46, Sun Spirit 95 / 51, Earth Spirit 104 / 57, Sky Spirit 113 / 62 and Dream Spirit 118 / 66, all up to 3 sockets. Check every white, magic and rare pelt for +Summoning skills and keep 3 white pelts for Charsi\'s imbue.',
  '2-socket non-magic body armor for Stealth: Quilted 12, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 Strength.',
  '3-socket non-magic body armor for Rain, Wealth or Treachery: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength at level 25 and Dusk Shroud 77 Strength at level 49.',
  '4-socket non-magic body armor for Fortitude later: Mage Plate 55 Strength, Dusk Shroud 77 / level 49, Wyrmhide 84 / level 50, Scarab Husk 95 / level 51, Archon Plate 103 / level 63 and Wire Fleece 111 / level 53.',
  '4-socket swords for Spirit: Crystal Sword 43 Str, Broad Sword 48 Str, Long Sword 55 Str / 39 Dex and Phase Blade 25 Str / 136 Dex / level 54. A Crystal Sword from Normal Cows or Act 5 drops rolls 4 sockets; low-level Throne skeletons will not.',
  '4-socket shields: Monarch 156 Str / level 54 for Spirit. 3-socket shields for Sanctuary or Ancient\'s Pledge: Large Shield 34, Kite Shield 47, Dragon Shield 91 / level 25 and Monarch 156. 2-socket shields for Rhyme or Splendor: Bone Shield 25, Grim Shield 58 / level 25 and Heater 77 / level 43.',
  '4-socket Flail (41 Str / 35 Dex) for Heart of the Oak; 5-socket Flail, War Scepter (55 Str), Berserker Axe (138 Str / 59 Dex / level 64) or Caduceus (97 Str / 70 Dex / level 66) for Beast.',
  'Polearms for the mercenary: Bill 95 Str / level 25, Partizan 113 Str / 67 Dex / level 23, Battle Scythe, Halberd, War Scythe, Thresher 152 Str / 118 Dex / level 53, Cryptic Axe 165 Str / 103 Dex / level 59, Colossus Voulge 210 Str / 55 Dex / level 48 and Mancatcher 132 Str / 134 Dex / level 55.',
  '3-socket swords or hammers for Lawbringer (Amn Lem Ko, level 43), such as a Phase Blade (25 Str / 136 Dex / level 54) or a hammer.',
  '3-socket non-magic helms for Bulwark, Temper, Cure or Ground: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str / level 25 and any 3-socket pelt. 2-socket non-magic helms for Lore: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Mask 23 and Full Helm 41 Str.',
  'Any item with +2 to All Skills or +Summoning Skills: if you find it and have nothing better, wear it even if it was not made for this build.',
  'A Teleport charge staff (red-background staff) and later Naj\'s Puzzler (Elder Staff 44 Str / 37 Dex / level 78) for weapon swap before Enigma.',
  'Runes to bank: Tal, Eth, Tir, Ral, Ort, Sol, Amn, Thul, Shael, Io, Ko, Lum, Lem, Mal, Pul, Vex, Um, Ber and Jah for the endgame recipes.',
  'Magic and rare jewellery and charms with +skills, resistances, life, FCR, faster run/walk and magic find; keep resistance swaps and magic find charms for the Magic Find variant.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  leveling(),
  runeLevels(),
  hell(13, 9),
  hell(5, 56),
  normal(118, 26),
  nightmare(98, 21),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on pelts, swords, shields, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the pelt, sword and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which pelts, swords and gear to keep',
  keepIntro: 'Keep these bases and socketed items for your pets, shields, mercenary and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
