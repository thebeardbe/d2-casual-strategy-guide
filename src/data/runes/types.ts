import type { VersionId } from '../../lib/version'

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
  source: string
  /** Earliest difficulty and act where the rune starts dropping naturally. */
  startsAt: string
}

export interface Rune {
  id: string
  order: number
  name: string
  /** Null for Hel, which has no level requirement. */
  levelRequirement: number | null
  bracket: RuneBracket
  weapon: string[]
  armor: string[]
  /** Null for Zod, the final rune. */
  upgrade: RuneUpgradeRecipe | null
  /** Conversion that wastes more value than the upgraded rune is worth. */
  wastefulUpgrade?: string
  find: RuneFind
  sources: Source[]
}

export type RunewordStage = 'early' | 'mid' | 'endgame'

export type RunewordBaseKind =
  | 'sword'
  | 'polearm'
  | 'shield'
  | 'staff'
  | 'helm'
  | 'armor'
  | 'other'

export interface RunewordVendor {
  npc: string
  where: string
  difficulty: string
  what: string
}

export interface RunewordUseful {
  untilLevel: number
  /** Short phase label shown on overview cards. */
  untilLabel: string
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
  /** Short base item types shown on overview cards. */
  base: string
  /** Concrete base examples shown as a list on the detail page. */
  baseExamples: string[]
  /** Optional note about the base examples. */
  baseNote?: string
  /** Short where-to-find note for the base item on the detail page. */
  baseFind?: string
  /** Versions where this runeword belongs in the Most used view. */
  shortlist: VersionId[]
  /** Base families used to pick concrete socketing examples. */
  baseKinds?: RunewordBaseKind[]
  level: number
  classes: ClassId[]
  mercenaries: MercenaryId[]
  useful: RunewordUseful
  vendor?: RunewordVendor
  /** Versions where this runeword can be made. */
  versions: VersionId[]
  /** Project Diablo II stat lines, replacing stats when PD2 is active. */
  pd2Stats?: string[]
  stats: string[]
  why: string
  sources: Source[]
}
