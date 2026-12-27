import type { VersionId } from '../../lib/version'
import type { Runeword, RunewordBaseKind, Source } from './types'
import { CUBE_RECIPE_SOURCE, RUNEWORD_LEVEL_SOURCE, SPIRIT_SWORD_SOURCE } from './sources'
import { SHORTLIST_VERSIONS } from './pd2Stats'

export interface SocketAreaLink {
  difficulty: 'normal' | 'nightmare' | 'hell'
  min: number
  max: number
}

export interface SocketExample {
  text: string
  areas?: SocketAreaLink
}

/** Versions where a runeword belongs in the Most used view. */
export function shortlistFor(id: string): VersionId[] {
  return SHORTLIST_VERSIONS[id] ?? []
}

const BASE_KIND_OVERRIDES: Record<string, RunewordBaseKind[]> = {
  'heart-of-the-oak': ['other'],
  asylum: ['other'],
  zenith: ['other'],
  steel: ['sword'],
  strength: ['sword'],
  'breath-of-the-dying': ['sword'],
}

/** Base families inferred from the short base text, with a few hand fixes. */
export function baseKindsFor(id: string, base: string): RunewordBaseKind[] {
  const override = BASE_KIND_OVERRIDES[id]
  if (override) return override

  const lower = base.toLowerCase()
  const kinds: RunewordBaseKind[] = []
  if (/\bswords?\b/.test(lower)) kinds.push('sword')
  if (/\bpolearms?\b/.test(lower)) kinds.push('polearm')
  if (/\bshields?\b/.test(lower)) kinds.push('shield')
  if (/\bstaffs?\b|\bstaves\b/.test(lower)) kinds.push('staff')
  if (/\bhelms?\b/.test(lower)) kinds.push('helm')
  if (/\barmou?r\b/.test(lower)) kinds.push('armor')
  return kinds.length > 0 ? kinds : ['other']
}

export function runewordMeta(
  id: string,
  base: string,
): { shortlist: VersionId[]; baseKinds: RunewordBaseKind[] } {
  return { shortlist: shortlistFor(id), baseKinds: baseKindsFor(id, base) }
}

const LARZUK_FALLBACK =
  "Larzuk's quest (Act V, Siege on Harrogath) gives the maximum sockets for a white or grey item, and the number depends on the item's hidden item level (later acts give more)."

const SWORD_TWO_SOCKET: SocketExample = {
  text: 'Any 2-socket sword, axe or mace: buy a 2-socket Scimitar from Charsi in Act I Normal, or use Larzuk on a plain low-level base.',
}
const SWORD_THREE_SOCKET: SocketExample = {
  text: 'Any 3-socket melee weapon from Normal or Nightmare; Larzuk gives 3 sockets on a low item-level base.',
}
const SWORD_FOUR_SOCKET_CRYSTAL: SocketExample = {
  text: 'Crystal Sword with item level 26 to 40 gives 4 sockets from Larzuk: in Normal that is areas level 26 to 40 such as Act IV from the City of the Damned and the Normal Cow Level. Act V Normal and Nightmare Act I up to the Barracks also fall in that item level range. Above item level 40 it gets 6 sockets, below 26 it gets 3.',
  areas: { difficulty: 'normal', min: 26, max: 40 },
}
const SWORD_FOUR_SOCKET_BROAD: SocketExample = {
  text: 'Broad Sword: needs item level 26 or higher to get 4 sockets from Larzuk, and it never gets more than 4.',
}
const SWORD_FIVE_SOCKET: SocketExample = {
  text: "A white Phase Blade from Hell (areas level 73+) gets 6 sockets from Larzuk, so for Grief's 5 sockets find one that already dropped with 5, or try the cube recipe (it rolls a random count up to the maximum).",
  areas: { difficulty: 'hell', min: 73, max: 99 },
}
const SWORD_SIX_SOCKET: SocketExample = {
  text: 'Colossus Blade or Berserker Axe from Hell (areas level 81+, the Hell Cow Level is best) gets 6 sockets from Larzuk, or find a 6-socket one in the Hell Cow Level.',
  areas: { difficulty: 'hell', min: 81, max: 99 },
}

