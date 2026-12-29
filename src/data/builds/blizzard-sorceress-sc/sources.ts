import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  blizzardGuide: 'mrllama-blizzard-guide',
  normal: 'mrllama-sc-normal',
  nightmare: 'mrllama-sc-nightmare',
  hell: 'mrllama-sc-hell',
  rotwNormal: 'mrllama-rotw-hc-normal',
  rotwNightmare: 'mrllama-rotw-hc-nightmare',
  rotwHell: 'mrllama-rotw-hc-hell',
  maxrollLeveling: 'maxroll-sorceress-leveling',
  maxrollBlizzard: 'maxroll-blizzard-sorceress',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.blizzardGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Blizzard Sorceress guide',
    url: 'https://www.youtube.com/watch?v=NIPTY35pJUg',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Softcore Blizzard Sorceress Normal playthrough',
    url: 'https://www.youtube.com/watch?v=yNNPrHh29XI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-14',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Softcore Blizzard Sorceress Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=jIovG9lP0DM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-15',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Softcore Blizzard Sorceress Hell playthrough',
    url: 'https://www.youtube.com/watch?v=vrr5sDpiBqY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-10-16',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Blizzard Sorceress Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=g_8B6rKOuvM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-11-25',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Blizzard Sorceress Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=gYHhrljDEbs',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-11-26',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Blizzard Sorceress Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=qYjQe9UujXk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-11-27',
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
    id: SOURCE.maxrollBlizzard,
    label: 'Maxroll Blizzard Sorceress Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/blizzard-sorceress',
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
