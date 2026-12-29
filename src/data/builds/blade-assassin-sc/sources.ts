import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  scNormal: 'mrllama-blade-sc-normal',
  scNightmare: 'mrllama-blade-sc-nightmare',
  scHell1: 'mrllama-blade-sc-hell-part-1',
  scHell2: 'mrllama-blade-sc-hell-part-2',
  rotwNormal: 'mrllama-blade-rotw-hc-normal',
  rotwNightmare: 'mrllama-blade-rotw-hc-nightmare',
  rotwHell: 'mrllama-blade-rotw-hc-hell',
  maxrollBlade: 'maxroll-blade-assassin',
  maxrollLeveling: 'maxroll-assassin-leveling',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Softcore Blade Assassin Normal playthrough',
    url: 'https://www.youtube.com/watch?v=jSIbEFXDscI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-07-19',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Softcore Blade Assassin Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=Soua9sCyCbI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-07-21',
  },
  {
    id: SOURCE.scHell1,
    label: 'MrLlamaSC: Softcore Blade Assassin Hell Part 1 playthrough',
    url: 'https://www.youtube.com/watch?v=GQSWVOmBR8U',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-07-24',
  },
  {
    id: SOURCE.scHell2,
    label: 'MrLlamaSC: Softcore Blade Assassin Hell Part 2 playthrough',
    url: 'https://www.youtube.com/watch?v=SEwVWcdgBUE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-07-24',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Blade Assassin Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=h7-1TGLFUFM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-28',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Blade Assassin Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=fOPbNz1Sew0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-29',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Blade Assassin Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=kw6L6HvlMf4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-30',
  },
  {
    id: SOURCE.maxrollBlade,
    label: 'Maxroll Blade Assassin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/blade-assassin',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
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
