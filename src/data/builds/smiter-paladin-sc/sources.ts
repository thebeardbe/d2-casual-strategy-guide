import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  smiterGuide: 'mrllama-smiter-guide',
  hcNormal: 'mrllama-hc-smiter-normal',
  hcNightmare: 'mrllama-hc-smiter-nightmare',
  hcHell: 'mrllama-hc-smiter-hell',
  hcUbers: 'mrllama-hc-smiter-ubers',
  blocking: 'mrllama-blocking-guide',
  maxrollSmiter: 'maxroll-smite-paladin',
  maxrollLeveling: 'maxroll-paladin-leveling',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  maxrollAttackSpeed: 'maxroll-attack-speed',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.smiterGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Smiter Paladin guide',
    url: 'https://www.youtube.com/watch?v=jae22jU_olo',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.hcNormal,
    label: 'MrLlamaSC: Hardcore Smiter Paladin Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=NvizmdTz8S4',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.hcNightmare,
    label: 'MrLlamaSC: Hardcore Smiter Paladin Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=JXZymXe992E',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.hcHell,
    label: 'MrLlamaSC: Hardcore Smiter Paladin Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=k-UO9U2cQeM',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.hcUbers,
    label: 'MrLlamaSC: Hardcore Smiter Paladin Ubers run (RotW)',
    url: 'https://www.youtube.com/watch?v=SxolveE7sHw',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.blocking,
    label: 'MrLlamaSC: How Blocking Works (Daily Dose of Diablo Ep 19)',
    url: 'https://www.youtube.com/watch?v=_V7WygJXC7U',
    kind: 'video',
    author: 'MrLlamaSC',
  },
  {
    id: SOURCE.maxrollSmiter,
    label: 'Maxroll Smite Paladin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/smite-paladin',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Paladin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/paladin-leveling',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints & Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.maxrollAttackSpeed,
    label: 'Maxroll Attack Speed resource',
    url: 'https://maxroll.gg/d2/resources/attack-speed',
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

export const lamEsenSource = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })
