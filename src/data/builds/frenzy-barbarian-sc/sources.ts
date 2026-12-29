import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  barbGuide: 'mrllama-frenzy-guide',
  scNormal: 'mrllama-frenzy-sc-normal',
  scNightmare: 'mrllama-frenzy-sc-nightmare',
  scHell: 'mrllama-frenzy-sc-hell',
  maxrollLeveling: 'maxroll-barbarian-leveling',
  maxrollEndgame: 'maxroll-frenzy-barbarian',
  maxrollAttackSpeed: 'maxroll-attack-speed',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.barbGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Frenzy Barbarian guide',
    url: 'https://www.youtube.com/watch?v=o0-rzQAw4HM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Frenzy Barbarian Normal guided playthrough (Softcore)',
    url: 'https://www.youtube.com/watch?v=Hm5Q1epGbC0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-22',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Frenzy Barbarian Nightmare guided playthrough (Softcore)',
    url: 'https://www.youtube.com/watch?v=VpVmlQYwRdA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-23',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Frenzy Barbarian Hell guided playthrough (Softcore)',
    url: 'https://www.youtube.com/watch?v=OuQWQLTlrm8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2025-07-24',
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
    label: 'Maxroll Frenzy Barbarian Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/frenzy-barbarian',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollAttackSpeed,
    label: 'Maxroll Attack Speed resource for Diablo II: Resurrected',
    url: 'https://maxroll.gg/d2/resources/attack-speed',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints and Animations resource for Diablo II: Resurrected',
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

export function lamEsenSource(): SourceRef {
  return src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })
}
