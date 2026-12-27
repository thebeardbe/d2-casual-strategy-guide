import type { ClassId, MercenaryId, Runeword, RunewordStage, RunewordUseful, Source } from './types'
import { D2R_ADDED_SOURCE } from './sources'
import { BASE_FIND, BASE_NOTES } from './baseFind'
import { runewordMeta } from './socketGuide'

const SOURCES: Source[] = [D2R_ADDED_SOURCE]
const ROTW_VERSIONS = ['d2r-rotw'] as const

function entry(
  id: string,
  name: string,
  stage: RunewordStage,
  runes: string[],
  sockets: number,
  base: string,
  baseExamples: string[],
  level: number,
  stats: string[],
  why: string,
  classes: ClassId[],
  mercenaries: MercenaryId[],
  useful: RunewordUseful,
): Runeword {
  return {
    id,
    name,
    stage,
    runes,
    sockets,
    base,
    baseExamples,
    ...(BASE_NOTES[id] ? { baseNote: BASE_NOTES[id] } : {}),
    ...runewordMeta(id, base),
    baseFind: BASE_FIND[id],
    level,
    classes,
    mercenaries,
    useful,
    versions: [...ROTW_VERSIONS],
    stats,
    why,
    sources: SOURCES,
  }
}

export const rotwRunewords: Runeword[] = [
  entry(
    'authority', 'Authority', 'mid', ['Hel', 'Shael', 'Ral'], 3,
    'body armor', ['Any 3-socket body armor', 'Light armor'], 29,
    [
      '10% Chance to cast Level 15 Miasma Chain on striking',
      '2% Chance to cast Level 10 Psychic Ward when struck',
      '+2 to Warlock Skill Levels', '+40–60% Enhanced Damage', '+20% Faster Hit Recovery',
      'Fire Resist +30%', 'Requirements -15%',
    ],
    "The Warlock's first skill armor after Stealth.",
    ['warlock'], [],
    { untilLevel: 60, untilLabel: 'Hell', until: 'Hell, or once you have Enigma or Fortitude', replacedBy: 'Enigma or Fortitude' },
  ),
  entry(
    'coven', 'Coven', 'mid', ['Ist', 'Ral', 'Io'], 3,
    'helms', ['Any 3-socket helm', 'Circlet', 'Class helm with useful mods'], 51,
    [
      '5% Chance to cast Level 10 Sigil: Lethargy when struck', '+1 to All Skills',
      '20% Faster Cast Rate', '+1–5 Life after each Kill',
      '26–40% Better Chance of Getting Magic Items', 'Fire Resist +30%', '+10 Vitality',
    ],
    'Cast rate, skills and magic find on one helm for a caster.',
    ['druid', 'necromancer', 'paladin', 'sorceress', 'warlock'], [],
    { untilLevel: 80, untilLabel: 'Hell', until: 'Hell, or once you have a skills helm' },
  ),
  entry(
    'vigilance', 'Vigilance', 'mid', ['Dol', 'Gul'], 2,
    'shields, grimoires, voodoo heads or auric shields',
    ['Shield', 'Grimoire', 'Voodoo head', 'Auric shield'], 53,
    [
      '5% Chance to cast Level 10 Ring of Fire when struck', '+10% Faster Run/Walk',
      '+30% Faster Block Rate', '+75–100% Enhanced Defense', '+20–40 to Life',
      'Replenish Life +7', '+20–40 to Mana', '+5% to Maximum Poison Resist',
      'All Resistances +25–35',
    ],
    'Solid resists, life and mana in a cheap two-socket off-hand.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'necromancer', 'paladin', 'sorceress', 'warlock'], [],
    { untilLevel: 70, untilLabel: 'Hell', until: 'Hell, or once you have Spirit or a class shield' },
  ),
  entry(
    'ritual', 'Ritual', 'endgame', ['Amn', 'Shael', 'Ohm'], 3,
    'knives', ['Fanged Knife', 'Legend Spike'], 57,
    [
      '13% Chance to cast Level 1 Sigil: Death when struck', '+40% Increased Attack Speed',
      '+250–320% Enhanced Damage', '200–260% Bonus to Attack Rating',
      '+150–250% Damage to Demons', '7% Life Stolen per Hit',
      'Slain Monsters Rest in Peace', '+3–5 Life after each Kill',
    ],
    'A high damage dagger for Warlock or melee builds that attack with a knife.',
    ['amazon', 'assassin', 'barbarian', 'druid', 'paladin', 'warlock'], [],
    { untilLevel: 90, untilLabel: 'Endgame', until: 'endgame dagger build' },
  ),
  entry(
    'void', 'Void', 'endgame', ['Thul', 'Zod', 'Ist'], 3,
    'daggers', ['Any 3-socket dagger', 'Fanged Knife', 'Legend Spike'], 69,
    [
      '+2 to All Skills', '40% Faster Cast Rate', '+10–15% to Magic Skill Damage',
      '+1–3 to Abyss', '+8–12 to All Attributes', 'Level 4 Decrepify with 35 charges',
      '30% Better Chance of Getting Magic Items', 'Indestructible',
    ],
    'The one-handed endgame weapon for a magic-damage Warlock.',
    ['warlock'], [],
    { untilLevel: 99, untilLabel: 'Endgame', until: 'endgame for an Abyss Warlock' },
  ),
]
