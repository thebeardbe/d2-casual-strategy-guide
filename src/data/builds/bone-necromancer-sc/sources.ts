import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  mlGuide: 'ml-guide',
  mlNormal: 'ml-normal',
  mlNm: 'ml-nm',
  mlHell: 'ml-hell',
  mrBone: 'mr-bone',
  mrLeveling: 'mr-leveling',
  mrBreakpoints: 'mr-breakpoints',
  mrPlanner: 'mr-planner',
  mrPlannerLvl: 'mr-planner-lvl',
  mrPlannerMerc: 'mr-planner-merc',
  d2data: D2DATA_SOURCE_ID,
  repoData: 'repo-data',
  purediabloLam: 'purediablo-lam',
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.mlGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Bone Necromancer guide',
    url: 'https://www.youtube.com/watch?v=uBG3qU3iGm4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.mlNormal,
    label: 'MrLlamaSC: Normal Bone Necromancer playthrough',
    url: 'https://www.youtube.com/watch?v=fVFbGMs62rc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-18',
  },
  {
    id: SOURCE.mlNm,
    label: 'MrLlamaSC: Nightmare Bone Necromancer playthrough',
    url: 'https://www.youtube.com/watch?v=0E7ixLIRpPA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-19',
  },
  {
    id: SOURCE.mlHell,
    label: 'MrLlamaSC: Hell Bone Necromancer playthrough',
    url: 'https://www.youtube.com/watch?v=82qbhKyebgM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2024-11-20',
  },
  {
    id: SOURCE.mrBone,
    label: 'Maxroll Bone Spear Necromancer Endgame Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/bone-spear-necromancer',
    kind: 'article',
    author: 'MacroBioBoi, reviewed by Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrLeveling,
    label: 'Maxroll Necromancer Leveling Build Guide for Diablo II: Resurrected Season 16',
    url: 'https://maxroll.gg/d2/guides/necromancer-leveling',
    kind: 'article',
    author: 'Teo1904, reviewed by MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.mrBreakpoints,
    label: 'Maxroll Breakpoints and Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.mrPlanner,
    label: 'Maxroll D2Planner 300106ye (Bone Spear Necromancer best in slot)',
    url: 'https://maxroll.gg/d2/d2planner/300106ye',
    kind: 'article',
    author: 'MacroBioBoi',
  },
  {
    id: SOURCE.mrPlannerLvl,
    label: 'Maxroll D2Planner xc0106h9 (Necromancer leveling profiles)',
    url: 'https://maxroll.gg/d2/d2planner/xc0106h9',
    kind: 'article',
    author: 'Teo1904',
  },
  {
    id: SOURCE.mrPlannerMerc,
    label: 'Maxroll D2Planner by0106q7 (Bone Spear Necromancer mercenary)',
    url: 'https://maxroll.gg/d2/d2planner/by0106q7',
    kind: 'article',
    author: 'MacroBioBoi',
  },
  {
    id: SOURCE.d2data,
    label: 'blizzhackers/d2data (Diablo II data files)',
    url: D2DATA_SOURCE_URL,
    kind: 'article',
    author: 'blizzhackers',
  },
  {
    id: SOURCE.repoData,
    label: 'Project curated item requirement data (src/data/builds)',
    url: 'https://github.com/thebeardbe/d2-casual-strategy-guide/tree/main/src/data/builds',
    kind: 'article',
    author: 'project',
  },
  {
    id: SOURCE.purediabloLam,
    label: "PureDiablo: Lam Esen's Tome - Act 3",
    url: 'https://www.purediablo.com/diablo-2/lam-esens-tome/',
    kind: 'article',
    author: 'PureDiablo',
    updated: '2021-04-16',
  },
]

export function ms(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export function hms(hours: number, minutes: number, seconds: number): number {
  return hours * 3600 + minutes * 60 + seconds
}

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
