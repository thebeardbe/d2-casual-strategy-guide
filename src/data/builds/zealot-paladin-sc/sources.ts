import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  zealotGuide: 'mrllama-zealot-guide',
  paladinLeveling: 'mrllama-paladin-leveling',
  normal: 'mrllama-normal-playthrough',
  nightmare: 'mrllama-nightmare-playthrough',
  hell: 'mrllama-hell-playthrough',
  maxrollZealot: 'maxroll-zeal-paladin',
  maxrollLeveling: 'maxroll-paladin-leveling',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.zealotGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Zealot Paladin guide',
    url: 'https://www.youtube.com/watch?v=DtGgUFbTr7Y',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.paladinLeveling,
    label: 'MrLlamaSC: How to Level a Paladin',
    url: 'https://www.youtube.com/watch?v=4PKrUFtWLxM',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Normal Zeal Paladin guided playthrough',
    url: 'https://www.youtube.com/watch?v=teryOi26E2E',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Nightmare Zeal Paladin guided playthrough',
    url: 'https://www.youtube.com/watch?v=E6filRWP6Rg',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Hell Zeal Paladin guided playthrough',
    url: 'https://www.youtube.com/watch?v=8K_-JeHhk2M',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.maxrollZealot,
    label: 'Maxroll Season 16 Zeal Paladin Endgame Build Guide',
    url: 'https://maxroll.gg/d2/guides/zeal-paladin',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Paladin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/paladin-leveling',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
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
