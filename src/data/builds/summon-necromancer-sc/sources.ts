import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  mlGuide: 'ml-guide',
  mlNormal: 'ml-normal',
  mlNm: 'ml-nm',
  mlHell: 'ml-hell',
  mlHcNormal: 'ml-hc-normal',
  mlHcNm: 'ml-hc-nm',
  mlHcHell: 'ml-hc-hell',
  mrLeveling: 'mr-leveling',
  mrSummoner: 'mr-summoner',
  mrBreakpoints: 'mr-breakpoints',
  d2data: D2DATA_SOURCE_ID,
  purediabloLam: 'purediablo-lam',
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.mlGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Summon Necromancer guide',
    url: 'https://www.youtube.com/watch?v=_YbPKow-3bM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.mlNormal,
    label: 'MrLlamaSC: Normal Summon Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=S-hrg7Yx7_4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-17',
  },
  {
    id: SOURCE.mlNm,
    label: 'MrLlamaSC: Nightmare Summon Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=iCKVy8DUmNE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-19',
  },
  {
    id: SOURCE.mlHell,
    label: 'MrLlamaSC: Hell Summon Necromancer guided playthrough',
    url: 'https://www.youtube.com/watch?v=spOsjKIMGic',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-20',
  },
  {
    id: SOURCE.mlHcNormal,
    label: 'MrLlamaSC: Hardcore Normal Summon Necromancer playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=AVX3Ufrcv6Y',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-02',
  },
  {
    id: SOURCE.mlHcNm,
    label: 'MrLlamaSC: Hardcore Nightmare Summon Necromancer playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=Xqhl7puHXjQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-03',
  },
  {
    id: SOURCE.mlHcHell,
    label: 'MrLlamaSC: Hardcore Hell Summon Necromancer playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=bfPrVy_IEm4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-04',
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
    id: SOURCE.mrSummoner,
    label: 'Maxroll Summoner Necromancer Endgame Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/summoner-necromancer-guide',
    kind: 'article',
    author: 'MacroBioBoi',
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
    id: SOURCE.purediabloLam,
    label: "PureDiablo: Lam Esen's Tome - Act 3",
    url: 'https://www.purediablo.com/diablo-2/lam-esens-tome/',
    kind: 'article',
    author: 'PureDiablo',
    updated: '2021-04-16',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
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
