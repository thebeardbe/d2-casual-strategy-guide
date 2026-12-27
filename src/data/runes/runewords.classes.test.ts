import { describe, expect, it } from 'vitest'
import { MERCENARY_LABELS, classesForRuneword, classesForVersion, runewordClassText } from './classes'
import {
  LEVEL_BANDS,
  findRunewordById,
  matchesUsefulWindow,
  withTrailingPeriod,
} from './runewords'
import { VERSION_IDS } from '../../lib/version'

describe('runeword classes, mercenaries and level helpers', () => {
  it('returns the seven classic classes for every version and Warlock only for d2r-rotw', () => {
    const classic = [
      'amazon',
      'assassin',
      'barbarian',
      'druid',
      'necromancer',
      'paladin',
      'sorceress',
    ]
    for (const version of VERSION_IDS) {
      const classes = classesForVersion(version)
      expect(classes.slice(0, 7), `${version} classic classes`).toEqual(classic)
      expect(new Set(classes).size, `${version} unique classes`).toBe(classes.length)
      if (version === 'd2r-rotw') {
        expect(classes, 'rotw includes warlock').toContain('warlock')
      } else {
        expect(classes, `${version} excludes warlock`).not.toContain('warlock')
        expect(classes, `${version} length`).toHaveLength(7)
      }
    }
    expect(classesForVersion('d2r-rotw')).toHaveLength(8)
  })

  it('gates each runeword class list and label by version', () => {
    const leaf = findRunewordById('leaf')!
    expect(leaf.classes).toContain('warlock')

    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      expect(classesForRuneword(leaf, version), `${version} Leaf classes`).toEqual([
        'assassin',
        'sorceress',
      ])
      expect(runewordClassText(leaf, version), `${version} Leaf text`).toBe(
        'Assassin, Sorceress',
      )
    }

    expect(classesForRuneword(leaf, 'd2r-rotw')).toEqual([
      'assassin',
      'sorceress',
      'warlock',
    ])
    expect(runewordClassText(leaf, 'd2r-rotw')).toBe('Assassin, Sorceress, Warlock')

    const enigma = findRunewordById('enigma')!
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      expect(runewordClassText(enigma, version), `${version} Enigma text`).not.toContain(
        'Warlock',
      )
    }
    expect(runewordClassText(enigma, 'd2r-rotw')).toContain('Warlock')

    const infinity = findRunewordById('infinity')!
    expect(runewordClassText(infinity, 'lod')).toBe('Mercenary only')
  })

  it('describes all four mercenary types with their weapon or base', () => {
    expect(Object.keys(MERCENARY_LABELS)).toEqual(['act1', 'act2', 'act3', 'act5'])
    expect(MERCENARY_LABELS.act1).toMatch(/Rogue Scout/)
    expect(MERCENARY_LABELS.act1).toMatch(/bow/)
    expect(MERCENARY_LABELS.act2).toMatch(/Desert Mercenary/)
    expect(MERCENARY_LABELS.act2).toMatch(/polearm or spear/)
    expect(MERCENARY_LABELS.act3).toMatch(/Iron Wolf/)
    expect(MERCENARY_LABELS.act3).toMatch(/sword and shield/)
    expect(MERCENARY_LABELS.act5).toMatch(/Barbarian/)
    expect(MERCENARY_LABELS.act5).toMatch(/sword/)
    for (const label of Object.values(MERCENARY_LABELS)) {
      expect(label.trim()).not.toBe('')
    }
  })

  it('defines All levels plus the five character level bands', () => {
    expect(LEVEL_BANDS).toHaveLength(6)
    expect(LEVEL_BANDS[0].label).toBe('All levels')
    expect(LEVEL_BANDS.map((band) => band.id)).toEqual([
      'any',
      '1-24',
      '25-40',
      '41-60',
      '61-80',
      '81-plus',
    ])
    expect(LEVEL_BANDS.slice(1).map((band) => [band.from, band.to])).toEqual([
      [1, 24],
      [25, 40],
      [41, 60],
      [61, 80],
      [81, 99],
    ])
  })

  it('matches useful windows for Stealth and Enigma against the level bands', () => {
    const stealth = findRunewordById('stealth')!
    const enigma = findRunewordById('enigma')!
    expect([stealth.level, stealth.useful.untilLevel]).toEqual([17, 45])
    expect([enigma.level, enigma.useful.untilLevel]).toEqual([65, 99])

    expect(matchesUsefulWindow(stealth, 1, 24)).toBe(true)
    expect(matchesUsefulWindow(stealth, 25, 40)).toBe(true)
    expect(matchesUsefulWindow(stealth, 61, 80)).toBe(false)
    expect(matchesUsefulWindow(stealth, 81, 99)).toBe(false)

    expect(matchesUsefulWindow(enigma, 61, 80)).toBe(true)
    expect(matchesUsefulWindow(enigma, 81, 99)).toBe(true)
    expect(matchesUsefulWindow(enigma, 41, 60)).toBe(false)
    expect(matchesUsefulWindow(enigma, 1, 24)).toBe(false)
  })

  it('adds exactly one trailing period', () => {
    expect(withTrailingPeriod('endgame')).toBe('endgame.')
    expect(withTrailingPeriod('endgame.')).toBe('endgame.')
    expect(withTrailingPeriod('Nightmare, or once you can make Treachery')).toBe(
      'Nightmare, or once you can make Treachery.',
    )
  })
})
