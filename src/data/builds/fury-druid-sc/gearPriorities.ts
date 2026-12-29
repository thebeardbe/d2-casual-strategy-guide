import type { GearGuide, GearPriority, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFury)
const breakpoints = (): SourceRef => src(SOURCE.maxrollBreakpoints)
const attackSpeed = (): SourceRef => src(SOURCE.maxrollAttackSpeed)
const d2data = (): SourceRef => src(SOURCE.d2data)
const guide = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.furyGuide, ts(minutes, seconds))
const normal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNormal, ts(minutes, seconds))
const scNightmare = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const scHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.scHell, ts(minutes, seconds))
const rotwNormal = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwNormal, ts(minutes, seconds))
const rotwHell = (minutes: number, seconds: number): SourceRef =>
  src(SOURCE.rotwHell, ts(minutes, seconds))

export const GEAR_PRIORITIES: GearPriority[] = [
  {
    name: 'Attack speed from the weapon first',
    why: 'In werewolf form weapon IAS goes straight into the weapon speed modifier, so on-weapon IAS matters far more than off-weapon IAS. Pick a fast base before you worry about off-weapon speed.',
    sources: [attackSpeed(), rotwNormal(9, 44), rotwNormal(10, 52)],
  },
  {
    name: 'The right weapon class',
    why: 'Two-handers that are not swords or spears get the Druid fast two-hander animation: axes, polearms, staves and mauls. Swords and spears are slower and need more Dexterity.',
    sources: [rotwNormal(29, 22), rotwNormal(29, 52), rotwNormal(18, 56)],
  },
  {
    name: 'Werewolf levels are speed and attack rating',
    why: 'Every Werewolf point gives 15% attack rating and can drop an attack frame. Six points already take a Large Axe from 13 to 10 frames.',
    sources: [rotwNormal(10, 5), rotwNormal(10, 19), rotwNormal(31, 17)],
  },
  {
    name: 'Attack rating and character level',
    why: 'Chance to hit is attack rating versus monster defense plus your level versus monster level. Over-levelling is an accuracy stat, and Crescent Moon Ignore Target\'s Defense removes the problem on regular monsters.',
    sources: [normal(17, 19), normal(18, 1), rotwNormal(33, 39), scHell(137, 27)],
  },
  {
    name: 'Cannot Be Frozen is mandatory',
    why: 'A chilled Werewolf loses attack speed. Get Cannot Be Frozen from Death\'s Guard, Raven Frost, Rhyme or a Shael or Cham socket.',
    sources: [guide(12, 5), guide(12, 50), rotwNormal(68, 52)],
  },
  {
    name: 'Crushing blow and Open Wounds',
    why: 'Crushing blow and Open Wounds carry boss and elite fights. Goblin Toe, Black, Duress, Guillaume\'s Face, Gore Rider and Ribcracker are picked for them.',
    sources: [normal(16, 11), normal(16, 34), guide(9, 8), guide(9, 11)],
  },
  {
    name: 'Resistances then max life',
    why: 'Fix resistances first on helm, armor, boots and jewellery, then add life. Maxroll Starter lists attack speed, attack rating, damage, resistances, Cannot Be Frozen and life or attributes.',
    sources: [endgame(), guide(14, 12), guide(15, 2)],
  },
  {
    name: '+ Shape Shifting and Druid skills',
    why: 'Plus skills raise Werewolf, Lycanthropy, Fury and Feral Rage at once. Jalal\'s Mane is the mid-game target and Metamorphosis or a rare +skill pelt is the endgame one.',
    sources: [guide(8, 26), endgame()],
  },
  {
    name: 'Faster Hit Recovery in werewolf form',
    why: 'Aim for 42% FHR for 4 frames or 86% for 3 frames. The Werewolf table is 0 / 9 / 20 / 42 / 86 / 280.',
    sources: [endgame(), breakpoints()],
  },
  {
    name: 'Strength and Dexterity for gear, plus the damage option',
    why: 'Levelling stops at gear requirements and puts the rest into Vitality. Maxroll Standard and Magic Find make an exception by spending 200 to 300 stat points on Strength for Fury damage.',
    sources: [rotwHell(0, 26), guide(6, 33), endgame()],
  },
  {
    name: "Death's Hand and Death's Guard as a 2-piece",
    why: "The two-piece set gives 30 IAS, Cannot Be Frozen and 15 all resistances from gloves and belt. It beats two rare slots early and covers three needs at once.",
    sources: [rotwNormal(68, 13), rotwNormal(69, 18), scNightmare(82, 0)],
  },
  {
    name: 'Charms, leech and magic find last',
    why: 'Charm priorities are max damage, attack rating, life, resistances and hit recovery, then Spiritual skillers endgame. Magic Find only comes after survival and is more efficient on players 1 to 3.',
    sources: [guide(15, 6), guide(15, 14), endgame()],
  },
]

