import { describe, expect, it } from 'vitest'
import {
  UNIQUE_SET_DATA_SOURCE,
  UNIQUE_SET_DATA_URLS,
  UNIQUE_SET_ITEMS,
  uniqueSetRequirement,
} from './uniqueSetRequirements'
import { D2DATA_SOURCE_ID } from './itemRequirements'

describe('unique and set item requirements', () => {
  it('uses d2data base Strength, Dexterity and the item level requirement', () => {
    expect(uniqueSetRequirement('Stormshield')).toEqual({
      requirement: '156 Str / level 73',
      base: 'Monarch',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement("Griffon's Eye")).toEqual({
      requirement: 'level 76',
      base: 'Diadem',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement('Harlequin Crest')).toEqual({
      requirement: '50 Str / level 62',
      base: 'Shako',
      requiredStrength: 50,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement("Aldur's Advance")).toEqual({
      requirement: '95 Str / level 45',
      base: 'Battle Boots',
      requiredStrength: 95,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement("Natalya's Soul")).toEqual({
      requirement: '65 Str / level 25',
      base: 'Mesh Boots',
      requiredStrength: 65,
      requiredDexterity: 0,
    })
  })

  it('keeps Dexterity requirements on items that need both stats', () => {
    expect(uniqueSetRequirement('Wizardspike')).toEqual({
      requirement: '38 Str / 75 Dex / level 61',
      base: 'Bone Knife',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
  })

  it('formats alternative items separately and leaves the requirement unpinned', () => {
    const alternatives = uniqueSetRequirement(['Peasant Crown', 'Tarnhelm'])
    expect(alternatives).toEqual({
      requirement: 'Peasant Crown: 20 Str / level 28; Tarnhelm: 15 Str / level 15',
      base: 'Peasant Crown (War Hat); Tarnhelm (Skull Cap)',
    })
    expect(alternatives.requiredStrength).toBeUndefined()
    expect(alternatives.requiredDexterity).toBeUndefined()
  })

  it('supports a level override and exposes the source metadata', () => {
    expect(uniqueSetRequirement('Stormshield', 60)).toMatchObject({
      requirement: '156 Str / level 60',
      requiredStrength: 156,
    })
    expect(UNIQUE_SET_DATA_SOURCE.sourceId).toBe(D2DATA_SOURCE_ID)
    expect(UNIQUE_SET_DATA_URLS.unique).toMatch(/uniqueitems\.json$/)
    expect(UNIQUE_SET_DATA_URLS.set).toMatch(/setitems\.json$/)
    expect(Object.keys(UNIQUE_SET_ITEMS).length).toBeGreaterThan(0)
  })

  it('throws for an unknown unique or set item', () => {
    expect(() => uniqueSetRequirement('Unknown Artifact')).toThrow(
      'Unknown unique or set item requirement: Unknown Artifact',
    )
    expect(() => uniqueSetRequirement(['Stormshield', 'Unknown Artifact'])).toThrow(
      'Unknown unique or set item requirement: Unknown Artifact',
    )
  })
})
