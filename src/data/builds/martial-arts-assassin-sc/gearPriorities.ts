import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollPS)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: '+Martial Arts and +All Skills',
    why: 'Every charge-up damage scales with its own level and gets synergy from Phoenix Strike, so +Martial Arts and +All Skills are your damage stats. Claw and glove staffmods and rare amulets are the easy sources.',
    sources: [maxroll(), d2data()],
  },
  {
    name: 'Claw staffmods to check',
    why: 'Check claws for +Phoenix Strike, +Claws of Thunder, +Weapon Block, +Fade, +Martial Arts and 20% increased attack speed before you keep or socket one.',
    derived: true,
    sources: [maxroll()],
  },
  {
    name: 'Attack rating is a real damage stat',
    why: 'Finishers always hit while you have charges, but charge-ups need to land. Chance to hit was 80% in Act 5 Normal and 40% at level 61 in a level 85 Hell area; Claw Mastery, Dragon Claw or Talon levels, Blessed Aim and Angelic Halo plus Angelic Wings are the fixes.',
    sources: [rotwNormal(6028), hell(8485), maxroll(), normal(4252)],
  },
  {
    name: 'Faster claw bases matter more than weapon damage',
    why: 'Blade Talons are -20, Greater Claws -20, Greater Talons -30 and Runic Talons -30. Greater Talons and Runic Talons are the best bases, and Blade Talons are the cheap value pick.',
    sources: [maxroll(), nightmare(979), nightmare(994), nightmare(1018), d2data()],
  },
  {
    name: 'Weapon damage is mostly irrelevant',
    why: "Physical weapon damage barely matters because the damage is elemental, except on kicks where Dragon Tail's explosion uses physical damage.",
    sources: [nightmare(994), rotwHell(404)],
  },
  {
    name: 'Cannot Be Frozen is mandatory',
    why: 'Being frozen slows charging and movement, so cover it with Rhyme, The Spirit Shroud, Raven Frost or the Death\'s Hand and Death\'s Guard pair.',
    sources: [nightmare(853), maxroll()],
  },
  {
    name: 'Resistances before Nightmare and Hell',
    why: 'Cap cold, fire and lightning at 75% before Nightmare and Hell. Thawing and antidote potions add 50 resistance for 30 seconds and help your mercenary too.',
    sources: [rotwNightmare(32), rotwHell(787), maxroll()],
  },
  {
    name: 'Life first, then damage',
    why: 'Every spare stat point goes into Vitality for 3 life each, and gear life plus resistances is the Hell survival kit because you fight in melee range.',
    sources: [rotwHell(12534), d2data()],
  },
  {
    name: 'Mana after each kill works',
    why: 'Three mana per kill on a claw was huge and five per kill removed mana potions, so claws and rings with mana after each kill are real quality of life.',
    sources: [normal(6291)],
  },
  {
    name: 'IAS pushes attack speed',
    why: 'Burst of Speed covers most attack speed; with Blade Talons and 20 gear IAS, Burst of Speed 4 reaches 9 frames per attack. Burst of Speed 7 would need 30 gear IAS for the next step.',
    sources: [rotwNormal(970), nightmare(4936)],
  },
  {
    name: 'Crushing blow for bosses and council',
    why: 'The Strength claw (Amn and Tir) gives 25% crushing blow and the HC Hell run read about 40% on its setup. Keep one on swap for bosses and Travincal.',
    sources: [normal(1811), hell(6486), rotwHell(12031)],
  },
  {
    name: "Death's Hand and Death's Guard pair",
    why: "Together they give Cannot Be Frozen, 30% increased attack speed and +15 all resistances, and the sash can be upgraded to a Demonhide Sash to stay endgame-viable in the same slot.",
    sources: [rotwNightmare(934), maxroll()],
  },
  {
    name: 'Low requirements and Mosaic',
    why: 'Blade Talons 50/50 versus Greater Talons 79/79 is 60 stat points, or 180 life. Mosaic changes the rules when available offline or non-Ladder: 50% chance for finishers not to consume charges, +2 Martial Arts and 20% IAS, and two claws give full charge uptime.',
    sources: [d2data(), maxroll(), rotwNormal(6079)],
  },
]

