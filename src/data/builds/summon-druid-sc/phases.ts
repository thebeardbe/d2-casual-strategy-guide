import type { BuildPhase, SourceRef } from '../types'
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
const derivedNote = (): SourceRef =>
  src(SOURCE.mrLeveling, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Poison Creeper in the Blood Moor',
    play: [
      'Let Poison Creeper clear the Blood Moor on players 8 in the open field, then drop to players 1 for the Den of Evil.',
      'Clear the Den for the skill point and the free Akara respec.',
      'Re-summon the creeper after each level so it uses its new level.',
      'Kill elite and champion packs for experience; single monsters give far less.',
    ],
    wear: [
      'Wear the starting club and buckler plus whatever drops.',
      'Keep Tomes of Town Portal and Identify and carry life, mana and stamina potions.',
    ],
    lookFor: [
      'Chipped gems for the stash and rings, amulets and charms to sell.',
      'A 2-socket gray body armor and a 2-socket gray helm for Stealth and Lore later.',
      'Any druid pelt with +skills, starting at Wolf Head (16 Str, level 3).',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(4, 15),
      normal(5, 17),
      normal(5, 31),
      normal(5, 35),
      normal(9, 21),
      d2data(),
    ],
  },
  {
    id: 'raven-spirit-wolf-sage',
    fromLevel: 6,
    toLevel: 11,
    title: 'Raven, Spirit Wolf, Oak Sage and the Countess',
    play: [
      'Raven, Summon Spirit Wolf and Oak Sage join the creeper as they unlock, and the creeper keeps rolling through Act 1 and Act 2.',
      'Farm the Countess for Tal, Eth, Tir and Ral; drop to players 1 for her because her rune drops are better on players 1 than players 8.',
    ],
    wear: [
      'Wear whatever drops while you wait for a 2-socket gray body armor.',
      'Use a Ral rune in a 2-socket helm if one drops.',
    ],
    lookFor: [
      'Tal and Eth for Stealth and a Ral for a gemmed helm.',
      '2-socket pelts with +summoning skills.',
      'A 2-socket gray armor from Quilted (12 Str) through Ring Mail (36 Str).',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      guide(2, 45),
      guide(2, 58),
      guide(3, 6),
      normal(16, 54),
      d2data(),
    ],
  },
  {
    id: 'act2-radament',
    fromLevel: 12,
    toLevel: 17,
    title: 'Act 2 Normal and Radament',
    play: [
      'Kill Radament first in the Sewers for the skill point, then work through Act 2.',
      'The creeper is fine here, but its damage starts to fade later.',
      'Pick up the Horadric Cube and the Horadric Staff pieces as usual.',
      'Equip Stealth as soon as level 17 arrives.',
    ],
    wear: [
      'Take a belt from Farah for more potion columns.',
      'Wear Stealth in a 2-socket gray armor once Tal and Eth are in hand.',
    ],
    lookFor: [
      "A non-magic 3-socket Large Shield (34 Str) or Kite Shield (47 Str) at Farah for Ancient's Pledge.",
      'A 2-socket gray helm for Lore.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(31, 51),
      normal(35, 3),
      d2data(),
    ],
  },
  {
    id: 'dire-wolf-act3-staff',
    fromLevel: 18,
    toLevel: 23,
    title: 'Dire Wolf, Act 3 and the teleport staff',
    play: [
      'Summon Dire Wolf joins at 18 and the creeper keeps ticking up.',
      "Do Lam Esen's Tome in the Ruined Temple for 5 stat points.",
      'Shop Ormus between levels 20 and 23 for a red-background staff; red means the Teleport charges staff requires level 24.',
    ],
    wear: [
      'Wear Stealth, the belt and whatever resists drop.',
      'Add a pelt with +summoning skills if one has dropped.',
    ],
    lookFor: [
      'Battle Staff of Teleportation at Ormus; use a waypoint and a town portal to reset his stock.',
      "A 3-socket shield for Ancient's Pledge and Orts and Rals for later.",
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      guide(3, 2),
      normal(35, 3),
      normal(67, 51),
      normal(78, 36),
      normal(120, 22),
      src(SOURCE.purediabloLam),
      d2data(),
    ],
  },
  {
    id: 'act4-izual-respec',
    fromLevel: 24,
    toLevel: 26,
    title: 'Act 3, the respec and Mephisto',
    play: [
      'Use the teleport staff at 24 to skip walls and reposition the pets.',
      "Use Akara's free respec before Mephisto at 26 to switch from the creeper into the summon tree.",
      'Kill Mephisto with the summon tree, then head into Act 4; Izual and its two skill points wait until level 28 in the next phase.',
    ],
    wear: [
      "Ancient's Pledge in the 3-socket shield, Stealth, and the teleport staff on swap.",
    ],
    lookFor: [
      'A white Crystal Sword, Broad Sword or Long Sword for the Spirit base, ideally from Normal Cows or Act 5 wave drops that are high enough item level to roll 4 sockets.',
      '2-socket helms for Lore.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(35, 14),
      normal(73, 51),
      normal(85, 32),
      normal(102, 10),
      normal(118, 26),
      nightmare(98, 21),
      d2data(),
    ],
  },
  {
    id: 'act5-normal-first-spirit',
    fromLevel: 27,
    toLevel: 33,
    title: 'Act 4, Act 5 Normal, Grizzly and the first Spirit',
    play: [
      'Kill Izual in Act 4 at 28 for two skill points before Diablo; the pets and mercenary carry the boss fight.',
      'Stay above level 25 so Act 5 monsters still give experience.',
      'Grizzly joins at 30; cast it directly on top of dangerous packs to pull aggro.',
      'Run Normal Cows for a Crystal or Broad Sword base if none has dropped, then make Spirit as soon as you have Tal Thul Ort Amn and a 4-socket sword.',
      'Make Lore as soon as you have Ort Sol.',
    ],
    wear: [
      "Wear Spirit sword (Crystal 43 Str, Broad 48, Long 55 Str and 39 Dex), Lore in a pelt, Ancient's Pledge, Stealth and the teleport staff on swap.",
    ],
    lookFor: [
      '4-socket polearms for an Insight mercenary, starting with a Bill (95 Str, level 25) or Partizan (113 Str and 67 Dex, level 23).',
      '2-socket pelts and a Sol rune for Lore or Insight.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      normal(63, 15),
      normal(92, 9),
      normal(108, 11),
      normal(120, 9),
      nightmare(55, 48),
      nightmare(98, 21),
      hell(5, 56),
      d2data(),
    ],
  },
  {
    id: 'nightmare-might-merc',
    fromLevel: 34,
    toLevel: 42,
    title: 'Nightmare Act 1-2, Might mercenary and Insight',
    play: [
      'In Nightmare, run the Countess for the Spirit and Lore runes and for extra Orts to recharge the teleport staff.',
      'Hire an Act 2 Nightmare Offensive mercenary for Might; if he is not offered, reset your game.',
      'Give him Insight for mana and damage and feed him potions with shift and 1 to 4.',
    ],
    wear: [
      "Wear Spirit sword, Lore, Ancient's Pledge or Rhyme if you find a 2-socket shield, and Stealth until a +skills armor shows up.",
    ],
    lookFor: [
      'Exceptional polearm bases (Bill, Partizan, Battle Scythe) for Insight, 4 sockets if possible.',
      'Bulwark, Temper, Cure and Ground 3-socket helm runewords for you or the mercenary.',
      'A Ko for Hustle (Shael Ko Eld, level 39) and a Sol for Lore or Insight.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      guide(14, 56),
      nightmare(55, 48),
      nightmare(58, 45),
      nightmare(110, 9),
      hell(6, 15),
      runeLevels(),
      d2data(),
    ],
  },
  {
    id: 'nightmare-act3-to-baal',
    fromLevel: 43,
    toLevel: 51,
    title: 'Nightmare Act 3-5 to Baal',
    play: [
      'Keep the zoo up and re-summon anything that dies; send the flock with a targeted Raven cast on the dangerous monster.',
      'Use Werebear and Shock Wave to stun packs and let the pets clean up.',
      'Do the Nightmare Hellforge for a possible Mal and the Nightmare socket quest for a mercenary polearm.',
      'Kill Nightmare Baal at about level 51.',
    ],
    wear: [
      "Wear Spirit sword, Lore, Ancient's Pledge or Rhyme, and whatever armor you have.",
      'Shop Elzix in Act 2 Nightmare for boots, gloves and belts; leave town and come back to reset his stock.',
    ],
    lookFor: [
      'A 4-socket Monarch (156 Str) for Spirit, or a 2-socket shield for Rhyme or Splendor (Lum 37).',
      'Mal for Rain (level 49, +2 Druid skills), one of the few armors worth making.',
      "Jalal's Mane (level 42, 65 Str) or a good rare pelt.",
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      guide(6, 23),
      nightmare(57, 16),
      nightmare(62, 20),
      nightmare(62, 43),
      nightmare(108, 49),
      nightmare(221, 5),
      hell(12, 44),
      runeLevels(),
      d2data(),
    ],
  },
  {
    id: 'hell-act1-to-3',
    fromLevel: 52,
    toLevel: 62,
    title: 'Hell Act 1-3, physical immunes and Eldritch',
    play: [
      'Farm Eldritch the Rectifier in Hell Act 5 for levels whenever killing slows down.',
      "Skip monsters that are still Physical Immune after Decrepify, and use a mercenary with The Reaper's Toll or Lawbringer for Decrepify.",
      'Use Werebear Shock Wave to stun while the pets work, and drop back to human form to Teleport.',
    ],
    wear: [
      "Wear Lore, Spirit sword, Ancient's Pledge and Elzix boots and gloves; start swapping toward a Skin of the Vipermagi or a 3-socket Rain or Wealth armor.",
    ],
    lookFor: [
      '3-socket body armor (Breast Plate 30, Light Plate 41, Mage Plate 55, Dusk Shroud 77) for Wealth, Treachery or Rain.',
      "A 4-socket Monarch, Sol, Shael and Io runes for Bulwark, Temper, Cure or Ground, and a 2-socket melee weapon for the mercenary's Strength runeword (25% Crushing Blow).",
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      hell(13, 9),
      hell(140, 5),
      hell(142, 12),
      d2data(),
    ],
  },
  {
    id: 'hell-act4-to-5',
    fromLevel: 63,
    toLevel: 75,
    title: 'Hell Act 4-5, farming to 75 and the Spirit Monarch call',
    play: [
      'Finish Hell Act 4 and 5 at your own pace; the Ancients and Baal waves are slow.',
      'When kills slow down, rotate the starter farming spots: Eldritch, Shenk and Pindleskin in Act 5, the Pit and the Mausoleum in Act 1, the Countess and Mephisto.',
      'Drop to players 1 for boss and Countess runs and use higher players counts only in dense areas you clear quickly.',
    ],
    wear: [
      "Aim at the Standard core: Spirit sword, Spirit Monarch if you commit 156 Strength, Lore or Jalal's Mane, Rain or Skin of the Vipermagi or Enigma, Trang-Oul's Claws or Magefist, a resistance belt, War Traveler or Aldur's Advance.",
    ],
    lookFor: [
      'A 4-socket Monarch, Mal for Rain, Lem for Treachery or Wealth, Ko Vex Pul Thul for Heart of the Oak in a Flail (41 Str and 35 Dex, level 55), Ber Tir Um Mal Lum for Beast (level 63), Jah Ith Ber for Enigma (level 65).',
      "Jalal's Mane, Harlequin Crest (level 62), Bone Break (level 75), Gheed's Fortune (level 62), Annihilus (level 70), Hellfire Torch (level 75).",
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      normal(16, 54),
      hell(134, 59),
      hell(142, 12),
      hell(152, 30),
      hell(168, 36),
      runeLevels(),
      d2data(),
    ],
  },
]
