import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  hammerGuide: 'mrllama-hammerdin-guide',
  paladinLeveling: 'mrllama-paladin-leveling',
  paladinBlock: 'mrllama-zealot-block-guide',
  maxrollLeveling: 'maxroll-paladin-leveling',
  maxrollHammerdin: 'maxroll-blessed-hammer-paladin',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.hammerGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Hammerdin Paladin guide',
    url: 'https://www.youtube.com/watch?v=L3JyKDmzDFY',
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
    id: SOURCE.paladinBlock,
    label: 'MrLlamaSC: Zealot Paladin guide (Paladin block mechanics)',
    url: 'https://www.youtube.com/watch?v=DtGgUFbTr7Y',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Paladin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/paladin-leveling',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollHammerdin,
    label: 'Maxroll Blessed Hammer Paladin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/blessed-hammer-paladin',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints & Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-10',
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

export const lamEsenSource = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })
