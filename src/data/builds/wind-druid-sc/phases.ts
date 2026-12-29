import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollWind)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const normal = (minutes: number, seconds: number) => src(SOURCE.normal, ts(minutes, seconds))
const nightmare = (minutes: number, seconds: number) => src(SOURCE.nightmare, ts(minutes, seconds))
const hell = (minutes: number, seconds: number) => src(SOURCE.hell, ts(minutes, seconds))
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'firestorm-opener',
    fromLevel: 1,
    toLevel: 5,
    title: 'Firestorm out of the gate',
    play: [
      'Open with Firestorm on every pack and cast it point-blank on big targets so all three waves connect.',
      'Clear the Den of Evil first for the skill point.',
    ],
    wear: [
      'Wear whatever drops. Buy Life, Mana and Stamina potions and both Tomes from Akara.',
    ],
    lookFor: [
      'Rings, amulets, charms and chipped gems to sell or stash.',
      'Every Druid pelt you see, checking it for +Fissure or +Tornado.',
      'A 1 to 2 socket white helm, a 2-socket white body armor and a 2-socket staff base.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), normal(2, 0), normal(5, 1), d2data()],
  },
  {
    id: 'boulder-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Molten Boulder and the Countess',
    play: [
      'Add Molten Boulder for knockback and physical damage.',
      'Cast Firestorm on large monsters that explode the boulder instead of rolling through them.',
      'Kill elite packs rather than single monsters for better experience.',
    ],
    wear: [
      'Any 2-socket helm with Ral runes, plus the best resist gear you find.',
    ],
    lookFor: [
      'Countess runes for Stealth (Tal and Eth), Leaf (Tir and Ral) and optional Ral runes for the gemmed helm.',
      'A 2-socket white staff from the Black Marsh or Forgotten Tower.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(10, 40),
      normal(12, 25),
      normal(21, 16),
      d2data(),
    ],
  },
  {
    id: 'fissure-takes-over',
    fromLevel: 12,
    toLevel: 17,
    title: 'Fissure takes over',
    play: [
      'Cast Fissure into dense groups while running past them, and keep Molten Boulder for fire-resistant monsters.',
      'Kill Blood Raven, the Countess and Andariel on the way.',
    ],
    wear: [
      'Equip Stealth at level 17 in a 2-socket body armor made from Tal and Eth.',
    ],
    lookFor: [
      'A 3-socket Large Shield or Kite Shield from Farah for Ancient\'s Pledge.',
      'A 2-socket white helm for Lore.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), normal(17, 28), normal(28, 15), d2data()],
  },
  {
    id: 'leaf-and-act-2',
    fromLevel: 18,
    toLevel: 23,
    title: 'Leaf, Act 2 and the teleport staff',
    play: [
      'Fissure clears Act 2. Switch to Firestorm on Maggots in the Maggot Lair and Molten Boulder on everything else in its corridors.',
      'Kill Radament early and Izual before Diablo.',
    ],
    wear: [
      'Equip Leaf at level 19 in a 2-socket staff made from Tir and Ral.',
      'Put extra Ral runes into your helm.',
    ],
    lookFor: [
      'A Battle Staff of Teleportation from Ormus, shopped between level 20 and 23 while staves still show red because they need level 24.',
      'An Act 2 mercenary in Act 4 with a Pike from Halbu.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(44, 34),
      normal(63, 13),
      normal(63, 37),
      d2data(),
    ],
  },
  {
    id: 'spirit-and-ancients-pledge',
    fromLevel: 24,
    toLevel: 27,
    title: 'Spirit base, socket quest and Ancients\' Pledge',
    play: [
      'Fissure carries Acts 4 and 5. Firestorm at point-blank range out-damages Fissure on Diablo and Baal if you can dodge.',
      'Save the Ancients\' Pledge runes from Act 5 Quest 2 for when Spirit arrives.',
    ],
    wear: [
      'Equip the teleport staff at level 24.',
      'Farm the Cow Level or Throne waves for a 4-socket Crystal Sword or Broad Sword base, socket it with the Act 5 Quest 1 reward, then make Spirit at level 25.',
    ],
    lookFor: [
      'Run the Throne waves to reach level 26 before Nightmare, skipping wave 5 if it is too much.',
      'Get the level 25 entry to Act 5 first.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      normal(101, 35),
      normal(102, 52),
      normal(106, 52),
      normal(108, 1),
      d2data(),
    ],
  },
  {
    id: 'nightmare-countess-and-respec',
    fromLevel: 28,
    toLevel: 38,
    title: 'Nightmare, Countess runes and the respec',
    play: [
      'Keep Fissure through Nightmare Acts 1 to 3. Fire stays strong until Nightmare Act 4.',
      'Respec to wind before Nightmare Mephisto and open with Hurricane, then Cyclone Armor, then Tornado.',
    ],
    wear: [
      'Make Spirit Crystal Sword and Lore from Nightmare Countess runes (Tal, Thul, two Ort, Amn and Sol) and equip both.',
      'Shop a Coral belt, Coral heavy gloves and Russet boots of haste from Charsi or Gheed in Nightmare.',
    ],
    lookFor: [
      'A +Tornado pelt, ideally a +3 Tornado helm with Ral and Ort socketed for resistances.',
      'A 3-socket shield for Ancient\'s Pledge if you skipped it.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      nightmare(4, 57),
      nightmare(6, 48),
      nightmare(136, 30),
      nightmare(137, 0),
      d2data(),
    ],
  },
  {
    id: 'tornado-maxed-hell-start',
    fromLevel: 39,
    toLevel: 50,
    title: 'Tornado maxed, Hell Act 1 to 3',
    play: [
      'Telestomp once you have teleport: land on the elite pack and hold Tornado.',
      'Skip physical immunes. Keep Cyclone Armor refreshed near souls and cast it against elemental bosses.',
      'Enter Hell at 66 or higher with your resistances ready.',
    ],
    wear: [
      'Spirit sword, +Tornado pelt, Ancient\'s Pledge, Stealth, two FCR rings, a resist belt and Hsarus\' boots are the Hell starting kit.',
    ],
    lookFor: [
      'Resistances in the 60s with Thawing potions on top.',
      'Any FCR ring, Mara\'s Kaleidoscope, Shako, Skin of the Vipermagi or Lidless Wall.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      hell(0, 19),
      hell(0, 50),
      hell(0, 52),
      hell(5, 16),
      hell(60, 56),
      nightmare(138, 1),
      d2data(),
    ],
  },
  {
    id: 'hurricane-mephisto-farm',
    fromLevel: 51,
    toLevel: 62,
    title: 'Hurricane maxed and Mephisto farm',
    play: [
      'Keep Hurricane on, telestomp into packs and recast Cyclone Armor between boss hits.',
      'Mephisto dies fast enough to farm from the waypoint. Run players 8 where it is safe and players 1 through souls.',
    ],
    wear: [
      'Aim for the 99% Faster Cast Rate breakpoint with Spirit sword plus Spirit shield or FCR rings.',
    ],
    lookFor: [
      'Ko, Vex, Pul and Thul for Heart of the Oak.',
      'Tal, Thul, Ort, Amn and a Monarch for Spirit shield.',
      'Treachery runes for the mercenary.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      hell(57, 11),
      hell(61, 0),
      hell(61, 45),
      nightmare(131, 0),
      d2data(),
    ],
  },
  {
    id: 'cyclone-armor-and-summons',
    fromLevel: 63,
    toLevel: 70,
    title: 'Cyclone Armor and the summon tree',
    play: [
      'Cyclone Armor doubles as Hurricane\'s duration synergy: 12 seconds is annoying, 32 seconds feels much better.',
      'Keep Oak Sage up and recast Grizzly in front of bosses as a distraction.',
    ],
    wear: [
      'HotO or Wizardspike, Shako or Jalal\'s Mane, Arachnid Mesh or Verdungo\'s, Sandstorm Trek or Waterwalk.',
    ],
    lookFor: [
      'Jah, Ith and Ber for Enigma, a 4-socket Flail for HotO, a 4-socket Monarch for Spirit and a 5-socket Flail for Call to Arms.',
      'Jah and Ber farming targets: Eldritch, The Pit and Travincal.',
    ],
    derived: true,
    sources: [
      derivedNote(),
      leveling(),
      endgame(),
      nightmare(25, 12),
      nightmare(25, 21),
      d2data(),
    ],
  },
  {
    id: 'twister-ancients-baal',
    fromLevel: 71,
    toLevel: 75,
    title: 'Twister, Hell Ancients and Baal',
    play: [
      'Twister raises Tornado damage through its synergy.',
      'On Hell Ancients, run in circles, cast Tornado behind you and use the summons as a distraction.',
      'Against Baal stay at range, recast Cyclone Armor and if he clones run away until the clone is off-screen, then return to town.',
    ],
    wear: [
      'Enigma if you have it. Teleport on the Druid is the build\'s single biggest upgrade.',
    ],
    lookFor: [
      'A physical-immune-and-cold-immune unique needs the mercenary\'s Decrepify; skip it otherwise.',
      'Bone Break sunders physical immunity.',
    ],
    derived: true,
    sources: [derivedNote(), leveling(), endgame()],
  },
]
