import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  maxrollEndgame: 'maxroll-blood-boil-warlock',
  maxrollPlanner: 'maxroll-blood-boil-warlock-planner',
  icyBB: 'icy-veins-blood-boil-warlock',
  icySkills: 'icy-veins-blood-boil-warlock-skills',
  icyGear: 'icy-veins-blood-boil-warlock-gear',
  icyLevel: 'icy-veins-warlock-leveling',
  icyBinds: 'icy-veins-bindable-demons',
  icyOverview: 'icy-veins-warlock-overview',
  normal: 'mrllama-blood-boil-warlock-normal',
  nightmare: 'mrllama-blood-boil-warlock-nightmare',
  hell: 'mrllama-blood-boil-warlock-hell',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

/** Converts an mm:ss citation into seconds for the source link. */
export function ts(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Blood Boil Warlock Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/blood-boil-warlock-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollPlanner,
    label: 'Maxroll D2Planner Blood Boil Warlock profiles',
    url: 'https://planners.maxroll.gg/profiles/d2/954dk0o2',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.icyBB,
    label: 'Icy Veins Blood Boil Warlock Build',
    url: 'https://www.icy-veins.com/d2/blood-boil-warlock-build',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icySkills,
    label: 'Icy Veins Blood Boil Warlock Build Skills',
    url: 'https://www.icy-veins.com/d2/blood-boil-warlock-build-skills',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyGear,
    label: 'Icy Veins Blood Boil Warlock BiS Gear and Runes',
    url: 'https://www.icy-veins.com/d2/blood-boil-warlock-build-bis-gear-runes',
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
    id: SOURCE.icyBinds,
    label: 'Icy Veins A Complete List of Bindable Demons',
    url: 'https://www.icy-veins.com/d2/list-of-demon-binds',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyOverview,
    label: 'Icy Veins Warlock Class Overview',
    url: 'https://www.icy-veins.com/d2/warlock-overview',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: [Normal] Blood Boil Tainted Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=mdiqwL6rLCY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-05-28',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: [Nightmare] Blood Boil Tainted Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=aZfXA6bBZ1A',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-05-29',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: [Hell] Blood Boil Tainted Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=lEa3k-raUto',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-05-31',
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
