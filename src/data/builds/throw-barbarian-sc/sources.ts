import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  guide: 'mrllama-throw-guide',
  scNormal: 'mrllama-throw-sc-normal',
  scNightmare1: 'mrllama-throw-sc-nightmare-1',
  scNightmare2: 'mrllama-throw-sc-nightmare-2',
  scHell1: 'mrllama-throw-sc-hell-1',
  scHell2: 'mrllama-throw-sc-hell-2',
  ubersPrep: 'mrllama-throw-sc-ubers-prep',
  rotwNormal: 'mrllama-throw-rotw-hc-normal',
  rotwNightmare: 'mrllama-throw-rotw-hc-nightmare',
  rotwHell: 'mrllama-throw-rotw-hc-hell',
  maxrollEndgame: 'maxroll-double-throw-barbarian',
  maxrollLeveling: 'maxroll-barbarian-leveling',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  maxrollAttackSpeed: 'maxroll-attack-speed',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.guide,
    label: 'MrLlamaSC: Diablo 2 Resurrected Throw Barbarian guide',
    url: 'https://www.youtube.com/watch?v=LUVJ7uz6DN8',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2021-09-23',
  },
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Throw Barbarian Normal playthrough',
    url: 'https://www.youtube.com/watch?v=7y9WLe7DH1U',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-20',
  },
  {
    id: SOURCE.scNightmare1,
    label: 'MrLlamaSC: Throw Barbarian Nightmare playthrough part 1',
    url: 'https://www.youtube.com/watch?v=zVblSQT7NVQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-24',
  },
  {
    id: SOURCE.scNightmare2,
    label: 'MrLlamaSC: Throw Barbarian Nightmare playthrough part 2',
    url: 'https://www.youtube.com/watch?v=6sPHzbF2fJI',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-24',
  },
  {
    id: SOURCE.scHell1,
    label: 'MrLlamaSC: Throw Barbarian Hell playthrough part 1',
    url: 'https://www.youtube.com/watch?v=pEc2iooMvsQ',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-25',
  },
  {
    id: SOURCE.scHell2,
    label: 'MrLlamaSC: Throw Barbarian Hell playthrough part 2',
    url: 'https://www.youtube.com/watch?v=QwCUXATs3Zg',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-25',
  },
  {
    id: SOURCE.ubersPrep,
    label: 'MrLlamaSC: Throw Barbarian Ubers preparation',
    url: 'https://www.youtube.com/watch?v=xHvT4c7dJIA',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2023-08-28',
  },
  {
    id: SOURCE.rotwNormal,
    label: 'MrLlamaSC: Throw Barbarian Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=Fqv5wpv_Hes',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-26',
  },
  {
    id: SOURCE.rotwNightmare,
    label: 'MrLlamaSC: Throw Barbarian Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=eXGAQuxGJ6M',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-27',
  },
  {
    id: SOURCE.rotwHell,
    label: 'MrLlamaSC: Throw Barbarian Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=lKhwYXCa3Mg',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-07-28',
  },
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Double Throw Barbarian Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/double-throw-barbarian-guide',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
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
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints & Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-10',
  },
  {
    id: SOURCE.maxrollAttackSpeed,
    label: 'Maxroll Attack Speed resource',
    url: 'https://maxroll.gg/d2/resources/attack-speed',
    kind: 'article',
    author: 'MacroBioBoi',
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

export const lamEsenSource = (): SourceRef =>
  src(SOURCE.maxrollLeveling, undefined, {
    derived: true,
    note: "Lam Esen's Tome in Act 3 Normal gives 5 stat points (game quest reward).",
  })
