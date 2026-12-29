import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.guide, at)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const hcNormal = (at: number): SourceRef => src(SOURCE.hcNormal, at)
const hcNightmare = (at: number): SourceRef => src(SOURCE.hcNightmare, at)
const hcHell = (at: number): SourceRef => src(SOURCE.hcHell, at)
const maxFreezing = (): SourceRef => src(SOURCE.maxFreezing)
const maxExploding = (): SourceRef => src(SOURCE.maxExploding)
const maxLeveling = (): SourceRef => src(SOURCE.maxLeveling)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Throw your starting javelins in the open field at players 8, then switch to bow shots when one drops; drop to players 1 for bosses.',
      'Fire Arrow carries the first levels with any bow you can hold, and the Den of Evil is worth clearing for its skill point.',
    ],
    wear: [
      'Your starting javelins and buckler are fine until a bow drops.',
      'A white or grey 2-socket bow is the first upgrade; keep any life or resistance gear you find.',
    ],
    lookFor: [
      'Every ruby of any quality for a socketed bow.',
      'A 2-socket body armor and a 2-socket helm for Stealth bases.',
      'Every rune and chipped gem for the cube.',
    ],
    derived: true,
    sources: [hcNormal(30), hcNormal(103), hcNormal(135), hcNormal(205), normal(452), maxLeveling(), d2data()],
  },
  {
    id: 'exploding-arrow-prereqs',
    fromLevel: 6,
    toLevel: 11,
    title: 'Gemmed bow and Countess runs',
    play: [
      'Magic Arrow and Multiple Shot open at 10 and 11 as the two prerequisite steps before Exploding Arrow at 12.',
      'Farm the Countess and kill her at players 1 because rune drops worsen with more players.',
      'Kill whole champion packs in the open field; their experience is worth more than half a level early.',
    ],
    wear: [
      'A 2-socket Gemmed bow with the highest rubies you have; rubies add fire damage to the explosion.',
      'A few Energy points and mana per kill carry the early mana drain; 5 now and 5 more later is the playthrough line.',
    ],
    lookFor: [
      'Tal and Eth for Stealth.',
      'Tir and Ral for mana per kill and added fire damage in the bow.',
      'Ort and Eth for Zephyr, and a 2-socket helm for Tir or Ral.',
    ],
    derived: true,
    sources: [hcNormal(156), hcNormal(212), hcNormal(286), hcNormal(1372), hcNormal(1485), hcNormal(1516), hcNormal(1534), normal(1507), normal(1724), normal(1946), maxLeveling(), d2data()],
  },
  {
    id: 'exploding-arrow-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Exploding Arrow and Stealth',
    play: [
      'Exploding Arrow at 12 is a straight upgrade; its explosion lands even when the arrow misses.',
      'Shop a faster bow from a vendor and rejoin the game to reset the stock.',
      'Switch the mana economy to Energy points and mana per kill.',
    ],
    wear: [
      'Stealth the moment it is usable at 17 (Tal 17 plus Eth 15, 25% FRW, 25% FHR, 25% FCR and 6 Dexterity).',
      'The fastest bow base you can hold; a slow bow is worse than a weak one because the damage is in the skill.',
    ],
    lookFor: [
      '3-socket white or grey bows.',
      'A belt with more potion rows once Strength reaches 25.',
      'Movement speed and mana per kill on boots, gloves and rings.',
    ],
    derived: true,
    sources: [hcNormal(205), hcNormal(2005), normal(2265), normal(2328), normal(2368), normal(1968), normal(3297), hcNormal(1213), d2data()],
  },
  {
    id: 'teleport-staff-merc',
    fromLevel: 18,
    toLevel: 24,
    title: 'Acts 2 to 4 and the Teleport staff',
    play: [
      'Exploding Arrow carries the fire damage all the way to Hell; keep the fire damage focus.',
      'Take the Radament skill point in Act 2 Normal.',
      'Shop a Teleport staff before 24; only check red-background staves because the level 24 requirement filters them.',
      'Hire an Act 2 mercenary once you enter Act 4, and watch for Critical Strike and Penetrate ahead of Pierce at 30.',
    ],
    wear: [
      'Stealth, a life or resistance helm, and dual resistance boots and gloves.',
      'A Teleport staff on swap from 24; Zephyr in a Hunter\'s Bow once Ort and Eth exist for 25% IAS and 25% FRW.',
    ],
    lookFor: [
      'Rubies and Ral runes for bow sockets.',
      'Sigon\'s, Death\'s, Hsarus\' and Angelic pieces for cheap stats.',
      'The Izual skill points in Act 4 Normal.',
    ],
    derived: true,
    sources: [guide(126), normal(6993), normal(10587), normal(7225), hcNormal(6527), hcNormal(9029), normal(2686), maxLeveling(), d2data()],
  },
  {
    id: 'finish-normal-nightmare',
    fromLevel: 25,
    toLevel: 30,
    title: 'Finish Normal and enter Nightmare',
    play: [
      'Level on Eldritch at players 8; you must be at least level 25 to get experience there.',
      'Exploding Arrow is maxed around 30 and Pierce comes online at 30.',
      'Take the Ancients at players 1, then finish Normal and enter Nightmare around 30, or stay to 35 like the hardcore run.',
    ],
    wear: [
      'Zephyr, Stealth, a 2-socket helm with Tir or Ral, dual resistance boots, and a Teleport staff plus Lower Resist wand on swap.',
      'Keep as much resistance on the swap and armor as you can find.',
    ],
    lookFor: [
      'A 3-socket bow base for Edge or Zephyr.',
      'Tal, Eth, Ort, Ral, Tir, Sol, Shael and Amn runes.',
      'Nightmare quest points are saved for the Endgame page, not spent on this stretch.',
    ],
    derived: true,
    sources: [normal(10487), hcNormal(8321), hcNormal(8532), normal(10557), hcNormal(6527), nightmare(33), hcNormal(8406), hcNormal(9029), guide(676), maxLeveling(), d2data()],
  },
  {
    id: 'nightmare-acts-1-2',
    fromLevel: 31,
    toLevel: 37,
    title: 'Nightmare Acts 1 and 2',
    play: [
      'Finish the Anya quest in Normal if you skipped it; +10 all resistances is one of the best quest rewards.',
      'Shop gloves, belts and boots at the Nightmare vendors to improve every slot.',
      'Farm the Nightmare Countess for the Shael, Ko, Lem, Io and Amn the runewords need.',
      'Freezing Arrow enters the conversation now, though the 2022 run stays fire until Act 4.',
    ],
    wear: [
      'Zephyr or an Edge bow, Stealth, and Lore as soon as Ort and Sol exist for +1 all skills, light res, energy and mana per kill.',
      'Rockstopper if it drops; its resistances and damage reduction beat losing +1 skills.',
    ],
    lookFor: [
      'A 3-socket Breast Plate for Peace.',
      '3-socket helms for Hearth, Wisdom, Bulwark, Temper and Ground.',
      'A +2 bow and crossbow skills glove roll from level 40, and 20% IAS gloves.',
    ],
    derived: true,
    sources: [nightmare(58), nightmare(181), nightmare(3789), nightmare(2905), nightmare(2956), nightmare(3219), nightmare(1437), nightmare(3121), nightmare(3382), nightmare(1517), d2data()],
  },
  {
    id: 'nightmare-acts-3-4-respec',
    fromLevel: 38,
    toLevel: 49,
    title: 'Nightmare Acts 3 and 4 with the respec',
    play: [
      'Peace is the next big upgrade, with +2 Amazon skills and the level 15 Valkyrie proc.',
      'Farm Nightmare Mephisto and run Lower Kurast at players 7 for uniques, charms, bases and runes.',
      'Use the free Akara respec after Izual at level 49 to switch into Freezing Arrow and Immolation Arrow.',
    ],
    wear: [
      'Peace, Rockstopper or Lore, a crafted prismatic amulet once you have one of each perfect gem, shopped +2 bow skills gloves, and dual resistance boots and belt.',
      'Keep the Teleport staff and Lower Resist wand on swap for travel and immunity handling.',
    ],
    lookFor: [
      'Ko and Lem for Melody and Treachery.',
      'Shael for Peace and for socketing a fast bow.',
      'An exceptional 4-socket polearm base for the mercenary, plus Stag Bow and Reflex Bow bases.',
    ],
    derived: true,
    sources: [nightmare(1481), nightmare(7440), nightmare(7053), nightmare(8325), nightmare(8234), nightmare(3382), nightmare(3300), nightmare(8090), nightmare(4341), nightmare(4353), hcNightmare(6976), maxLeveling(), d2data()],
  },
  {
    id: 'nightmare-act-5',
    fromLevel: 50,
    toLevel: 56,
    title: 'Nightmare Act 4 and 5',
    play: [
      'With Freezing Arrow up, freeze packs and shoot cold immunes with Immolation Arrow.',
      'Nightmare Baal falls around level 55 in the 2022 run.',
      'Hire an Insight mercenary and swap him to Holy Freeze after Baal.',
    ],
    wear: [
      'Peace, Melody or Edge, a prismatic amulet, and as much resistance as you can buy or find.',
      'The 2026 hardcore run keeps Peace and a Zephyr with +3 bow skills.',
    ],
    lookFor: [
      'A 3-socket bow base, Stag Bow or Blade Bow.',
      'Lum for Smoke and Ko for Melody.',
      'An Insight Partizan for the mercenary, plus charms with resistances and life.',
    ],
    derived: true,
    sources: [hcNightmare(7496), nightmare(11319), nightmare(11339), nightmare(10998), hell(132), hcHell(16040), nightmare(8180), d2data()],
  },
  {
    id: 'hell-acts-1-2',
    fromLevel: 57,
    toLevel: 66,
    title: 'Hell Acts 1 and 2',
    play: [
      'Enter Hell at 55 only if you accept slow going; feel free to level into the 60s first.',
      'Hell Countess is killable even though she is cold and fire immune; let the Valkyrie and mercenary finish her.',
      'Farm the Ancient Tunnels, an area level 85 spot the build clears fast, and skip dual immune bosses or reroll the map.',
      'Re-equip a faster bow as soon as a +3 bow and crossbow skills base drops at 60 Dexterity.',
    ],
    wear: [
      'Peace, Rockstopper, a prismatic amulet, +2 bow skills gloves, a quad resistance ring and boots, and Teleport staff plus Lower Resist wand on swap.',
      'Shop 80+ life Plated Belts at 60 Strength and +3 bow skills gloves from about level 56.',
    ],
    lookFor: [
      '3-socket bows and Shael runes.',
      'Ko for Melody and Pul for Wisdom, which carries Cannot Be Frozen and 33% piercing attack.',
      'Exceptional bases for the mercenary, Partizan or Bill.',
    ],
    derived: true,
    sources: [hell(62), hell(701), hell(1226), hell(4041), hell(236), hell(4083), hell(20), hell(1251), hell(4341), hell(4106), hell(7464), hell(1966), d2data()],
  },
  {
    id: 'hell-acts-3-5',
    fromLevel: 67,
    toLevel: 75,
    title: 'Hell Acts 3 to 5',
    play: [
      'Push Act 3 to 5, the Ancients and Baal; bosses are the worst part for this build.',
      'Keep Cold Arrow and Exploding Arrow climbing with the Hell quest points.',
      'Take the Anya quest for the resistances and settle in at level 75 where Maxroll starts.',
    ],
    wear: [
      'Peace, a +3 bow skills bow with Shaels, Rockstopper, a prismatic amulet, Goldwrap if it drops, and quad resistance ring and boots.',
      'Maxroll adds Razortail, Treachery, plus-skills gear like Harlequin Crest and Chains of Honor, and Silkweave for mana.',
    ],
    lookFor: [
      'A 3-socket Diadem and Flickering Flame base, plus 3-socket Dusk Shroud and Wire Fleece and 4-socket armor bases.',
      'Sol, Shael, Io, Thul and Amn for Peace, Hearth and Bulwark.',
      'Matriarchal Bow bases for Faith, Ice and Mist.',
    ],
    derived: true,
    sources: [hell(15548), hcHell(56), hcHell(13764), hell(15771), maxFreezing(), maxExploding(), d2data()],
  },
]
