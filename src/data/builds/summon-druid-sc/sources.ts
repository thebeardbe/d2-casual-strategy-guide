import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  mlGuide: 'ml-guide',
  mlNormal: 'ml-normal',
  mlNightmare: 'ml-nightmare',
  mlHell: 'ml-hell',
  mrSummon: 'mr-summon',
  mrLeveling: 'mr-leveling',
  mrBreakpoints: 'mr-breakpoints',
  d2data: D2DATA_SOURCE_ID,
  runeLevels: 'rune-levels',
  purediabloLam: 'purediablo-lam',
  purediabloAnya: 'purediablo-anya',
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.mlGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Summon Druid guide',
    url: 'https://www.youtube.com/watch?v=AI-wu0Tp6fw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.mlNormal,
    label: 'MrLlamaSC: Normal Summon Druid Playthrough',
    url: 'https://www.youtube.com/watch?v=IRiipZG-GBw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-15',
  },
  {
    id: SOURCE.mlNightmare,
    label: 'MrLlamaSC: Nightmare Summon Druid Playthrough',
    url: 'https://www.youtube.com/watch?v=890LVuf30cs',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-16',
  },
  {
    id: SOURCE.mlHell,
    label: 'MrLlamaSC: Hell Summon Druid Playthrough',
    url: 'https://www.youtube.com/watch?v=EqOdA86LpUE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-17',
  },
  {
    id: SOURCE.mrSummon,
    label: 'Maxroll Summon Druid Endgame Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/summon-druid',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrLeveling,
    label: 'Maxroll Druid Leveling Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/druid-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrBreakpoints,
    label: 'Maxroll Breakpoints and Animations explained',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
  },
  {
    id: SOURCE.runeLevels,
    label: 'diablo2.io rune cheat sheet (rune required levels)',
    url: 'https://www.diablo2.io/forums/diablo-2-runewords-runes-cheat-sheet-new-s3-incoming-t8644.html',
    kind: 'article',
    author: 'diablo2.io',
  },
  {
    id: SOURCE.purediabloLam,
    label: "PureDiablo: Lam Esen's Tome - Act 3",
    url: 'https://www.purediablo.com/diablo-2/lam-esens-tome/',
    kind: 'article',
    author: 'PureDiablo',
    updated: '2021-04-16',
  },
  {
    id: SOURCE.purediabloAnya,
    label: 'PureDiablo: Prison of Ice - Act 5',
    url: 'https://www.purediablo.com/diablo-2/prison-of-ice/',
    kind: 'article',
    author: 'PureDiablo',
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
