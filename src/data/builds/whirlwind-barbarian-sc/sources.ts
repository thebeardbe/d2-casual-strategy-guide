import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  barbGuide: 'mrllama-whirlwind-guide',
  scNormal: 'mrllama-whirlwind-sc-normal',
  scNightmare1: 'mrllama-whirlwind-sc-nightmare-1',
  scNightmare2: 'mrllama-whirlwind-sc-nightmare-2',
  scHell: 'mrllama-whirlwind-sc-hell',
  rotwNormal: 'mrllama-rotw-hc-whirlwind-normal',
  rotwNightmare: 'mrllama-rotw-hc-whirlwind-nightmare',
  rotwHellPrep: 'mrllama-rotw-hc-whirlwind-hell-prep',
  rotwHell: 'mrllama-rotw-hc-whirlwind-hell',
  maxrollLeveling: 'maxroll-barbarian-leveling',
  maxrollEndgame: 'maxroll-whirlwind-barbarian',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.barbGuide,
    label: 'MrLlamaSC: Whirlwind Barbarian guide',
    url: 'https://www.youtube.com/watch?v=6QkYwjYiOdU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Whirlwind Barbarian Normal playthrough',
    url: 'https://www.youtube.com/watch?v=kCAvmTsllWs',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-06-25',
  },
  {
    id: SOURCE.scNightmare1,
    label: 'MrLlamaSC: Whirlwind Barbarian Nightmare Part 1 playthrough',
    url: 'https://www.youtube.com/watch?v=V2LztriGHfU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-06-26',
  },
  {
    id: SOURCE.scNightmare2,
    label: 'MrLlamaSC: Whirlwind Barbarian Nightmare Part 2 playthrough',
    url: 'https://www.youtube.com/watch?v=rjYMFxIN6XI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-06-27',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Whirlwind Barbarian Hell playthrough',
    url: 'https://www.youtube.com/watch?v=hAHN9QcF1ZQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-06-30',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Whirlwind Barbarian Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=yc0cDZmNJYc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-03',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Whirlwind Barbarian Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=JTlnSEAG0xY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-05',
  },
  {
    id: SOURCE.rotwHellPrep,
    label: 'MrLlamaSC: Hardcore Whirlwind Barbarian Hell prep playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=ThUp09qydJA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-06',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Whirlwind Barbarian Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=BLNygssdAyU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-07',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Barbarian Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/barbarian-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Whirlwind Barbarian Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/whirlwind-barbarian-guide',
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
