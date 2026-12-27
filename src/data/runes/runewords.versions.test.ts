import { describe, expect, it } from 'vitest'
import { CLASS_LABELS } from './classes'
import {
  findRunewordById,
  runewordStatsFor,
  runewords,
  runewordsForVersion,
  runewordsUsingRune,
} from './runewords'
import { VERSION_IDS } from '../../lib/version'

const CLASSIC_IDS = [
  'stealth',
  'steel',
  'nadir',
  'leaf',
  'malice',
  'ancients-pledge',
  'strength',
  'lore',
  'rhyme',
  'spirit',
  'insight',
  'smoke',
  'treachery',
  'duress',
  'oath',
  'obedience',
  'heart-of-the-oak',
  'call-to-arms',
  'grief',
  'fortitude',
  'chains-of-honor',
  'infinity',
  'breath-of-the-dying',
  'enigma',
]

const D2R_ADDITIONS = [
  'pattern',
  'plague',
  'unbending-will',
  'wisdom',
  'flickering-flame',
  'mist',
  'obsession',
  'hustle',
  'mosaic',
  'metamorphosis',
  'bulwark',
  'cure',
  'ground',
  'hearth',
  'temper',
]

const ROTW_ONLY = ['authority', 'coven', 'vigilance', 'ritual', 'void']

const PD2_SHARED = [
  'unbending-will',
  'wisdom',
  'flickering-flame',
  'mist',
  'obsession',
  'hustle',
]

const PD2_CUSTOM = [
  'deception',
  'finesse',
  'ferocity',
  'innocence',
  'epiphany',
  'shattered-wall',
  'neophyte',
  'purity',
  'rampage',
  'loyalty',
  'dominion',
  'asylum',
  'zenith',
]

function sortedIds(words: { id: string }[]): string[] {
  return words.map((word) => word.id).sort()
}

