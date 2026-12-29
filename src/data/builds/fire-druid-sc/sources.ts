import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  fireGuide: 'mrllama-fire-druid-guide',
  scNormal: 'mrllama-fire-sc-normal',
  scNightmare: 'mrllama-fire-sc-nightmare',
  scHell: 'mrllama-fire-sc-hell',
  rotwNormal: 'mrllama-fire-rotw-normal',
  rotwNightmare: 'mrllama-fire-rotw-nightmare',
  rotwHell: 'mrllama-fire-rotw-hell',
  maxrollFissure: 'maxroll-fissure-druid',
  maxrollLeveling: 'maxroll-druid-leveling',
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
    id: SOURCE.fireGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Fire Druid guide',
    url: 'https://www.youtube.com/watch?v=NiZEeYh-Z8I',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Normal Fire Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=46Toe6NF4SU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-05-20',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Nightmare Fire Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=slf-9hKANFY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-05-22',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Hell Fire Druid guided playthrough',
    url: 'https://www.youtube.com/watch?v=tettH2DYac0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-05-22',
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
    id: SOURCE.maxrollFissure,
    label: 'Maxroll Fissure Druid Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/fissure-druid',
    kind: 'article',
    author: 'MacroBioBoi',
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
