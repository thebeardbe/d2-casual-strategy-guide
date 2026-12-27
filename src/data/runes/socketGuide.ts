import type { Runeword, RunewordBaseKind, Source } from './types'
import { CUBE_RECIPE_SOURCE, RUNEWORD_LEVEL_SOURCE, SPIRIT_SWORD_SOURCE } from './sources'

/** Runewords the guide leaves out of the default "Most used" view. */
const NOT_SHORTLISTED = new Set([
  'plague',
  'plague-pd2',
  'ground',
  'hearth',
  'temper',
  'ritual',
  'ferocity',
  'innocence',
  'shattered-wall',
  'loyalty',
  'asylum',
])

export function isShortlisted(id: string): boolean {
  return !NOT_SHORTLISTED.has(id)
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
): { shortlist: boolean; baseKinds: RunewordBaseKind[] } {
  return { shortlist: isShortlisted(id), baseKinds: baseKindsFor(id, base) }
}

const LARZUK_FALLBACK =
  "Larzuk's quest (Act V, Siege on Harrogath) gives the maximum sockets for a white or grey item, and the number depends on the item's hidden item level (later acts give more)."

const SWORD_TWO_SOCKET =
  'Any 2-socket sword, axe or mace: buy a 2-socket Scimitar from Charsi in Act I Normal, or use Larzuk on a plain low-level base.'
const SWORD_THREE_SOCKET =
  'Any 3-socket melee weapon from Normal or Nightmare; Larzuk gives 3 sockets on a low item-level base.'
const SWORD_FOUR_SOCKET =
  'A Crystal Sword from Act IV or V Normal, the Normal Cow Level, or Act I Nightmare up to the Barracks gets 4 sockets from Larzuk; one from later Nightmare or Hell gets 6. A Broad Sword gets 4 sockets from any base above item level 25 and can never roll more.'
const SWORD_FIVE_SOCKET =
  'Phase Blade: a white Phase Blade from Hell gets 5 sockets from Larzuk, or find one that dropped with 5.'
const SWORD_SIX_SOCKET =
  'Six-socket weapons such as a Colossus Blade or Berserker Axe come from Hell (the Hell Cow Level is best); Larzuk gives a white one 6 sockets.'

const POLEARM_FOUR_SOCKET =
  'A 4-socket polearm for Insight is easy to get in the Normal Cow Level (find one or let Larzuk socket a plain one); Infinity wants 4 sockets from a Hell elite polearm, so it should drop with 4 sockets in Hell, especially in the Hell Cow Level, because Larzuk gives it 5 or 6.'
const POLEARM_FIVE_SOCKET =
  'Obedience wants 5 sockets and Larzuk can give a white Thresher 5.'

const SHIELD_TWO_SOCKET = 'Buy a 2-socket shield from Fara in Act II Normal.'
const SHIELD_THREE_SOCKET = 'Buy a 3-socket shield from Fara in Act II Normal.'
const SHIELD_FOUR_SOCKET =
  'A white Monarch only drops from Hell and later Nightmare and always gets 4 sockets from Larzuk; 4-socket Monarchs also drop in the Hell Cow Level.'
const PALADIN_SHIELD_FOUR_SOCKET =
  'A white elite Paladin shield from Hell gets 4 sockets from Larzuk, or find a 4-socket one.'

/** Per-base-kind socketing examples, kept short enough to scan at a glance. */
export const SOCKET_EXAMPLES: Record<RunewordBaseKind, string> = {
  sword: SWORD_FOUR_SOCKET,
  polearm: POLEARM_FOUR_SOCKET,
  shield: SHIELD_FOUR_SOCKET,
  staff: 'Buy a 2-socket staff from Akara (Act I) or Drognan (Act II) in Normal.',
  helm: 'Fara (Act II Normal) sells 2-socket helms.',
  armor:
    'Fara (Act II Normal) sells 2–3 socket armors; elite armors (Mage Plate, Dusk Shroud, Archon Plate) mostly come from Hell and the Hell Cow Level.',
  other: LARZUK_FALLBACK,
}

