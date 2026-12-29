import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  javazonGuide: 'mrllama-javazon-guide',
  normal: 'mrllama-charged-strike-normal',
  nightmare: 'mrllama-charged-strike-nightmare',
  hell: 'mrllama-charged-strike-hell',
  ubersPrep1: 'mrllama-charged-strike-ubers-prep-1',
  ubersPrep2: 'mrllama-charged-strike-ubers-prep-2',
  ubersFight: 'mrllama-charged-strike-ubers-fight',
  javazon2025Normal: 'mrllama-javazon-2025-normal',
  maxrollLeveling: 'maxroll-amazon-leveling',
  maxrollLightningStrike: 'maxroll-lightning-strike-amazon',
  maxrollLightningFury: 'maxroll-lightning-fury-amazon',
  maxrollJabFend: 'maxroll-jab-fend-amazon',
  patch24: 'blizzard-patch-2-4',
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
    label: 'MrLlamaSC: Charged Strike / Plague Javelin Amazon Normal playthrough',
    url: 'https://www.youtube.com/watch?v=CesjRzeAPtw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-12',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Charged Strike / Plague Javelin Amazon Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=phLFBzMEHbE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-12',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Charged Strike / Plague Javelin Amazon Hell playthrough',
    url: 'https://www.youtube.com/watch?v=ojGQu26yeTY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-13',
  },
  {
    id: SOURCE.ubersPrep1,
    label: 'MrLlamaSC: Charged Strike Javazon Ubers prep part 1',
    url: 'https://www.youtube.com/watch?v=n6d75KDfvDc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-13',
  },
  {
    id: SOURCE.ubersPrep2,
    label: 'MrLlamaSC: Charged Strike Javazon Ubers prep part 2',
    url: 'https://www.youtube.com/watch?v=rMewskNjgKA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-13',
  },
  {
    id: SOURCE.ubersFight,
    label: 'MrLlamaSC: Charged Strike Javazon Ubers fight',
    url: 'https://www.youtube.com/watch?v=6L5GMNwQDwI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-09-13',
  },
  {
    id: SOURCE.javazon2025Normal,
    label: 'MrLlamaSC: Lightning Javazon Normal playthrough',
    url: 'https://www.youtube.com/watch?v=zdzZ6Q3IX84',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-14',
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
    id: SOURCE.maxrollLightningStrike,
    label: 'Maxroll Lightning Strike Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/lightning-strike-amazon',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollLightningFury,
    label: 'Maxroll Lightning Fury Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/lightning-fury-amazon-guide',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollJabFend,
    label: 'Maxroll Jab Fend Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/jab-fend-amazon',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.patch24,
    label: 'Blizzard: Diablo II: Resurrected Patch 2.4 notes',
    url: 'https://news.blizzard.com/en-us/article/23788293/diablo-ii-resurrected-patch-2-4-ladder-now-live',
    kind: 'article',
    author: 'Blizzard',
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
