import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.zealotGuide, at)
const maxrollLeveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxrollEndgame = (): SourceRef => src(SOURCE.maxrollZealot)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const leveling = (at: number): SourceRef => src(SOURCE.paladinLeveling, at)

const derivedNote = 'Phase grouping and prose are derived from the cited leveling and playthrough sources.'
const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements used in wear and look-for guidance.',
  })

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Create your Paladin on Softcore and Normal, then start Act 1 and clear the Den of Evil early.',
      'Use basic attacks until Might at level 2 and Sacrifice at level 3, then put the Den of Evil point into Resist Fire.',
      'Pick up rings, amulets, charms and chipped gems to sell or save for rerolling later.',
      'At the desk, put 1 point in Dexterity and 4 in Vitality at level 2, then all 5 points in Vitality from level 3.',
    ],
    wear: [
      'Wear any Scepter you can buy from Akara after the Den of Evil, or the best weapon that drops.',
      'Use whatever armor, helm and shield you find, and keep any Paladin shield with resistances.',
    ],
    lookFor: [
      'Buy a plain Scepter from Akara and Tomes of Town Portal and Identify if you can afford them.',
      'Pick up 3-socket Paladin shields with resistances for Ancient\'s Pledge later.',
      'Save chipped gems for rerolling magic scepters once you have the Horadric Cube.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), normal(237), leveling(373), guide(145)],
  },
  {
    id: 'holy-fire-carries',
    fromLevel: 6,
    toLevel: 11,
    title: 'Holy Fire carries',
    play: [
      'Turn on Holy Fire and let it pulse while you hit monsters, and use Sacrifice on tougher targets.',
      'Put every level-up point from 6 to 11 into Holy Fire.',
      'At level 10 put 1 point in Holy Fire and all 5 points in Vitality, keep Holy Fire on and use Sacrifice or Zeal once you have it.',
      'Run to the Black Marsh waypoint and start farming the Countess for early runes.',
    ],
    wear: [
      'Use the best Scepter and body armor you own; Holy Fire damage is what carries this stretch.',
      'Keep any armor with life or resistances you find.',
    ],
    lookFor: [
      'Check Charsi for 2-socket white Scimitar, 2-socket helm and 2-socket body armor bases, not magic ones.',
      'Check the Countess for Tal, Eth, Tir, El, Ral and Nef for Stealth, Steel, a gemmed helm and Nadir.',
      'Save one 2-socket white helm for Lore later.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), guide(168), normal(524), normal(1546), normal(1863), normal(1911), leveling(383)],
  },
  {
    id: 'zeal-and-first-runewords',
    fromLevel: 12,
    toLevel: 17,
    title: 'Zeal and first runewords',
    play: [
      'Take Zeal at 12, keep it at one point, and keep putting points into Holy Fire.',
      'Use Zeal as your main attack and Charge for mobility once you have it.',
      'Make Steel in a 2-socket Scimitar at 13 and Stealth in a 2-socket body armor at 17.',
      'Keep putting all stat points into Vitality and keep the level 2 Dexterity point for the Scimitar.',
    ],
    wear: [
      'Steel Scimitar, Stealth body armor, and the best 2-socket or resistance helm you have.',
      'Use a scepter or better weapon drop if you have not found the Scimitar and runes yet.',
    ],
    lookFor: [
      'Countess runes for Steel (Tir, El), Stealth (Tal, Eth), Nadir (Nef, Tir) and a gemmed helm (Ral).',
      '2-socket white Scimitar, helm and body armor bases from Charsi or drops.',
      'Rings and amulets with useful stats, especially faster cast rate rings and amulets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), guide(172), leveling(124), normal(1843), normal(1922), normal(6311)],
  },
  {
    id: 'maxing-holy-fire',
    fromLevel: 18,
    toLevel: 24,
    title: 'Maxing Holy Fire',
    play: [
      'Keep putting points into Holy Fire until it is maxed, then move spare points into Resist Fire after 26.',
      'Kill Radament in Act 2 and put the quest point into Resist Fire.',
      'Shop Ormus in Act 3 between 20 and 23 for a red-backed staff with Teleport charges and equip it at 24.',
      'Use the Horadric Cube to reroll magic scepters with chipped gems if you want a temporary upgrade.',
    ],
    wear: [
      'Stealth body armor, a 2-socket helm with Ral runes, and your Steel Scimitar or best scepter.',
      'Put the Staff of Teleportation on weapon swap at level 24.',
    ],
    lookFor: [
      'White or 2-socket Paladin shields with resistances for Ancient\'s Pledge, keeping the best resistances you find.',
      'A red-backed staff at Ormus with level 1 Teleport and 30 or more charges.',
      'Ral, Ort and Tal runes for Ancient\'s Pledge.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), leveling(447), normal(5374), normal(5663), normal(6239)],
  },
  {
    id: 'end-of-normal',
    fromLevel: 25,
    toLevel: 29,
    title: 'End of Normal',
    play: [
      'Clear Act 4 and Act 5 Normal, kill Izual for +2 skill points and put them into Resist Fire before the respec.',
      'At 26 Holy Fire is capped, so the 27 to 29 points go into Resist Fire.',
      'Pick up Lam Esen\'s Tome in the Ruined Temple in Act 3 Normal for 5 stat points to spend.',
      'Rescue Anya in Act 5 Normal for +10 to all resistances, and save the Larzuk socket reward for a Paladin shield.',
      'The playthrough finishes Normal at 32 and enters Nightmare at 33; you can farm Eldritch or Pindleskin for a few levels first.',
    ],
    wear: [
      'Ancient\'s Pledge in a 3-socket Paladin shield once you have the runes.',
      'Stealth body armor, a gemmed helm, and Steel or your best scepter until the level 30 respec.',
      'Keep the Staff of Teleportation on weapon swap.',
    ],
    lookFor: [
      'A 3-socket Paladin shield with resistances for Ancient\'s Pledge (Ral, Ort, Tal).',
      '2-socket white Paladin shields with resistances to hold for Rhyme later.',
      'Save chipped gems and resistance gear; Larzuk can socket a white Paladin shield if needed.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), normal(6739), normal(6747), normal(6796), normal(7846), normal(8795), guide(855)],
  },
  {
    id: 'fanaticism-switch',
    fromLevel: 30,
    toLevel: 43,
    title: 'Fanaticism switch in Nightmare',
    play: [
      'At 30 use the free Akara respec to move into Fanaticism, Zeal, Sacrifice and one-point Holy Shield; the page action lists the exact skills.',
      'Turn on Fanaticism and use Zeal as your main attack, and recast Holy Shield whenever it drops.',
      'Finish Normal around 32 if you have not already, enter Nightmare at 33 and farm the Nightmare Countess for runes.',
      'Take Charge, Cleansing and Vigor as utility one-points in the 40s, and keep maxing Zeal then Sacrifice.',
      'Shop Nightmare vendors for resistance belts, gloves and faster run/walk boots.',
    ],
    wear: [
      'Lore 2-socket helm, Rhyme 2-socket Paladin shield and Smoke or Treachery body armor as runes arrive.',
      'Steel or Honor weapon until a better drop, and Insight on an Act 2 mercenary if you have a 4-socket Bill.',
    ],
    lookFor: [
      'Nightmare Countess runes: Shael, Io, Lem, Sol and the Tal, Thul, Ort, Amn runes for Lore, Spirit, Rhyme and Treachery.',
      '2-socket and 4-socket Paladin shields with high resistances, plus 3-socket body armor and helm bases.',
      'Charms and resistance gear from Nightmare Andariel and Lower Kurast.',
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(204), guide(253), leveling(447), nightmare(1049), nightmare(1494), nightmare(1505), nightmare(3947), maxrollLeveling()],
  },
  {
    id: 'nightmare-gear-hell-prep',
    fromLevel: 44,
    toLevel: 54,
    title: 'Nightmare gear and Hell prep',
    play: [
      'Finish Nightmare Act 5 and use the Larzuk reward on your highest-resistance Paladin shield for Spirit.',
      'Make Treachery and Duress when the runes are ready, and keep Rhyme for Cannot Be Frozen if you need it.',
      'Farm Nightmare Mephisto, Nightmare cows and Lower Kurast before Hell to build resistances, charms and bases.',
      'Chase max block with Holy Shield on, moving points between Vitality and Dexterity as your shield changes.',
    ],
    wear: [
      'Treachery body armor, Spirit or Rhyme Paladin shield, and Lore helm.',
      'Oath or a better melee weapon if you can make one, and Insight or a good weapon on the mercenary.',
    ],
    lookFor: [
      'High-resistance Paladin shield bases for Spirit and a 4-socket polearm for Insight.',
      'Runes for Treachery (Shael, Thul, Lem), Duress (Shael, Um, Thul) and Spirit (Tal, Thul, Ort, Amn).',
      'Resistance charms, jewelry and elite bases from Nightmare farming.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare(7231), nightmare(8203), hell(20), leveling(447), guide(755), maxrollEndgame()],
  },
  {
    id: 'hell-act1-3',
    fromLevel: 55,
    toLevel: 66,
    title: 'Hell Act 1 to 3',
    play: [
      'Enter Hell at 55 after Nightmare farming and start in Act 1 with your best resistances.',
      'Keep Fanaticism on for Zeal, use Smite on bosses, Cleansing for poison or curses and Vigor for travel.',
      'Farm Hell Andariel, Mephisto and Lower Kurast for upgrades while you push Acts 1 to 3.',
      'Wait until level 60 to start the Ancients in Hell as in the playthrough.',
    ],
    wear: [
      'Rhyme or Spirit Paladin shield with your best resistances, Treachery body armor and Lore helm.',
      'Oath or a better weapon, upgrading toward Grief Phase Blade when you can.',
    ],
    lookFor: [
      'Resistance and life charms, plus gear to push cold, fire and lightning resistances above 75.',
      'Elite weapon bases such as Phase Blade, and runes for Grief and Fortitude.',
      'Resistance gear and damage reduction pieces before Acts 4 and 5.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell(20), hell(50), hell(70), hell(11490), hell(15856), maxrollEndgame(), d2data()],
  },
  {
    id: 'hell-finish',
    fromLevel: 67,
    toLevel: 74,
    title: 'Hell finish',
    play: [
      'Push through Hell Acts 4 and 5 with Fanaticism and Zeal, and use Smite for bosses.',
      'Farm Hell Chaos Sanctuary and the Worldstone Keep when you need levels or gear.',
      'Finish the Ancients and Baal to complete Hell.',
      'Let your mercenary apply Decrepify for physical immunes, or skip monsters that stay immune.',
    ],
    wear: [
      'Your best Hell gear: Treachery or Fortitude body armor, Rhyme or Spirit shield, and a strong melee weapon.',
      'An Act 2 Might mercenary with Insight or The Reaper\'s Toll and Smoke or Treachery armor.',
    ],
    lookFor: [
      'Runes and bases for Grief Phase Blade, Fortitude body armor and endgame gear.',
      'Endgame targets such as Guillaume\'s Face, Laying of Hands, Gore Rider, Highlord\'s Wrath and Raven Frost.',
      'Bone Break or Decrepify if physical immunes slow you down.',
    ],
    derived: true,
    sources: [derivedNoteSource(), hell(12465), hell(15856), hell(18520), maxrollEndgame()],
  },
  {
    id: 'endgame-transition',
    fromLevel: 75,
    toLevel: 75,
    title: 'Endgame transition',
    play: [
      'At 75 open the Endgame page and follow the final skill and gear plan.',
      'Finish Holy Shield to 20, then put leftover points into Defiance and/or Resist Lightning.',
      'Run Hell farming spots for uniques, runes and bases.',
      'Use Fanaticism with Zeal, Charge with Vigor for travel, Smite for bosses and Cleansing for curses.',
    ],
    wear: [
      'Target Grief Phase Blade, Fortitude body armor, Herald of Zakarum or Spirit, Guillaume\'s Face, Laying of Hands, Gore Rider and Highlord\'s Wrath.',
    ],
    lookFor: [
      'Bone Break, Hellfire Torch and Annihilus, maximum damage and attack rating charms, and runes for Enigma or Chains of Honor.',
      'Defensive swaps for dangerous areas: stacked resistances, Crown of Ages, Stormshield and Thundergod\'s Vigor.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollEndgame(), guide(72), guide(108), guide(495), guide(570), d2data()],
  },
]

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true, note: derivedNote })
}
