import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  maxrollLeveling: 'maxroll-abyss-warlock-leveling',
  maxrollEndgame: 'maxroll-abyss-warlock-endgame',
  maxrollPlanner: 'maxroll-abyss-warlock-planner',
  icyMagic: 'icy-veins-magic-warlock',
  icySkills: 'icy-veins-magic-warlock-skills',
  icyGear: 'icy-veins-magic-warlock-gear',
  icyLevel: 'icy-veins-warlock-leveling',
  icyRotw: 'icy-veins-reign-of-the-warlock',
  uw: 'mrllama-abyss-warlock-sc',
  hcn: 'mrllama-warlock-hc-normal',
  hcnm: 'mrllama-warlock-hc-nightmare',
  hch: 'mrllama-warlock-hc-hell',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Abyss Warlock Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/abyss-warlock-leveling-build-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Abyss Warlock Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/abyss-warlock-build-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollPlanner,
    label: 'Maxroll D2Planner Abyss Warlock profiles',
    url: 'https://planners.maxroll.gg/profiles/d2/gsg0p0l0',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-05-21',
  },
  {
    id: SOURCE.icyMagic,
    label: 'Icy Veins Magic Warlock Build',
    url: 'https://www.icy-veins.com/d2/magic-warlock-build',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icySkills,
    label: 'Icy Veins Magic Warlock Build Skills',
    url: 'https://www.icy-veins.com/d2/magic-warlock-build-skills',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyGear,
    label: 'Icy Veins Magic Warlock Build BiS Gear and Runes',
    url: 'https://www.icy-veins.com/d2/magic-warlock-build-bis-gear-runes',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyLevel,
    label: 'Icy Veins Warlock Fastest Leveling Build',
    url: 'https://www.icy-veins.com/d2/warlock-fastest-leveling-build',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyRotw,
    label: 'Icy Veins Reign of the Warlock Overview',
    url: 'https://www.icy-veins.com/d2/reign-of-the-warlock-overview-for-diablo-ii-resurrected',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.uw,
    label: 'MrLlamaSC: Softcore Magic Abyss Warlock guided playthrough',
    url: 'https://www.youtube.com/watch?v=UW4263tqDwE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-02-15',
  },
  {
    id: SOURCE.hcn,
    label: 'MrLlamaSC: Hardcore Magic Warlock Normal playthrough',
    url: 'https://www.youtube.com/watch?v=fltg6rE-UUA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-17',
  },
  {
    id: SOURCE.hcnm,
    label: 'MrLlamaSC: Hardcore Magic Warlock Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=uLDBiFAXG4o',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-18',
  },
  {
    id: SOURCE.hch,
    label: 'MrLlamaSC: Hardcore Magic Warlock Hell playthrough',
    url: 'https://www.youtube.com/watch?v=3VlRoiv60IM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-18',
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
