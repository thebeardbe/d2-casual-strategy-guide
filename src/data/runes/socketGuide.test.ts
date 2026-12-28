import { describe, expect, it } from 'vitest'
import { areaLinkFor, areaLinksForRange } from './areaLinks'
import * as baseKindsModule from './baseKinds'
import * as socketGuideModule from './socketGuide'
import {
  SOCKET_GUIDE_SOURCES,
  areaLinkLabel,
  cubeGuidesFor,
  itemGuidesFor,
  itemKindsFor,
  runewordMeta,
  shortlistFor,
} from './socketGuide'
import { findRunewordById } from './runewords'

describe('socket guide area link clipping', () => {
  it('clips requested item-level ranges to the map codex spans', () => {
    expect(areaLinkFor('normal', 26, 40)).toEqual({ difficulty: 'normal', min: 26, max: 40 })
    expect(areaLinkFor('nightmare', 26, 40)).toEqual({
      difficulty: 'nightmare',
      min: 36,
      max: 40,
    })
    expect(areaLinkFor('hell', 63, 99)).toEqual({ difficulty: 'hell', min: 67, max: 87 })
    expect(areaLinkFor('hell', 85, 99)).toEqual({ difficulty: 'hell', min: 85, max: 87 })
    expect(areaLinkFor('normal', 60, 99)).toBeUndefined()
  })

  it('handles boundary and empty ranges', () => {
    expect(areaLinkFor('normal', 1, 1)).toEqual({ difficulty: 'normal', min: 1, max: 1 })
    expect(areaLinkFor('nightmare', 64, 64)).toEqual({
      difficulty: 'nightmare',
      min: 64,
      max: 64,
    })
    expect(areaLinkFor('hell', 86, 99)).toEqual({ difficulty: 'hell', min: 86, max: 87 })
    expect(areaLinkFor('hell', 88, 99)).toBeUndefined()
    expect(areaLinkFor('normal', 44, 50)).toBeUndefined()
    expect(areaLinkFor('normal', 29, 35)).toEqual({ difficulty: 'normal', min: 29, max: 35 })
    expect(areaLinkFor('nightmare', 99, 100)).toBeUndefined()
  })

  it('returns links for every difficulty whose codex span intersects the range', () => {
    expect(areaLinksForRange(64, 99)).toEqual([
      { difficulty: 'nightmare', min: 64, max: 68 },
      { difficulty: 'hell', min: 67, max: 87 },
    ])
    expect(areaLinksForRange(60, 99, ['nightmare'])).toEqual([
      { difficulty: 'nightmare', min: 60, max: 68 },
    ])
    expect(areaLinksForRange(1, 99)).toEqual([
      { difficulty: 'normal', min: 1, max: 43 },
      { difficulty: 'nightmare', min: 36, max: 68 },
      { difficulty: 'hell', min: 67, max: 87 },
    ])
    expect(areaLinksForRange(1, 10, ['nightmare', 'hell'])).toEqual([])
  })

  it('formats the clipped link label with the actual min and max', () => {
    expect(areaLinkLabel({ difficulty: 'hell', min: 85, max: 85 })).toBe('Show Hell areas 85')
    expect(areaLinkLabel({ difficulty: 'normal', min: 1, max: 1 })).toBe('Show Normal areas 1')
    expect(areaLinkLabel({ difficulty: 'normal', min: 1, max: 43 })).toBe(
      'Show Normal areas 1–43',
    )
    expect(areaLinkLabel({ difficulty: 'normal', min: 26, max: 40 })).toBe(
      'Show Normal areas 26–40',
    )
    expect(areaLinkLabel({ difficulty: 'hell', min: 67, max: 87 })).toBe(
      'Show Hell areas 67–87',
    )
    expect(areaLinkLabel({ difficulty: 'nightmare', min: 63, max: 68 })).toBe(
      'Show Nightmare areas 63–68',
    )
  })
})

