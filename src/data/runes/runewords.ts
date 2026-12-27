import type { Runeword, RunewordStage } from './types'
import { earlyRunewords } from './runewords-early'
import { midRunewords } from './runewords-mid'
import { endgameRunewords } from './runewords-endgame'

export { earlyRunewords, midRunewords, endgameRunewords }
export { RUNEWORD_PAGE_SOURCES, RUNE_PAGE_SOURCES } from './sources'

/** The 24 curated runewords, in the order they are shown on the page. */
export const runewords: Runeword[] = [...earlyRunewords, ...midRunewords, ...endgameRunewords]

export const RUNEWORD_STAGES: { id: RunewordStage; label: string; runewords: Runeword[] }[] = [
  { id: 'early', label: 'Early', runewords: earlyRunewords },
  { id: 'mid', label: 'Mid', runewords: midRunewords },
  { id: 'endgame', label: 'Endgame', runewords: endgameRunewords },
]

export function findRunewordById(id: string): Runeword | undefined {
  return runewords.find((entry) => entry.id === id.toLowerCase())
}

/** Curated runewords that use this rune, in the order they are shown on the page. */
export function runewordsUsingRune(runeName: string): Runeword[] {
  const lower = runeName.toLowerCase()
  return runewords.filter((word) => word.runes.some((rune) => rune.toLowerCase() === lower))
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

/** Ensures useful-window text ends with exactly one trailing period. */
export function withTrailingPeriod(text: string): string {
  return text.endsWith('.') ? text : `${text}.`
}
