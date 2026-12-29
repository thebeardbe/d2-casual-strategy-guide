import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  mlGuide: 'ml-guide',
  mlNormal: 'ml-normal',
  mlNm: 'ml-nm',
  mlHell: 'ml-hell',
  mrPoison: 'mr-poison',
  mrLeveling: 'mr-leveling',
  mrBreakpoints: 'mr-breakpoints',
  d2data: D2DATA_SOURCE_ID,
  repoData: 'repo-data',
  purediabloLam: 'purediablo-lam',
  icyGuide: 'icy-guide',
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.mlGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Poison Necromancer guide',
    url: 'https://www.youtube.com/watch?v=DQQPzWiiJZQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.mlNormal,
    label: 'MrLlamaSC: Normal Poison Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=tVI9bzaHukQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-07-31',
  },
  {
    id: SOURCE.mlNm,
    label: 'MrLlamaSC: Nightmare Poison Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=Wa6OqDEMsVs',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-01',
  },
  {
    id: SOURCE.mlHell,
    label: 'MrLlamaSC: Hell Poison Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=fgz3kNn2uVk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-04',
  },
  {
    id: SOURCE.mrPoison,
    label: 'Maxroll Poison Nova Necromancer Endgame Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/poison-nova-necromancer',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrLeveling,
    label: 'Maxroll Necromancer Leveling Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/necromancer-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrBreakpoints,
    label: 'Maxroll Breakpoints and Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-09',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
  },
  {
    id: SOURCE.repoData,
    label: 'Project curated item requirement data (src/data/builds)',
    url: 'https://github.com/thebeardbe/d2-casual-strategy-guide/tree/main/src/data/builds',
    kind: 'article',
    author: 'project',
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
    id: SOURCE.icyGuide,
    label: "MrLlamaSC: Icy Veins Poison Necromancer build guide",
    url: 'https://www.icy-veins.com/d2/poison-necromancer-build',
    kind: 'article',
    author: 'MrLlamaSC',
  },
]

export function ms(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export function hms(hours: number, minutes: number, seconds: number): number {
  return hours * 3600 + minutes * 60 + seconds
}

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
