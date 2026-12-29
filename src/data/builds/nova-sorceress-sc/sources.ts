import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  maxrollNova: 'maxroll-nova-sorceress',
  maxrollLeveling: 'maxroll-sorceress-leveling',
  normal: 'mrllama-nova-normal',
  nightmare: 'mrllama-nova-nightmare',
  hell: 'mrllama-nova-hell',
  lightningGuide: 'mrllama-lightning-guide',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.maxrollNova,
    label: 'Maxroll Nova Sorceress Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/nova-sorceress',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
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
    id: SOURCE.normal,
    label: 'MrLlamaSC: Normal Nova Sorceress guided playthrough',
    url: 'https://www.youtube.com/watch?v=UEwCFEEftxo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-01-17',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Nightmare Nova Sorceress guided playthrough',
    url: 'https://www.youtube.com/watch?v=oT0STvSxVZM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-01-18',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Hell Nova Sorceress guided playthrough',
    url: 'https://www.youtube.com/watch?v=P8q0fjLrSKI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-01-25',
  },
  {
    id: SOURCE.lightningGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Lightning Sorceress guide',
    url: 'https://www.youtube.com/watch?v=bmEU5EuawXU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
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
