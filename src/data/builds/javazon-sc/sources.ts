import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  javazonGuide: 'mrllama-javazon-guide',
  normal: 'mrllama-javazon-normal',
  nightmare: 'mrllama-javazon-nightmare',
  hell: 'mrllama-javazon-hell',
  rotwNormal: 'mrllama-javazon-rotw-hc-normal',
  rotwNightmare: 'mrllama-javazon-rotw-hc-nightmare',
  rotwHell: 'mrllama-javazon-rotw-hc-hell',
  maxrollLeveling: 'maxroll-amazon-leveling',
  maxrollEndgame: 'maxroll-lightning-fury-amazon',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.javazonGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Javazon guide',
    url: 'https://www.youtube.com/watch?v=mh6wjk_NRDY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-21',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Lightning Javazon Normal playthrough',
    url: 'https://www.youtube.com/watch?v=zdzZ6Q3IX84',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-14',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Lightning Javazon Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=n39URC-bsA8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-15',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Lightning Javazon Hell playthrough',
    url: 'https://www.youtube.com/watch?v=idaIEg0VkBI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-16',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Javazon Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=0mxhCqepOLw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-24',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Javazon Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=kVy6KYazi-E',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-23',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Javazon Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=zDp-UWynHGQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-25',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Amazon Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/amazon-leveling-guide',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Lightning Fury Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/lightning-fury-amazon-guide',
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
