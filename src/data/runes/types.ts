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

export type ClassId =
  | 'amazon'
  | 'assassin'
  | 'barbarian'
  | 'druid'
  | 'necromancer'
  | 'paladin'
  | 'sorceress'
  | 'warlock'

export type MercenaryId = 'act1' | 'act2' | 'act3' | 'act5'

export type RuneBracket = 'low' | 'mid' | 'high'

export interface RuneFind {
  difficulty: 'Normal' | 'Nightmare' | 'Hell'
  source: string
  detail: string
}

export interface Rune {
  id: string
  order: number
  name: string
  /** Null for Hel, which has no level requirement. */
  levelRequirement: number | null
  bracket: RuneBracket
  weapon: string
  armor: string
  /** Null for Zod, the final rune. */
  upgrade: RuneUpgradeRecipe | null
  /** Conversion that wastes more value than the upgraded rune is worth. */
  wastefulUpgrade?: string
  find: RuneFind
  sources: Source[]
}

export type RunewordStage = 'early' | 'mid' | 'endgame'

export interface RunewordVendor {
  npc: string
  where: string
  difficulty: string
  what: string
}

export interface RunewordUseful {
  untilLevel: number
  until: string
  replacedBy?: string
}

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
  classes: ClassId[]
  mercenaries: MercenaryId[]
  useful: RunewordUseful
  vendor?: RunewordVendor
  stats: string[]
  why: string
  sources: Source[]
}
