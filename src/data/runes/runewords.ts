import type { VersionId } from '../../lib/version'
import type { Runeword, RunewordStage, RunewordStatsByItem } from './types'
import { earlyRunewords } from './runewords-early'
import { midRunewords } from './runewords-mid'
import { endgameRunewords } from './runewords-endgame'
import { d2rRunewords } from './runewords-d2r'
import { rotwRunewords } from './runewords-rotw'
import { pd2Runewords } from './runewords-pd2'

export {
  earlyRunewords,
  midRunewords,
  endgameRunewords,
  d2rRunewords,
  rotwRunewords,
  pd2Runewords,
}
export { RUNEWORD_PAGE_SOURCES, RUNE_PAGE_SOURCES } from './sources'
export { linkifyRunewords } from '../../lib/linkify'

/** Every curated runeword across all supported versions. */
export const runewords: Runeword[] = [
  ...earlyRunewords,
  ...midRunewords,
  ...endgameRunewords,
  ...d2rRunewords,
  ...rotwRunewords,
  ...pd2Runewords,
]

const STAGE_DEFS: { id: RunewordStage; label: string }[] = [
  { id: 'early', label: 'Early' },
  { id: 'mid', label: 'Mid' },
  { id: 'endgame', label: 'Endgame' },
]

/** Stage groups derived from each runeword's stage field, not file membership. */
export const RUNEWORD_STAGES: { id: RunewordStage; label: string; runewords: Runeword[] }[] =
  STAGE_DEFS.map((stage) => ({
    id: stage.id,
    label: stage.label,
    runewords: runewords.filter((word) => word.stage === stage.id),
  }))

export function findRunewordById(id: string): Runeword | undefined {
  return runewords.find((entry) => entry.id === id.toLowerCase())
}

/** Runewords that can be made in the selected version. */
export function runewordsForVersion(version: VersionId): Runeword[] {
  return runewords.filter((word) => word.versions.includes(version))
}

/** Curated runewords for this version that use this rune, in the order shown on the page. */
export function runewordsUsingRune(runeName: string, version: VersionId): Runeword[] {
  const lower = runeName.toLowerCase()
  return runewordsForVersion(version).filter((word) =>
    word.runes.some((rune) => rune.toLowerCase() === lower),
  )
}

export const LEVEL_BANDS: { id: string; label: string; from: number; to: number }[] = [
  { id: 'any', label: 'All levels', from: 1, to: 99 },
  { id: '1-24', label: 'Levels 1–24', from: 1, to: 24 },
  { id: '25-40', label: 'Levels 25–40', from: 25, to: 40 },
  { id: '41-60', label: 'Levels 41–60', from: 41, to: 60 },
  { id: '61-80', label: 'Levels 61–80', from: 61, to: 80 },
  { id: '81-plus', label: 'Levels 81 and up', from: 81, to: 99 },
]

export function matchesUsefulWindow(word: Runeword, from: number, to: number): boolean {
  return word.level <= to && word.useful.untilLevel >= from
}

export interface RunewordStatsView {
  byItem?: RunewordStatsByItem[]
  stats: string[]
}

/** Effective stats for the active version, preferring per-item tables. */
export function runewordStatsFor(word: Runeword, version: VersionId): RunewordStatsView {
  if (version === 'pd2') {
    if (word.pd2StatsByItem && word.pd2StatsByItem.length > 0) {
      return { byItem: word.pd2StatsByItem, stats: [] }
    }
    if (word.pd2Stats && word.pd2Stats.length > 0) {
      return { stats: word.pd2Stats }
    }
  }
  if (word.statsByItem && word.statsByItem.length > 0) {
    return { byItem: word.statsByItem, stats: [] }
  }
  return { stats: word.stats }
}

/** Ensures useful-window text ends with exactly one trailing period. */
export function withTrailingPeriod(text: string): string {
  return text.endsWith('.') ? text : `${text}.`
}
