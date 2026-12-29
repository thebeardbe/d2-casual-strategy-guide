import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxroll = (): SourceRef => src(SOURCE.maxrollStrafe)
const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nm1 = (at: number): SourceRef => src(SOURCE.nightmare1, at)
const nm2 = (at: number): SourceRef => src(SOURCE.nightmare2, at)
const hell1 = (at: number): SourceRef => src(SOURCE.hell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.hell2, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.rotwHcNormal, at)
const hcNm = (at: number): SourceRef => src(SOURCE.rotwHcNightmare, at)
const hcHellPrep = (at: number): SourceRef => src(SOURCE.rotwHcHellPrep, at)
const hcHell = (at: number): SourceRef => src(SOURCE.rotwHcHell, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, { note: 'Base item requirements for wear and look-for picks.' })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Throw your starting javelins until a bow drops, then switch to shooting from range.',
      'Clear the Den of Evil at players 1 because a players 8 Den takes too long and is not worth it.',
      'Focus on elite packs and boss groups for experience while learning the bow timing.',
    ],
    wear: [
      'Wear the best bow that drops, plus your starting buckler and javelins early on.',
      'Keep any life or resistance gear you find and carry both tomes and potions.',
    ],
    lookFor: [
      'White or grey 2-socket body armor and a 2-socket Cap from Charsi for Stealth; never magic items.',
      'A Hunter\'s Bow with 28 Dexterity and -10 speed.',
      'Chipped gems and every rune you see.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      hcNormal(238),
      hcNormal(185),
      hcNormal(407),
      normal(159),
      d2data(),
    ],
  },
  {
    id: 'multiple-shot-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Multiple Shot and the Countess',
    play: [
      'Use Multiple Shot at 6 alongside Dodge; its mana cost climbs with each skill level, so keep mana potions ready.',
      'Farm the Rakinishu pack in the Stony Field for its 500% experience to about level 14.',
      'Grab experience shrines in the Stony Field, Cold Plains and Blood Moor, and run the Countess at players 1 for rune drops.',
    ],
    wear: [
      'A 3-socket Gemmed Hunter\'s Bow with Tal runes if you have them, or rubies and sapphires.',
      'A 12-slot belt once Strength reaches 25, plus any life and resistance rings you find.',
    ],
    lookFor: [
      'Tal, Eth, Ral, Tir and Sol runes from the Countess.',
      '2-socket body armor and Cap bases for Stealth.',
      'Mana per kill jewels and Tir runes, and an extra bow for when one runs low on durability.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      hcNormal(667),
      hcNormal(1246),
      hcNormal(468),
      hcNormal(618),
      hcNormal(702),
      hcNormal(1534),
      normal(2644),
      guide(292),
      d2data(),
    ],
  },
  {
    id: 'avoid-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Avoid and Stealth',
    play: [
      'Multiple Shot handles packs and Critical Strike adds damage; Avoid at 12 is your first defensive passive.',
      'Shop Elzix in Act 2 for a 3-slot belt and magic find or attack rating gloves and boots.',
      'Start drinking mana potions seriously; Multiple Shot costs 4 mana plus 1 per level.',
    ],
    wear: [
      'Stealth as soon as it is usable at 17 (Tal 17 plus Eth 15, 25% FRW, 25% FCR, 25% FHR, 6 Dexterity).',
      'A 3-socket Tal or ruby bow until a better base drops.',
    ],
    lookFor: [
      '2-socket Studded Leather or Breast Plate bases and Tal and Eth runes.',
      'Belts, boots and gloves with resistances or magic find at vendors.',
      'Any rare bow with damage or attack rating.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(1846),
      normal(4948),
      hcNormal(2910),
      hcNormal(2997),
      hcNormal(3944),
      d2data(),
    ],
  },
  {
    id: 'guided-arrow-acts-2-4',
    fromLevel: 18,
    toLevel: 24,
    title: 'Guided Arrow and Acts 2 to 4',
    play: [
      'Cold Arrow, Guided Arrow and Penetrate open at 18; Guided Arrow is the single-target and boss shot.',
      'Evade opens at 24 and leads toward Valkyrie later, and you can also start Strafe if you want it.',
      'Shop a Teleport staff at Ormus between level 20 and 23; only check red-background staves because they need level 24.',
      'Reach at least level 25 before Act 5 or you get no experience there.',
    ],
    wear: [
      'Stealth, a rare circlet or helm with resistances, and a life or resistance amulet.',
      'Teleport staff on swap from 24; recharge it with one chipped gem and one Ort rune in the cube.',
    ],
    lookFor: [
      'Exceptional bow bases and a rare or magic bow upgrade.',
      'Angelic Halo and Angelic Wings from Normal Mephisto for attack rating per level.',
      'Charms with max damage and attack rating.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(4463),
      normal(7871),
      normal(6983),
      normal(8217),
      normal(9199),
      nm1(8904),
      hcNormal(6489),
      d2data(),
    ],
  },
  {
    id: 'finish-normal-nightmare',
    fromLevel: 25,
    toLevel: 30,
    title: 'Finish Normal and enter Nightmare',
    play: [
      'Run the Secret Cow Level after Baal for levels and bases, and farm Normal Mephisto for uniques and jewellery.',
      'Pierce opens at 30 as the passive that makes every arrow hit more targets.',
      'Finish Normal around 29 to 30 and enter Nightmare, but expect to go back to Normal to level if Nightmare feels rough.',
    ],
    wear: [
      'A Zephyr bow is a reasonable stopgap (Ort 21 plus Eth 15, 25% IAS, 25% FRW, 66 attack rating).',
      'A 2-socket or 3-socket helm with Tal runes for mana per kill.',
      'Stealth and any resistance rings, amulet and charms you have collected.',
    ],
    lookFor: [
      'Shael, Amn and Sol runes for Peace and Insight.',
      'Exceptional bow bases: Razor Bow 25/62, Double Bow 58/73 and Cedar Bow 53/49.',
      'A 3-socket Breast Plate and 4-socket bow bases for the next runewords.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      normal(12647),
      normal(8934),
      nm1(7978),
      normal(13684),
      normal(3237),
      normal(13712),
      nm1(1256),
      d2data(),
    ],
  },
  {
    id: 'nightmare-runes-respec',
    fromLevel: 31,
    toLevel: 37,
    title: 'Nightmare runes and the respec',
    play: [
      'Farm the Nightmare Countess at players 1 for Shael, Io, Sol, Thul and Amn, and run Normal cows for mid-level bows.',
      'Use terror zones after Baal for experience when a good map rolls.',
      'Clear the Nightmare Den of Evil for its skill point.',
      'Use the optional free Akara respec at 37 before the tower run to fix stats and skills for Sigon\'s and a better bow.',
    ],
    wear: [
      'Stealth until Peace exists, then Peace in a 3-socket Breast Plate (+2 Amazon skills, 2% level 15 Valkyrie on striking).',
      'Sigon\'s Gage and Sigon\'s Wrap at 60 Strength for the 30% IAS and attack rating partial bonus.',
    ],
    lookFor: [
      'A 4-socket Double Bow or Razor Bow for Insight.',
      '3-socket body armor bases and boots with 30 to 40% faster run/walk.',
      'Sigon\'s Visor for attack rating per level and a Lum rune for Smoke.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nm1(5083),
      nm1(2179),
      nm1(2036),
      nm1(2824),
      nm1(4941),
      nm1(5236),
      hcNm(3826),
      nm1(5275),
      nm1(7488),
      nm2(1631),
      d2data(),
    ],
  },
  {
    id: 'insight-nightmare-act2-3',
    fromLevel: 38,
    toLevel: 45,
    title: 'Insight and Nightmare Act 2 and 3',
    play: [
      'Build Insight in a Double Bow as the main weapon (Ral, Tir, Tal, Sol); D2R allows bows, for mana and damage.',
      'Farm Nightmare Mephisto at players 1 for uniques and buy cheap magic find boots and gloves from Elzix.',
      'Clear Lower Kurast poppables for charms, gems, bases and runes.',
      'Take Peace and Hearth in the helm slot when you can; prefer Cannot Be Frozen over +1 skills.',
    ],
    wear: [
      'Insight bow, Peace, dual Sigon\'s pieces and 25% or more FRW boots with resistance.',
      'Hearth in a 3-socket helm (Shael 29, Io 35, Thul 23) for Cannot Be Frozen and cold resist.',
      'Teleport staff on swap for travel and skipping packs.',
    ],
    lookFor: [
      'Elite bow bases and 3-socket helm bases for Hearth or Bulwark.',
      'An Io rune for Hearth or Bulwark (Shael, Io, Sol).',
      'Boots with 40% faster run/walk (they start spawning around level 46) and Lum and Ko for Smoke or Treachery.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      maxroll(),
      nm1(6956),
      hcNormal(10324),
      nm2(2560),
      nm2(2855),
      nm1(7240),
      nm1(7087),
      nm1(8187),
      nm1(8593),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act4-5',
    fromLevel: 46,
    toLevel: 56,
    title: 'Nightmare Act 4 and 5',
    play: [
      'Shop 40% faster run/walk boots at level 49 in Nightmare Act 1.',
      'Let Penetrate and Guided Arrow carry your accuracy while pushing Act 4 Diablo, Act 5 and the Ancients.',
      'Nightmare Baal falls around level 57 and a half.',
    ],
    wear: [
      'Peace, dual Sigon\'s, the Insight bow, and shopped resistance boots and a resistance or life amulet.',
      'Keep Hearth or a Cannot Be Frozen source on the character, and teleport staff on swap.',
    ],
    lookFor: [
      'A 3-socket non-magic body armor for Treachery (Shael 29, Thul 23, Lem 43) or Duress (Shael, Um, Thul).',
      'Elite bow bases at level 55 and up.',
      'A 3-socket helm for Hearth and a Lum or Ko rune.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      nm2(1554),
      nm2(4240),
      nm2(5152),
      nm2(7015),
      nm2(3762),
      d2data(),
    ],
  },
  {
    id: 'hell-act1-2',
    fromLevel: 57,
    toLevel: 66,
    title: 'Hell Act 1 and 2',
    play: [
      'Do not rush into Hell at 57; physical characters do better with a little extra level.',
      'Farm the Hell Tower at players 1 for Pul, Lum, Ko or Shael and the elite bow drop.',
      'Clear Lower Kurast poppables at players 7 or 8 for charms and bases.',
      'Use the second free respec at the end of Hell Act 1 if you want to rebuild for the Hell push.',
      'Terror zones are open after Nightmare Baal; use them for experience when they roll well.',
    ],
    wear: [
      'Peace or Treachery, Insight or a better rare or unique bow, Cannot Be Frozen from Hearth, Death\'s Guard or Raven Frost (45), and capped resistances.',
      'Keep the teleport staff on swap and use guided shots to pull packs carefully.',
    ],
    lookFor: [
      'Blade Bow 76/119, Diamond Bow 89/132, Cliffkiller 80/95 or Buriza-Do Kyanon 110/80 (both level 41), and Witchwild String 65/80 (level 39).',
      'A 4-socket body armor for Treachery or Duress.',
      'Charms with max damage and attack rating, and Raven Frost for Cannot Be Frozen.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      maxroll(),
      hell1(605),
      hell1(1847),
      hell1(6295),
      hell1(3301),
      hell1(331),
      normal(12157),
      d2data(),
    ],
  },
  {
    id: 'hell-act3-5',
    fromLevel: 67,
    toLevel: 75,
    title: 'Hell Act 3 to 5',
    play: [
      'Clear Travincal, Mephisto, the Chaos Sanctuary, the Hellforge and the Ancients.',
      'Farm Eldritch next to the waypoint, Hell Countess and Lower Kurast for bases, runes and charms.',
      'Decide whether you like Strafe for the Hell push; it adds attack rating but roots you in place.',
      'Use Valkyrie as a recastable tank instead of waiting on Peace\'s proc.',
    ],
    wear: [
      'Treachery (45% IAS and Fade) or Peace, Insight or Cliffkiller, and the Sigon\'s pair.',
      'A resistance belt and boots, plus Guillaume\'s Face or a 3-socket jeweled helm if you have one.',
    ],
    lookFor: [
      'Windforce (Hydra Bow 134/167, level 73) and Faith in a Grand Matron Bow 108/152 or Matriarchal Bow 87/187 with Ohm and Jah.',
      'Fortitude (El, Sol, Dol, Lo, level 59) and Atma\'s Scarab (level 60) for physical immunes.',
      'Razortail (Sharkskin Belt 20 Strength, level 32) for 33% piercing attack.',
    ],
    derived: true,
    sources: [
      derivedNoteSource(),
      leveling(),
      maxroll(),
      hell2(753),
      hell2(1573),
      hell2(3102),
      hell2(5154),
      hell2(4837),
      hell2(1934),
      hcHellPrep(1097),
      hcHell(15016),
      hcHell(9711),
      guide(481),
      d2data(),
    ],
  },
]
