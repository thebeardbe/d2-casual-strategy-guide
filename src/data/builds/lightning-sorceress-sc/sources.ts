import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  lightningGuide: 'mrllama-lightning-guide',
  normal: 'mrllama-lightning-normal',
  nightmare: 'mrllama-lightning-nightmare',
  hell: 'mrllama-lightning-hell',
  maxrollLeveling: 'maxroll-sorceress-leveling',
  maxrollLightning: 'maxroll-lightning-sorceress',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.lightningGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Lightning Sorceress guide',
    url: 'https://www.youtube.com/watch?v=bmEU5EuawXU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Softcore Lightning Sorceress Normal playthrough',
    url: 'https://www.youtube.com/watch?v=K6ecr9Mbd6A',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-20',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Softcore Lightning Sorceress Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=j47XuovLfYk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-21',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Softcore Lightning Sorceress Hell playthrough',
    url: 'https://www.youtube.com/watch?v=qUCWF1567Dw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-22',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Sorceress Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/sorceress-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollLightning,
    label: 'Maxroll Lightning Sorceress Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/lightning-sorceress',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
  },
]

export function src(
  sourceId: SourceId,
  at?: number,
  extra?: Omit<Partial<SourceRef>, 'sourceId' | 'at'>,
): SourceRef {
  return {
    sourceId,
    ...(at !== undefined ? { at } : {}),
    ...(extra ?? {}),
  }
}
