import type { Runeword, RunewordItemKind } from './types'
import { areaLinkFor } from './areaLinks'
import { itemKindsFor } from './baseKinds'
import { ITEM_GUIDES, type ItemGuide } from './itemGuides'
import { weaponCubeNotes } from './cubeNotes'

/** Explicit per-runeword mapping from word id to item guide keys. */
export const RUNEWORD_GUIDES: Record<string, string[]> = {
  stealth: ['light-armor-2'],
  steel: ['scimitar-2'],
  nadir: ['helm-2'],
  leaf: ['staff-2'],
  malice: ['flail-3'],
  'ancients-pledge': ['shield-3'],
  strength: ['scimitar-2'],
  lore: ['helm-2'],
  rhyme: ['shield-2'],
  spirit: ['crystal-sword-4', 'broad-sword-4', 'monarch-4', 'paladin-shield-4'],
  insight: ['polearm-insight-4', 'colossus-voulge-4', 'bow-insight-4', 'staff-insight-4'],
  smoke: ['light-armor-2'],
  treachery: ['mage-plate-3'],
  duress: ['mage-plate-3'],
  oath: ['balrog-4', 'oath-other-4'],
  obedience: ['thresher-5'],
  'heart-of-the-oak': ['flail-4', 'staff-4'],
  'call-to-arms': ['flail-5'],
  grief: ['phase-blade-5', 'axe-5'],
  fortitude: ['dusk-archon-4', 'weapon-4'],
  'chains-of-honor': ['dusk-archon-4'],
  infinity: ['colossus-voulge-4'],
  'breath-of-the-dying': ['colossus-blade-or-zerker-6'],
  enigma: ['mage-plate-3'],
  pattern: ['claw-3'],
  'pattern-pd2': ['claw-3'],
  plague: ['claw-3', 'dagger-3', 'weapon-3'],
  'plague-pd2': ['weapon-3'],
  'unbending-will': ['colossus-blade-6'],
  wisdom: ['helm-3'],
  'flickering-flame': ['helm-3'],
  mist: ['bow-5'],
  obsession: ['staff-6'],
  hustle: ['mage-plate-3', 'weapon-3'],
  mosaic: ['claw-3'],
  metamorphosis: ['helm-3'],
  bulwark: ['helm-3'],
  cure: ['helm-3'],
  ground: ['helm-3'],
  hearth: ['helm-3'],
  temper: ['helm-3'],
  authority: ['mage-plate-3'],
  coven: ['helm-3'],
  vigilance: ['shield-2', 'voodoo-head-2', 'grimoire-2', 'auric-shield-2'],
  ritual: ['dagger-3'],
  void: ['dagger-3'],
  deception: ['helm-3'],
  finesse: ['mage-plate-3'],
  ferocity: ['helm-3'],
  innocence: ['dusk-archon-4'],
  epiphany: ['monarch-4'],
  'shattered-wall': ['paladin-shield-4'],
  neophyte: ['neophyte-2'],
  purity: ['weapon-3'],
  rampage: ['polearm-spear-staff-4'],
  loyalty: ['weapon-3'],
  dominion: ['wand-2'],
  asylum: ['two-hander-6'],
  zenith: ['weapon-5'],
}

/** Per-word tweaks layered over the shared item guide. */
const GUIDE_OVERRIDES: Record<string, Record<string, Partial<ItemGuide>>> = {
  smoke: {
    'light-armor-2': {
      larzuk:
        'gives 2 sockets; these bases can have at most 2. Mage Plate, Dusk Shroud and Archon Plate cap at 3–4 and would get 3–4 from Larzuk, too many for a 2-socket word.',
    },
  },
  epiphany: {
    'monarch-4': {
      name: 'Elite shield (for example Monarch)',
      larzuk:
        'non-Paladin shields reach 4 sockets from item level 41+ (Hell area level 67+), so a white Monarch (Hell 72+) or another elite shield gets 4',
      find: 'Hell areas level 67+; a Monarch drops from area level 72+',
      findAreas: (() => {
        const link = areaLinkFor('hell', 67, 85)
        return link ? [link] : []
      })(),
      buy: 'not sold by Normal vendors; Hell-only bases',
    },
  },
}

/** Generic fallback used when a word has no explicit mapping. */
export function genericGuideFor(kind: string, sockets: number): ItemGuide {
  return {
    name: `Any ${kind}`,
    find: `any white or superior ${kind}; find one that dropped with exactly ${sockets} sockets or use Larzuk/the cube`,
    buy: 'check vendor stock or find one',
  }
}

