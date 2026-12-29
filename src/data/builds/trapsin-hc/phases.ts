import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const leveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const endgame = (): SourceRef => src(SOURCE.maxrollSentry)
const guide = (at: number): SourceRef => src(SOURCE.trapGuide, at)
const startGuide = (at: number, extra?: { derived?: boolean; note?: string }): SourceRef =>
  src(SOURCE.assassinLeveling, at, extra)
const normal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.rotwHell, at)

const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })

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
      'Aim Fire Blast at the middle of a monster group and finish single targets with it.',
      'Clear the Den of Evil early for the skill point and the free Akara respec.',
      'Kill elite packs for better experience and stay on players 1 in the Den and dangerous areas.',
    ],
    wear: [
      'Wear any armor, helm and weapon you find; sell drops to Charsi and buy a Dagger.',
      'Carry both tomes, life and mana potions, and Strangling Gas potions on swap for elites.',
    ],
    lookFor: [
      '2-socket white body armor and 2-socket helms from Charsi for Stealth and Lore later.',
      'A Short Staff from Akara for Leaf; it must be a Short Staff, not a Long Staff.',
      'Chipped gems and early resistance or life rings and amulets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(83), normal(147), normal(712), d2data()],
  },
  {
    id: 'burst-of-speed-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Burst of Speed and the Countess',
    play: [
      'Keep Burst of Speed up at all times and recast it after it drops; it speeds up running and trap laying.',
      'Run to the Black Marsh waypoint and farm the Countess for checklist runes.',
      'Kill elite packs rather than single monsters for experience.',
    ],
    wear: [
      'The best weapon you have; a dagger or fast one-hand base lays traps faster.',
      'Stealth body armor as soon as you have Tal and Eth and are level 17.',
    ],
    lookFor: [
      'Tal, Eth, Tir, Ral and Nef runes from the Countess.',
      '2-socket white armor and helms from Charsi and drops.',
      'A 3-row belt when you can equip 25 Strength, because traps do not trigger mana per kill.',
      'Strangling Gas potions for elites.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), startGuide(67), normal(525), normal(1140), normal(2267), d2data()],
  },
  {
    id: 'wake-of-fire-carries',
    fromLevel: 12,
    toLevel: 19,
    title: 'Wake of Fire carries Normal',
    play: [
      'Set Wake of Fire traps in front of packs and let them clear; add Fire Blast on bosses and stragglers.',
      'Use Burst of Speed to move between packs and kite away from danger.',
      'Farm the Countess on players 1 for missing runes and experience.',
    ],
    wear: [
      'Stealth at level 17 and Leaf in a 2-socket Short Staff at level 19.',
      'Use the Horadric Cube from Act 2 to cube runes and make Leaf.',
      'A 3-row belt and any resistance rings or amulets you have.',
    ],
    lookFor: [
      'Tir and Ral for Leaf, Tal and Eth for Stealth.',
      'A 2-socket Short Staff from Akara and 2-socket body armor or helm bases.',
      'Resistance rings, amulets and charms for Act 1 and Act 2 bosses.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), guide(203), normal(655), normal(1212), normal(2613), d2data()],
  },
  {
    id: 'act2-to-act4-normal',
    fromLevel: 20,
    toLevel: 26,
    title: 'Acts 2 to 4 Normal',
    play: [
      'Clear Acts 2 and 3 with Wake of Fire; place traps in corridors and use Fire Blast on stairs and single targets.',
      'Kill Radament and Izual for skill points, and hire an Act 2 mercenary in Act 4 with a Pike from Halbu.',
      'Shop Ormus between level 20 and 23 for a teleport staff, then open the Cow Level after Baal for a sword base.',
    ],
    wear: [
      'Leaf Short Staff, Stealth and a resistance helm; put the teleport staff on swap at level 24.',
      'Ancient\'s Pledge in a 3-socket Kite Shield once you have the runes, and Spirit in a 4-socket sword once Larzuk adds sockets.',
    ],
    lookFor: [
      'Crystal Sword, Broad Sword or Long Sword from Normal Cows for Spirit; Crystal 43 Strength, Broad 48, Long 55 Strength and 39 Dexterity.',
      'Ral, Ort and Tal for Ancient\'s Pledge, and Tal, Thul, Ort and Amn for Spirit.',
      'A 3-socket Kite Shield and a belt upgrade from Farah.',
      'A red-backed staff with Teleport charges from Ormus.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(4675), normal(7044), normal(6736), nightmare(564), d2data()],
  },
  {
    id: 'end-of-normal',
    fromLevel: 27,
    toLevel: 31,
    title: 'End of Normal and Nightmare entry',
    play: [
      'Clear Act 5 Normal with Wake of Fire, including the Ancients and Baal on players 1.',
      'Use the teleport staff to skip walls and escape danger, and keep Burst of Speed up.',
      'Farm optional Eldritch on players 8 for levels before Nightmare if you want a safer start.',
    ],
    wear: [
      'Stealth, Leaf, a resistance helm and boots, plus Ancient\'s Pledge and Spirit once the runes and socket reward are done.',
      'Keep the teleport staff on swap and refill charges by repair or an Ort rune and chipped gem in the cube.',
    ],
    lookFor: [
      'Ancient\'s Pledge runes from Act 5 Quest 2 and a Kite Shield base.',
      'Resistance charms and gear from Normal Cows and Act 5.',
      'A 2-socket helm for Lore later and Countess runes for upgrades.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(6953), normal(7044), normal(7635), nightmare(554), d2data()],
  },
  {
    id: 'nightmare-act1-to-3',
    fromLevel: 32,
    toLevel: 38,
    title: 'Nightmare Act 1 to 3',
    play: [
      'Clear Nightmare Act 1 on players 8 and farm the Countess and easy Act 1 areas for levels and runes.',
      'Keep Wake of Fire until the level 38 respec; recast Burst of Speed and let the mercenary finish fire-immune packs.',
      'Farm Nightmare Flayer Jungle for experience and charms, and shop a Lower Resist wand between level 30 and 35.',
    ],
    wear: [
      'Spirit sword, Ancient\'s Pledge, Lore once Ort and Sol are found, and shopped resist gloves, boots and belt.',
      'Stealth body armor is still fine; upgrade boots, gloves and belt for resistances and life.',
    ],
    lookFor: [
      'Tal, Thul, Ort and Amn for Spirit, plus Ort and Sol for Lore from the Nightmare Countess.',
      'IAS gloves, FRW boots and a lightning and fire resist belt from Charsi or Gheed.',
      'A Wand of Lower Resistance with charges on swap, not a +to Lower Resist wand.',
      'Charms to push cold, fire and lightning resistances toward 75%.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), normal(6434), nightmare(895), nightmare(1854), nightmare(9135), d2data()],
  },
  {
    id: 'lightning-switch-act4',
    fromLevel: 39,
    toLevel: 45,
    title: 'Lightning switch in Act 4 Nightmare',
    play: [
      'Respec at the start of Act 4 Nightmare into Lightning Sentry and Death Sentry.',
      'Stack Lightning Sentry traps on one spot for focused fire, then add Death Sentry once corpses appear.',
      'Use Cloak of Shadows and Mind Blast to blind, stun and convert packs, and curse tanky or lightning-immune monsters with Lower Resist.',
      'Keep Burst of Speed up and use the teleport staff to skip dangerous rooms.',
    ],
    wear: [
      'Spirit sword, Ancient\'s Pledge, Lore and Nightmare shopped resistance gear; keep Stealth until a better armor drops.',
      'Insight on the Act 2 mercenary and a Holy Freeze mercenary hired in Nightmare Act 2.',
    ],
    lookFor: [
      'Resistance and life charms from Nightmare Flayer Jungle and Cows.',
      'Runes and bases for Smoke if your resistances are short.',
      'A 2-socket Bone Shield with Shael and Eth if you want Rhyme for Cannot Be Frozen.',
      'A 4-socket polearm for Insight and a 3-socket Winged Helm for Bulwark.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), endgame(), nightmare(4160), nightmare(5303), nightmare(7622), d2data()],
  },
  {
    id: 'nightmare-to-hell-entry',
    fromLevel: 46,
    toLevel: 65,
    title: 'Nightmare Acts 4 and 5 to level 65',
    play: [
      'Finish Nightmare Acts 4 and 5, then farm Terror Zones, Flayer Jungle, Lower Kurast or Eldritch to level 65 before Hell.',
      'Farm Nightmare Mephisto and Lower Kurast for gear, runes and bases; keep players 8 in easy areas and players 1 on bosses.',
      'Keep Lightning Sentry and Death Sentry traps up, use Mind Blast and Cloak of Shadows as your main safety, and skip lightning immunes.',
    ],
    wear: [
      'Spirit sword, Ancient\'s Pledge, Lore, and the best shopped gloves, boots and belt with resistances.',
      'Insight on the mercenary with a Bulwark helm if you have Shael, Io and Sol, or Kelpie Snare for boss slow.',
      'Keep the teleport staff and Lower Resist wand on swap, and cap cold, fire and lightning resistances at 75% before Hell.',
    ],
    lookFor: [
      'Magic rings and amulets for Cobalt Ring and Prismatic Amulet crafts, plus perfect gems.',
      'Resistance charms, Cannot Be Frozen gear, and runes for Smoke or Treachery; remember Treachery\'s Fade overwrites Burst of Speed.',
      'Elite polearm bases and a Winged Helm for mercenary upgrades.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), nightmare(86), nightmare(5610), nightmare(5979), hell(46), hell(92), d2data()],
  },
  {
    id: 'hell-act1-to-3',
    fromLevel: 66,
    toLevel: 70,
    title: 'Hell Acts 1 to 3',
    play: [
      'Enter Hell at 65 or higher with all three main resistances at 75%; thawing and antidote potions add 50 cold or poison resist for 30 seconds.',
      'Run past or reset lightning-immune packs, dolls and Burning Souls; keep players 1 in dangerous areas and use players 8 only where it is safe.',
      'Use Mind Blast and Cloak of Shadows to keep packs off you, let the mercenary tank dolls, and keep the teleport staff ready.',
      'Farm Hell Andariel, Arcane Sanctuary and Hell Mephisto for gear, and drink thawing potions before Duriel.',
    ],
    wear: [
      'Spirit sword, Ancient\'s Pledge, Lore, Stealth or Smoke, crafted resistance rings and amulet, and shopped resist gear.',
      'Keep a cold, fire and lightning ring swap for area needs and carry rejuvenation potions in a dedicated belt slot.',
    ],
    lookFor: [
      'A Cobalt Ring for cold resistance, a Prismatic Amulet for 16 all resistances, and coral or fire resist rings.',
      'Resistance and life charms, plus a Smoke or Duress base if your armor is still Stealth.',
      'Runes and bases for Stormshield if you follow Maxroll\'s block path, or Heart of the Oak if you do not find claws.',
    ],
    derived: true,
    sources: [derivedNoteSource(), leveling(), endgame(), hell(2), hell(46), hell(826), hell(1502), hell(3185), d2data()],
  },
  {
    id: 'hell-act4-to-5',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 4 and 5',
    play: [
      'Clear Chaos Sanctuary with Death Sentry corpse explosions and convert only part of each pack with Mind Blast; keep the teleport staff for Diablo\'s cage and save and exit if trapped.',
      'Reroll Ancients if Talic or Korlic is lightning immune, Madawc has Lightning Enchanted with Magic Resistant, or they roll Fanaticism or Might.',
      'Reset Worldstone Keep if Souls are lightning immune and your lightning resistance is low; wave 5 cannot be converted, so hold it back and use Lower Resist.',
      'Use Lower Resist on bosses and lightning-immune monsters, and add Fire Blast chip damage if you have spare points.',
    ],
    wear: [
      'Best Spirit sword or dual claws, a shield with maximum resistances, Smoke or a rare armor, and resistance rings.',
      'An Insight or Kelpie Snare mercenary with Bulwark, and thawing and antidote potions for resist gaps.',
    ],
    lookFor: [
      'Runes and bases for Heart of the Oak, Call to Arms, Enigma, Infinity or Fortitude.',
      'Griffon\'s Eye, Cunning claws, Stormshield, Arachnid Mesh, Magefist and Mara\'s for endgame paths.',
      'A Crack of the Heavens lightning sunder charm and trap skiller charms with life.',
    ],
    derived: true,
    sources: [derivedNoteSource(), endgame(), hell(3818), hell(4437), hell(5301), hell(5808), hell(6316), d2data()],
  },
]
