import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollFissure)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const normal = (minutes: number, seconds: number) => src(SOURCE.scNormal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) =>
  src(SOURCE.scNightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.scHell, ts(minutes, seconds))
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'act-1-opener',
    fromLevel: 1,
    toLevel: 9,
    title: 'Act 1 Normal and the first runeword bases',
    play: [
      'Run Act 1 Normal on players 8. Kill unique packs and champions rather than white monsters for better experience.',
      'Cast Firestorm point-blank on packs and bosses, and clear the Den of Evil for the skill point.',
      'Take the skill shrine in the Den when it is present.',
    ],
    wear: [
      'Wear whatever drops and use Firestorm in hand. Drop a small shield if blocking interrupts your casts and running.',
    ],
    lookFor: [
      'A 2-socket grey Short Staff from Akara after the Den and a 2-socket grey body armor and helm from Charsi or drops.',
      'Gold, resist charms and every Druid pelt you see, checking for +Firestorm or +Fissure staffmods.',
      'Chipped gems and jewels to sell or keep for crafting.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(21, 4),
      normal(7, 32),
      normal(4, 1),
      normal(2, 19),
      normal(28, 35),
      d2data(),
    ],
  },
  {
    id: 'countess-stealth-leaf',
    fromLevel: 10,
    toLevel: 19,
    title: 'Countess runs, Stealth and Leaf',
    play: [
      'Push through the Black Marsh and Forgotten Tower. Farm the Countess on players 1 for runes and clear trash on players 8.',
      'Use Fissure in dense packs and Molten Boulder on fire-resistant targets and narrow lines.',
      'Fight Andariel with Firestorm point-blank and keep moving out of her poison clouds.',
    ],
    wear: [
      'Equip Stealth at level 17 and Leaf at level 19. Wear any 10 FCR rings or amulet you find.',
    ],
    lookFor: [
      'Tal, Eth, Tir and Ral runes for Stealth, Leaf and an optional Ral helm.',
      'A 2-socket grey staff base from the Tower or shop.',
      'Druid pelts with +Fissure, +Volcano or +Firestorm staffmods. Save white pelts for the Charsi imbue.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(23, 57),
      normal(27, 40),
      normal(46, 33),
      normal(53, 38),
      normal(30, 23),
      d2data(),
    ],
  },
  {
    id: 'act-2-to-5-normal',
    fromLevel: 20,
    toLevel: 26,
    title: 'Acts 2 to 5 Normal and the teleport staff',
    play: [
      'Keep players 8 through Acts 2 to 5. Use Fissure on packs, Firestorm on bosses and Molten Boulder through the Maggot Lair and Arcane corridors.',
      'Shop a Battle Staff of Teleportation from Ormus and use it to reposition or escape.',
      'Hire an Act 2 mercenary in Act 4 and give him a Pike from Halbu.',
    ],
    wear: [
      'Wear Leaf, Stealth, an Ancients\' Pledge Large or Kite Shield and a 2-socket Ral helm if you have the rune.',
      'Add magic or rare boots and a belt with resistances.',
    ],
    lookFor: [
      'A 3-socket Large Shield or Kite Shield from Farah for Ancients\' Pledge.',
      'A Battle Staff of Teleportation from Ormus between level 20 and 23 while staves show red.',
      'A Crystal Sword or Broad Sword in Normal Cows for Spirit and a 2-socket pelt for Lore.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(60, 7),
      normal(121, 24),
      normal(117, 24),
      normal(147, 11),
      normal(145, 31),
      normal(149, 36),
      normal(100, 25),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act-1-2',
    fromLevel: 27,
    toLevel: 36,
    title: 'Nightmare Acts 1 and 2 with Spirit and Lore',
    play: [
      'Clear Nightmare Acts 1 and 2. Shop resist boots, belt and gloves, then run the Countess on players 1 for Spirit and Lore runes before pushing on players 5 to 8 where safe.',
      'Use Fissure as the main clear and Volcano for physical damage on fire immunes.',
      'Use Lower Resist wand charges on resistant packs.',
    ],
    wear: [
      'Make Spirit in a Crystal Sword and Lore in a pelt. Keep Leaf until Acts 3 or 4 Nightmare when you want shield safety.',
      'Shop Coral gloves, a Coral belt and Russet boots of haste from Charsi or Gheed in Nightmare.',
    ],
    lookFor: [
      'Tal, Thul, Ort, Amn and Sol runes for Spirit, Lore and Insight.',
      'A 4-socket Crystal or Broad Sword and a 4-socket polearm for Insight.',
      '10 FCR rings, a crafted caster amulet, Magefist or Bloodfist, and Jalal\'s Mane or Skin of the Vipermagi from Nightmare Mephisto.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      nightmare(2, 3),
      nightmare(20, 20),
      nightmare(22, 28),
      nightmare(47, 49),
      nightmare(49, 43),
      nightmare(111, 45),
      hell(2, 50),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act-3-4',
    fromLevel: 37,
    toLevel: 45,
    title: 'Nightmare Acts 3 and 4 with Spirit and shield',
    play: [
      'Swap from Leaf to Spirit sword plus shield for more safety through Acts 3 and 4 Nightmare.',
      'Use Fissure on packs and Volcano or Molten Boulder on fire immunes. Keep Oak Sage up if you have it and recast it when it dies.',
      'Farm Nightmare Mephisto and Andariel for gear once you can clear them safely.',
    ],
    wear: [
      'Wear Spirit sword, an Ancients\' Pledge or Spirit shield, and Lore or Stealth until a better armor drops.',
      'Carry resist charms to keep resistances up.',
    ],
    lookFor: [
      'Jalal\'s Mane, Skin of the Vipermagi, Goldwrap and Stone of Jordan from Nightmare Mephisto and Andariel.',
      '20 or more resistance shields and FCR rings and amulets.',
      'A 2-socket pelt for Lore and elemental skiller charms.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      nightmare(12, 37),
      nightmare(51, 47),
      normal(41, 11),
      nightmare(61, 19),
      nightmare(59, 5),
      nightmare(111, 45),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act-5-gear',
    fromLevel: 46,
    toLevel: 56,
    title: 'Nightmare Act 5 and gear upgrades',
    play: [
      'Clear Nightmare Act 5 and farm Eldritch on players 8 for levels.',
      'Run Nightmare Mephisto for gear. Fissure still clears dense areas while Volcano climbs toward 20.',
      'Avoid standing in doll packs.',
    ],
    wear: [
      'Wear Spirit, Lore, Stealth, Skin of the Vipermagi or Que-Hegan\'s Wisdom, FRW boots and FCR gloves, rings and amulet.',
    ],
    lookFor: [
      'Harlequin Crest, Ravenlore, a 3-socket pelt for Flickering Flame and a Vex rune.',
      'Que-Hegan\'s Wisdom Mage Plate at 55 Strength and 40 or more all resistance shields.',
      'Elemental skiller charms.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      nightmare(86, 55),
      nightmare(135, 28),
      nightmare(112, 32),
      nightmare(8, 11),
      nightmare(141, 51),
      d2data(),
    ],
  },
  {
    id: 'hell-act-1-2',
    fromLevel: 57,
    toLevel: 66,
    title: 'Hell Acts 1 and 2 and immunity tools',
    play: [
      'Enter Hell and drop to players 1 around fire immunes. Use Volcano, Molten Boulder, Armageddon and your mercenary against them.',
      'Skip unique packs that are immune to both fire and physical damage.',
      'Run Stony Tomb on players 1 for density and no native fire immunes, and use a Lower Resist wand on resistant packs.',
    ],
    wear: [
      'Wear Spirit, Lore or Que-Hegan\'s Wisdom, an Ancients\' Pledge or Spirit shield, resistance gear, a teleport staff and a Lower Resist wand on swap.',
    ],
    lookFor: [
      '4-socket polearms and swords, Lum, Mal, Ist, Ohm and Lo runes, skillers, fire facets and Ravenlore, Jalal\'s Mane or Harlequin Crest.',
      '60 Strength Hell shop plated belts and gloves and Hell resistance boots.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      hell(4, 10),
      hell(7, 24),
      hell(22, 11),
      hell(42, 23),
      hell(44, 30),
      hell(2, 18),
      hell(13, 28),
      hell(169, 57),
      hell(3, 6),
      d2data(),
    ],
  },
  {
    id: 'hell-act-3-4',
    fromLevel: 67,
    toLevel: 71,
    title: 'Hell Acts 3 and 4 with Oak Sage and Grizzly',
    play: [
      'Collect Lam Esen\'s Tome in Act 3 and run Lower Kurast for runes, bases and charms.',
      'Cheese Hell Mephisto from range with Lower Resist plus Fissure and Volcano.',
      'Clear Chaos Sanctuary slowly with physical skills, pull packs apart and keep a safety town portal open. Oak Sage is online; Grizzly joins at 69 as a tank.',
    ],
    wear: [
      'Wear full resistance gear in the teens to 60s, Spirit plus shield, Lore or Que-Hegan\'s Wisdom and FRW boots.',
      'Keep thawing and antidote potions for your mercenary.',
    ],
    lookFor: [
      'Hell Mephisto and Chaos drops, 4-socket Monarchs at 156 Strength, Heart of the Oak runes and Enigma, Phoenix and Infinity runes.',
      'Elemental skiller charms and fire facets.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      hell(90, 50),
      hell(100, 54),
      hell(114, 17),
      hell(120, 35),
      hell(138, 40),
      hell(125, 23),
      d2data(),
    ],
  },
  {
    id: 'hell-act-5',
    fromLevel: 72,
    toLevel: 74,
    title: 'Hell Act 5 and Baal',
    play: [
      'Farm Eldritch on players 1 or 3 to 5 for levels and keep Grizzly in front to tank the Ancients while you lead them through Fissure and Volcano.',
      'Against Baal waves use Lower Resist and re-summon tanks. Drag the last wave outside the throne room to skip it.',
      'Drink thawing potions before Baal and swap to resistance gear for the fight.',
    ],
    wear: [
      'Wear your best resistance and life gear, Spirit and Lore or Que-Hegan\'s Wisdom, with a teleport staff and Lower Resist wand on swap.',
    ],
    lookFor: [
      'Runes for endgame runewords, Cow Level bases, Gheed\'s Fortune, skillers, a sunder charm, Monarchs and 3-socket pelts.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      endgame(),
      hell(128, 7),
      hell(130, 57),
      hell(134, 24),
      hell(141, 29),
      hell(151, 38),
      hell(159, 55),
      hell(168, 32),
      d2data(),
    ],
  },
  {
    id: 'endgame-transition',
    fromLevel: 75,
    toLevel: 75,
    title: 'Level 75 and the endgame switch',
    play: [
      'Finish all quest skill points and start the Starter farming stops: Eldritch, Shenk, Pindleskin, Stony Tomb, Flayer Jungle, Lower Kurast, Countess, Andariel and Secret Cow Level.',
      'Use players 1 for Starter survival and raise to players 3 to 5 or 5 to 8 only where damage and resists allow.',
    ],
    wear: [
      'Starter setup: Spirit Crystal Sword, Ancients\' Pledge Kite Shield, Lore Antlers with +Fissure, Stealth, FCR and resistance rare belt, rings and amulet, FRW boots and a teleport staff on swap.',
      'Give the mercenary Insight, Treachery and Bulwark.',
    ],
    lookFor: [
      'Flickering Flame, Ravenlore, Jalal\'s Mane, Harlequin Crest, Heart of the Oak runes, Enigma, Phoenix, Infinity, skillers, Hellfire Torch, Annihilus and Flame Rift.',
      '4-socket Monarch, Flail and polearm bases.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      hell(128, 7),
      hell(130, 57),
      d2data(),
    ],
  },
]