function fallbackGuide(word: Pick<Runeword, 'id' | 'base' | 'sockets'>): ItemGuide {
  const kind = itemKindsFor(word.id, word.base)[0] ?? 'weapon'
  return genericGuideFor(kind, word.sockets)
}

export function itemGuidesFor(
  word: Pick<Runeword, 'id' | 'base' | 'sockets'>,
): ItemGuide[] {
  const keys = RUNEWORD_GUIDES[word.id]
  if (!keys || keys.length === 0) return [fallbackGuide(word)]
  return keys.map((key) => {
    const guide = ITEM_GUIDES[key]
    if (!guide) return fallbackGuide(word)
    const override = GUIDE_OVERRIDES[word.id]?.[key]
    return override ? { ...guide, ...override } : guide
  })
}


export interface CubeGuideLine {
  recipe: string
  notes: string[]
}

const CUBE_RECIPES: Record<RunewordItemKind, string> = {
  weapon: 'weapon + Ral + Amn + Perfect Amethyst',
  armor: 'armor + Tal + Thul + Perfect Topaz',
  helm: 'helm + Ral + Thul + Perfect Sapphire',
  shield: 'shield + Tal + Amn + Perfect Ruby',
}

function cubeNote(kind: RunewordItemKind, sockets: number, wordId: string): string {
  if (kind === 'armor') {
    if (sockets === 2) return 'rolls up to 2; these bases cap at 2, so it is nearly always 2'
    if (sockets === 3) {
      return 'a Mage Plate caps at 3 → rolls up to 3 (about 67% for 3); a Dusk Shroud or Archon Plate caps at 4 and can roll 4, too many for this runeword'
    }
    if (sockets === 4) {
      return 'a Dusk Shroud or Archon Plate caps at 4 → rolls up to 4 (about 50% for 4)'
    }
  }
  if (kind === 'helm') {
    if (sockets === 2) {
      return 'a helm with item level 40 or less caps at 2 → rolls up to 2 (about 83% for 2); an item level 41+ helm caps at 3 and can roll 3, too many for this runeword'
    }
    if (sockets === 3) {
      return 'a helm with item level 41 or higher caps at 3 → rolls up to 3 (about 67% for 3); below item level 41 a helm caps at 2, not 3'
    }
  }
  if (kind === 'shield') {
    if (sockets === 2) {
      if (wordId === 'vigilance') {
        return 'a Voodoo Head caps at 2 → rolls up to 2; a Grimoire at item level 25 or less caps at 2 (item level 26+ can roll 3); a Bone, Spiked or Small Shield caps at 2; Paladin shields and other shields cap at 3–4 and can roll higher'
      }
      return 'a Bone, Spiked or Small Shield caps at 2 → rolls up to 2; other shields cap at 3–4 and can roll higher'
    }
    if (sockets === 3) {
      return 'a Kite Shield or Large Shield caps at 3 → rolls up to 3 (about 67% for 3); a Monarch or elite shield caps at 4 and can roll 4, too many'
    }
    if (sockets === 4) {
      if (wordId === 'shattered-wall') {
        return 'a Paladin shield with item level 26 or higher caps at 4 → rolls up to 4 (about 50% for 4)'
      }
      return 'a 26+ Paladin shield or a Monarch caps at 4 → rolls up to 4 (about 50% for 4)'
    }
  }
  return 'rolls up to the base socket cap'
}

/** Cube recipe lines for a runeword, one per usable item kind. */
export function cubeGuidesFor(
  word: Pick<Runeword, 'id' | 'base' | 'sockets' | 'itemKinds'>,
): CubeGuideLine[] {
  if (word.id === 'spirit') {
    return [
      {
        recipe: CUBE_RECIPES.weapon,
        notes: [
          'a 26–40 Crystal Sword or Broad Sword caps at 4 → rolls up to 4 (about 50% for 4)',
          'a Crystal Sword from a level 70 area caps at 6 → rolls up to 6, not 4',
        ],
      },
      {
        recipe: CUBE_RECIPES.shield,
        notes: ['a 26+ Paladin shield or a Monarch caps at 4 → rolls up to 4 (about 50% for 4)'],
      },
    ]
  }
  const kinds = word.itemKinds ?? itemKindsFor(word.id, word.base)
  return kinds.map((kind) => ({
    recipe: CUBE_RECIPES[kind],
    notes:
      kind === 'weapon'
        ? weaponCubeNotes(word)
        : [cubeNote(kind, word.sockets, word.id)],
  }))
}