export const KEEP: string[] = [
  'Two-handed axe bases: Large Axe 35 Strength, Battle Axe 54, Giant Axe 70, Great Axe 63 Strength / 39 Dexterity, Bearded Axe 92 Strength / level 25, Tabar 101, Gothic Axe 115 / 79, Ancient Axe 125, Decapitator 189 / 33 and Feral Axe 196 Strength / level 42.',
  'Polearm bases: Voulge 50 Strength, Scythe 41 / 41, Halberd 75 / 47, Bill 95 Strength / level 25, Partizan 113 / 67, Thresher 152 / 118, Cryptic Axe 165 / 103, Ogre Axe 195 / 75 and Colossus Voulge 210 / 55.',
  'Maul bases: Maul 69 Strength, Great Maul 99, War Club 124, Ogre Maul 225 and Thunder Maul 253. A 3-socket maul takes Black.',
  'Staff bases: Quarterstaff 25 Strength / level 23 and Stalagmite 63 Strength / 35 Dexterity / level 49 for Ribcracker, and Archon Staff 34 Strength / level 66 for Eternity or Breath of the Dying.',
  'Two-handed swords are the exception with a slower base animation: Colossus Blade 189 Strength / 110 Dexterity for Unbending Will and Champion Sword 163 / 103.',
  '2-socket white body armor for Stealth and Smoke (Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Strength); 3-socket for Treachery, Duress and Hustle (Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Strength / level 25); 4-socket for Fortitude (Dusk Shroud 77 Strength / level 49, Archon Plate 103 / 63).',
  'Helm and pelt bases: Cap 0, Skull Cap 15, War Hat 20 / level 22, Mask 23, Bone Helm 25, Helm 26, Crown 55, Great Helm 63, Winged Helm 115 / level 25 and Shako 50 / level 43. Pelts are Wolf Head 16, Hawk Helm 20, Antlers 24, Falcon Mask 28, Spirit Mask 30, Hunter\'s Guise 56, Totemic Mask 65, Blood Spirit 86, Earth Spirit 104 and Destroyer Helm 151.',
  'Keep every Druid pelt and check it for +Werewolf, +Lycanthropy, +Fury, +Feral Rage, +Heart of Wolverine or +Oak Sage. Keep white pelts for Charsi imbue and 3-socket pelts for Metamorphosis.',
  'Shields are optional swap only: a 2-socket Bone Shield 25 Strength for Rhyme as a Cannot Be Frozen crutch, and a 4-socket Monarch 156 Strength / level 54 for Spirit or Sanctuary only if you accept the Strength cost.',
  'Jewellery and charms: rare rings with attack rating, life and resistances, Raven Frost (level 45), Highlord\'s Wrath (level 65), Atma\'s Scarab, The Cat\'s Eye, Angelic set pieces, max damage and attack rating charms, resist and life charms, hit recovery charms and Spiritual grand charms of Vita.',
  'Runes to hoard: Tal, Eth, Tir, El, Ith, Nef and Ral early; Shael, Thul, Ort, Amn and Sol for Spirit, Lore and Insight; Lem for Treachery, Um for Crescent Moon or Duress, Ko for Hustle, Lum for Smoke, Fal for Obedience; Io, Cham and Fal for Metamorphosis; Lo, Sur, Ber, Zod and Cham for Fortitude, Eternity, Breath of the Dying and Metamorphosis.',
  'Runewords only work in white or grey bases with the right sockets. Magic blue items and rare drops from the same slot are not bases.',
]

export const KEEP_SOURCES: SourceRef[] = [
  endgame(),
  leveling(),
  attackSpeed(),
  d2data(),
  guide(8, 26),
  guide(12, 5),
  guide(15, 6),
  normal(16, 43),
  scNightmare(82, 0),
  scHell(136, 52),
  rotwNormal(18, 56),
  rotwNormal(29, 22),
  rotwNormal(68, 13),
  rotwNormal(126, 50),
  rotwHell(0, 26),
]

export const GEAR_GUIDE: GearGuide = {
  title: 'What makes gear good',
  hint: 'The stats that matter on weapons, pelts and jewellery, and which bases to keep.',
  intro: 'Check new gear against these stats first, then keep the axes, pelts and runeword bases your plan still needs.',
  priorities: GEAR_PRIORITIES,
  keepTitle: 'Which axes, mauls and pelts to keep',
  keepIntro: 'Keep these two-handed bases, pelts and socketed items for your weapons, armor, shapeshifting helm and mercenary.',
  keep: KEEP,
  keepSources: KEEP_SOURCES,
}
