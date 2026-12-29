import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  scNormal: 'mrllama-ma-sc-normal',
  scNightmare: 'mrllama-ma-sc-nightmare',
  scHell: 'mrllama-ma-sc-hell',
  rotwNormal: 'mrllama-ma-rotw-hc-normal',
  rotwNightmare: 'mrllama-ma-rotw-hc-nightmare',
  rotwHell: 'mrllama-ma-rotw-hc-hell',
  maxrollPS: 'maxroll-phoenix-strike-assassin',
  maxrollLeveling: 'maxroll-assassin-leveling',
  maxrollKicksin: 'maxroll-dragon-talon-assassin',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Softcore Martial Arts Assassin Normal playthrough',
    url: 'https://www.youtube.com/watch?v=YlvQ6dH1vsY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-09-30',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Softcore Martial Arts Assassin Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=UCeOZPV8m7Q',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-10-02',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Softcore Martial Arts Assassin Hell playthrough',
    url: 'https://www.youtube.com/watch?v=9pY2ZwQmZZw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-10-04',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Martial Arts Assassin Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=pW14SeYusE4',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-29',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Martial Arts Assassin Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=XIA5ro4mDo0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-30',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Martial Arts Assassin Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=HGvGTEU5j58',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-01',
  },
  {
    id: SOURCE.maxrollPS,
    label: 'Maxroll Phoenix Strike Assassin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/phoenix-strike-assassin',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-12',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Assassin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/assassin-leveling',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollKicksin,
    label: 'Maxroll Dragon Talon Assassin Endgame Build Guide (Season 16)',
    url: 'https://maxroll.gg/d2/guides/dragon-talon-assassin',
    kind: 'article',
    author: 'Teo1904',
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