describe('socket guide item kinds', () => {
  const weapon = 'weapon + Ral + Amn + Perfect Amethyst'

  it('falls back to the weapon kind and recipe when no base kind matches', () => {
    expect(itemKindsFor('no-such-word', 'quivers')).toEqual(['weapon'])
    expect(itemKindsFor('no-such-word', '')).toEqual(['weapon'])
    const lines = cubeGuidesFor({ id: 'no-such-word', base: 'quivers', sockets: 2 })
    expect(lines.map((line) => line.recipe)).toEqual([weapon])
    expect(lines[0].notes).toHaveLength(1)
    expect(lines[0].notes[0]).toContain('2-cap')
  })

  it('orders item kinds by where they appear in the base text', () => {
    expect(itemKindsFor('spirit', 'sword or shield')).toEqual(['weapon', 'shield'])
    expect(itemKindsFor('fortitude', 'body armor or weapons')).toEqual(['armor', 'weapon'])
    expect(itemKindsFor('hustle', 'weapons or body armor')).toEqual(['weapon', 'armor'])
    expect(
      itemKindsFor('vigilance', 'shields, grimoires, voodoo heads or auric shields'),
    ).toEqual(['shield'])
    expect(itemKindsFor('neophyte', 'orbs, claws, scepters, clubs or staves')).toEqual([
      'weapon',
    ])
  })
})

describe('socket guide cube lines', () => {
  const weapon = 'weapon + Ral + Amn + Perfect Amethyst'
  const helm = 'helm + Ral + Thul + Perfect Sapphire'
  const armor = 'armor + Tal + Thul + Perfect Topaz'
  const shield = 'shield + Tal + Amn + Perfect Ruby'

  it('filters recipes to each runeword item kinds', () => {
    const cases: { id: string; kinds: string[]; cubeLineRecipes: string[] }[] = [
      {
        id: 'spirit',
        kinds: ['weapon', 'shield'],
        cubeLineRecipes: [weapon, shield],
      },
      {
        id: 'stealth',
        kinds: ['armor'],
        cubeLineRecipes: [armor],
      },
      {
        id: 'lore',
        kinds: ['helm'],
        cubeLineRecipes: [helm],
      },
      {
        id: 'insight',
        kinds: ['weapon'],
        cubeLineRecipes: [weapon],
      },
      {
        id: 'fortitude',
        kinds: ['armor', 'weapon'],
        cubeLineRecipes: [armor, weapon],
      },
      {
        id: 'hustle',
        kinds: ['weapon', 'armor'],
        cubeLineRecipes: [weapon, armor],
      },
      {
        id: 'vigilance',
        kinds: ['shield'],
        cubeLineRecipes: [shield],
      },
    ]

    for (const entry of cases) {
      const word = findRunewordById(entry.id)!
      expect(itemKindsFor(word.id, word.base), `${entry.id} item kinds`).toEqual(entry.kinds)
      const lines = cubeGuidesFor(word)
      expect(lines.map((line) => line.recipe), `${entry.id} cube lines`).toEqual(
        entry.cubeLineRecipes,
      )
      expect(
        lines.every(
          (line) =>
            line.notes.length > 0 && line.notes.every((note) => note.trim().length > 0),
        ),
        `${entry.id} cube notes`,
      ).toBe(true)
    }
  })

  it('uses only the filtered recipe lines in the Cube instead section', () => {
    const expectedAbsent: Record<string, string[]> = {
      spirit: [helm, armor],
      stealth: [weapon, helm, shield],
      lore: [weapon, armor, shield],
      insight: [helm, armor, shield],
      fortitude: [helm, shield],
      hustle: [helm, shield],
      vigilance: [weapon, helm, armor],
      grief: [helm, armor, shield],
      'heart-of-the-oak': [helm, armor, shield],
      oath: [helm, armor, shield],
    }
    for (const [id, absent] of Object.entries(expectedAbsent)) {
      const word = findRunewordById(id)!
      const recipes = cubeGuidesFor(word).map((line) => line.recipe)
      for (const recipe of absent) {
        expect(recipes, `${id} omits ${recipe}`).not.toContain(recipe)
      }
    }
  })

  it('keeps the item-specific cube notes for the newly mapped bases', () => {
    const insightNotes = cubeGuidesFor(findRunewordById('insight')!)
      .flatMap((line) => line.notes)
      .join(' ')
    expect(insightNotes).toContain('polearm at item level 26–40')
    expect(insightNotes).toContain('staff rolls up to 5 sockets')
    expect(insightNotes).toContain('bow or crossbow at item level 26–40')

    const vigilanceNotes = cubeGuidesFor(findRunewordById('vigilance')!)
      .flatMap((line) => line.notes)
      .join(' ')
    expect(vigilanceNotes).toContain('a Voodoo Head caps at 2')
    expect(vigilanceNotes).toContain('a Grimoire at item level 25 or less caps at 2')
    expect(vigilanceNotes).toContain('Paladin shields and other shields cap at 3–4')

    const griefNotes = cubeGuidesFor(findRunewordById('grief')!)
      .flatMap((line) => line.notes)
      .join(' ')
    expect(griefNotes).toContain('a Phase Blade or Colossus Blade caps at 6')
    expect(griefNotes).toContain('such as an Ettin Axe or Decapitator')
    expect(griefNotes).toContain('such as a Berserker Axe or Champion Axe')

    const hotoNotes = cubeGuidesFor(findRunewordById('heart-of-the-oak')!)
      .flatMap((line) => line.notes)
      .join(' ')
    expect(hotoNotes).toContain('a mace such as a Flail at item level 26–40')
    expect(hotoNotes).toContain('a staff rolls up to 5 sockets at item level 25 or less')

    const oathNotes = cubeGuidesFor(findRunewordById('oath')!)
      .flatMap((line) => line.notes)
      .join(' ')
    expect(oathNotes).toContain('a Crystal Sword or Broad Sword at item level 26–40')
    expect(oathNotes).toContain('a Small Crescent or Feral Axe caps at 4')
    expect(oathNotes).toContain('a Legendary Mallet caps at 4')
  })
})

