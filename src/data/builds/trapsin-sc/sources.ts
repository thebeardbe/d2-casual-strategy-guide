import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  trapGuide: 'mrllama-trap-guide',
  assassinLeveling: 'mrllama-assassin-leveling',
  scNormal: 'mrllama-sc-normal',
  scNightmare: 'mrllama-sc-nightmare',
  scHell: 'mrllama-sc-hell',
  rotwNormal: 'mrllama-rotw-hc-normal',
  rotwNightmare: 'mrllama-rotw-hc-nightmare',
  rotwHell: 'mrllama-rotw-hc-hell',
  maxrollLeveling: 'maxroll-assassin-leveling',
  maxrollSentry: 'maxroll-lightning-sentry-assassin',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.trapGuide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Trap Assassin guide',
    url: 'https://www.youtube.com/watch?v=kHIg62lhJ8o',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-22',
  },
  {
    id: SOURCE.assassinLeveling,
    label: 'MrLlamaSC: How to Level an Assassin',
    url: 'https://www.youtube.com/watch?v=TRcGqbOuuoo',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-03',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Softcore Trap Assassin Normal playthrough',
    url: 'https://www.youtube.com/watch?v=FalZ5bRom54',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-01',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Softcore Trap Assassin Nightmare playthrough',
    url: 'https://www.youtube.com/watch?v=yonqdAEiIZU',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-05',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Softcore Trap Assassin Hell playthrough',
    url: 'https://www.youtube.com/watch?v=NwmpE39itVc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-05-06',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Hardcore Trap Assassin Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=dmlxKIAovOQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-22',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Hardcore Trap Assassin Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=vJDbscvHB3U',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-23',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Hardcore Trap Assassin Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=aq5CcXbt0Cs',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-24',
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
    id: SOURCE.maxrollSentry,
    label: 'Maxroll Lightning Sentry Assassin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/lightning-sentry-assassin',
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
