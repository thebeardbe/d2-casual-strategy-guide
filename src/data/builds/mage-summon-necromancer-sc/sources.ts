import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  mlNormal: 'ml-normal',
  mlNm: 'ml-nm',
  mlHell: 'ml-hell',
  mrLeveling: 'mr-leveling',
  mrSummoner: 'mr-summoner',
  mrBreakpoints: 'mr-breakpoints',
  d2data: D2DATA_SOURCE_ID,
  d2runesHustleA: 'd2runes-hustle-a',
  d2runesHustleW: 'd2runes-hustle-w',
  purediabloLam: 'purediablo-lam',
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.mlNormal,
    label: 'MrLlamaSC: [Normal] Mage Summon Necromancer Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=jS3zRGcKsYk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-12-20',
  },
  {
    id: SOURCE.mlNm,
    label: 'MrLlamaSC: [Nightmare] Mage Summon Necromancer Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=iRWXrDiKzvo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-12-21',
  },
  {
    id: SOURCE.mlHell,
    label: 'MrLlamaSC: [Hell] Mage Summon Necromancer Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=zQWEvHKmOr4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-12-22',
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
    id: SOURCE.mrLeveling,
    label: 'Maxroll Necromancer Leveling Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/necromancer-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrBreakpoints,
    label: 'Maxroll Breakpoints & Animations resource',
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
    id: SOURCE.d2runesHustleA,
    label: 'D2Runes.io: Hustle armor runeword',
    url: 'https://d2runes.io/runewords/hustle-a',
    kind: 'article',
    author: 'D2Runes.io',
  },
  {
    id: SOURCE.d2runesHustleW,
    label: 'D2Runes.io: Hustle weapon runeword',
    url: 'https://d2runes.io/runewords/hustle-w',
    kind: 'article',
    author: 'D2Runes.io',
  },
  {
    id: SOURCE.purediabloLam,
    label: "PureDiablo: Lam Esen's Tome - Act 3",
    url: 'https://www.purediablo.com/diablo-2/lam-esens-tome/',
    kind: 'article',
    author: 'PureDiablo',
    updated: '2021-04-16',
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
