import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  meteorb: 'maxroll-meteorb-sorceress',
  frozenOrb: 'maxroll-frozen-orb-sorceress',
  leveling: 'maxroll-sorceress-leveling',
  mrllamaGuide: 'mrllama-meteorb-guide',
  fireGuide: 'mrllama-fire-guide',
  normal: 'mrllama-meteorb-normal',
  nightmare: 'mrllama-meteorb-nightmare',
  hell: 'mrllama-meteorb-hell',
  breakpoints: 'sorceress-breakpoints',
  breakpointsWizard: 'sorceress-breakpoints-wizard',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.meteorb,
    label: 'Maxroll Frozen Orb Meteor Sorceress Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/frozen-orb-meteor-sorceress',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-21',
  },
  {
    id: SOURCE.frozenOrb,
    label: 'Maxroll Frozen Orb Sorceress Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/frozen-orb-sorceress',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.leveling,
    label: 'Maxroll Sorceress Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/sorceress-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrllamaGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Meteorb Sorceress guide',
    url: 'https://www.youtube.com/watch?v=e_eObQrgbDo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.fireGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Fire Sorceress guide',
    url: 'https://www.youtube.com/watch?v=rQezlKxDYMc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Hydra/Frozen Orb Normal guided playthrough',
    url: 'https://www.youtube.com/watch?v=E6-CFnLQCpQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-05-30',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Hydra/Frozen Orb Nightmare guided playthrough',
    url: 'https://www.youtube.com/watch?v=WyFXzbBsk74',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-06-01',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Hydra/Frozen Orb Hell guided playthrough',
    url: 'https://www.youtube.com/watch?v=MynhTktg6Xo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-06-01',
  },
  {
    id: SOURCE.breakpoints,
    label: 'Sorceress breakpoint tables (d2r.org)',
    url: 'https://d2r.org/tools/breakpoints/sorceress',
    kind: 'article',
  },
  {
    id: SOURCE.breakpointsWizard,
    label: 'Breakpoints reference (d2runewizard)',
    url: 'https://d2runewizard.com/breakpoints',
    kind: 'article',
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
