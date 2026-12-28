import type { VersionId } from '../../lib/version'
import type { RunewordItemKind, Source } from './types'
import { CUBE_RECIPE_SOURCE, RUNEWORD_LEVEL_SOURCE, SPIRIT_SWORD_SOURCE } from './sources'
import { SHORTLIST_VERSIONS } from './pd2Stats'
import { itemKindsFor } from './baseKinds'
import { areaLinkLabel } from './areaLinks'
import type { ItemGuide } from './itemGuides'
import { cubeGuidesFor, itemGuidesFor } from './runewordGuides'
import type { CubeGuideLine } from './runewordGuides'

export {
  areaLinkLabel,
  itemKindsFor,
  type ItemGuide,
  cubeGuidesFor,
  itemGuidesFor,
  type CubeGuideLine,
}

/** Versions where a runeword belongs in the Most used view. */
export function shortlistFor(id: string): VersionId[] {
  return SHORTLIST_VERSIONS[id] ?? []
}

export function runewordMeta(
  id: string,
  base: string,
): {
  shortlist: VersionId[]
  itemKinds: RunewordItemKind[]
} {
  return {
    shortlist: shortlistFor(id),
    itemKinds: itemKindsFor(id, base),
  }
}

export const SOCKET_GUIDE_SOURCES: Source[] = [
  RUNEWORD_LEVEL_SOURCE,
  SPIRIT_SWORD_SOURCE,
  CUBE_RECIPE_SOURCE,
]
