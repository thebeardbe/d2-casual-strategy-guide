import { describe, expect, it } from 'vitest'
import { runes } from './runes'
import {
  CLASS_LABELS,
  MERCENARY_LABELS,
  classesForRuneword,
  classesForVersion,
  runewordClassText,
} from './classes'
import {
  LEVEL_BANDS,
  RUNEWORD_STAGES,
  earlyRunewords,
  endgameRunewords,
  findRunewordById,
  matchesUsefulWindow,
  midRunewords,
  runewords,
  runewordsUsingRune,
} from './runewords'
import { VERSION_IDS } from '../../lib/version'

const EXPECTED_NAMES = {
  early: [
    'Stealth',
    'Steel',
    'Nadir',
    'Leaf',
    'Malice',
    "Ancient's Pledge",
    'Strength',
    'Lore',
    'Rhyme',
    'Spirit',
    'Insight',
    'Smoke',
  ],
  mid: ['Treachery', 'Duress', 'Oath', 'Obedience'],
  endgame: [
    'Heart of the Oak',
    'Call to Arms',
    'Grief',
    'Fortitude',
    'Chains of Honor',
    'Infinity',
    'Breath of the Dying',
    'Enigma',
  ],
} as const

function canonicalName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

describe('runeword data', () => {
  it('contains all 24 curated runewords with unique ids and names', () => {
    expect(runewords).toHaveLength(24)
    expect(new Set(runewords.map((word) => word.id)).size).toBe(24)
    expect(new Set(runewords.map((word) => word.name)).size).toBe(24)
  })

  it('groups the runewords into 12 early, 4 mid and 8 endgame entries', () => {
    expect(RUNEWORD_STAGES.map((stage) => stage.id)).toEqual(['early', 'mid', 'endgame'])
    expect(RUNEWORD_STAGES.map((stage) => stage.label)).toEqual(['Early', 'Mid', 'Endgame'])
    expect(RUNEWORD_STAGES.map((stage) => stage.runewords.length)).toEqual([12, 4, 8])
    expect(earlyRunewords).toHaveLength(12)
    expect(midRunewords).toHaveLength(4)
    expect(endgameRunewords).toHaveLength(8)
    expect(runewords).toEqual([...earlyRunewords, ...midRunewords, ...endgameRunewords])
  })

  it('contains the curated names in the right stages', () => {
    for (const stage of RUNEWORD_STAGES) {
      const names = stage.runewords.map((word) => canonicalName(word.name))
      expect(names, `stage ${stage.id}`).toEqual([...EXPECTED_NAMES[stage.id]])
    }
  })

  it('gives every runeword a stage matching the group it is listed in', () => {
    for (const stage of RUNEWORD_STAGES) {
      for (const word of stage.runewords) {
        expect(word.stage, `${word.name} stage`).toBe(stage.id)
      }
    }
  })

  it('references only rune names that exist in the rune ladder', () => {
    const known = new Set(runes.map((rune) => rune.name))
    for (const word of runewords) {
      expect(word.runes.length, `${word.name} has runes`).toBeGreaterThan(0)
      for (const runeName of word.runes) {
        expect(known.has(runeName), `${word.name} references ${runeName}`).toBe(true)
      }
    }
  })

  it('gives every runeword a base, at least two sockets and a required level', () => {
    for (const word of runewords) {
      expect(word.base.trim(), `${word.name} base`).not.toBe('')
      expect(word.sockets, `${word.name} sockets`).toBeGreaterThanOrEqual(2)
      expect(Number.isInteger(word.level), `${word.name} level is an integer`).toBe(true)
      expect(word.level, `${word.name} level`).toBeGreaterThan(0)
      expect(word.stats.length, `${word.name} stats`).toBeGreaterThan(0)
    }
  })

  it('gives every runeword a non-empty source with an http(s) URL', () => {
    for (const word of runewords) {
      expect(word.sources.length, `${word.name} sources`).toBeGreaterThan(0)
      for (const source of word.sources) {
        expect(source.label.trim(), `${word.name} source label`).not.toBe('')
        expect(source.url, `${word.name} source url`).toMatch(/^https?:\/\//)
      }
    }
  })

  it('looks runewords up by id case-insensitively and returns undefined for unknown', () => {
    expect(findRunewordById('STEALTH')?.name).toBe('Stealth')
    expect(findRunewordById('enigma')?.name).toBe('Enigma')
    expect(findRunewordById('missing')).toBeUndefined()
  })

  it('derives the runewords that use each rune from the curated runewords', () => {
    expect(runewordsUsingRune('Tal').map((word) => word.name)).toEqual([
      'Stealth',
      "Ancient's Pledge",
      'Spirit',
      'Insight',
    ])
    expect(runewordsUsingRune('El').map((word) => word.name)).toEqual([
      'Steel',
      'Malice',
      'Fortitude',
      'Breath of the Dying (BotD)',
    ])
    for (const unused of ['Io', 'Gul', 'Sur', 'Cham']) {
      expect(runewordsUsingRune(unused), `${unused} unused`).toEqual([])
    }
    expect(runewordsUsingRune('tal').map((word) => word.id)).toEqual(
      runewordsUsingRune('Tal').map((word) => word.id),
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
      if (word.useful.replacedBy !== undefined) {
        expect(word.useful.replacedBy.trim(), `${word.name} replacedBy`).not.toBe('')
      }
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

  it('tags Warlock only on Stealth plus the eleven specified runewords', () => {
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
    ]
    const warlockRunewords = runewords
      .filter((word) => word.classes.includes('warlock'))
      .map((word) => word.id)

    expect(warlockRunewords.sort()).toEqual([...expectedWarlockIds].sort())
    expect(warlockRunewords).toHaveLength(12)
    for (const id of expectedWarlockIds) {
      expect(findRunewordById(id)?.classes, `${id} warlock`).toContain('warlock')
    }
  })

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
})
