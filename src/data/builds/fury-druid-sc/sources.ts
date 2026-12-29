import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  furyGuide: 'mrllama-fury-guide',
  scNormal: 'mrllama-fury-sc-normal',
  scNightmare: 'mrllama-fury-sc-nightmare',
  scHell: 'mrllama-fury-sc-hell',
  scEndgame: 'mrllama-fury-sc-endgame',
  rotwNormal: 'mrllama-fury-rotw-normal',
  rotwNightmare: 'mrllama-fury-rotw-nightmare',
  rotwHell: 'mrllama-fury-rotw-hell',
  maxrollFury: 'maxroll-fury-druid',
  maxrollLeveling: 'maxroll-druid-leveling',
  maxrollBreakpoints: 'maxroll-breakpoints',
  maxrollAttackSpeed: 'maxroll-attack-speed',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.furyGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Fury Druid guide',
    url: 'https://www.youtube.com/watch?v=uIV-e__qVgA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Fury Druid guided playthrough Part 1',
    url: 'https://www.youtube.com/watch?v=Oxw7YEPNt4E',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-02-18',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Fury Druid guided playthrough Part 2',
    url: 'https://www.youtube.com/watch?v=94ATVVyAhEw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-02-19',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Fury Druid guided playthrough Part 3',
    url: 'https://www.youtube.com/watch?v=pZ_CPIS2mBk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-02-21',
  },
  {
    id: SOURCE.scEndgame,
    label: 'MrLlamaSC: Fury Druid guided playthrough Part 4',
    url: 'https://www.youtube.com/watch?v=y7_o5ejFFos',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-02-22',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Fury Druid Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=n9oPNLAROI8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-19',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Fury Druid Nightmare playthrough (RotW, unavailable)',
    url: 'https://www.youtube.com/watch?v=aIHhK6Llw1Q',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Fury Druid Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=6f_d9Yogsk0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-21',
  },
  {
    id: SOURCE.maxrollFury,
    label: 'Maxroll Fury Druid Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/werewolf-fury-druid',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Druid Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/druid-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints and Animations explained',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.maxrollAttackSpeed,
    label: 'Maxroll Attack Speed (Resources)',
    url: 'https://maxroll.gg/d2/resources/attack-speed',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-02-09',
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