const GENERAL_SOCKET_EXAMPLE = LARZUK_FALLBACK

function swordExample(sockets: number): string {
  if (sockets === 2) return SWORD_TWO_SOCKET
  if (sockets === 3) return SWORD_THREE_SOCKET
  if (sockets === 4) return SWORD_FOUR_SOCKET
  if (sockets === 5) return SWORD_FIVE_SOCKET
  if (sockets === 6) return SWORD_SIX_SOCKET
  return GENERAL_SOCKET_EXAMPLE
}

function shieldExamples(word: Pick<Runeword, 'base' | 'sockets'>): string[] {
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

function polearmExample(sockets: number): string {
  if (sockets === 4) return POLEARM_FOUR_SOCKET
  if (sockets === 5) return POLEARM_FIVE_SOCKET
  return GENERAL_SOCKET_EXAMPLE
}

function examplesForKind(
  kind: RunewordBaseKind,
  word: Pick<Runeword, 'base' | 'sockets'>,
): string[] {
  if (kind === 'sword') return [swordExample(word.sockets)]
  if (kind === 'shield') return shieldExamples(word)
  if (kind === 'polearm') return [polearmExample(word.sockets)]
  if (kind === 'staff') {
    if (word.sockets === 2) return [SOCKET_EXAMPLES.staff]
    if (word.sockets === 4) return [POLEARM_FOUR_SOCKET]
    return [GENERAL_SOCKET_EXAMPLE]
  }
  if (kind === 'helm') {
    return [word.sockets === 2 ? SOCKET_EXAMPLES.helm : GENERAL_SOCKET_EXAMPLE]
  }
  return [SOCKET_EXAMPLES[kind]]
}

/** The concrete Larzuk example(s) relevant to a runeword's base. */
export function socketExamplesFor(
  word: Pick<Runeword, 'id' | 'base' | 'sockets' | 'baseKinds'>,
): string[] {
  const kinds = word.baseKinds ?? baseKindsFor(word.id, word.base)
  const examples: string[] = []
  for (const kind of kinds) {
    for (const example of examplesForKind(kind, word)) {
      if (!examples.includes(example)) examples.push(example)
    }
  }
  return examples.length > 0 ? examples : [GENERAL_SOCKET_EXAMPLE]
}

export const SOCKET_RULES = {
  larzuk: LARZUK_FALLBACK,
  cubeNote:
    'The cube rolls a random socket count up to the maximum (roughly 50% chance at the maximum for a 4-socket item).',
  onlyWhiteOrGrey:
    'Only white or grey normal or superior bases work. Magic, Rare, Set and Unique items cannot become runewords.',
  removeRunes:
    'To remove runes, use a Hel rune + Scroll of Town Portal. This destroys the socketed runes and gems.',
}

export const SOCKET_CUBE_RECIPES: string[] = [
  'normal weapon + Ral + Amn + Perfect Amethyst',
  'normal body armor + Tal + Thul + Perfect Topaz',
  'normal helm + Ral + Thul + Perfect Sapphire',
  'normal shield + Tal + Amn + Perfect Ruby',
]

export const SOCKET_GUIDE_POINTS: string[] = [
  SOCKET_RULES.onlyWhiteOrGrey,
  SOCKET_RULES.larzuk,
  `Horadric Cube socket recipes: ${SOCKET_CUBE_RECIPES.join('; ')}. ${SOCKET_RULES.cubeNote}`,
  SOCKET_RULES.removeRunes,
]

export const SOCKET_GUIDE_SOURCES: Source[] = [
  RUNEWORD_LEVEL_SOURCE,
  SPIRIT_SWORD_SOURCE,
  CUBE_RECIPE_SOURCE,
]
