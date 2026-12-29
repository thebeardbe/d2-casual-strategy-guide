import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollBlizzard)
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

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'charged-bolt-and-den',
    fromLevel: 1,
    toLevel: 5,
    title: 'Charged Bolt and the Den of Evil',
    play: [
      'Stand back and shotgun Charged Bolt into packs; step closer for single targets.',
      'Clear the Den of Evil on players 1 and pick up rings, amulets and charms to sell.',
      'Kill elite groups over single monsters for more experience.',
    ],
    wear: [
      'Wear whatever drops.',
      'Buy a Short Staff of Charged Bolt from Akara when gold allows: +2 costs about 3,400 to 3,500 gold and +3 about 5,500 or more.',
      'Carry both tomes plus life, mana and stamina potions.',
    ],
    lookFor: [
      '2-socket white body armor and 2-socket white helms from Charsi for Stealth and Lore.',
      'A +Charged Bolt Short Staff, 10% Faster Cast Rate rings and amulets, chipped gems and gold.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(6, 12), guide(3, 12), normal(12, 34)],
  },
  {
    id: 'static-field-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Static Field, Frost Nova and the Countess runes',
    play: [
      'Weaken packs and elites with Static Field, slow them with Frost Nova and finish with Charged Bolt.',
      'Put Strangling Gas potions on weapon swap for tanky elites.',
      'Find the Black Marsh waypoint and farm the Countess on players 1, keeping the runes in the stash.',
    ],
    wear: [
      'Any 2-socket helm socketed with Tir for mana per kill or Ral for fire resist, whatever body armor you have, and a 10% FCR ring or amulet if you find one.',
    ],
    lookFor: [
      'Tal, Eth, Ral and Tir runes from the Countess, 2-socket white armor and helms from Charsi each run, a Wand of the Apprentice if you already have one 10% FCR piece, and 3-row belts.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(14, 42), rotwNormal(7, 13), normal(21, 40)],
  },
  {
    id: 'nova-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Nova carries Normal and Stealth comes online',
    play: [
      'Nova is your main clear once you have it; open on elites with Static Field, then Nova.',
      'Keep the Countess loop going until Tal and Eth are banked.',
    ],
    wear: [
      'Stealth in a 2-socket white body armor at level 17, a Gemmed Cap base ready, and any 10% FCR jewellery; 37% FCR is the first comfortable breakpoint.',
    ],
    lookFor: [
      'Tal and Eth for Stealth, a 3-socket white shield, a 2-socket white helm that is not magic for Lore, gold for potions, and sapphires and Tir runes for mana.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(32, 0)],
  },
  {
    id: 'teleport-and-act2-to-act3',
    fromLevel: 18,
    toLevel: 23,
    title: 'Teleport, Radament and the Act 2 to 3 push',
    play: [
      'Use Teleport from level 18 to skip walls and reposition.',
      'Kill Radament for the extra skill point, then play Act 3 with Static Field and Nova.',
      'Act 2 beetles do not fire charged bolts when hit by Static Field.',
      'Aim for at least level 19.8 by the end of Act 3 and use the false Tal Rasha tombs if you need levels.',
    ],
    wear: [
      'A belt from Farah for potion rows, a Gemmed Cap at 19 with Ral for fire resist, Stealth, and 37% FCR if you have it.',
    ],
    lookFor: [
      "A 3-socket white shield, Large Shield 34 Strength or Kite Shield 47 Strength, for Ancient's Pledge, a 2-socket white helm for Lore, a Wand of the Magus from Ormus at level 23 or later if it reaches 63% FCR, Coral and Garnet resist gear, and 10% FCR rings.",
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(50, 53), guide(12, 41), normal(102, 2)],
  },
  {
    id: 'act4-to-act5-and-respec',
    fromLevel: 24,
    toLevel: 26,
    title: 'Act 4 to 5, the socket quest and the Blizzard respec',
    play: [
      'Kill Izual before Diablo for the two skill points.',
      "Finish Act 5 quests 1 and 2 for the Larzuk socket and the Ancient's Pledge runes.",
      'Run the Secret Cow Level for a white Crystal Sword, Broad Sword or Long Sword, socket it with Larzuk and make Spirit.',
      "Kill Throne waves to reach 26, then use Akara's respec into Blizzard before Nightmare.",
    ],
    wear: [
      "Stealth, Gemmed Cap, Ancient's Pledge as soon as the runes and base are ready, Spirit sword at 25, 37% or 63% FCR with jewellery, and a Tir helm for mana per kill.",
    ],
    lookFor: [
      'White Crystal Sword (43 Strength, preferred), Broad Sword (48 Strength) or Long Sword (55 Strength, 39 Dexterity), a white 4-socket polearm or staff for Insight, and levels on Eldritch and Baal waves.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(114, 59),
      normal(116, 2),
      normal(81, 22),
      normal(99, 45),
      normal(115, 13),
    ],
  },
  {
    id: 'nightmare-act1-spirit-lore',
    fromLevel: 27,
    toLevel: 35,
    title: 'Nightmare Act 1, Spirit and Lore',
    play: [
      'Blizzard is your main skill now, so place it between you and melee enemies and on top of ranged packs.',
      'Open on tanky targets with Static Field, whose radius is smaller after the respec, and freeze dangerous packs with Glacial Spike.',
      'Do Nightmare quest 1 for the point, then farm the Nightmare Countess for Tal, Thul, Ort, Amn and Sol.',
    ],
    wear: [
      'Spirit Crystal Sword and Lore Cap as soon as the runes are in, shopped Nightmare resist gear, and Stealth until something better.',
    ],
    lookFor: [
      'Sol and Ort for Lore, Tal Thul Ort Amn for Spirit, extra Ort for recharging the lower resist wand, a red-background Wand of Lower Resistance from Akara or Drognan before level 36, 10% FCR rings and amulets, Skin of the Vipermagi, and a 3-socket helm for a mercenary Bulwark.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nightmare(18, 53),
      rotwNightmare(1, 23),
      nightmare(7, 27),
      nightmare(87, 40),
    ],
  },
  {
    id: 'blizzard-maxed-and-nightmare-road',
    fromLevel: 36,
    toLevel: 50,
    title: 'Blizzard maxed, Cold Mastery and the Nightmare road to Hell',
    play: [
      'Keep pressing Nightmare with Blizzard, Static Field and Teleport.',
      'In the Nightmare Chaos Sanctuary kill Lord de Seis first: he can spawn cold immune, and if he does, reset the area.',
      'Complete all Nightmare skill quests.',
      'Use the lower resist wand on act bosses and tanky monsters from 36 on.',
    ],
    wear: [
      "Spirit sword, Lore, Ancient's Pledge or Moser's Blessed Circle with diamonds, res-capped shopped gloves, boots and belt, 63% FCR, and Insight on the mercenary.",
    ],
    lookFor: [
      "Insight runes for the mercenary (Ral Tir Tal Sol), a 4-socket polearm base, Moser's, Lidless Wall, The Oculus, Magefist, Trang-Oul's Claws, Skin of the Vipermagi, a 10% FCR ring to finish 63%, and plus-skill amulets.",
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nightmare(31, 45),
      guide(15, 53),
      nightmare(39, 52),
      nightmare(27, 36),
      nightmare(107, 4),
    ],
  },
  {
    id: 'fire-secondary-and-hell-start',
    fromLevel: 51,
    toLevel: 62,
    title: 'The fire secondary and the first steps of Hell',
    play: [
      'Your fire secondary comes online with Fire Mastery, the Meteor prerequisites and then Meteor to answer cold immunes.',
      'In Hell skip cold immunes by default, use Telekinesis knockback stun and let the mercenary finish them, and skip the Hell Den of Evil until Meteor is level 10 or higher.',
      'Farm Hell Andariel, Mephisto and Pindleskin once you arrive; those are the starter spots.',
    ],
    wear: [
      "Spirit sword, Lore or a res rare helm, Ancient's Pledge or Moser's, 63% FCR, res-capped shopped gear, lower resist wand on swap, and Insight or Obedience on the mercenary.",
    ],
    lookFor: [
      'Hell 4-socket Monarch (156 Strength) for a Spirit shield, Harlequin Crest (62), Sandstorm Trek (64), Treachery or Duress bases for the mercenary, 4-socket elite polearm bases, Um and other Hellforge runes, and Terror Zone sunder charms.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      endgame(),
      hell(13, 31),
      rotwHell(16, 54),
      rotwHell(1, 40),
      hell(12, 23),
      hell(38, 22),
      hell(82, 53),
    ],
  },
  {
    id: 'hell-act1-to-act3',
    fromLevel: 63,
    toLevel: 70,
    title: 'Hell Act 1 to 3 and the second respec',
    play: [
      'Clear Hell Act 1 and 2 non-immune packs; the level 64 Fire Wall respec at Nightmare Akara is the MrLlama alternative, while this plan keeps Meteor until level 75.',
      'Reroll Ancients until Talic and Madawc are not cold immune; Korlic is always cold immune and is killed with the fire skill.',
      'Or Teleport past packs and let the mercenary fight.',
    ],
    wear: [
      "60 Strength for shopped gear is enough, 63% FCR minimum, Moser's with diamonds or Ancient's Pledge, a 3-socket helm with a 15 all res jewel and a perfect ruby or Ort if Lore is not made, a prismatic amulet from perfect gems, and 20 fire res and 10 FCR rings.",
    ],
    lookFor: [
      "Um rune from the Hellforge, put it in a helm or build Crescent Moon for the mercenary, Spirit Monarch base, Tal Rasha's pieces, Trang-Oul's Claws, Magefist, Waterwalk or Natalya's boots, and a cold sunder charm in Terror Zones.",
    ],
    derived: true,
    sources: [
      hell(42, 9),
      hell(79, 30),
      hell(13, 57),
      hell(1, 20),
      hell(80, 30),
      hell(38, 22),
      hell(82, 53),
      hell(58, 19),
      rotwHell(73, 37),
      leveling(),
    ],
  },
  {
    id: 'hell-act4-to-act5-and-endgame-respec',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Act 4 and 5, Ancients, Baal and the endgame respec',
    play: [
      'Static Field and lower resist the wave bosses, keep Blizzard on Baal and Teleport away from the clone.',
      'Chug thawing potions before Baal; his cold attack is the one that kills.',
      'At 75, respec at Akara into the pure cold endgame build.',
    ],
    wear: [
      'Spirit sword, Spirit Monarch if you have the 156 Strength, plus-skill helm, res-capped shopped gloves, boots and belt, and Insight or Infinity on a Might mercenary.',
    ],
    lookFor: [
      "Harlequin Crest, Nightwing's Veil (67), Mara's Kaleidoscope (67), Death's Fathom (73), Ormus' Robes (75), Cold Rupture (75), Chains of Honor base, and Andariel's Visage and Fortitude for the mercenary.",
    ],
    derived: true,
    sources: [
      hell(75, 18),
      hell(77, 7),
      hell(78, 46),
      hell(79, 4),
      endgame(),
      leveling(),
      rotwHell(71, 41),
    ],
  },
]