describe('runeword data versions, usage and metadata', () => {
  it('filters runewords by version across the classic, D2R, RotW and PD2 sets', () => {
    const lod = runewordsForVersion('lod')
    expect(lod.map((word) => word.id)).toEqual(CLASSIC_IDS)

    const d2r = runewordsForVersion('d2r')
    expect(d2r).toHaveLength(39)
    expect(sortedIds(d2r)).toEqual([...CLASSIC_IDS, ...D2R_ADDITIONS].sort())
    for (const id of ['authority', 'coven', 'vigilance', 'ritual', 'void']) {
      expect(d2r.map((word) => word.id), `d2r has no ${id}`).not.toContain(id)
    }
    for (const id of ['pattern-pd2', 'plague-pd2', ...PD2_CUSTOM]) {
      expect(d2r.map((word) => word.id), `d2r has no pd2-only ${id}`).not.toContain(id)
    }

    const rotw = runewordsForVersion('d2r-rotw')
    expect(rotw).toHaveLength(44)
    expect(sortedIds(rotw)).toEqual(
      [...CLASSIC_IDS, ...D2R_ADDITIONS, ...ROTW_ONLY].sort(),
    )
    for (const id of ROTW_ONLY) {
      expect(rotw.map((word) => word.id), `d2r-rotw has ${id}`).toContain(id)
    }
    for (const id of ['pattern-pd2', 'plague-pd2', ...PD2_CUSTOM]) {
      expect(rotw.map((word) => word.id), `d2r-rotw has no pd2-only ${id}`).not.toContain(id)
    }

    const pd2 = runewordsForVersion('pd2')
    expect(pd2).toHaveLength(45)
    expect(sortedIds(pd2)).toEqual(
      [
        ...CLASSIC_IDS,
        'pattern-pd2',
        'plague-pd2',
        ...PD2_SHARED,
        ...PD2_CUSTOM,
      ].sort(),
    )
    for (const id of [
      'pattern',
      'plague',
      'mosaic',
      'metamorphosis',
      'bulwark',
      'cure',
      'ground',
      'hearth',
      'temper',
      ...ROTW_ONLY,
    ]) {
      expect(pd2.map((word) => word.id), `pd2 has no d2r-only ${id}`).not.toContain(id)
    }
  })

  it('derives the runewords that use each rune for the active version', () => {
    expect(runewordsUsingRune('Tal', 'lod').map((word) => word.name)).toEqual([
      'Stealth',
      "Ancient's Pledge",
      'Spirit',
      'Insight',
    ])
    expect(runewordsUsingRune('Tal', 'lod').map((word) => word.id)).not.toContain('pattern')

    const talD2r = runewordsUsingRune('Tal', 'd2r').map((word) => word.id)
    expect(talD2r).toContain('pattern')
    expect(talD2r).not.toContain('pattern-pd2')

    const talPd2 = runewordsUsingRune('Tal', 'pd2').map((word) => word.id)
    expect(talPd2).toContain('pattern-pd2')
    expect(talPd2).not.toContain('pattern')

    expect(runewordsUsingRune('El', 'lod').map((word) => word.name)).toEqual([
      'Steel',
      'Malice',
      'Fortitude',
      'Breath of the Dying (BotD)',
    ])

    for (const unused of ['Io', 'Gul', 'Sur', 'Cham']) {
      expect(runewordsUsingRune(unused, 'lod'), `${unused} unused on lod`).toEqual([])
    }
    expect(sortedIds(runewordsUsingRune('Io', 'd2r'))).toEqual(
      [
        'bulwark',
        'cure',
        'ground',
        'hearth',
        'metamorphosis',
        'obsession',
        'temper',
        'unbending-will',
      ].sort(),
    )
    expect(sortedIds(runewordsUsingRune('Io', 'd2r-rotw'))).toEqual(
      [
        'bulwark',
        'coven',
        'cure',
        'ground',
        'hearth',
        'metamorphosis',
        'obsession',
        'temper',
        'unbending-will',
      ].sort(),
    )
    expect(sortedIds(runewordsUsingRune('Io', 'pd2'))).toEqual(
      ['obsession', 'unbending-will'].sort(),
    )
    for (const version of VERSION_IDS) {
      expect(runewordsUsingRune('Sur', version), `Sur unused on ${version}`).toEqual([])
    }

    expect(runewordsUsingRune('tal', 'lod').map((word) => word.id)).toEqual(
      runewordsUsingRune('Tal', 'lod').map((word) => word.id),
    )
  })

  it('gives every runeword valid classes, mercenaries and useful-window metadata', () => {
    const validClasses = new Set(Object.keys(CLASS_LABELS))
    const validMercenaries = new Set(['act1', 'act2', 'act3', 'act5'])

    for (const word of runewords) {
      for (const classId of word.classes) {
        expect(validClasses.has(classId), `${word.name} class ${classId}`).toBe(true)
      }
      for (const mercenaryId of word.mercenaries) {
        expect(validMercenaries.has(mercenaryId), `${word.name} merc ${mercenaryId}`).toBe(true)
      }
      expect(word.useful.untilLevel, `${word.name} untilLevel >= level`).toBeGreaterThanOrEqual(
        word.level,
      )
      expect(word.useful.until.trim(), `${word.name} until`).not.toBe('')
      expect(word.useful.untilLabel.trim(), `${word.name} untilLabel`).not.toBe('')
      if (word.useful.replacedBy !== undefined) {
        expect(word.useful.replacedBy.trim(), `${word.name} replacedBy`).not.toBe('')
      }
    }
  })

  it('records pd2 stats on every rebalanced classic and PD2-shared D2R entry, with no old pd2Note', () => {
    const expectedClassicStats = [
      'stealth',
      'nadir',
      'lore',
      'smoke',
      'treachery',
      'duress',
      'fortitude',
      'chains-of-honor',
      'enigma',
      'spirit',
      'leaf',
      'malice',
      'strength',
      'rhyme',
      'insight',
      'oath',
      'obedience',
      'heart-of-the-oak',
      'call-to-arms',
      'grief',
      'breath-of-the-dying',
      'infinity',
    ]
    const expectedIds = [...expectedClassicStats, ...PD2_SHARED]

    for (const id of expectedIds) {
      const word = findRunewordById(id)!
      const hasFlat = Array.isArray(word.pd2Stats)
      const hasByItem = Array.isArray(word.pd2StatsByItem)
      expect(hasFlat || hasByItem, `${id} pd2 stats`).toBe(true)
      if (hasFlat) {
        expect(word.pd2Stats!.length, `${id} pd2Stats length`).toBeGreaterThan(0)
        for (const stat of word.pd2Stats!) {
          expect(stat.trim(), `${id} pd2Stats line`).not.toBe('')
        }
      }
      if (hasByItem) {
        expect(word.pd2StatsByItem!.length, `${id} pd2StatsByItem length`).toBeGreaterThan(1)
        for (const entry of word.pd2StatsByItem!) {
          expect(entry.item.trim(), `${id} pd2 item`).not.toBe('')
          expect(entry.stats.length, `${id} ${entry.item} pd2 stats`).toBeGreaterThan(0)
          for (const stat of entry.stats) {
            expect(stat.trim(), `${id} pd2StatsByItem line`).not.toBe('')
          }
        }
      }
      expect(runewordStatsFor(word, 'pd2'), `${id} PD2 stats differ from classic stats`).not.toEqual(
        runewordStatsFor(word, 'lod'),
      )
      expect(word.versions, `${id} with pd2Stats includes pd2`).toContain('pd2')
    }

    for (const id of ['spirit', 'fortitude']) {
      const word = findRunewordById(id)!
      expect(Array.isArray(word.pd2StatsByItem), `${id} pd2StatsByItem array`).toBe(true)
      expect(word.pd2Stats, `${id} has no flat pd2Stats`).toBeUndefined()
    }
    const hustle = findRunewordById('hustle')!
    expect(Array.isArray(hustle.pd2Stats), 'hustle pd2Stats array').toBe(true)
    expect(hustle.pd2StatsByItem, 'hustle pd2StatsByItem').toBeUndefined()
    expect(hustle.pd2Stats!.join('\n'), 'hustle PD2 flat armor list').not.toMatch(
      /Fanaticism|Enhanced Damage/,
    )

    expect(findRunewordById('steel')?.pd2Stats).toBeUndefined()
    expect(findRunewordById('ancients-pledge')?.pd2Stats).toBeUndefined()
    expect(findRunewordById('pattern')?.pd2Stats).toBeUndefined()
    for (const id of ['pattern-pd2', 'plague-pd2', ...PD2_CUSTOM]) {
      const word = findRunewordById(id)!
      expect(word.pd2Stats, `${id} relies on its main stats`).toBeUndefined()
      expect(word.pd2StatsByItem, `${id} has no PD2 by-item table`).toBeUndefined()
      const statsCount =
        word.stats.length +
        (word.statsByItem?.reduce((total, entry) => total + entry.stats.length, 0) ?? 0)
      expect(statsCount, `${id} main stats`).toBeGreaterThan(0)
    }
    for (const id of ['neophyte', 'loyalty']) {
      const word = findRunewordById(id)!
      expect(word.stats, `${id} flat stats`).toEqual([])
      expect(word.statsByItem, `${id} uses statsByItem`).toBeDefined()
      expect(word.statsByItem!.length, `${id} by-item tables`).toBeGreaterThan(1)
    }

    for (const word of runewords) {
      expect('pd2Note' in word, `${word.name} has no old pd2Note property`).toBe(false)
    }
  })

  it('gives only Leaf a vendor with Drognan and the Fire Ball staff', () => {
    const withVendor = runewords.filter((word) => word.vendor !== undefined)
    expect(withVendor.map((word) => word.id)).toEqual(['leaf'])

    const vendor = findRunewordById('leaf')?.vendor
    expect(vendor).toEqual({
      npc: 'Drognan',
      where: 'Lut Gholein, Act II',
      difficulty: 'Normal',
      what: 'a white 2-socket staff with +3 to Fire Ball',
    })
  })

  it('tags the twelve classic Warlock runewords plus the RotW-shared entries', () => {
    const expectedWarlockIds = [
      'stealth',
      'leaf',
      'ancients-pledge',
      'lore',
      'rhyme',
      'spirit',
      'insight',
      'heart-of-the-oak',
      'call-to-arms',
      'fortitude',
      'chains-of-honor',
      'enigma',
      'flickering-flame',
      'obsession',
      'authority',
      'coven',
      'vigilance',
      'ritual',
      'void',
    ]
    const warlockRunewords = runewords
      .filter((word) => word.classes.includes('warlock'))
      .map((word) => word.id)

    expect(warlockRunewords.sort()).toEqual([...expectedWarlockIds].sort())
    expect(warlockRunewords).toHaveLength(19)
    for (const id of expectedWarlockIds) {
      expect(findRunewordById(id)?.classes, `${id} warlock`).toContain('warlock')
    }
  })
})