const POLEARM_INSIGHT: SocketExample = {
  text: 'Insight: 4-socket polearms drop in the Normal Cow Level (areas level 26 to 40 in Normal), and white or grey normal and exceptional polearms can be socketed to 4 by Larzuk.',
  areas: { difficulty: 'normal', min: 26, max: 40 },
}
const POLEARM_INFINITY: SocketExample = {
  text: 'Infinity: elite polearms should drop with 4 sockets in Hell (areas level 81+, the Hell Cow Level is best), because Larzuk gives them 5 or 6.',
  areas: { difficulty: 'hell', min: 81, max: 99 },
}
const POLEARM_FOUR_SOCKET: SocketExample = {
  text: 'A 4-socket polearm or spear: 4-socket bases drop in the Normal Cow Level and Hell; elite ones from Hell are best found already socketed.',
}
const POLEARM_FIVE_SOCKET: SocketExample = {
  text: 'Obedience wants 5 sockets and Larzuk can give a white Thresher 5, or find a 5-socket polearm in Nightmare or Hell.',
}

const SHIELD_TWO_SOCKET: SocketExample = {
  text: 'Buy a 2-socket shield from Fara in Act II Normal.',
}
const SHIELD_THREE_SOCKET: SocketExample = {
  text: 'Buy a 3-socket shield from Fara in Act II Normal.',
}
const SHIELD_FOUR_SOCKET: SocketExample = {
  text: 'A white Monarch from Hell (areas level 54+) gets 4 sockets from Larzuk, or find a 4-socket Monarch in the Hell Cow Level.',
  areas: { difficulty: 'hell', min: 54, max: 99 },
}
const PALADIN_SHIELD_FOUR_SOCKET: SocketExample = {
  text: 'A white elite Paladin shield from Hell (areas level 54+) gets 4 sockets from Larzuk, or find a 4-socket one.',
  areas: { difficulty: 'hell', min: 54, max: 99 },
}

const STAFF_TWO_SOCKET: SocketExample = {
  text: 'Buy a 2-socket staff from Akara (Act I) or Drognan (Act II) in Normal.',
}
const STAFF_FOUR_SOCKET: SocketExample = {
  text: 'A 4-socket staff from Normal or Nightmare will do, or let Larzuk socket a white or grey staff you find.',
}
const HELM_TWO_SOCKET: SocketExample = {
  text: 'Fara (Act II Normal) sells 2-socket helms.',
}
const HELM_THREE_SOCKET: SocketExample = {
  text: 'Buy a 3-socket helm in later acts, or socket a white or grey helm with Larzuk or the cube recipe.',
}
const ARMOR_EXAMPLE: SocketExample = {
  text: 'Fara (Act II Normal) sells 2–3 socket armors. Elite armors (Mage Plate, Dusk Shroud, Archon Plate) mostly come from Hell and the Hell Cow Level.',
  areas: { difficulty: 'hell', min: 81, max: 99 },
}
const GENERAL_SOCKET_EXAMPLE: SocketExample = { text: LARZUK_FALLBACK }

/** Per-base-kind socketing examples, kept short enough to scan at a glance. */
export const SOCKET_EXAMPLES: Record<RunewordBaseKind, SocketExample> = {
  sword: SWORD_FOUR_SOCKET_CRYSTAL,
  polearm: POLEARM_INSIGHT,
  shield: SHIELD_FOUR_SOCKET,
  staff: STAFF_TWO_SOCKET,
  helm: HELM_TWO_SOCKET,
  armor: ARMOR_EXAMPLE,
  other: GENERAL_SOCKET_EXAMPLE,
}

function swordExamples(sockets: number): SocketExample[] {
  if (sockets === 2) return [SWORD_TWO_SOCKET]
  if (sockets === 3) return [SWORD_THREE_SOCKET]
  if (sockets === 4) return [SWORD_FOUR_SOCKET_CRYSTAL, SWORD_FOUR_SOCKET_BROAD]
  if (sockets === 5) return [SWORD_FIVE_SOCKET]
  if (sockets === 6) return [SWORD_SIX_SOCKET]
  return [GENERAL_SOCKET_EXAMPLE]
}

