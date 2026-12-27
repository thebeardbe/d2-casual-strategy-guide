import type { VersionId } from '../../lib/version'
import type {
  Runeword,
  RunewordBaseKind,
  RunewordItemKind,
  Source,
} from './types'
import { CUBE_RECIPE_SOURCE, RUNEWORD_LEVEL_SOURCE, SPIRIT_SWORD_SOURCE } from './sources'
import { SHORTLIST_VERSIONS } from './pd2Stats'
import { availableActs } from '../acts'

export interface SocketAreaLink {
  difficulty: 'normal' | 'nightmare' | 'hell'
  min: number
  max: number
}

export interface SocketExample {
  text: string
  areas?: SocketAreaLink
  areaLinks?: SocketAreaLink[]
}

const DIFFICULTY_ORDER: SocketAreaLink['difficulty'][] = ['normal', 'nightmare', 'hell']

function codexAreaSpans(): Record<SocketAreaLink['difficulty'], { min: number; max: number }> {
  const spans: Record<SocketAreaLink['difficulty'], { min: number; max: number }> = {
    normal: { min: Infinity, max: -Infinity },
    nightmare: { min: Infinity, max: -Infinity },
    hell: { min: Infinity, max: -Infinity },
  }
  for (const act of availableActs) {
    for (const area of act.areas) {
      for (const levels of area.areaLevels ?? []) {
        for (const difficulty of DIFFICULTY_ORDER) {
          const level = levels[difficulty]
          spans[difficulty].min = Math.min(spans[difficulty].min, level)
          spans[difficulty].max = Math.max(spans[difficulty].max, level)
        }
      }
    }
  }
  return spans
}

const CODEX_AREA_SPANS = codexAreaSpans()

/** Clip a requested item-level range to the levels actually in the map codex. */
export function areaLinkFor(
  difficulty: SocketAreaLink['difficulty'],
  min: number,
  max: number,
): SocketAreaLink | undefined {
  const span = CODEX_AREA_SPANS[difficulty]
  const clippedMin = Math.max(span.min, min)
  const clippedMax = Math.min(span.max, max)
  if (clippedMin > clippedMax) return undefined
  return { difficulty, min: clippedMin, max: clippedMax }
}

/** Links for each requested difficulty whose codex span intersects the range. */
export function areaLinksForRange(
  min: number,
  max: number,
  difficulties: SocketAreaLink['difficulty'][] = DIFFICULTY_ORDER,
): SocketAreaLink[] {
  return difficulties
    .map((difficulty) => areaLinkFor(difficulty, min, max))
    .filter((link): link is SocketAreaLink => link !== undefined)
}

