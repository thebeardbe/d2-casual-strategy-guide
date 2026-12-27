import type { Runeword, Source } from './types'
import { RUNEWORD_LEVEL_SOURCE, RUNEWORD_SOURCE } from './sources'

const SOURCES: Source[] = [RUNEWORD_SOURCE, RUNEWORD_LEVEL_SOURCE]

function entry(
  id: string,
  name: string,
  runes: string[],
  sockets: number,
  base: string,
  level: number,
  stats: string[],
  why: string,
): Runeword {
  return { id, name, stage: 'mid', runes, sockets, base, level, stats, why, sources: SOURCES }
}

export const midRunewords: Runeword[] = [
  entry(
    'treachery',
    'Treachery',
    ['Shael', 'Thul', 'Lem'],
    3,
    'body armor',
    43,
    [
      '5% Chance to cast Level 15 Fade when struck',
      '25% Chance to cast Level 15 Venom on striking',
      '+2 to Assassin Skill Levels',
      '+45% Increased Attack Speed',
      '+20% Faster Hit Recovery',
      'Cold Resist +30%',
      '50% Extra Gold from Monsters',
    ],
    'Fade gives resists and damage reduction, and 45% attack speed. Widely used on Act V mercenaries and by any build that wants attack speed without giving up armor.',
  ),
  entry(
    'duress',
    'Duress',
    ['Shael', 'Um', 'Thul'],
    3,
    'body armor',
    47,
    [
      '+40% Faster Hit Recovery',
      '+10-20% Enhanced Damage',
      'Adds 37-133 Cold Damage',
      '15% Chance of Crushing Blow',
      '33% Chance of Open Wounds',
      '+150-200% Enhanced Defense',
      '-20% Slower Stamina Drain',
      'Cold Resist +45%',
      'Lightning, Fire and Poison Resist +15%',
    ],
    'Crushing blow and open wounds on armor. A cheap upgrade for melee and mercenaries at the Um rune stage.',
  ),
  entry(
    'oath',
    'Oath',
    ['Shael', 'Pul', 'Mal', 'Lum'],
    4,
    'swords, axes or maces',
    49,
    [
      '30% Chance to cast Level 20 Bone Spirit on striking',
      'Indestructible',
      '+50% Increased Attack Speed',
      '+210-340% Enhanced Damage',
      '+75% Damage to Demons',
      '+100 Attack Rating against Demons',
      'Prevent Monster Heal',
      '+10 Energy',
      '+10-15 Magic Absorb',
      'Level 16 Heart of Wolverine (20 charges)',
      'Level 17 Iron Golem (14 charges)',
    ],
    'Indestructible plus the damage roll makes it a real weapon for ethereal bases. The standard mid-game melee choice before the big runes.',
  ),
  entry(
    'obedience',
    'Obedience',
    ['Hel', 'Ko', 'Thul', 'Eth', 'Fal'],
    5,
    'polearms',
    41,
    [
      '30% Chance to cast Level 21 Enchant when you Kill an Enemy',
      '+40% Faster Hit Recovery',
      '+370% Enhanced Damage',
      '-25% Target Defense',
      'Adds 3-14 Cold Damage',
      '-25% to Enemy Fire Resistance',
      '40% Chance of Crushing Blow',
      '+200-300 Defense',
      '+10 Strength',
      '+10 Dexterity',
      'All Resistances +20-30',
      'Requirements -20%',
    ],
    '370% enhanced damage and crushing blow on an Act II mercenary for mid runes. A well-known budget merc weapon.',
  ),
]
