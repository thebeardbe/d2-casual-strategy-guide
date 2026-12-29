import type { BuildSource, SourceRef } from '../types'
import { D2DATA_SOURCE_ID, D2DATA_SOURCE_URL } from '../itemRequirements'

export const SOURCE = {
  scNormal: 'mrllama-sc-foh-normal',
  scNightmare: 'mrllama-sc-foh-nightmare',
  scHell: 'mrllama-sc-foh-hell',
  hcNormal: 'mrllama-rotw-hc-foh-normal',
  hcNightmare: 'mrllama-rotw-hc-foh-nightmare',
  hcHell: 'mrllama-rotw-hc-foh-hell',
  maxrollEndgame: 'maxroll-fist-of-the-heavens-paladin',
  maxrollLeveling: 'maxroll-paladin-leveling',
  maxrollBreakpoints: 'maxroll-breakpoints-animations',
  rbFoh: 'rankedboost-fist-of-the-heavens',
  rbHolyBolt: 'rankedboost-holy-bolt',
  rbConviction: 'rankedboost-conviction',
  rbHolyShield: 'rankedboost-holy-shield',
  rbHolyShock: 'rankedboost-holy-shock',
  rbConversion: 'rankedboost-conversion',
  rbSanctuary: 'rankedboost-sanctuary',
  icyVeinsPatches: 'icy-veins-patch-2-4',
  d2data: D2DATA_SOURCE_ID,
} as const

export type SourceId = (typeof SOURCE)[keyof typeof SOURCE]

export const SOURCES: BuildSource[] = [
  {
    id: SOURCE.scNormal,
    label: 'MrLlamaSC: Normal Fist of Heavens Paladin playthrough',
    url: 'https://www.youtube.com/watch?v=728Veo3I4jc',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-03-16',
  },
  {
    id: SOURCE.scNightmare,
    label: 'MrLlamaSC: Nightmare Fist of Heavens Paladin playthrough',
    url: 'https://www.youtube.com/watch?v=h8_hDvnJ3Mk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-03-18',
  },
  {
    id: SOURCE.scHell,
    label: 'MrLlamaSC: Hell Fist of Heavens Paladin playthrough',
    url: 'https://www.youtube.com/watch?v=DPQ-AsXOQBY',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2022-03-19',
  },
  {
    id: SOURCE.hcNormal,
    label: 'MrLlamaSC: Hardcore Fist of Heavens Paladin Normal playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=cLSqAWcNAUw',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-09',
  },
  {
    id: SOURCE.hcNightmare,
    label: 'MrLlamaSC: Hardcore Fist of Heavens Paladin Nightmare playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=vKo72Xk1zUg',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-10',
  },
  {
    id: SOURCE.hcHell,
    label: 'MrLlamaSC: Hardcore Fist of Heavens Paladin Hell playthrough (RotW)',
    url: 'https://www.youtube.com/watch?v=JxSaBCqWDkk',
    kind: 'video',
    author: 'MrLlamaSC',
    updated: '2026-08-11',
  },
  {
    id: SOURCE.maxrollEndgame,
    label: 'Maxroll Fist of the Heavens Paladin Endgame Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/fist-of-the-heavens-paladin',
    kind: 'article',
    author: 'MacroBioBoi',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollLeveling,
    label: 'Maxroll Paladin Leveling Build Guide for Season 16',
    url: 'https://maxroll.gg/d2/guides/paladin-leveling',
    kind: 'article',
    author: 'Jymnasium',
    updated: '2026-11-13',
  },
  {
    id: SOURCE.maxrollBreakpoints,
    label: 'Maxroll Breakpoints and Animations resource',
    url: 'https://maxroll.gg/d2/resources/breakpoints-animations',
    kind: 'article',
    author: 'Teo1904',
    updated: '2026-02-09',
  },
  {
    id: SOURCE.rbFoh,
    label: 'RankedBoost: Fist of the Heavens Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/fist-of-the-heavens/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbHolyBolt,
    label: 'RankedBoost: Holy Bolt Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/holy-bolt/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbConviction,
    label: 'RankedBoost: Conviction Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/conviction/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbHolyShield,
    label: 'RankedBoost: Holy Shield Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/holy-shield/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbHolyShock,
    label: 'RankedBoost: Holy Shock Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/holy-shock/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbConversion,
    label: 'RankedBoost: Conversion Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/conversion/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.rbSanctuary,
    label: 'RankedBoost: Sanctuary Paladin Skill',
    url: 'https://rankedboost.com/diablo-2/paladin/sanctuary/',
    kind: 'article',
    updated: '2026-12-13',
  },
  {
    id: SOURCE.icyVeinsPatches,
    label: 'Icy Veins: Patch 2.4 Compendium of Changes in Diablo II: Resurrected',
    url: 'https://www.icy-veins.com/d2/patch-2-4-compendium-for-diablo-ii-resurrected',
    kind: 'article',
    author: 'Icy Veins',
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