/** Human label for a clipped area link. */
export function areaLinkLabel(area: SocketAreaLink): string {
  const difficulty = area.difficulty.charAt(0).toUpperCase() + area.difficulty.slice(1)
  return `Show ${difficulty} areas level ${area.min}–${area.max}`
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
  fortitude: ['armor', 'weapon'],
  hustle: ['armor', 'weapon'],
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
export function itemKindsFor(id: string, base: string): RunewordItemKind[] {
  const overrides = BASE_KIND_OVERRIDES[id]
  const lower = base.toLowerCase()
  const matches = ITEM_KIND_PATTERNS.map(({ kind, pattern }) => ({
    kind,
    index: lower.search(pattern),
  }))
    .filter((entry) => entry.index >= 0)
    .sort((a, b) => a.index - b.index)
  const kinds = matches.map((entry) => entry.kind)
  if (kinds.length > 0) return kinds
  if (overrides) {
    const kindsFromOverride = overrides
      .map((kind) => (kind === 'sword' || kind === 'polearm' || kind === 'staff' || kind === 'weapon' ? 'weapon' : kind))
      .filter((kind): kind is RunewordItemKind =>
        kind === 'weapon' || kind === 'armor' || kind === 'helm' || kind === 'shield',
      )
    if (kindsFromOverride.length > 0) return kindsFromOverride
  }
  return ['weapon']
}

export function runewordMeta(
  id: string,
  base: string,
): {
  shortlist: VersionId[]
  baseKinds: RunewordBaseKind[]
  itemKinds: RunewordItemKind[]
} {
  return {
    shortlist: shortlistFor(id),
    baseKinds: baseKindsFor(id, base),
    itemKinds: itemKindsFor(id, base),
  }
}

const GENERIC_SOCKET_EXAMPLE: SocketExample = {
  text: 'Use an unsocketed white or superior base you find: Larzuk gives the maximum sockets for its item level and base type (item level 1–25, 26–40 or 41+), or use the cube recipe for a random count up to the cap.',
}

const SWORD_TWO_SOCKET: SocketExample = {
  text: 'Buy a 2-socket Scimitar from Charsi in Act I Normal, or use a base that caps at 2 sockets such as Short Sword, Scimitar, Saber, Falchion, Hand Axe, Club or Mace; do not hand Larzuk a Crystal Sword or an axe for a 2-socket word.',
}
const SWORD_FOUR_SOCKET_CRYSTAL: SocketExample = {
  text: 'Crystal Sword with item level 26–40 gives 4 sockets from Larzuk: in the codex that covers Normal areas level 26–28 (Act IV) and Nightmare areas level 36–40 (early Act I). Above item level 40 Larzuk gives 6 sockets, and below 26 he gives 3.',
  areas: areaLinkFor('normal', 26, 40),
  areaLinks: areaLinksForRange(26, 40, ['nightmare']),
}
const SWORD_FOUR_SOCKET_BROAD: SocketExample = {
  text: 'Broad Sword: item level 26 or higher gets 4 sockets from Larzuk, and it never gets more than 4.',
}
const SWORD_FIVE_SOCKET: SocketExample = {
  text: 'Phase Blade caps at 6 sockets and only drops in Hell (area level 73+), so Larzuk gives 6, not 5: find a 5-socket drop or use the cube recipe.',
  areas: areaLinkFor('hell', 73, 99),
}
const SWORD_SIX_SOCKET: SocketExample = {
  text: 'Elite bases such as a Colossus Blade or Berserker Axe (item level 85) get 6 sockets from Larzuk. They only drop in level 85 Hell areas; find one there or use the cube recipe.',
  areas: areaLinkFor('hell', 85, 99),
}

const POLEARM_INSIGHT: SocketExample = {
  text: '4-socket polearms drop in the Normal Cow Level (area level 28) for an early mercenary. Later the best budget base is a white Colossus Voulge from Hell (caps at 4 sockets, area level 64+, so Larzuk always gives 4).',
  areas: areaLinkFor('normal', 26, 40),
  areaLinks: areaLinksForRange(64, 99, ['hell']),
}
const POLEARM_INFINITY: SocketExample = {
  text: '4-socket elite polearm from Hell: a white Colossus Voulge (area level 64+) gets 4 sockets from Larzuk. Thresher and Cryptic Axe cap at 5 sockets and Giant Thresher at 6, so find a 4-socket drop (Hell Cow Level, area level 81+) or use the cube recipe.',
  areas: areaLinkFor('hell', 64, 99),
}
const POLEARM_FOUR_SOCKET: SocketExample = {
  text: '4-socket polearms drop in the Normal Cow Level (area level 28) and as 4-socket drops in Hell; elite Hell bases are best found already socketed or made with the cube recipe.',
}
const POLEARM_FIVE_SOCKET: SocketExample = {
  text: 'A white Thresher (area level 71, caps at 5 sockets) or Cryptic Axe (area level 79, caps at 5) gets 5 sockets from Larzuk; a Giant Thresher would get 6. Hell Cow Level drops can also come with 5 sockets.',
  areas: areaLinkFor('hell', 71, 99),
}

const SHIELD_TWO_SOCKET: SocketExample = {
  text: 'Buy a 2-socket shield from Fara in Act II Normal; only shields whose own maximum is 2 (Bone Shield, Spiked Shield, Small Shield) come out as 2 from Larzuk.',
}
const SHIELD_THREE_SOCKET: SocketExample = {
  text: 'Buy a 3-socket shield from Fara in Act II Normal (Kite Shield and Large Shield cap at 3 sockets), or let Larzuk socket a white shield with item level 26+.',
}
const SHIELD_FOUR_SOCKET: SocketExample = {
  text: 'A white Monarch from Hell (area level 72+, character level 54 to wear) always gets 4 sockets from Larzuk; the Hell Cow Level (area level 81) drops 4-socket ones too.',
  areas: areaLinkFor('hell', 72, 99),
}
const PALADIN_SHIELD_FOUR_SOCKET: SocketExample = {
  text: 'Any white Paladin shield with item level 26+ gets 4 sockets from Larzuk (Normal Act IV or V, Nightmare and Hell all work). Elite ones such as Sacred Targe (area level 63+, character level 47 to wear) drop in Nightmare areas level 63–64 and Hell.',
  areaLinks: areaLinksForRange(63, 99, ['nightmare', 'hell']),
}

const STAFF_TWO_SOCKET: SocketExample = {
  text: 'Buy a 2-socket staff from Akara in Act I Normal or Drognan in Act II Normal.',
}
const STAFF_FOUR_SOCKET: SocketExample = {
  text: "Staves only reach 5 sockets from Larzuk at item level 1–25 and 6 at item level 26+, capped by the staff's own maximum, so a 4-socket staff has to be a lucky drop or made with the cube recipe.",
}
const STAFF_SIX_SOCKET: SocketExample = {
  text: "Larzuk gives a white staff 5 sockets at item level 1–25 and 6 at item level 26+, capped by the staff's own maximum; find a lucky 6-socket drop or use the cube recipe if yours caps lower.",
}

const HELM_TWO_SOCKET: SocketExample = {
  text: 'Fara in Act II Normal sells 2-socket helms, and any white Cap caps at 2 sockets, so Larzuk always gives 2.',
}
const HELM_THREE_SOCKET: SocketExample = {
  text: 'Helms only reach 3 sockets from Larzuk at item level 41+ (late Nightmare and Hell), so use a white helm from there, find a 3-socket drop or use the cube recipe.',
  areas: areaLinkFor('hell', 41, 99),
  areaLinks: areaLinksForRange(41, 99, ['nightmare']),
}

const ARMOR_TWO_SOCKET: SocketExample = {
  text: 'Quilted, Leather, Hard Leather and Studded Leather cap at 2 sockets, so Larzuk always gives 2; Fara in Act II Normal sells 2-socket armors.',
}
const ARMOR_THREE_SOCKET: SocketExample = {
  text: 'Mage Plate (exceptional, area level 60+, caps at 3 sockets) gets 3 sockets from Larzuk. Dusk Shroud (area level 65+, caps at 4) and Archon Plate (area level 84+, caps at 4) give 4 from Larzuk, which is too many for a 3-socket runeword: find a 3-socket drop or use the cube recipe.',
  areas: areaLinkFor('hell', 60, 99),
  areaLinks: areaLinksForRange(60, 99, ['nightmare']),
}
const ARMOR_FOUR_SOCKET: SocketExample = {
  text: 'Dusk Shroud (item level 65+) gets 4 sockets from Larzuk in Hell areas level 67–85 in the codex. Archon Plate (item level 84+) gets 4 sockets too, but only drops in Hell areas level 84–85 in the codex and is not in the Hell Cow Level, which is area level 81.',
  areas: areaLinkFor('hell', 65, 99),
  areaLinks: areaLinksForRange(84, 99, ['hell']),
}

/** Representative example per base kind, used as a fallback. */
export const SOCKET_EXAMPLES: Record<RunewordBaseKind, SocketExample> = {
  sword: SWORD_FOUR_SOCKET_CRYSTAL,
  polearm: POLEARM_FOUR_SOCKET,
  shield: SHIELD_FOUR_SOCKET,
  staff: STAFF_FOUR_SOCKET,
  helm: HELM_TWO_SOCKET,
  armor: ARMOR_FOUR_SOCKET,
  weapon: GENERIC_SOCKET_EXAMPLE,
  other: GENERIC_SOCKET_EXAMPLE,
}

function swordExamples(sockets: number): SocketExample[] {
  if (sockets === 2) return [SWORD_TWO_SOCKET]
  if (sockets === 4) return [SWORD_FOUR_SOCKET_CRYSTAL, SWORD_FOUR_SOCKET_BROAD]
  if (sockets === 5) return [SWORD_FIVE_SOCKET]
  if (sockets === 6) return [SWORD_SIX_SOCKET]
  return [GENERIC_SOCKET_EXAMPLE]
}

function shieldExamples(word: Pick<Runeword, 'base' | 'sockets'>): SocketExample[] {
  if (word.sockets === 2) return [SHIELD_TWO_SOCKET]
  if (word.sockets === 3) return [SHIELD_THREE_SOCKET]
  if (word.sockets !== 4) return [GENERIC_SOCKET_EXAMPLE]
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
  return [GENERIC_SOCKET_EXAMPLE]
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
    if (word.sockets === 6) return [STAFF_SIX_SOCKET]
    return [GENERIC_SOCKET_EXAMPLE]
  }
  if (kind === 'helm') {
    if (word.sockets === 2) return [HELM_TWO_SOCKET]
    if (word.sockets === 3) return [HELM_THREE_SOCKET]
    return [GENERIC_SOCKET_EXAMPLE]
  }
  if (kind === 'armor') {
    if (word.sockets === 2) return [ARMOR_TWO_SOCKET]
    if (word.sockets === 3) return [ARMOR_THREE_SOCKET]
    if (word.sockets === 4) return [ARMOR_FOUR_SOCKET]
    return [GENERIC_SOCKET_EXAMPLE]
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
  return examples.length > 0 ? examples : [GENERIC_SOCKET_EXAMPLE]
}

export function areaLinksFor(example: SocketExample): SocketAreaLink[] {
  const requested = example.areas ? [example.areas] : []
  for (const area of example.areaLinks ?? []) requested.push(area)
  const links: SocketAreaLink[] = []
  for (const area of requested) {
    const clipped = areaLinkFor(area.difficulty, area.min, area.max)
    if (!clipped) continue
    if (
      !links.some(
        (link) =>
          link.difficulty === clipped.difficulty &&
          link.min === clipped.min &&
          link.max === clipped.max,
      )
    ) {
      links.push(clipped)
    }
  }
  return links.sort(
    (a, b) =>
      DIFFICULTY_ORDER.indexOf(a.difficulty) - DIFFICULTY_ORDER.indexOf(b.difficulty) ||
      a.min - b.min ||
      a.max - b.max,
  )
}

export const SOCKET_RULES = {
  itemLevel:
    'Item level = the area level where it dropped (normal monsters; champions and uniques add a little).',
  larzuk:
    "Larzuk (Act V, Siege on Harrogath, one reward per difficulty) gives an unsocketed white or superior item the maximum sockets for its item level: item level 1–25 / 26–40 / 41+, capped by the item's own limit.",
  cubeIntro: 'Cube (unsocketed normal white base, NOT Superior):',
  cubeNote: 'Random count up to the cap: 50% for 4-socket items, 33% for 5, 17% for 6.',
  onlyWhiteOrGrey:
    'Only normal (white) or superior bases work for runewords. Low-quality, Magic, Rare, Set and Unique bases never do, and the socket count must match exactly.',
}

export interface SocketCubeRecipe {
  kind: RunewordItemKind
  text: string
}

export const SOCKET_CUBE_RECIPE_ENTRIES: SocketCubeRecipe[] = [
  { kind: 'weapon', text: 'weapon + Ral + Amn + Perfect Amethyst' },
  { kind: 'helm', text: 'helm + Ral + Thul + Perfect Sapphire' },
  { kind: 'armor', text: 'armor + Tal + Thul + Perfect Topaz' },
  { kind: 'shield', text: 'shield + Tal + Amn + Perfect Ruby' },
]

export function cubeRecipesFor(
  word: Pick<Runeword, 'id' | 'base' | 'itemKinds'>,
): string[] {
  const kinds = word.itemKinds ?? itemKindsFor(word.id, word.base)
  return SOCKET_CUBE_RECIPE_ENTRIES.filter((recipe) => kinds.includes(recipe.kind)).map(
    (recipe) => recipe.text,
  )
}

export const SOCKET_GUIDE_SOURCES: Source[] = [
  RUNEWORD_LEVEL_SOURCE,
  SPIRIT_SWORD_SOURCE,
  CUBE_RECIPE_SOURCE,
]