export const KEEP: string[] = [
  'Claw bases in requirement order: Katar 20/20, Wrist Blade 33/33, Hatchet Hands 37/37, Cestus 42/42, Claws 46/46, Blade Talons 50/50, Scissors Katar 55/55, Quhab 57/57 level 21, Wrist Spike 66/66 level 24, Fascia 69/69 level 27 and Hand Scythe 73/73 level 30, all with equal Strength and Dexterity.',
  'Higher claw bases worth keeping: Greater Claws 76/76 at level 33 and speed -20, Greater Talons 79/79 at level 37 and speed -30, Scissors Quhab 82/82 level 40, Suwayyah 99/99 level 44, Wrist Sword 105/105 level 46, War Fist 108/108 level 51, Battle Cestus 110/110 level 54, Feral Claws 113/113 level 58, Runic Talons 115/115 at level 60 and speed -30, and Scissors Suwayyah 118/118 level 64.',
  'Keep 3-socket claws in Blade Talons, Greater Claws, Greater Talons or Runic Talons for Pattern (Tal, Ort, Thul, level 23) and Mosaic (Mal, Gul, Amn, level 53, offline or non-Ladder).',
  'Keep 2-socket claws for Strength (Amn, Tir, level 25) and Malice on swap or for crushing blow.',
  'Keep magic and rare claws with +Martial Arts, +Phoenix Strike, +Claws of Thunder, +Weapon Block, +Fade, 20% increased attack speed or attack rating.',
  'Keep 4-socket swords for Spirit and Call to Arms: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, and Phase Blade 25 Strength and 136 Dexterity for the fastest base.',
  "Keep 3-socket shields for Ancient's Pledge: Kite Shield 47 Strength with no movement penalty is preferred, and Large Shield 34 Strength is the fallback with a 5% movement penalty.",
  'Keep a 2-socket Bone Shield (25 Strength) or Grim Shield (58 Strength, level 25) for Rhyme and its Cannot Be Frozen.',
  'Keep 2-socket gray body armor for Stealth: Quilted 12, Leather 15, Hard Leather 20, Studded 27 and Ring Mail 36 Strength; a 3-socket Light Plate (41 Strength) for Treachery and a 3-socket Mage Plate (55 Strength, level 25) for Enigma.',
  'Keep a 4-socket Monarch (156 Strength, level 54) for Spirit Monarch only when you are ready for the Strength cost on swap or the Magic Find setup.',
  'Keep 2-socket helms for Lore (Cap 0, Skull Cap 15, War Hat 20 Strength and level 22 up to Full Helm 41 Strength) and circlet-class bases for magic and rare helms: Circlet level 16, Coronet level 39, Tiara level 52 and Diadem level 64 at 0 Strength.',
  'Keep 4-socket polearms for the mercenary: Bill 95 Strength and level 25, Partizan 113 Strength and 67 Dexterity at level 23, and Thresher 152 Strength and 118 Dexterity at level 53 for Infinity.',
  "Keep Death's Hand plus Death's Guard (level 6), Hsarus' Iron Heel plus Iron Stay (level 3), Angelic Halo plus Angelic Wings (level 12) and Cow King's Hide (level 18); resistance, life, faster run/walk, IAS and attack rating boots, gloves, belts, rings and amulets; Martial Arts grand charms, resist and life small charms and magic find small charms; and 1 chipped gem plus 1 Ort rune for recharging Teleport and Lower Resist items.",
]

export const KEEP_SOURCES: SourceRef[] = [
  maxroll(),
  normal(1755),
  normal(1811),
  normal(7303),
  nightmare(979),
  nightmare(1018),
  nightmare(4668),
  nightmare(13040),
  hell(34),
  hell(6486),
  rotwNormal(6079),
  rotwNormal(8741),
  rotwNightmare(934),
  rotwHell(629),
  rotwHell(7076),
  rotwHell(9428),
  leveling(),
  d2data(),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on claws, armor and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the claw and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which claws and gear to keep',
  keepIntro: 'Keep these bases and socketed items for your claws, runewords, shield swaps and resistance crafts.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
