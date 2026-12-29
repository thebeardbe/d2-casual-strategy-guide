import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const endgame = (): SourceRef => src(SOURCE.maxrollEndgame)
const planner = (): SourceRef => src(SOURCE.maxrollPlanner)
const d2data = (): SourceRef => src(SOURCE.d2data)

export const PHASES: BuildPhase[] = [
  {
    id: 'miasma-bolt-act1',
    fromLevel: 1,
    toLevel: 11,
    title: 'Miasma Bolt and the Den of Evil',
    play: [
      'Clear the Den of Evil first for the skill point and the free Akara respec.',
      'Kill with Miasma Bolt from your starting dagger while your Goatman tanks.',
      'Hover boss packs for their experience bonus and skip white trash.',
      'Toss a Strangling Gas Potion into packs for free area damage.',
    ],
    wear: [
      'Use any dagger with +skills or +Summon Goatman from Akara or drops.',
      'Put on a Scepter and melee once you have 25 Strength.',
      'Carry both Tomes plus life, mana and stamina potions.',
    ],
    lookFor: [
      'A 2-socket white Hard Leather Armor at Charsi for Stealth; it must not be magic.',
      'A charm with a little cold damage and chipped gems for the stash.',
      'A +3 Summon Goatman dagger from Akara if it is cheap.',
    ],
    derived: true,
    sources: [normal(ts(5, 49)), normal(ts(6, 0)), normal(ts(7, 24)), normal(ts(8, 11)), normal(ts(13, 34)), d2data()],
  },
  {
    id: 'echoing-strike-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Echoing Strike and Stealth',
    play: [
      'Echoing Strike unlocks at 12 and uses Faster Cast Rate, not attack speed.',
      'Aim the cursor far away for single targets and close for a wide fan on packs.',
      'Keep Sigil Lethargy on bosses like Andariel and leave her on players 1.',
    ],
    wear: [
      'Equip any big slow two-hander plus a Book in the off hand.',
      'Make Stealth in a 2-socket white armor as soon as you have Tal and Eth.',
      'Use any stats and resistance gear you find.',
    ],
    lookFor: [
      'Tal and Eth from the Countess at players 1 for Stealth.',
      'A second 2-socket white body armor for later.',
      'A belt with 25 Strength for twelve potion slots once you can wear it.',
    ],
    derived: true,
    sources: [normal(ts(21, 46)), normal(ts(23, 7)), normal(ts(31, 37)), normal(ts(35, 22)), normal(ts(46, 42)), d2data()],
  },
  {
    id: 'blade-warp-and-big-weapons',
    fromLevel: 18,
    toLevel: 23,
    title: 'Blade Warp and big weapons',
    play: [
      'Use Blade Warp at 18 to cross walls, bars and doorways and to escape danger.',
      'Keep Echoing Strike aimed far on single targets and close on packs.',
      'Drive damage with a big ethereal two-hander and level your Echoing Strike.',
    ],
    wear: [
      'Stealth stays on, with Sigil Lethargy active on elites.',
      'Wear resist gear and upgrade boots and belt when you can.',
      'Put a Book in the off hand to keep your two-hander bonus.',
    ],
    lookFor: [
      'An ethereal Poleaxe, Bardiche or Maul for Echoing Strike.',
      'A 3-socket Kite Shield or Large Shield for Ancients\' Pledge.',
      'A helm with fire resistance for Acts 3 and 4.',
      'A Teleport-charge staff for swap, usable at level 24.',
    ],
    derived: true,
    sources: [normal(ts(44, 53)), normal(ts(75, 23)), normal(ts(75, 46)), normal(ts(81, 40)), normal(ts(82, 59)), endgame()],
  },
  {
    id: 'end-of-normal-and-cows',
    fromLevel: 24,
    toLevel: 29,
    title: 'End of Normal, Cows and Eldritch',
    play: [
      'Equip the Teleport staff at 24 and keep it on swap for walls and danger.',
      'Free Izual for two skill points and finish Acts 4 and 5 Normal.',
      'Clear the Secret Cow Level for bases and gold, then run Eldritch for levels.',
    ],
    wear: [
      'Teleport staff on swap, Stealth and Sigil Lethargy for the Ancients.',
      'Make Ancients\' Pledge once you have Ral, Ort and Tal.',
      'Use Treads of Cthon or any 30% faster run/walk boots.',
    ],
    lookFor: [
      'Ral, Ort and Tal for Ancients\' Pledge and a 3-socket Kite Shield.',
      'A white Maul, Poleaxe or Partizan for the Charsi imbue.',
      'A white 4-socket polearm base for the Larzuk socket reward.',
      'A rare Book and Anya\'s +10 all resistances reward.',
    ],
    derived: true,
    sources: [normal(ts(110, 54)), normal(ts(113, 51)), normal(ts(122, 53)), normal(ts(124, 20)), normal(ts(132, 39)), d2data()],
  },
  {
    id: 'mirrored-blades-and-nightmare-start',
    fromLevel: 30,
    toLevel: 39,
    title: 'Mirrored Blades and Nightmare start',
    play: [
      'Mirrored Blades unlocks at 30. Its first extra echo arrives at five points.',
      'Echoing Strike carries packs while Blade Warp adds its damage synergy.',
      'Keep Echoing Strike aimed far on bosses and close on packs.',
    ],
    wear: [
      'Upped ethereal weapon, Stealth, Ancients\' Pledge and a resistance helm.',
      'Use magic find gloves and boots if you have them.',
      'A 10% Faster Cast Rate ring helps you reach the 30% breakpoint.',
    ],
    lookFor: [
      'A 4-socket Bill or Partizan for Insight; cows drop good polearm bases.',
      'Ral, Tir, Tal and Sol for Insight.',
      'A 10% Faster Cast Rate ring and resistance jewelry.',
    ],
    derived: true,
    sources: [normal(ts(133, 13)), normal(ts(139, 58)), nightmare(ts(0, 26)), nightmare(ts(39, 0)), nightmare(ts(93, 47)), d2data()],
  },
  {
    id: 'insight-and-nightmare-countess',
    fromLevel: 40,
    toLevel: 48,
    title: 'Insight, respec and Nightmare Countess',
    play: [
      'Use Akara\'s free respec after crafting Insight and play the physical Echoing Strike tree.',
      'Self-wield Insight for 35% Faster Cast Rate or keep your biggest ethereal weapon.',
      'Run Nightmare Countess at players 1 for runes and farm Stony Field or Pitspawn Fouldog for levels.',
      'Keep Sigil Lethargy up on elites and use the bound demon as a tank.',
    ],
    wear: [
      'Insight in a Bill or Partizan, Stealth, Ancients\' Pledge and a resistance helm.',
      'Add a 10% Faster Cast Rate ring and life or mana leech rings.',
      'Keep the Teleport staff on swap.',
    ],
    lookFor: [
      'Sol and Lum runes and 4-socket Bill or Partizan bases from Nightmare cows.',
      'A Perfect Skull for weapon leech and +skill jewelry.',
      'Resistance charms and a second 10% Faster Cast Rate ring.',
    ],
    derived: true,
    sources: [nightmare(ts(8, 26)), nightmare(ts(14, 4)), nightmare(ts(39, 0)), nightmare(ts(41, 43)), nightmare(ts(45, 27)), d2data()],
  },
  {
    id: 'mirrored-blades-to-twenty',
    fromLevel: 49,
    toLevel: 56,
    title: 'Mirrored Blades to 20',
    play: [
      'Mirrored Blades reaches 20 for the fifth echo and strong single-target swings.',
      'Keep Sigil Lethargy and the bound demon curse up on elites and bosses.',
      'Run Nightmare Mephisto and the Hellforge for gear and runes.',
    ],
    wear: [
      'Insight or a rare or unique ethereal two-hander such as an ethereal Steeldriver.',
      'Stealth, Ancients\' Pledge and resistance jewelry.',
      'Keep mana potions on the belt for Echoing Strike casts.',
    ],
    lookFor: [
      'Ethereal Great Mauls and Martel de Fer bases.',
      'A Hel rune or -% requirements gear to wear the biggest weapon.',
      'Extra resistance charms for Hell.',
    ],
    derived: true,
    sources: [nightmare(ts(89, 27)), nightmare(ts(92, 21)), nightmare(ts(118, 38)), nightmare(ts(124, 30)), nightmare(ts(143, 41)), hell(ts(7, 39)), d2data()],
  },
  {
    id: 'nightmare-act5-to-hell-act1',
    fromLevel: 57,
    toLevel: 64,
    title: 'Nightmare Act 5 to Hell Act 1',
    play: [
      'Every Blade Warp level adds 5% Echoing Strike damage, so your clear keeps scaling.',
      'Play Hell on players 1 and skip physical immune ghosts or use the bound demon curse.',
      'Drink mana potions and use the demon tank to hold packs in your blade fan.',
    ],
    wear: [
      'Upped ethereal weapon, Peasant Crown, Stealth, Ancients\' Pledge and Sigon\'s belt.',
      'Add a 10% Faster Cast Rate ring for the 30% breakpoint.',
      'Keep the Teleport staff on swap for danger.',
    ],
    lookFor: [
      'Elite ethereal weapons such as a Colossus Voulge or Cryptic Axe.',
      'A Larzuk socket for a 4-socket polearm, or a better helm base.',
      '+skill Circlets and Amulets from Hell drops.',
    ],
    derived: true,
    sources: [nightmare(ts(114, 43)), nightmare(ts(153, 3)), hell(ts(0, 0)), hell(ts(2, 30)), hell(ts(14, 6)), hell(ts(29, 0)), d2data()],
  },
  {
    id: 'hell-act1-to-act3',
    fromLevel: 65,
    toLevel: 70,
    title: 'Hell Acts 1 to 3',
    play: [
      'Play Hell on players 1 for progress and players 8 in open areas for experience.',
      'Shop gloves, boots, belts and helms at Act 1 vendors for resistances.',
      'Farm Countess, the Pit, Cows or Arcane Sanctuary and run Eldritch for catch-up levels.',
    ],
    wear: [
      'Upped ethereal Martel de Fer or Insight in an elite base.',
      'Resistance helm with fire and lightning at 75%.',
      'Sigil Lethargy for elites and a Teleport staff for walls.',
    ],
    lookFor: [
      'Shako, SoJ, Guardian\'s Light jewel and resistance charms.',
      'A Hel rune and 20% Faster Cast Rate Books.',
      'Elite 4-socket polearm bases for Insight.',
    ],
    derived: true,
    sources: [hell(ts(2, 19)), hell(ts(12, 19)), hell(ts(14, 6)), hell(ts(50, 52)), hell(ts(67, 9)), d2data()],
  },
  {
    id: 'hell-act4-to-baal',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 4 and 5, Ancients and Baal',
    play: [
      'Blade Warp at 20 gives its full damage synergy for the final push.',
      'Use the bound demon as a tank and keep Echoing Strike aimed far on bosses.',
      'Fight the Ancients and Baal on players 1, and use Sigil Lethargy on dangerous rolls.',
      'At 75 you can optionally respec into Maxroll\'s Hex Purge tree for endgame farming.',
    ],
    wear: [
      'Your best ethereal weapon with capped resistances.',
      'Aim for 30% to 75% Faster Cast Rate and keep the Teleport staff for the Throne.',
      'Swap in a resistance helm or amulet for the Ancients.',
    ],
    lookFor: [
      'An elite 4-socket polearm and an Occult Tome.',
      '+Warlock skill amulets and a Hellfire Torch later.',
      'Endgame pieces such as Enigma, Void and Ars Dul\'Mephistos.',
    ],
    derived: true,
    sources: [hell(ts(74, 3)), hell(ts(85, 22)), endgame(), planner(), d2data()],
  },
]
