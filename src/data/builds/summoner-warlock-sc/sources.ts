import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  maxrollSummoner: 'maxroll-summoner-warlock',
  maxrollPlanner: 'maxroll-summoner-warlock-planner',
  maxrollHcPlanner: 'maxroll-summoner-warlock-hc-planner',
  maxrollAbyssLeveling: 'maxroll-abyss-warlock-leveling',
  icyMagic: 'icy-veins-magic-warlock',
  icyRotw: 'icy-veins-reign-of-the-warlock',
  normal: 'mrllama-demon-warlock-normal',
  nightmare: 'mrllama-demon-warlock-nightmare',
  hell: 'mrllama-demon-warlock-hell',
  authorityRuneword: 'd2runewizard-authority',
  vigilanceRuneword: 'd2r-org-vigilance',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.maxrollSummoner,
    label: 'Maxroll Summoner Warlock Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/summoner-warlock-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollPlanner,
    label: 'Maxroll D2Planner Summoner Warlock profiles',
    url: 'https://planners.maxroll.gg/profiles/d2/9e4fm0ow',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.maxrollHcPlanner,
    label: 'Maxroll D2Planner profile linked from the Summoner guide Hardcore section',
    url: 'https://planners.maxroll.gg/profiles/d2/954dk0o2',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollAbyssLeveling,
    label: 'Maxroll Abyss Warlock Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/abyss-warlock-leveling-build-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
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
    id: SOURCE.icyRotw,
    label: 'Icy Veins Reign of the Warlock Overview',
    url: 'https://www.icy-veins.com/d2/reign-of-the-warlock-overview-for-diablo-ii-resurrected',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: [Normal] Demon Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=XiXevfc9I3E',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-02-17',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: [Nightmare] Demon Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=CJYgI7jtZw8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-02-17',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: [Hell] Demon Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=vMUSmvYJGKY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-02-17',
  },
  {
    id: SOURCE.authorityRuneword,
    label: 'd2runewizard Authority runeword',
    url: 'https://d2runewizard.com/runewords/Authority',
    kind: 'article',
  },
  {
    id: SOURCE.vigilanceRuneword,
    label: 'd2r.org Vigilance runeword',
    url: 'https://d2r.org/runewords/vigilance',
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
