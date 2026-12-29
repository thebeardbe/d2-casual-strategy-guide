import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  kickGuide: 'mrllama-kicksin-guide',
  procsin: 'mrllama-procsin-showcase',
  speedrun: 'mrllama-kicksin-speedrun',
  maxrollKicksin: 'maxroll-dragon-talon-assassin',
  maxrollLeveling: 'maxroll-assassin-leveling',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.kickGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Kicksin Assassin guide',
    url: 'https://www.youtube.com/watch?v=EfMtD_t2d7E',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.procsin,
    label: 'MrLlamaSC: Diablo 2 Procsin Kicksin build showcase',
    url: 'https://www.youtube.com/watch?v=01akfLx01Aw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-11-08',
  },
  {
    id: SOURCE.speedrun,
    label: 'MrLlamaSC: Diablo 2 Hell Kicksin speedrun (kicks only, no traps)',
    url: 'https://www.youtube.com/watch?v=U4fyMQ1XjZ4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-03-13',
  },
  {
    id: SOURCE.maxrollKicksin,
    label: 'Maxroll Dragon Talon Assassin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/dragon-talon-assassin',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-12',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Assassin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/assassin-leveling',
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

/** Converts a video timestamp written as minutes and seconds into SourceRef seconds. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}
