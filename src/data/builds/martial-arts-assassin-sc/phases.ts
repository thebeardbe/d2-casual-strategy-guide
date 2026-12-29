import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const normal = (at: number): SourceRef => src(SOURCE.scNormal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.scNightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.scHell, at)
const rotwNormal = (at: number): SourceRef => src(SOURCE.rotwNormal, at)
const rotwNightmare = (at: number): SourceRef => src(SOURCE.rotwNightmare, at)
const rotwHell = (at: number): SourceRef => src(SOURCE.rotwHell, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollPS, undefined, { derived: true })
}

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1 Normal',
    play: [
      'Clear the Den of Evil on players 1 and melee elite groups with your starting claws.',
      'Dragon Talon and Tiger Strike open your early finisher and charge-up tools; focus elites for experience.',
      'Use players 8 in open areas and players 1 in the Den.',
    ],
    wear: [
      'Wear the starting Katar and any armor or helm you find; the starting buckler can be dropped.',
      'Buy Life, Mana and Stamina potions and both Tomes from Akara or Charsi.',
    ],
    lookFor: [
      '2-socket gray body armor and 2-socket gray helms at Charsi for Stealth and Lore later.',
      'Sellables such as daggers, rings, amulets and charms, plus chipped gems for the stash.',
    ],
    derived: true,
    sources: [derivedNoteSource(), rotwNormal(100), rotwNormal(156), normal(265), normal(616), d2data()],
  },
  {
    id: 'fists-of-fire-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Fists of Fire and the Countess',
    play: [
      'Fists of Fire and Burst of Speed are your kit; keep Burst of Speed refreshed after every level-up.',
      'Charge on small monsters and release Fists of Fire on a boss or pack.',
      'Run to the Black Marsh waypoint and farm the Countess on players 1 for runes, even if the area spawned on players 8.',
    ],
    wear: [
      'Wear a 2-socket gray armor and helm if you find them; keep them gray, not magic.',
      'Equip a 3-row belt at 25 Strength when you find one.',
      'Keep Strangling Gas or Fulminating potions on weapon swap for elites.',
    ],
    lookFor: [
      'Tal, Eth, Ort and Thul from the Countess for Stealth and Pattern later.',
      '3-socket Blade Talons (50/50 Strength and Dexterity, speed -20) once they start dropping in Act 2.',
      'A 2-socket gray body armor from Charsi for Stealth at 17.',
    ],
    derived: true,
    sources: [derivedNoteSource(), rotwNormal(233), rotwNormal(869), rotwNormal(970), rotwNormal(1225), normal(1689), d2data()],
  },
  {
    id: 'dragon-claw-and-weapon-block',
    fromLevel: 12,
    toLevel: 17,
    title: 'Dragon Claw and Weapon Block',
    play: [
      'Dragon Claw gives the double release: it spends two charges at once and always hits while you have a charge.',
      'Keep Fists of Fire as the charge builder and use Weapon Block for dual-claw block.',
      'Farm the Countess on players 1 for missing runes and experience.',
    ],
    wear: [
      'Stealth at level 17 in a 2-socket non-magic body armor with Tal and Eth.',
      'First Blade Talons once your Strength and Dexterity reach 50/50, or keep the best claw you find.',
      'Shop a belt from Farah in Act 2.',
    ],
    lookFor: [
      '3-socket Blade Talons for Pattern and a 2-socket gray helm for Lore.',
      'The Horadric Cube in Act 2 and the Horadric Staff pieces.',
      'Rings and amulets with 20 or more Vitality and resistances.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(1210), normal(1969), rotwNormal(2420), rotwNormal(1073), normal(1689), rotwNormal(1499), d2data()],
  },
  {
    id: 'claws-of-thunder-and-pattern',
    fromLevel: 18,
    toLevel: 24,
    title: 'Claws of Thunder and Pattern',
    play: [
      'Claws of Thunder adds a second element at 18 and lets you alternate charge-ups.',
      'Charge on one target and release on another; Fists of Fire stays the main skill through Normal.',
      'Kill Radament in Act 2 for the extra skill point while you clear Acts 2 to 4.',
    ],
    wear: [
      'Pattern at level 23 in a 3-socket claw with Tal, Ort and Thul for resistances, stats and elemental damage.',
      "Ancient's Pledge at level 21 in a 3-socket Kite Shield (47 Strength) or Large Shield (34 Strength, 5% movement penalty).",
      'Keep the Horadric Cube for rune and gem storage and the Horadric Staff for Act 2.',
    ],
    lookFor: [
      'A Battle Staff of Teleportation shopped at Ormus in Act 3 Normal between levels 20 and 23; only check red-background staves.',
      'A second Pattern or a Strength claw (Amn and Tir, level 25) for the swap.',
      'Save the Larzuk socket reward for a 3-socket claw or a 4-socket sword or shield base.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(3104), normal(1755), normal(1760), normal(3672), normal(1786), rotwNormal(4566), d2data()],
  },
  {
    id: 'act4-to-act5-normal',
    fromLevel: 25,
    toLevel: 31,
    title: 'Acts 4 and 5 Normal',
    play: [
      'Kill Izual for the two skill points before Diablo and keep Fists of Fire as the main skill.',
      'At 30, Phoenix Strike opens; use charge 3 chaos ice to freeze packs for crowd control.',
      'Be about level 24 by Act 5 and at least 25 before farming there; run Throne waves if you need levels.',
    ],
    wear: [
      'Lore at level 27 in a 2-socket Cap or helm for +1 skills and lightning resistance.',
      'Rhyme at level 29 in a 2-socket Bone Shield (25 Strength) for Cannot Be Frozen and block rate.',
      "Cow King's Hide (Studded Leather, level 18) is a strong resistance armor when it drops.",
    ],
    lookFor: [
      "Ancients' Pledge runes from Act 5 Quest 2 (Ral, Ort, Tal).",
      'Battle Staff of Teleportation equipped at 24 on swap; refill charges with an Ort rune and chipped gem in the cube.',
      'A Cannot Be Frozen source: Rhyme, The Spirit Shroud at 28, or the Death\'s Hand and Death\'s Guard pair at level 6.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(9888), normal(7722), normal(9702), nightmare(4565), rotwNightmare(853), d2data()],
  },
  {
    id: 'end-of-normal-and-respec',
    fromLevel: 32,
    toLevel: 41,
    title: 'End of Normal to Act 1 Nightmare',
    play: [
      'Finish Normal and enter Nightmare with Fists of Fire still your main skill.',
      'After the Akara respec at the end of Act 1 Nightmare, build Phoenix Strike charges and release them with Dragon Claw or Dragon Tail.',
      'Use Mind Blast and Cloak of Shadows as panic buttons and keep Burst of Speed up.',
    ],
    wear: [
      'Dual claws (Blade Talons at 50/50) or one Pattern claw plus Rhyme when you need Cannot Be Frozen.',
      'Keep the teleport staff on swap and leave room for a Lower Resist wand.',
      'Respec Strength to 54 or 55 so gear swaps stay legal, as the SC Nightmare run did.',
    ],
    lookFor: [
      'Nightmare Countess runs for Tal, Thul, Ort, Amn and Sol for Spirit, Lore and Insight.',
      'Nightmare vendor gear: 20 IAS gloves, resistance boots and a life belt.',
      'A 4-socket sword base only if you want a Spirit swap.',
    ],
    derived: true,
    sources: [derivedNoteSource(), normal(11282), nightmare(4834), nightmare(4838), nightmare(4867), nightmare(5176), rotwNightmare(11027), d2data()],
  },
  {
    id: 'act2-to-act3-nightmare',
    fromLevel: 42,
    toLevel: 52,
    title: 'Acts 2 and 3 Nightmare',
    play: [
      'Stack charges before entering a pack and use Phoenix Strike charge 3 to freeze everything while Claws of Thunder clears.',
      'Keep Mind Blast and Cloak of Shadows ready for packs and keep Burst of Speed up; charges expire if you stop hitting.',
      'Farm Nightmare Andariel and Mephisto for the first real gear upgrades.',
    ],
    wear: [
      'Dual Blade Talon Pattern claws at 50/50 Strength and Dexterity.',
      'A Cannot Be Frozen source is mandatory now: Rhyme shield or the Death\'s Hand and Death\'s Guard pair.',
      'Resistances first: cap cold, fire and lightning before Nightmare Act 4.',
    ],
    lookFor: [
      'A Wand of Lower Resistance with charges from Ormus or Drognan in Nightmare; only check red-background wands.',
      'Resistance charms from Nightmare Flayer Jungle or Nightmare Cows.',
      'Do Lam Esen\'s Tome in Act 3 Nightmare for 5 more stat points.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare(5246), nightmare(2102), nightmare(2255), nightmare(9030), rotwNightmare(853), d2data()],
  },
  {
    id: 'nightmare-to-hell-entry',
    fromLevel: 53,
    toLevel: 63,
    title: 'Act 5 Nightmare and Hell entry',
    play: [
      'Clear Nightmare Ancients and Baal; the SC run finishes Nightmare at 58 and enters Hell at 59 to 60.',
      'Farm Hell Cows on players 8 to 60 if you enter Hell low; Terror Zones are strong experience for this build.',
      'Cap cold, fire and lightning resistance before Hell and use the Lower Resist wand on tanky targets.',
    ],
    wear: [
      'Dual claws with +Martial Arts and a Cannot Be Frozen source.',
      'Shop 30 to 40 resistance boots, gloves and a belt in Nightmare or Hell.',
      'Carry the teleport staff and the Lower Resist wand on swap.',
    ],
    lookFor: [
      'The Spirit Shroud (28), String of Ears (29), Skin of the Vipermagi (29), Raven Frost (45) and dual-claw upgrades.',
      'Greater Claws (76/76 at level 33) and Greater Talons (79/79 at level 37) bases when you have the stats.',
      'Cow King runs for Death\'s Guard and Nightmare Countess for Io and below.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare(5552), hell(178), rotwNightmare(1382), hell(3468), rotwNightmare(32), d2data()],
  },
  {
    id: 'hell-act1-to-act3',
    fromLevel: 64,
    toLevel: 70,
    title: 'Hell Acts 1 to 3',
    play: [
      'Hell is an attack rating and level check: charge on isolated targets or packs and let levels and Claw Mastery carry your hit chance.',
      'Swap to a Strength claw for crushing blow on tanky targets and use the Lower Resist wand on Travincal council and lightning-resistant bosses.',
      'Reset spawns and drag one monster at a time instead of fighting the whole room.',
    ],
    wear: [
      'Dual claws with +Martial Arts, a Cannot Be Frozen source and capped lightning and fire resistance.',
      'Treachery if a Lem drops; its Fade proc is the Hell fix, though it overwrites Burst of Speed.',
      'Keep the teleport staff and Lower Resist wand on swap and refill them with an Ort rune and chipped gem.',
    ],
    lookFor: [
      'Hell Countess for Lem and runes, Cow King and Hell Cows for bases, and Lower Kurast chests on players 8.',
      'A Barbarian mercenary with Insight and Bulwark, or an Act 2 Holy Freeze mercenary.',
      'Angelic Halo and Angelic Wings or a Blessed Aim mercenary to fix hit chance if charges keep missing.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell(6400), hell(6486), hell(3643), rotwHell(738), rotwHell(12480), d2data()],
  },
  {
    id: 'hell-act4-to-5',
    fromLevel: 71,
    toLevel: 75,
    title: 'Hell Acts 4, 5 and the push to 75',
    play: [
      'Clear Hell Chaos Sanctuary, Ancients and Baal; the SC run finished Hell at 63 and called this not a good Ancients build.',
      'Keep yourself ahead of the level penalty so charge-ups land; farm Terror Zones and Hell Cows to 75 if you finished low.',
      'Use Cloak of Shadows during the Ancients fight, charge on Baal tentacles and finish on Baal.',
    ],
    wear: [
      'Use the endgame slot list as upgrades drop; the SC Hell run finished with the same Pattern, Lore, Rhyme, Stealth and shopped gear it entered with.',
      'Treachery and dual Angelic rings would have changed the SC Hell run the most.',
      'Cap resistances and keep a Cannot Be Frozen source at all times.',
    ],
    lookFor: [
      'Mosaic claws (Mal, Gul, Amn, level 53) offline or non-Ladder to reach the Maxroll core; Mosaic is disabled on Ladder in Season 16.',
      'Hell Countess for Lem and Nightmare to Hell Terror Zones for levels 70 to 75.',
      'Endgame upgrades from the Endgame page: dual Mosaic, Enigma, Harlequin Crest, Mara\'s Kaleidoscope and a lightning sunder charm.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell(16191), hell(16240), hell(16284), hell(16252), hell(6400), rotwHell(12066), d2data()],
  },
]
