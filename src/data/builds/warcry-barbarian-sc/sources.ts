import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  barbGuide: 'mrllama-singer-guide',
  scNormal: 'mrllama-sc-normal',
  scNightmare: 'mrllama-sc-nightmare',
  scHell: 'mrllama-sc-hell',
  rotwNormal: 'mrllama-rotw-hc-normal',
  rotwNightmare: 'mrllama-rotw-hc-nightmare',
  rotwHell: 'mrllama-rotw-hc-hell',
  maxrollLeveling: 'maxroll-barbarian-leveling',
  maxrollWarCry: 'maxroll-war-cry-barbarian',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.barbGuide,
    label: 'MrLlamaSC: Sing Barbarian (Warcry) guide',
    url: 'https://www.youtube.com/watch?v=1332kaszjsM',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Warcry Singer Barbarian Normal playthrough',
    url: 'https://www.youtube.com/watch?v=eYBQ237yHZk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-02-23',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Warcry Singer Barbarian Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=txo_GjC_TX8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-02-24',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Warcry Singer Barbarian Hell playthrough',
    url: 'https://www.youtube.com/watch?v=Y3LqtJma3mk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-02-25',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Warcry Singer Barbarian Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=0Lv9RE2En9k',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-12-09',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Warcry Singer Barbarian Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=33w-k2FLQ6g',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-12-10',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Warcry Singer Barbarian Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=70caYJ4c4Z0',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-12-11',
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
    id: SOURCE.maxrollWarCry,
    label: 'Maxroll War Cry Barbarian Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/war-cry-barbarian',
    kind: 'article',
    author: 'MacroBioBoi',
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