describe('socket guide remaining helpers', () => {
  it('returns shortlist versions and item kinds through runewordMeta', () => {
    expect(shortlistFor('stealth')).toEqual(['lod', 'd2r', 'd2r-rotw', 'pd2'])
    expect(shortlistFor('authority')).toEqual(['d2r-rotw'])
    expect(shortlistFor('not-a-word')).toEqual([])
    expect(runewordMeta('stealth', 'body armor')).toEqual({
      shortlist: ['lod', 'd2r', 'd2r-rotw', 'pd2'],
      itemKinds: ['armor'],
    })
    expect(runewordMeta('not-a-word', 'quivers')).toEqual({
      shortlist: [],
      itemKinds: ['weapon'],
    })
  })

  it('lists the three sources used by the socket guide', () => {
    expect(SOCKET_GUIDE_SOURCES.map((source) => source.label)).toEqual([
      'diablo2.io runewords cheat sheet',
      'diablo2.io Spirit sword tips',
      'Maxroll Horadric Cube recipes',
    ])
    for (const source of SOCKET_GUIDE_SOURCES) {
      expect(source.url).toMatch(/^https:\/\//)
    }
  })

  it('resolves item guides from the remaining itemGuidesFor helper', () => {
    expect(itemGuidesFor(findRunewordById('stealth')!).map((guide) => guide.name)).toEqual([
      'Quilted Armor, Leather Armor, Hard Leather Armor or Studded Leather',
    ])
    expect(itemGuidesFor(findRunewordById('insight')!).map((guide) => guide.name)).toEqual([
      'Any 4-socket polearm (for the Act II mercenary)',
      'Colossus Voulge',
      'Bow',
      'Staff',
    ])
  })

  it('no longer exposes the removed dead socket/base exports', () => {
    const removedFromSocketGuide = [
      'socketExamplesFor',
      'SOCKET_EXAMPLES',
      'SOCKET_RULES',
      'SOCKET_CUBE_RECIPE_ENTRIES',
      'cubeRecipesFor',
      'areaLinksFor',
      'baseGuidesFor',
      'baseKindsFor',
      'BASE_KIND_OVERRIDES',
    ]
    for (const name of removedFromSocketGuide) {
      expect(socketGuideModule, `socketGuide.${name}`).not.toHaveProperty(name)
    }
    for (const name of ['baseGuidesFor', 'baseKindsFor', 'BASE_KIND_OVERRIDES']) {
      expect(baseKindsModule, `baseKinds.${name}`).not.toHaveProperty(name)
    }
    expect(Object.keys(baseKindsModule)).toEqual(['itemKindsFor'])
    for (const name of [
      'areaLinkLabel',
      'itemKindsFor',
      'cubeGuidesFor',
      'itemGuidesFor',
      'shortlistFor',
      'runewordMeta',
      'SOCKET_GUIDE_SOURCES',
    ]) {
      expect(socketGuideModule, `remaining socketGuide.${name}`).toHaveProperty(name)
    }
  })
})
