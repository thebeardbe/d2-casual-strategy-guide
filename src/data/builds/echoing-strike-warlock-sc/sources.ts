import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  maxrollEndgame: 'maxroll-echoing-strike-warlock',
  maxrollPlanner: 'maxroll-echoing-strike-warlock-planner',
  maxrollNewItems: 'maxroll-new-items-rotw',
  icyPhysical: 'icy-veins-echoing-strike-warlock',
  icyPhysicalSkills: 'icy-veins-echoing-strike-warlock-skills',
  icyPhysicalGear: 'icy-veins-echoing-strike-warlock-gear',
  icyHexPurge: 'icy-veins-echoing-strike-hex-purge-warlock',
  icyHexPurgeSkills: 'icy-veins-echoing-strike-hex-purge-warlock-skills',
  icyHexPurgeGear: 'icy-veins-echoing-strike-hex-purge-warlock-gear',
  icyLevel: 'icy-veins-warlock-leveling',
  normal: 'mrllama-echoing-strike-sc-normal',
  nightmare: 'mrllama-echoing-strike-sc-nightmare',
  hell: 'mrllama-echoing-strike-sc-hell',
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
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Echoing Strike Warlock Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/echoing-strike-warlock-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-19',
  },
  {
    id: SOURCE.maxrollPlanner,
    label: 'Maxroll D2Planner Echoing Strike Warlock profiles',
    url: 'https://planners.maxroll.gg/profiles/d2/ucgz20le',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollNewItems,
    label: 'Maxroll New Items in Reign of the Warlock',
    url: 'https://maxroll.gg/d2/items/new-items-in-reign-of-the-warlock',
    kind: 'article',
    author: 'Maxroll D2 Team',
  },
  {
    id: SOURCE.icyPhysical,
    label: 'Icy Veins Echoing Strike Warlock Build',
    url: 'https://www.icy-veins.com/d2/echoing-strike-warlock-build',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyPhysicalSkills,
    label: 'Icy Veins Echoing Strike Warlock Build Skills',
    url: 'https://www.icy-veins.com/d2/echoing-strike-warlock-build-skills',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyPhysicalGear,
    label: 'Icy Veins Echoing Strike Warlock Build BiS Gear and Runes',
    url: 'https://www.icy-veins.com/d2/echoing-strike-warlock-build-bis-gear-runes',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyHexPurge,
    label: 'Icy Veins Echoing Strike Hex Purge Warlock Build',
    url: 'https://www.icy-veins.com/d2/echoing-strike-hex-purge-warlock-build',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyHexPurgeSkills,
    label: 'Icy Veins Echoing Strike Hex Purge Warlock Build Skills',
    url: 'https://www.icy-veins.com/d2/echoing-strike-hex-purge-warlock-build-skills',
    kind: 'article',
    author: 'MrLlamaSC',
    updated: '2026-05-22',
  },
  {
    id: SOURCE.icyHexPurgeGear,
    label: 'Icy Veins Echoing Strike Hex Purge Warlock Build BiS Gear and Runes',
    url: 'https://www.icy-veins.com/d2/echoing-strike-hex-purge-warlock-build-bis-gear-runes',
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
    id: SOURCE.normal,
    label: 'MrLlamaSC: [Normal] Echoing Strike Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=u6ro0H4E5oI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-03-09',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: [Nightmare] Echoing Strike Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=C1jlCeecd_4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-03-11',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: [Hell] Echoing Strike Warlock Guided Playthrough',
    url: 'https://www.youtube.com/watch?v=5sIRBQn98JI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-03-12',
  },
  {
    id: SOURCE.hch,
    label: 'MrLlamaSC: [Hell] Hardcore Magic Warlock Guided Playthrough',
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
