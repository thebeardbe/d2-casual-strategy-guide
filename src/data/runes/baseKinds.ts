import type { RunewordItemKind } from './types'

const ITEM_KIND_PATTERNS: { kind: RunewordItemKind; pattern: RegExp }[] = [
  {
    kind: 'weapon',
    pattern:
      /\b(?:swords?|axes?|maces?|polearms?|spears?|staves?|staffs?|bows?|crossbows?|claws?|daggers?|knives|knife|wands?|orbs?|scepters?|sceptres?|clubs?|hammers?|weapons?|missile)\b/,
  },
  { kind: 'armor', pattern: /\barmou?rs?\b/ },
  { kind: 'helm', pattern: /\bhelms?\b/ },
  { kind: 'shield', pattern: /\b(?:shields?|grimoires?|voodoo heads?)\b/ },
]

/** Usable item kinds (weapon, armor, helm, shield) for cube recipes. */
export function itemKindsFor(_id: string, base: string): RunewordItemKind[] {
  const lower = base.toLowerCase()
  const matches = ITEM_KIND_PATTERNS.map(({ kind, pattern }) => ({
    kind,
    index: lower.search(pattern),
  }))
    .filter((entry) => entry.index >= 0)
    .sort((a, b) => a.index - b.index)
  const kinds = matches.map((entry) => entry.kind)
  if (kinds.length > 0) return kinds
  return ['weapon']
}
