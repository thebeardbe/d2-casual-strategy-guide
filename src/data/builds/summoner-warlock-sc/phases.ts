import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src, ts } from './sources'

const maxroll = (): SourceRef => src(SOURCE.maxrollSummoner)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })
const derivedNote = (): SourceRef =>
  src(SOURCE.maxrollSummoner, undefined, { derived: true })

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Summon Goatman in Act 1',
    play: [
      'Let Summon Goatman tank and kill while you poke with the starting dagger.',
      'Clear the Den of Evil early for the skill point and the free Akara respec.',
      'Stay on players 1 in the Den of Evil and switch to players 8 in the open field.',
    ],
    wear: [
      'Wear whatever drops; check every dagger and Book you see for +skills.',
      'Carry both Tomes plus life and mana potions from Akara.',
    ],
    lookFor: [
      'A white or blue dagger with +Summon Goatman or +Demonic Mastery from Akara.',
      'A white 2-socket body armor base from Charsi for Stealth later.',
      'Chipped gems for cube rerolls and early crafting.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), normal(ts(1, 56)), normal(ts(4, 21)), normal(ts(7, 36)), d2data()],
  },
  {
    id: 'cleave-and-countess',
    fromLevel: 6,
    toLevel: 11,
    title: 'Cleave and the Countess',
    play: [
      'Summon Goatman learns Cleave at rank 5; re-summon him after every new rank and after any skill shrine because the rank snapshots at summon time.',
      'Add Sigil Lethargy to slow dangerous packs, then keep pushing Summon Goatman.',
      'Farm Rakanishu on players 8 if you want levels 13 to 14 before Act 2, and run the Countess on players 1 for rune drops.',
    ],
    wear: [
      'Keep a 2-socket white body armor for Stealth later, and wear a 25 Strength belt once you have the points.',
      'Equip the best +skills dagger or Book you have found.',
    ],
    lookFor: [
      'Tal and Eth from the Countess for Stealth.',
      'A second 2-socket white body armor and a white 2-socket helm.',
      'Blue daggers and Books with +skills.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), normal(ts(8, 32)), normal(ts(14, 56)), normal(ts(22, 58)), normal(ts(25, 38)), normal(ts(27, 6)), d2data()],
  },
  {
    id: 'act2-and-stealth',
    fromLevel: 12,
    toLevel: 17,
    title: 'Act 2 Normal and Stealth',
    play: [
      'Keep the Goatman on the front line; stay on players 1 in the Maggot Lair.',
      'Use Death Mark on pack leaders and bosses to pull your Goatman onto the target and shred its Defense.',
      'Kill Radament for the skill point, hire an Act 2 Blessed Aim mercenary with a Scythe, and fight Duriel with Sigil Lethargy down.',
    ],
    wear: [
      'Make Stealth (Tal + Eth) in a 2-socket body armor as soon as level 17 unlocks it.',
      'Wear any belt and resistance rings, boots or charms you have.',
    ],
    lookFor: [
      'A 3-socket Kite Shield (47 Strength) or Large Shield (34 Strength) from Farah for Ancients\' Pledge.',
      '3 chipped gems for rerolls, a white or blue dagger, and a Book.',
      'A 2-socket white armor for Stealth if you are still missing Tal or Eth.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), normal(ts(55, 4)), normal(ts(68, 49)), normal(ts(70, 26)), normal(ts(163, 20)), nightmare(ts(216, 40)), d2data()],
  },
  {
    id: 'act3-and-act4-normal',
    fromLevel: 18,
    toLevel: 23,
    title: 'Acts 3 and 4 Normal',
    play: [
      'Blood Boil costs 15% of a demon life per cast, so use it lightly and do not spam it before Engorge exists.',
      'Farm Flayer Jungle on players 8 to 23 or 24 if you are behind, and stay on players 1 in Act 4.',
      'Use Death Mark and Sigil Lethargy on elite packs, and check Ormus before level 24 for a teleport staff.',
    ],
    wear: [
      'Stealth stays on, with resistance rings, boots and charms filling gaps.',
      'Keep your best +skills dagger or Book equipped.',
    ],
    lookFor: [
      'A red-bordered or red-background staff from Ormus with Teleport charges before level 24; it is not +Teleport skill.',
      'Tal, Eth, Ort and Sol runes for Stealth, Lore and Ancient\'s Pledge.',
      'A white 3-socket body armor base for Authority later.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), normal(ts(47, 37)), normal(ts(95, 49)), normal(ts(109, 35)), normal(ts(136, 4)), d2data()],
  },
  {
    id: 'end-of-normal',
    fromLevel: 24,
    toLevel: 29,
    title: 'End of Normal and Terror Zones',
    play: [
      'Engorge is online at 24 to heal your demons between packs.',
      'Use Sigil Lethargy on bosses, and remember Baal Wave 5 can be skipped by dragging the pack out and letting your pets die before re-entering.',
      'Free Izual for two skill points, run early Terror Zones such as Tristram and Rakanishu on players 8, and finish Baal.',
    ],
    wear: [
      'Put the teleport-charge staff on weapon swap at 24; it covers mobility until Blade Warp or Enigma.',
      'Use Charsi\'s Normal imbue on plain boots you find if the quest is still unused.',
      'Add Ancients\' Pledge or a socketed Book as soon as you have the runes.',
    ],
    lookFor: [
      'Ort and Sol for Lore, and Tal, Thul, Ort and Amn for Spirit.',
      'A white Broad Sword or Crystal Sword for the Normal Larzuk socket reward.',
      'A 3-socket Kite Shield for Ancients\' Pledge if you cannot socket a Book.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), normal(ts(111, 19)), normal(ts(139, 23)), normal(ts(184, 30)), normal(ts(189, 43)), normal(ts(63, 8)), d2data()],
  },
  {
    id: 'nightmare-start',
    fromLevel: 30,
    toLevel: 34,
    title: 'Nightmare Act 1 and the first bound demon',
    play: [
      'Bind Demon unlocks at 30; bind a demon and send it onto packs with Death Mark.',
      'Run Nightmare Act 1 on players 8 in the open world, players 1 in the Den, and farm the Nightmare Countess on players 1 for runes.',
      'Let Demonic Mastery climb toward the second and third demon caps.',
    ],
    wear: [
      'Lore, Spirit sword, Stealth or Authority, and Ancients\' Pledge or a Rhyme Book.',
      'Keep the teleport-charge staff on swap and refill charges with an Ort rune and chipped gem.',
    ],
    lookFor: [
      'A 4-socket white Broad, Crystal or Long Sword for Spirit.',
      'A white 3-socket body armor such as Breast Plate (30 Strength) or Mage Plate (55 Strength) for Authority.',
      'A 4-socket polearm for Insight, plus Hel, Shael and Ral for Authority.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), nightmare(ts(24, 11)), nightmare(ts(39, 47)), nightmare(ts(107, 21)), nightmare(ts(119, 7)), d2data()],
  },
  {
    id: 'nightmare-mid',
    fromLevel: 35,
    toLevel: 45,
    title: 'Nightmare Acts 3 to 5 and the third demon',
    play: [
      'Demonic Mastery reaches 20 for the third demon, and Sigil Lethargy stays on bosses and dangerous packs.',
      'Keep the mercenary alive with Bulwark plus Insight, and park him away from Talic and Maddok on the Ancients.',
      'Use players 1 on the Ancients and Nightmare Baal, and farm Nightmare Countess or Catacombs for runes and levels.',
    ],
    wear: [
      'Spirit, Lore, Authority and a resistance helm or armor on the mercenary.',
      'Keep the teleport staff on swap and add Splendor in a 2-socket Book if a Lum drops from the Nightmare Hellforge.',
    ],
    lookFor: [
      'A 3-socket helm for Bulwark, and a Lem rune for Treachery on the mercenary.',
      'A Lum rune for Splendor in a 2-socket Book, or a 3-socket Kite or Large Shield for Ancients\' Pledge.',
      'Resistance charms and rings to push cold, fire and lightning resistance toward 75%.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), nightmare(ts(121, 47)), nightmare(ts(160, 18)), nightmare(ts(183, 50)), nightmare(ts(190, 43)), nightmare(ts(222, 14)), d2data()],
  },
  {
    id: 'nightmare-end-and-hell-act1',
    fromLevel: 46,
    toLevel: 55,
    title: 'Nightmare end and Hell Act 1',
    play: [
      'Bind Demon climbs toward 15 so Uniques become bindable, and Death Mark plus Engorge keeps the pet alive.',
      'Start Hell on players 1 and farm Countess and Andariel; switch to players 8 only in open stretches.',
      'Keep the mercenary out of Hell packs until he has life leech and capped resistances, or leave him at home on players 8.',
    ],
    wear: [
      'Cap fire, lightning and cold resistance first, then keep Spirit sword and Sigil Lethargy on every elite pack.',
      'Use Ancients\' Pledge or a Book with +skills and swap rings for resistance gaps.',
    ],
    lookFor: [
      'A Cursed demon to bind because Amplify Damage breaks physical immunes.',
      'Ko, Fal, Lum and Io runes, plus a 4-socket helm base and resistance charms or rings.',
      'A 4-socket polearm for Insight or a better mercenary weapon.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), hell(ts(0, 0)), hell(ts(4, 37)), hell(ts(8, 30)), nightmare(ts(199, 53)), d2data()],
  },
  {
    id: 'hell-act1-to-3',
    fromLevel: 56,
    toLevel: 67,
    title: 'Hell Acts 1 to 3 and the full Bind Demon',
    play: [
      'Bind Demon reaches 20 for all four affixes and Super Uniques; take a Cursed demon above everything else.',
      'Use Death Mark plus Engorge to keep the pet alive, and take Blade Warp and its prerequisites once you reach the 60s if you do not have Enigma yet.',
      'Run Hell Countess, Andariel and Mephisto on players 1, clear Chaos Sanctuary carefully, and reset out of Burning Souls and dangerous Ancients rolls.',
    ],
    wear: [
      'Wear resist-capped gear and keep a physical sunder charm such as Bone Break only if you need it for physical immunes.',
      'Swap between Sigil Lethargy and Blood Boil tools by feel; Sigil Lethargy is the default.',
    ],
    lookFor: [
      'Tal, Thul, Ort and Amn runes, 4-socket polearms, and a Shako or a +Demon skills Diadem.',
      'A 3-socket Book for Rhyme or a Warlock Book from Hell bookshelves.',
      'A Cursed demon with Fanaticism or Holy Freeze if you find one.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), hell(ts(42, 18)), hell(ts(52, 8)), hell(ts(61, 18)), hell(ts(75, 54)), hell(ts(88, 27)), d2data()],
  },
  {
    id: 'hell-act3-to-5',
    fromLevel: 68,
    toLevel: 75,
    title: 'Hell Acts 3 to 5, Ancients and Baal',
    play: [
      'Bind Lister the Tormentor or a Dark Lancer from the Ancient\'s Way on players 8, ideally Cursed with Fanaticism or Holy Freeze.',
      'Run one Goatman plus one Defiler for density, or two Goatmen for bosses; put Sigil Lethargy on Baal to lock his skills and stand next to him so he Decrepifies you instead of your pets.',
      'Push to 75 in Hell Eldritch or Terror Zones; the playthrough finished Hell at 71 and topped up afterwards.',
    ],
    wear: [
      'Enigma if you have it so Blade Warp can be dropped, and Fortitude on the mercenary when you can make it.',
      'Wear your best +skills and resistances, with a physical sunder or Cursed pet for physical immunes.',
    ],
    lookFor: [
      'A +3 Demon skills, 20% Faster Cast Rate Diadem, a Shako, or an Occult Tome or Blasphemous Compendium.',
      'An Archon Staff base for Obsession, plus Mara\'s Kaleidoscope and Gheed\'s Wager.',
      'Enigma, Infinity or Fortitude runes if you are close to finishing them.',
    ],
    derived: true,
    sources: [derivedNote(), maxroll(), hell(ts(97, 1)), hell(ts(99, 3)), hell(ts(103, 3)), d2data()],
  },
]
