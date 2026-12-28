import type { BuildPhase, SourceRef } from '../types'
import { SOURCE, src } from './sources'

const guide = (at: number): SourceRef => src(SOURCE.zealotGuide, at)
const maxrollLeveling = (): SourceRef => src(SOURCE.maxrollLeveling)
const maxrollEndgame = (): SourceRef => src(SOURCE.maxrollZealot)
const normal = (at: number): SourceRef => src(SOURCE.normal, at)
const nightmare = (at: number): SourceRef => src(SOURCE.nightmare, at)
const hell = (at: number): SourceRef => src(SOURCE.hell, at)
const leveling = (at: number): SourceRef => src(SOURCE.paladinLeveling, at)

const d2data = (): SourceRef =>
  src(SOURCE.d2data, undefined, {
    note: 'Base item requirements for wear and look-for picks.',
  })

export const PHASES: BuildPhase[] = [
  {
    id: 'start-act1',
    fromLevel: 1,
    toLevel: 5,
    title: 'Start in Act 1',
    play: [
      'Keep Might on and hit monsters with basic attacks or Sacrifice once you have it.',
      'Clear the Den of Evil early for a skill point.',
    ],
    wear: [
      'Buy a Scepter from Akara after the Den of Evil, or use the best weapon that drops.',
      'Wear any armor, helm and shield you find, and keep Paladin shields with resistances.',
    ],
    lookFor: [
      'Magic or rare Scepters with +Paladin skills, +Combat skills, +Holy Fire or +Zeal.',
      '3-socket Paladin shields with resistances for Ancient\'s Pledge later.',
      'Rings, amulets and charms with life, resistances or Attack Rating; save chipped gems for rerolling later.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), normal(237), normal(524), guide(353), leveling(473)],
  },
  {
    id: 'holy-fire-carries',
    fromLevel: 6,
    toLevel: 11,
    title: 'Holy Fire carries',
    play: [
      'Leave Holy Fire on and hit monsters with Sacrifice. It carries your damage until Zeal and later Fanaticism.',
      'Run to the Black Marsh waypoint and farm the Countess for early runes.',
      'Target elite packs instead of single monsters for better experience.',
    ],
    wear: [
      'Use the best Scepter and body armor you own; Holy Fire carries this stretch.',
      'Keep any armor with life or resistances you find.',
    ],
    lookFor: [
      '2-socket white Scimitar, helm and body armor bases for Steel, Lore and Stealth.',
      'Countess runes for Stealth, Steel, a gemmed helm and Nadir.',
      'Save one 2-socket white helm for Lore later.',
      'Magic or rare Scepters with +Paladin skills, +Combat skills or +Holy Fire, plus armor with life and resistances.',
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
      'Use Zeal as your main attack and Charge for mobility.',
      'Keep Holy Fire on to add fire damage to your Zeal hits.',
    ],
    wear: [
      'Steel Scimitar, Stealth body armor, and the best 2-socket or resistance helm you have.',
      'Use a Scepter or better weapon drop until you find the Scimitar and runes.',
    ],
    lookFor: [
      'Countess runes for Steel, Stealth, Nadir and a gemmed helm.',
      '2-socket white Scimitar, helm and body armor bases from Charsi or drops.',
      'Magic or rare Scepters with +Paladin skills, +Combat skills, +Holy Fire or +Zeal.',
      'Rings and amulets with Attack Rating, life, leech or resistances.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), guide(172), leveling(124), normal(1843), normal(1922), normal(6311), maxrollEndgame()],
  },
  {
    id: 'maxing-holy-fire',
    fromLevel: 18,
    toLevel: 24,
    title: 'Maxing Holy Fire',
    play: [
      'Keep Holy Fire on and use Zeal as your main attack through Acts 2 and 3.',
      'Kill Radament in Act 2 for the quest skill point.',
      'Use the Horadric Cube to reroll magic Scepters with chipped gems for a temporary upgrade.',
    ],
    wear: [
      'Stealth body armor, a 2-socket helm with Ral runes, and your Steel Scimitar or best Scepter.',
      'Keep the Staff of Teleportation on weapon swap when you can equip it.',
    ],
    lookFor: [
      'White or 2-socket Paladin shields with resistances for Ancient\'s Pledge.',
      'Scepters with +Paladin skills, +Combat skills, +Holy Fire or +Zeal.',
      'Fire and lightning resistances, life and mana leech on rings, amulets and armor.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), leveling(447), normal(5374), normal(5663), normal(6239), maxrollEndgame()],
  },
  {
    id: 'end-of-normal',
    fromLevel: 25,
    toLevel: 29,
    title: 'End of Normal',
    play: [
      'Keep Holy Fire on and Zeal through Act 4 and Act 5 Normal.',
    ],
    wear: [
      'Ancient\'s Pledge in a 3-socket Paladin shield once you have the runes.',
      'Stealth body armor, a gemmed helm, and Steel or your best Scepter.',
      'Keep the Staff of Teleportation on weapon swap.',
    ],
    lookFor: [
      'A 3-socket Paladin shield with resistances for Ancient\'s Pledge.',
      '2-socket white Paladin shields with resistances to hold for Rhyme later.',
      'Fire then lightning resistances, life, mana leech, Attack Rating and Cannot Be Frozen.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollLeveling(), normal(6739), normal(6747), normal(6796), normal(7846), normal(8795), guide(855), maxrollEndgame()],
  },
  {
    id: 'fanaticism-switch',
    fromLevel: 30,
    toLevel: 43,
    title: 'Fanaticism switch in Nightmare',
    play: [
      'Run Fanaticism and kill packs with Zeal.',
      'Recast Holy Shield when it drops and use Smite on bosses.',
      'Use Charge for mobility and Vigor when you need to travel.',
    ],
    wear: [
      'Lore 2-socket helm, Rhyme 2-socket Paladin shield and Smoke or Treachery body armor as runes arrive.',
      'Steel, Honor or your best melee weapon, and Insight on an Act 2 mercenary if you have a 4-socket Bill.',
    ],
    lookFor: [
      '2-socket and 4-socket Paladin shields with high resistances, plus 3-socket body armor and helm bases.',
      'Attack speed (IAS) for Zeal breakpoints, Crushing Blow, Deadly Strike and Open Wounds.',
      'Life and mana leech, Cannot Be Frozen, and fire then lightning resistances.',
      'Scepters with +Paladin skills, +Combat skills, +Zeal or +Fanaticism.',
      'Attack Rating and Faster Hit Recovery on charms, rings and amulets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), guide(204), guide(253), leveling(447), nightmare(1049), nightmare(1494), nightmare(1505), nightmare(3947), maxrollLeveling(), maxrollEndgame(), guide(353)],
  },
  {
    id: 'nightmare-gear-hell-prep',
    fromLevel: 44,
    toLevel: 54,
    title: 'Nightmare gear and Hell prep',
    play: [
      'Run Fanaticism and Zeal through Nightmare Acts 4 and 5, using Smite on bosses.',
      'Keep Holy Shield up.',
      'Use Cleansing for poison and curses, Vigor for travel and Charge for mobility.',
    ],
    wear: [
      'Treachery body armor, Spirit or Rhyme Paladin shield, and Lore helm.',
      'Oath or a better melee weapon, and Insight or a good weapon on the mercenary.',
    ],
    lookFor: [
      'High-resistance Paladin shield bases for Spirit and a 4-socket polearm for Insight.',
      'Runes for Treachery, Duress and Spirit.',
      'Resistance charms and jewelry.',
      'Attack speed (IAS), Crushing Blow, Deadly Strike, Open Wounds and dual leech.',
      'Cannot Be Frozen, resistances and 48% Faster Hit Recovery later.',
      'Faster Run/Walk on boots and +skills to Fanaticism, Zeal or Sacrifice on scepters, amulets and circlets.',
    ],
    derived: true,
    sources: [derivedNoteSource(), nightmare(7231), nightmare(8203), hell(20), leveling(447), guide(755), maxrollEndgame(), guide(353), guide(753)],
  },
  {
    id: 'hell-act1-3',
    fromLevel: 55,
    toLevel: 66,
    title: 'Hell Act 1 to 3',
    play: [
      'Enter Hell in Act 1 and push through Acts 1 to 3 with Fanaticism and Zeal.',
      'Keep Fanaticism on for Zeal, use Smite on bosses, Cleansing for poison or curses and Vigor for travel.',
    ],
    wear: [
      'Rhyme or Spirit Paladin shield with your best resistances, Treachery body armor and Lore helm.',
      'Oath or a better weapon, upgrading toward Grief Phase Blade when you can.',
    ],
    lookFor: [
      'Resistance and life charms, plus gear to push cold, fire and lightning resistances above 75.',
      'Elite weapon bases such as Phase Blade, and runes for Grief and Fortitude.',
      'Resistance gear and damage reduction pieces before Acts 4 and 5.',
      'Scepters with +Paladin skills, +Combat skills, +Zeal or +Fanaticism if you are still using one.',
      'Faster Run/Walk boots and Attack Rating from rings, amulets and charms.',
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
    sources: [derivedNoteSource(), hell(12465), hell(15856), hell(18520), maxrollEndgame(), guide(495), guide(570)],
  },
  {
    id: 'endgame-transition',
    fromLevel: 75,
    toLevel: 75,
    title: 'Endgame transition',
    play: [
      'Run Fanaticism with Zeal, Smite for bosses, Cleansing for curses, and Charge or Vigor for travel.',
      'Use your mercenary\'s Decrepify and Bone Break for physical immunes.',
      'Cast Holy Shield on weapon swap with +skills before runs and refresh it when it expires.',
    ],
    wear: [
      'Wear your best Hell gear and upgrade toward the endgame setup.',
      'Keep Rhyme, Raven Frost or another Cannot Be Frozen source until you have one elsewhere.',
    ],
    lookFor: [
      'Bone Break, Hellfire Torch and Annihilus, max damage and Attack Rating charms, and runes for Enigma or Chains of Honor.',
      'Defensive swaps: stacked resistances, Crown of Ages, Stormshield and Thundergod\'s Vigor.',
    ],
    derived: true,
    sources: [derivedNoteSource(), maxrollEndgame(), guide(72), guide(108), guide(495), guide(570), d2data(), guide(353)],
  },
]

function derivedNoteSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, { derived: true })
}
