import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  windGuide: 'mrllama-wind-druid-guide',
  normal: 'mrllama-wind-normal',
  nightmare: 'mrllama-wind-nightmare',
  hell: 'mrllama-wind-hell',
  rotwNormal: 'mrllama-wind-rotw-normal',
  rotwNightmare: 'mrllama-wind-rotw-nightmare',
  rotwHell: 'mrllama-wind-rotw-hell',
  maxrollLeveling: 'maxroll-druid-leveling',
  maxrollWind: 'maxroll-tornado-hurricane',
  maxrollBreakpoints: 'maxroll-breakpoints',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.windGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Wind Druid guide',
    url: 'https://www.youtube.com/watch?v=TleggMBF2Mg',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Normal Elemental Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=08BZcDYHUp8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-12-08',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Nightmare Elemental Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=B2vNaKke6kQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-12-09',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Hell Elemental Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=_0Tqz5Q61os',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-12-11',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Elemental Druid Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=vJWrfs9VQAI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-13',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Elemental Druid Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=rkl-uvH1uQw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-14',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Elemental Druid Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=M_ihujCiu8E',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-15',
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
    id: SOURCE.maxrollWind,
    label: 'Maxroll Tornado Hurricane Druid Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/tornado-hurricane-druid',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollBreakpoints,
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
