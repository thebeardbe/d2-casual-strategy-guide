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