function shieldExamples(word: Pick<Runeword, 'base' | 'sockets'>): SocketExample[] {
  if (word.sockets === 2) return [SHIELD_TWO_SOCKET]
  if (word.sockets === 3) return [SHIELD_THREE_SOCKET]
  if (word.sockets !== 4) return [GENERAL_SOCKET_EXAMPLE]
  const lower = word.base.toLowerCase()
  if (!lower.includes('paladin')) return [SHIELD_FOUR_SOCKET]
  const alsoOtherShields = lower.includes('other shield') || lower.includes('non-paladin')
  return alsoOtherShields
    ? [SHIELD_FOUR_SOCKET, PALADIN_SHIELD_FOUR_SOCKET]
    : [PALADIN_SHIELD_FOUR_SOCKET]
}

function polearmExamples(word: Pick<Runeword, 'id' | 'sockets'>): SocketExample[] {
  if (word.sockets === 4) {
    if (word.id === 'insight') return [POLEARM_INSIGHT]
    if (word.id === 'infinity') return [POLEARM_INFINITY]
    return [POLEARM_FOUR_SOCKET]
  }
  if (word.sockets === 5) return [POLEARM_FIVE_SOCKET]
  return [GENERAL_SOCKET_EXAMPLE]
}

function examplesForKind(
  kind: RunewordBaseKind,
  word: Pick<Runeword, 'id' | 'base' | 'sockets'>,
): SocketExample[] {
  if (kind === 'sword') return swordExamples(word.sockets)
  if (kind === 'shield') return shieldExamples(word)
  if (kind === 'polearm') return polearmExamples(word)
  if (kind === 'staff') {
    if (word.sockets === 2) return [STAFF_TWO_SOCKET]
    if (word.sockets === 4) return [STAFF_FOUR_SOCKET]
    return [GENERAL_SOCKET_EXAMPLE]
  }
  if (kind === 'helm') {
    if (word.sockets === 2) return [HELM_TWO_SOCKET]
    if (word.sockets === 3) return [HELM_THREE_SOCKET]
    return [GENERAL_SOCKET_EXAMPLE]
  }
  return [SOCKET_EXAMPLES[kind]]
}

/** The concrete examples relevant to a runeword's base. */
export function socketExamplesFor(
  word: Pick<Runeword, 'id' | 'base' | 'sockets' | 'baseKinds'>,
): SocketExample[] {
  const kinds = word.baseKinds ?? baseKindsFor(word.id, word.base)
  const examples: SocketExample[] = []
  for (const kind of kinds) {
    for (const example of examplesForKind(kind, word)) {
      if (!examples.some((entry) => entry.text === example.text)) examples.push(example)
    }
  }
  return examples.length > 0 ? examples : [GENERAL_SOCKET_EXAMPLE]
}

export const SOCKET_RULES = {
  larzuk: LARZUK_FALLBACK,
  itemLevel:
    "An item's item level is the area level where it dropped from a normal monster. Champions and uniques drop slightly higher item levels.",
  cubeNote:
    'The cube rolls a random socket count up to the maximum (roughly 50% chance at the maximum for a 4-socket item).',
  onlyWhiteOrGrey:
    'Only white or grey normal or superior bases work. Magic, Rare, Set and Unique items cannot become runewords.',
}

export const SOCKET_CUBE_RECIPES: string[] = [
  'normal weapon + Ral + Amn + Perfect Amethyst',
  'normal body armor + Tal + Thul + Perfect Topaz',
  'normal helm + Ral + Thul + Perfect Sapphire',
  'normal shield + Tal + Amn + Perfect Ruby',
]

export const SOCKET_GUIDE_SOURCES: Source[] = [
  RUNEWORD_LEVEL_SOURCE,
  SPIRIT_SWORD_SOURCE,
  CUBE_RECIPE_SOURCE,
]
