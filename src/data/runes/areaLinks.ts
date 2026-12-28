import { availableActs } from '../acts'

export interface SocketAreaLink {
  difficulty: 'normal' | 'nightmare' | 'hell'
  min: number
  max: number
}

const DIFFICULTY_ORDER: SocketAreaLink['difficulty'][] = ['normal', 'nightmare', 'hell']

function codexAreaSpans(): Record<SocketAreaLink['difficulty'], { min: number; max: number }> {
  const spans: Record<SocketAreaLink['difficulty'], { min: number; max: number }> = {
    normal: { min: Infinity, max: -Infinity },
    nightmare: { min: Infinity, max: -Infinity },
    hell: { min: Infinity, max: -Infinity },
  }
  for (const act of availableActs) {
    for (const area of act.areas) {
      for (const levels of area.areaLevels ?? []) {
        for (const difficulty of DIFFICULTY_ORDER) {
          const level = levels[difficulty]
          spans[difficulty].min = Math.min(spans[difficulty].min, level)
          spans[difficulty].max = Math.max(spans[difficulty].max, level)
        }
      }
    }
  }
  return spans
}

const CODEX_AREA_SPANS = codexAreaSpans()

/** Clip a requested item-level range to the levels actually in the map codex. */
export function areaLinkFor(
  difficulty: SocketAreaLink['difficulty'],
  min: number,
  max: number,
): SocketAreaLink | undefined {
  const span = CODEX_AREA_SPANS[difficulty]
  const clippedMin = Math.max(span.min, min)
  const clippedMax = Math.min(span.max, max)
  if (clippedMin > clippedMax) return undefined
  return { difficulty, min: clippedMin, max: clippedMax }
}

/** Links for each requested difficulty whose codex span intersects the range. */
export function areaLinksForRange(
  min: number,
  max: number,
  difficulties: SocketAreaLink['difficulty'][] = DIFFICULTY_ORDER,
): SocketAreaLink[] {
  return difficulties
    .map((difficulty) => areaLinkFor(difficulty, min, max))
    .filter((link): link is SocketAreaLink => link !== undefined)
}

/** Human label for a clipped area link. */
export function areaLinkLabel(area: SocketAreaLink): string {
  const difficulty = area.difficulty.charAt(0).toUpperCase() + area.difficulty.slice(1)
  const range = area.min === area.max ? `${area.min}` : `${area.min}–${area.max}`
  return `Show ${difficulty} areas ${range}`
}
