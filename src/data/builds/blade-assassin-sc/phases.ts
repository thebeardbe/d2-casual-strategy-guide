import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollBlade)
const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell1 = (at: number): SourceRef => src(SOURCE.scHell1, at)
const hell2 = (at: number): SourceRef => src(SOURCE.scHell2, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, { note: 'Base item requirements for wear and look-for picks.' })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollBlade, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Clear the Den of Evil on players 1 for the skill point and the free Akara respec.',
      'Run players 8 in the open areas and players 1 in the Den.',
      'Swing a one-handed weapon or claw until level 6; throw knives, javelins or fulminating potions if you find them.',
      'Kill elite packs and their minions for 500% experience.',
    ],
    wear: [
      'Wear any one-handed weapon or claw you find; assassins need no keys for chests.',
      'Carry both Tomes plus life, mana, stamina and rejuvenation potions.',
    ],
    lookFor: [
      '2-socket non-magic body armor and a 2-socket cap at Charsi for Stealth later.',
      'Sellables such as rings, amulets, charms, staves and wands, plus chipped gems for the stash.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(259), normal(382), normal(604), normal(711), normal(751), normal(1414), normal(1322), rotwNormal(174), d2data()],
  },
  {
    id: 'blade-sentinel-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Blade Sentinel and the Countess',
    play: [
      'Cast Blade Sentinel into packs and keep moving while the blades cut them down.',
      'Keep Burst of Speed up and recast it after each level up.',
      'Run to the Forgotten Tower and farm the Countess for runes; kill her on players 1 even if the area spawned on players 8.',
    ],
    wear: [
      'Put a Tal rune in a one-handed weapon for poison damage on the blades.',
      'Equip a 3-row belt at 25 Strength when you find one.',
    ],
    lookFor: [
      'Tal, Eth, Tir, Ral and Ort from the Countess and racks.',
      '2-socket claws at vendors; 3-socket claws cannot be shopped.',
      'A 2-socket non-magic body armor for Stealth at level 17, plus chipped gems for the stash.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(856), normal(967), normal(1081), normal(1224), normal(1301), normal(1646), rotwNormal(605), rotwNormal(919), rotwNormal(1511), d2data()],
  },
  {
    id: 'sentinel-lines-and-act2',
    fromLevel: 12,
    toLevel: 19,
    title: 'Sentinel lines and Act 2 Normal',
    play: [
      'Lay Blade Sentinel in lines and circles so the blades cross packs again and again.',
      'Hire an Act 2 mercenary in Normal for Blessed Aim and feed him potions by dragging them onto his portrait or pressing shift and 1 to 4.',
      'Use players 8 in the Maggot Lair and players 1 in the Arcane Sanctuary and against Duriel.',
      'Collect the Horadric Cube, staff and amulet quests.',
    ],
    wear: [
      'Equip Stealth at 17 in a 2-socket non-magic body armor.',
      "Use a 3-socket Kite Shield at 47 Strength for Ancient's Pledge once you have Ral, Ort and Tal.",
      "Wear a 2-socket helm for Lore when you have Ort and Sol, and Hsarus' Iron Stay and Iron Heel for attack rating if they drop.",
    ],
    lookFor: [
      'Ral, Ort, Tal, Eth, Ith and Nef.',
      '3-socket claws for Malice or Pattern and 2-socket claws for Strength later.',
      'Rare attack rating rings and charms and one 1-2 cold damage small charm so every blade applies cold.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(3207), normal(3590), normal(3731), normal(2737), normal(3531), normal(2101), normal(2105), normal(3170), normal(1453), normal(1578), normal(1859), normal(2532), normal(1646), nightmare(108), nightmare(2670), d2data()],
  },
  {
    id: 'act3-to-act4-normal',
    fromLevel: 20,
    toLevel: 26,
    title: 'Acts 3 and 4 Normal',
    play: [
      'Shop Ormus between level 20 and 23 for a red-backed staff with Teleport charges, then equip it at 24.',
      'Use Teleport charges to hop walls and escape danger, and save them for tight spots.',
      'Kill Izual before Diablo, clear the Hellforge for runes, and complete Lam Esen Tome in Kurast Bazaar for the quest reward.',
      'Clear the Act 3 jungle and Sewers on players 8 and drop to players 1 for Travincal, Mephisto and Chaos Sanctuary.',
    ],
    wear: [
      "Keep Stealth, Ancient's Pledge, Hsarus' pieces and attack rating rings and charms.",
      'Put the Teleport staff on weapon swap at 24 and keep resistance gear equipped.',
    ],
    lookFor: [
      "Runes for Stealth, Lore, Ancient's Pledge and Insight.",
      '2-socket or 3-socket claws for Strength, Amn and Tir at level 25, for 35% crushing blow on bosses.',
      'Attack rating charms and one cold damage small charm.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(4073), normal(4101), normal(4148), normal(4549), normal(5452), normal(5695), normal(4918), normal(5149), normal(5309), normal(5972), nightmare(1961), d2data()],
  },
  {
    id: 'end-of-normal-and-cows',
    fromLevel: 27,
    toLevel: 38,
    title: 'End of Normal, Cows and Nightmare start',
    play: [
      'Use Blade Fury as your single-target and boss skill and keep 2 to 4 Blade Sentinels between you and the target.',
      'Farm Eldritch the Rectifier and Pindleskin on players 8 for fast experience.',
      'Fight the Ancients and Baal on players 1 to 3, dropping waves 2 and 5 to players 3 to 5, and open the Secret Cow Level after Baal for runes and experience on players 8.',
      'Rescue Anya in the Frozen River for the resistance reward and the rare class item, and use the Larzuk reward on a 4-socket polearm or sword or a 3-socket helm.',
    ],
    wear: [
      "Wear Ancient's Pledge, Stealth, a Pattern claw when you meet its requirement and a Strength weapon for crushing blow on bosses.",
      'Swap to Fleshrender at level 38.',
    ],
    lookFor: [
      'Tal, Thul, Ort, Amn, Sol, Lem and Ko.',
      '4-socket polearms or swords and 3-socket helms.',
      'Magic find gear; about 90% magic find is realistic by Nightmare.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(6544), normal(7724), normal(6244), normal(6892), normal(7162), normal(7350), normal(7975), normal(7006), normal(6866), normal(2301), nightmare(791), nightmare(1961), nightmare(2051), nightmare(3339), rotwNightmare(262), d2data()],
  },
  {
    id: 'nightmare-act1',
    fromLevel: 39,
    toLevel: 45,
    title: 'Nightmare Act 1',
    play: [
      'Farm Nightmare Countess for Sol, Lem, Ko, Ral, Ort and Tal, killing her on players 1.',
      'Farm Nightmare Andariel with your magic find gear on players 1 to 3.',
      'Clear open areas on players 8 and drop to players 1 for bosses; switch the mercenary to Holy Freeze in Nightmare Act 2 if he keeps dying.',
    ],
    wear: [
      'Wear Fleshrender as your main weapon.',
      "Use Rhyme for Cannot Be Frozen and 25% magic find or Ancient's Pledge for resistances.",
      'Give the mercenary Insight in an ethereal Bill made with the Larzuk reward.',
      "Wear dual Hsarus' pieces or Angelic Halo and Angelic Wings for attack rating.",
    ],
    lookFor: [
      'Sol, Lem, Ko, Pul and Um.',
      'An ethereal Bill or Partizan and a 3-socket Kite Shield.',
      'Tal, Thul, Ort and Amn for an optional Spirit sword.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), nightmare(941), nightmare(1066), nightmare(3325), nightmare(148), nightmare(4713), nightmare(4790), nightmare(791), nightmare(1264), nightmare(1321), nightmare(2525), nightmare(2783), nightmare(108), nightmare(1691), d2data()],
  },
  {
    id: 'nightmare-acts2-to4',
    fromLevel: 46,
    toLevel: 55,
    title: 'Nightmare Acts 2 to 4',
    play: [
      'Run Lower Kurast chests on players 7 to 8 and pop everything for runes, bases, gems, jewels and charms.',
      'Farm Nightmare Mephisto for gear and drop to players 1 for bosses.',
      'Kill Izual in Nightmare Act 4 for the quest reward and clear the Nightmare Hellforge for a Pul, Lem, Um or Ko.',
      'Keep layering Blade Sentinels and Blade Fury.',
    ],
    wear: [
      'Make Wisdom in a 3-socket non-magic helm once a Pul drops.',
      'Make Treachery if a Lem drops, or Hustle or Hysteria if you have Ko.',
      "Keep Fleshrender and Ancient's Pledge.",
    ],
    lookFor: [
      'Pul, Lem, Ko, Um, Fal and Lum.',
      'A 3-socket Crown, Mask or Great Helm for Wisdom.',
      'Ethereal polearms and resistance or attack rating charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), nightmare(5743), nightmare(5860), nightmare(6405), nightmare(6796), nightmare(6881), nightmare(7108), nightmare(7116), nightmare(6892), nightmare(6903), hell1(317), hell1(369), d2data()],
  },
  {
    id: 'nightmare-act5-and-hell-start',
    fromLevel: 56,
    toLevel: 63,
    title: 'Nightmare Act 5 and Hell start',
    play: [
      'Farm Eldritch and Pindleskin on players 8 in Nightmare Act 5 to level 60 and beyond; level 70 is possible here.',
      'Fight the Ancients by standing across the brazier from Talic so he does not whirlwind and lay blades between you and him.',
      'For Baal waves use players 8 for wave 1, players 5 for waves 2 and 3 and players 3 for the last wave.',
      'Enter Hell around level 58 to 65 and fight one pack at a time; keep a safe corner and skip physical immunes.',
    ],
    wear: [
      "Swap to Ancient's Pledge over Rhyme once Wisdom supplies Cannot Be Frozen.",
      'Wear Wisdom, Fleshrender, Hustle or Stealth and a 4-row Mesh Belt at 58 Strength.',
      'Cap fire and lightning resistance and carry thawing potions for Duriel and the mercenary.',
    ],
    lookFor: [
      'Lem, Pul, Lum and Sol.',
      'A 3-socket armor for Treachery or Duress.',
      'Resistance and life charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), nightmare(7700), nightmare(8422), nightmare(8964), nightmare(10112), nightmare(7116), nightmare(6892), nightmare(6903), hell1(11), hell1(489), hell1(2860), hell1(2982), hell1(3121), hell2(2918), d2data()],
  },
  {
    id: 'hell-acts1-to3',
    fromLevel: 64,
    toLevel: 70,
    title: 'Hell Acts 1 to 3',
    play: [
      'In Hell use Blade Fury as the real damage and treat Blade Sentinel as supplemental because its attack rating is poor.',
      'Run the Maggot Lair corridor with blades fired down the corridor and skip Arcane Sanctuary ghosts and the Summoner when physical immune.',
      'Use Cloak of Shadows and Mind Blast to blind, stun and convert packs; alternate conversions so a chain stays converted.',
      'Reset maps with bad monster spawns.',
    ],
    wear: [
      "Wear Wisdom, Fleshrender with an Eth rune for -target defense, Ancient's Pledge or Rhyme and Hustle.",
      "Wear Sigon's Gage for 30% IAS, dual Hsarus' pieces for attack rating and a 4-row Mesh Belt.",
    ],
    lookFor: [
      'Lem, Ko, Um, Pul and Mal.',
      '5-socket Twin Axe or Naga for Honor, 4-socket swords for Voice of Reason and a Phase Blade or Crystal Sword base.',
      'A 4-socket Monarch when Strength allows 156, plus attack rating and resistance charms.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), hell1(900), hell1(2379), hell1(2860), hell1(1983), hell1(2982), hell2(4673), hell2(6938), hell2(7189), hell2(7263), hell2(7283), hell2(7295), rotwHell(7099), d2data()],
  },
  {
    id: 'hell-acts4-to5',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 4 and 5',
    play: [
      'In Chaos Sanctuary, Infector and Grand Vizier can be physical immune, so reset or drag them and lean on Cloak of Shadows and Mind Blast.',
      'Fight the Ancients by kiting them apart, using the pillar against Madawc, resetting on Stone Skin, Lightning Enchanted, Teleport or Extra Fast and stacking potions in the cube.',
      'In Worldstone keep drag wave 5 Minions of Destruction out and fight Baal without them; against Baal run away for about 8 seconds to despawn the clone, and remember the real Baal teleports and its Demon name is shifted.',
      'Farm Hell Eldritch, Shenk, Lower Kurast and Pindleskin to level 75.',
    ],
    wear: [
      "Wear the budget to mid endgame set: Fleshrender until Fleshripper or Plague, Lore or Shako, Treachery or Hustle or Duress and Ancient's Pledge or Rhyme until a Monarch.",
      "Wear War Traveler or Aldur's Advance at 95 Strength, Sigon's Gage or Laying of Hands, String of Ears, Highlord's Wrath or Mara's Kaleidoscope and Raven Frost plus an attack rating ring.",
    ],
    lookFor: [
      'Cham, Shael and Um for Plague at level 67 and Fleshripper at level 68.',
      "A 4-socket Monarch at 156 Strength and a Thresher for The Reaper's Toll at level 75.",
      "Hellfire Torch at level 75, Annihilus at level 70, Gheed's Fortune at level 62 and a Bone Break sunder charm at level 75.",
    ],
    derived: true,
    sources: [derivedNoteSource(), maxroll(), leveling(), hell2(3020), hell2(4717), hell2(5022), hell2(6595), hell2(6792), hell2(4075), hell2(6624), rotwNormal(9616), rotwHell(8959), rotwHell(10017), d2data()],
  },
]
