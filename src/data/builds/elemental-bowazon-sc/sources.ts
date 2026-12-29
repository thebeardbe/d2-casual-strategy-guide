import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  guide: 'mrllama-elemental-bowazon-guide',
  frostmaiden: 'mrllama-frostmaiden-guide',
  normal: 'mrllama-elemental-bowazon-normal',
  nightmare: 'mrllama-elemental-bowazon-nightmare',
  hell: 'mrllama-elemental-bowazon-hell',
  hcNormal: 'mrllama-elemental-bowazon-rotw-hc-normal',
  hcNightmare: 'mrllama-elemental-bowazon-rotw-hc-nightmare',
  hcHell: 'mrllama-elemental-bowazon-rotw-hc-hell',
  maxFreezing: 'maxroll-freezing-arrow-amazon',
  maxExploding: 'maxroll-exploding-arrow-amazon',
  maxLeveling: 'maxroll-amazon-leveling',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.guide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Frost/Fire Bowazon guide',
    url: 'https://www.youtube.com/watch?v=8XeOvpzPpBA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-21',
  },
  {
    id: SOURCE.frostmaiden,
    label: 'MrLlamaSC: Diablo 2 Resurrected Frostmaiden (Ice Bowazon) guide',
    url: 'https://www.youtube.com/watch?v=pa-pOuLu62w',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-21',
  },
  {
    id: SOURCE.normal,
    label: 'MrLlamaSC: Cold/Fire Bowazon normal playthrough',
    url: 'https://www.youtube.com/watch?v=ciwuM7UpmXA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-08-17',
  },
  {
    id: SOURCE.nightmare,
    label: 'MrLlamaSC: Cold/Fire Bowazon nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=9oE8gYpE4ns',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-08-19',
  },
  {
    id: SOURCE.hell,
    label: 'MrLlamaSC: Cold/Fire Bowazon hell playthrough',
    url: 'https://www.youtube.com/watch?v=OIMjIKuMpCQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-08-21',
  },
  {
    id: SOURCE.hcNormal,
    label: 'MrLlamaSC: Hardcore Elemental Bowazon normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=sSoLLm5Kweo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-26',
  },
  {
    id: SOURCE.hcNightmare,
    label: 'MrLlamaSC: Hardcore Elemental Bowazon nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=ui-HE-Omo6Y',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-28',
  },
  {
    id: SOURCE.hcHell,
    label: 'MrLlamaSC: Hardcore Elemental Bowazon hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=o56pisDh-CQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-29',
  },
  {
    id: SOURCE.maxFreezing,
    label: 'Maxroll Freezing Arrow Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/freezing-arrow-amazon-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxExploding,
    label: 'Maxroll Exploding Arrow Amazon Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/exploding-arrow-amazon',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-12-27',
  },
  {
    id: SOURCE.maxLeveling,
    label: 'Maxroll Amazon Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/amazon-leveling-guide',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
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
