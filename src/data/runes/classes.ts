import type { VersionId } from '../../lib/version'
import type { ClassId, MercenaryId, Runeword } from './types'

export const CLASS_LABELS: Record<ClassId, string> = {
  amazon: 'Amazon',
  assassin: 'Assassin',
  barbarian: 'Barbarian',
  druid: 'Druid',
  necromancer: 'Necromancer',
  paladin: 'Paladin',
  sorceress: 'Sorceress',
  warlock: 'Warlock',
}

export const CLASS_SHORT_LABELS: Record<ClassId, string> = {
  amazon: 'Ama',
  assassin: 'Sin',
  barbarian: 'Barb',
  druid: 'Dru',
  necromancer: 'Necro',
  paladin: 'Pala',
  sorceress: 'Sorc',
  warlock: 'Lock',
}

export const MERCENARY_LABELS: Record<MercenaryId, string> = {
  act1: 'Act I: Rogue Scout (bow)',
  act2: 'Act II: Desert Mercenary (polearm or spear)',
  act3: 'Act III: Iron Wolf (sword and shield)',
  act5: 'Act V: Barbarian (sword)',
}

export const MERCENARY_SHORT_LABELS: Record<MercenaryId, string> = {
  act1: 'Merc I',
  act2: 'Merc II',
  act3: 'Merc III',
  act5: 'Merc V',
}

const CLASSIC_CLASSES: ClassId[] = [
  'amazon',
  'assassin',
  'barbarian',
  'druid',
  'necromancer',
  'paladin',
  'sorceress',
]

/** The seven classic classes for every version, plus Warlock in Reign of the Warlock. */
export function classesForVersion(version: VersionId): ClassId[] {
  return version === 'd2r-rotw' ? [...CLASSIC_CLASSES, 'warlock'] : [...CLASSIC_CLASSES]
}

/** The runeword's classes, limited to classes that exist in the selected version. */
export function classesForRuneword(word: Runeword, version: VersionId): ClassId[] {
  const available = classesForVersion(version)
  return word.classes.filter((classId) => available.includes(classId))
}

/** Class labels for a runeword, or the mercenary-only fallback when none apply. */
export function runewordClassText(word: Runeword, version: VersionId): string {
  const classes = classesForRuneword(word, version)
  return classes.length > 0
    ? classes.map((classId) => CLASS_LABELS[classId]).join(', ')
    : 'Mercenary only'
}
