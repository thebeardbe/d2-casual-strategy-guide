import { describe, expect, it } from 'vitest'
import { D2DATA_SOURCE_URL, ITEM_REQUIREMENTS } from './index'
import {
  baseRequirement,
  formatItemRequirement,
  getItemRequirement,
  runewordLevelRequirement,
  runewordRequirement,
} from './itemRequirements'

describe('exported item requirements', () => {
  it('matches the known d2data values for the pilot bases', () => {
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({
      reqstr: 25,
      reqdex: 136,
      levelreq: 54,
    })
    expect(ITEM_REQUIREMENTS['Sacred Targe'].reqstr).toBe(86)
    expect(ITEM_REQUIREMENTS['Dusk Shroud'].reqstr).toBe(77)
    expect(ITEM_REQUIREMENTS.Scimitar.reqdex).toBe(21)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Archon Plate'].reqstr).toBe(103)
    expect(D2DATA_SOURCE_URL).toBe('https://github.com/blizzhackers/d2data')
  })

  it('formats single-base requirements with numbers and level when present', () => {
    expect(formatItemRequirement('Phase Blade')).toBe('25 Str / 136 Dex / level 54')
    expect(formatItemRequirement('Scimitar')).toBe('21 Dex')
    expect(formatItemRequirement('Archon Plate')).toBe('103 Str / level 63')
    expect(formatItemRequirement('Battle Staff')).toBe('No Str or Dex requirement')

    expect(baseRequirement('2-socket Scimitar')).toEqual({
      requirement: '21 Dex',
      requiredStrength: 0,
      requiredDexterity: 21,
    })
    expect(baseRequirement('Ethereal Berserker Axe')).toEqual({
      requirement: '138 Str / 59 Dex / level 64',
      requiredStrength: 138,
      requiredDexterity: 59,
    })
  })

  it('uses socket-aware base lists for body armor and helms', () => {
    expect(baseRequirement('2-socket body armor')).toEqual({
      requirement: 'Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str',
    })
    expect(baseRequirement('3-socket body armor')).toEqual({
      requirement: 'Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str',
    })
    expect(baseRequirement('body armor', 4)).toEqual({
      requirement:
        'Base varies for 4 sockets: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str',
    })
    expect(baseRequirement('2-socket helm')).toEqual({
      requirement: 'Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str',
    })
    expect(baseRequirement('3-socket helm')).toEqual({
      requirement: 'Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str',
    })
  })

  it('mentions 4 sockets and Targe 16 Str for a 4-socket Paladin shield base', () => {
    const shield = baseRequirement('4-socket Paladin shield')
    expect(shield.requirement).toBe(
      '4-socket Paladin shield bases (all Paladin shields have 4 sockets and base level applies): Targe 16 Str / level 3, Rondache 26 Str / level 6, Heraldic 40 Str / level 12, Aerin 50 Str / level 15, Akaran Targe 44 Str / level 26, Akaran Rondache 59 Str / level 30, Sacred Targe 86 Str / level 47',
    )
    expect(shield.requiredStrength).toBeUndefined()
    expect(shield.requiredDexterity).toBeUndefined()
  })

  it('lists sword bases for sword, axe or polearm requirements instead of only Bill', () => {
    const crescentMoon = baseRequirement('sword, axe or polearm')
    expect(crescentMoon.requirement).toBe(
      'Base varies: Crystal Sword 43, Broad Sword 48, Long Sword 55 Str / 39 Dex; axe or polearm alternatives such as Bill 95 Str / level 25',
    )
    expect(crescentMoon.requirement).toContain('Crystal Sword 43')
    expect(crescentMoon.requirement).toContain('Broad Sword 48')
    expect(crescentMoon.requirement).not.toBe('Base varies: Bill 95 Str / level 25')
  })

  it('uses the base Str/Dex and runeword level for runeword requirements', () => {
    expect(runewordLevelRequirement('enigma')).toBe(65)
    expect(runewordLevelRequirement('infinity')).toBe(63)
    expect(runewordLevelRequirement('plague')).toBe(67)

    expect(runewordRequirement('Mage Plate', 'enigma')).toEqual({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('4-socket Thresher', 'infinity')).toEqual({
      requirement: '4-socket Thresher base: 152 Str / 118 Dex; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(runewordRequirement('Greater Talons', 'plague')).toEqual({
      requirement: 'Greater Talons base: 79 Str / 79 Dex; Plague requires level 67',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
  })

  it('shows only the runeword level when no base is fixed', () => {
    expect(runewordRequirement(undefined, 'enigma')).toEqual({
      requirement: 'Enigma requires level 65',
    })
  })

  it('throws for unknown runewords', () => {
    expect(() => runewordLevelRequirement('not-a-runeword')).toThrow(
      'Unknown runeword: not-a-runeword',
    )
    expect(() => runewordRequirement('Mage Plate', 'not-a-runeword')).toThrow(
      'Unknown runeword: not-a-runeword',
    )
  })

  it('throws for an unknown base item name', () => {
    expect(() => getItemRequirement('Unknown Base')).toThrow(
      'Unknown base item requirement: Unknown Base',
    )
  })
})
