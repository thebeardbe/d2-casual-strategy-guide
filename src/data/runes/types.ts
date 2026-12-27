export interface Source {
  label: string
  url: string
}

export interface RuneUpgradeRecipe {
  /** How many of the current rune the recipe needs. */
  count: number
  /** Gem or gem tier required, when the recipe needs one. */
  gem?: string
  /** Id of the rune produced. */
  to: string
}

export interface Rune {
  id: string
  order: number
  name: string
  /** Null for Hel, which has no level requirement. */
  levelRequirement: number | null
  weapon: string
  armor: string
  /** Null for Zod, the final rune. */
  upgrade: RuneUpgradeRecipe | null
  /** Conversion that wastes more value than the upgraded rune is worth. */
  wastefulUpgrade?: string
  sources: Source[]
}

export type RunewordStage = 'early' | 'mid' | 'endgame'

export interface Runeword {
  id: string
  name: string
  stage: RunewordStage
  /** Rune names in the order they must be socketed. */
  runes: string[]
  sockets: number
  /** Base item types, including any base notes from the source. */
  base: string
  level: number
  stats: string[]
  why: string
  sources: Source[]
}
