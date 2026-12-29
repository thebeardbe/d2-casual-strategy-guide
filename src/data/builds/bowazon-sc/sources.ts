import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  guide: 'mrllama-bowazon-guide',
  normal: 'mrllama-bowazon-normal',
  nightmare1: 'mrllama-bowazon-nightmare-1',
  nightmare2: 'mrllama-bowazon-nightmare-2',
  hell1: 'mrllama-bowazon-hell-1',
  hell2: 'mrllama-bowazon-hell-2',
  rotwHcNormal: 'mrllama-bowazon-rotw-hc-normal',
  rotwHcNightmare: 'mrllama-bowazon-rotw-hc-nightmare',
  rotwHcHellPrep: 'mrllama-bowazon-rotw-hc-hell-prep',
  rotwHcHell: 'mrllama-bowazon-rotw-hc-hell',
  maxrollLeveling: 'maxroll-amazon-leveling',
  maxrollStrafe: 'maxroll-strafe-amazon',
  maxrollMultiShot: 'maxroll-multiple-shot-amazon',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.guide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Bowazon (Physical) guide',
    url: 'https://www.youtube.com/watch?v=GqIabpQxhwM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-21',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Physical Bow Amazon Normal playthrough',
    url: 'https://www.youtube.com/watch?v=jkmbwC5DT_Q',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-21',
  },
  {
    id: SOURCE.nightmare1,
    label: 'MrLlamaSC: Physical Bow Amazon Nightmare Part 1 playthrough',
    url: 'https://www.youtube.com/watch?v=XQh1kT-Wcho',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-22',
  },
  {
    id: SOURCE.nightmare2,
    label: 'MrLlamaSC: Physical Bow Amazon Nightmare Part 2 playthrough',
    url: 'https://www.youtube.com/watch?v=u73cRTg6oXY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-23',
  },
  {
    id: SOURCE.hell1,
    label: 'MrLlamaSC: Physical Bow Amazon Hell Part 1 playthrough',
    url: 'https://www.youtube.com/watch?v=0_cUyNtVIh0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-24',
  },
  {
    id: SOURCE.hell2,
    label: 'MrLlamaSC: Physical Bow Amazon Hell Part 2 playthrough',
    url: 'https://www.youtube.com/watch?v=Xr6bkbUfFwc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-25',
  },
  {
    id: SOURCE.rotwHcNormal,
    label: 'MrLlamaSC: Hardcore Physical Bowazon Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=8E1tVX_e1gU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-08',
  },
  {
    id: SOURCE.rotwHcNightmare,
    label: 'MrLlamaSC: Hardcore Physical Bowazon Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=US8ByKAzFRM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-09',
  },
  {
    id: SOURCE.rotwHcHellPrep,
    label: 'MrLlamaSC: Hardcore Physical Bowazon Hell Prep playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=WVhxu6FiqvE',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-10',
  },
  {
    id: SOURCE.rotwHcHell,
    label: 'MrLlamaSC: Hardcore Physical Bowazon Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=phlMtSAjBuI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-09-11',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Amazon Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/amazon-leveling-guide',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollStrafe,
    label: 'Maxroll Strafe Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/strafe-amazon',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollMultiShot,
    label: 'Maxroll Multiple Shot Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/multiple-shot-amazon',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-12',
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
