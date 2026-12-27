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
  d2rRunewords,
  earlyRunewords,
  endgameRunewords,
  findRunewordById,
  matchesUsefulWindow,
  midRunewords,
  pd2Runewords,
  rotwRunewords,
  runewords,
  runewordsForVersion,
  runewordsUsingRune,
  withTrailingPeriod,
} from './runewords'
import { VERSION_IDS } from '../../lib/version'
import { D2R_ADDED_SOURCE } from './sources'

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
    'Pattern',
    'Pattern',
    'Neophyte',
    'Purity',
    'Rampage',
  ],
  mid: [
    'Treachery',
    'Duress',
    'Oath',
    'Obedience',
    'Unbending Will',
    'Wisdom',
    'Hustle',
    'Bulwark',
    'Cure',
    'Ground',
    'Hearth',
    'Temper',
    'Authority',
    'Coven',
    'Vigilance',
    'Deception',
    'Finesse',
    'Loyalty',
  ],
  endgame: [
    'Heart of the Oak',
    'Call to Arms',
    'Grief',
    'Fortitude',
    'Chains of Honor',
    'Infinity',
    'Breath of the Dying',
    'Enigma',
    'Plague',
    'Plague',
    'Flickering Flame',
    'Mist',
    'Obsession',
    'Mosaic',
    'Metamorphosis',
    'Ritual',
    'Void',
    'Ferocity',
    'Innocence',
    'Epiphany',
    'Shattered Wall',
    'Dominion',
    'Asylum',
    'Zenith',
  ],
} as const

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

function canonicalName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

function sortedIds(words: { id: string }[]): string[] {
  return words.map((word) => word.id).sort()
}

describe('runeword data', () => {
  it('contains all 59 runewords with unique ids and unique display names per version', () => {
    expect(runewords).toHaveLength(59)
    expect(new Set(runewords.map((word) => word.id)).size).toBe(59)
    expect(new Set(runewords.map((word) => word.name)).size).toBe(57)

    const byName = new Map<string, string[]>()
    for (const word of runewords) {
      byName.set(word.name, [...(byName.get(word.name) ?? []), word.id])
    }
    expect(byName.get('Pattern')?.sort()).toEqual(['pattern', 'pattern-pd2'])
    expect(byName.get('Plague')?.sort()).toEqual(['plague', 'plague-pd2'])

    for (const version of VERSION_IDS) {
      const names = runewordsForVersion(version).map((word) => word.name)
      expect(new Set(names).size, `${version} unique display names`).toBe(names.length)
    }
  })

  it('groups the runewords into 17 early, 18 mid and 24 endgame entries', () => {
    expect(RUNEWORD_STAGES.map((stage) => stage.id)).toEqual(['early', 'mid', 'endgame'])
    expect(RUNEWORD_STAGES.map((stage) => stage.label)).toEqual(['Early', 'Mid', 'Endgame'])
    expect(RUNEWORD_STAGES.map((stage) => stage.runewords.length)).toEqual([17, 18, 24])
    expect(earlyRunewords).toHaveLength(12)
    expect(midRunewords).toHaveLength(4)
    expect(endgameRunewords).toHaveLength(8)
    expect(d2rRunewords).toHaveLength(17)
    expect(rotwRunewords).toHaveLength(5)
    expect(pd2Runewords).toHaveLength(13)
    expect(runewords).toEqual([
      ...earlyRunewords,
      ...midRunewords,
      ...endgameRunewords,
      ...d2rRunewords,
      ...rotwRunewords,
      ...pd2Runewords,
    ])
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

  it('references only rune names that exist in the rune ladder and matches sockets to runes', () => {
    const known = new Set(runes.map((rune) => rune.name))
    for (const word of runewords) {
      expect(word.runes.length, `${word.name} has runes`).toBeGreaterThan(0)
      expect(word.runes.length, `${word.name} rune count matches sockets`).toBe(word.sockets)
      for (const runeName of word.runes) {
        expect(known.has(runeName), `${word.name} references ${runeName}`).toBe(true)
      }
    }
  })

  it('gives every runeword a base, base detail, base find, why, at least two sockets and a level', () => {
    for (const word of runewords) {
      expect(word.base.trim(), `${word.name} base`).not.toBe('')
      expect(word.baseDetail.trim(), `${word.name} baseDetail`).not.toBe('')
      expect(typeof word.baseFind, `${word.name} baseFind type`).toBe('string')
      expect(word.baseFind!.trim(), `${word.name} baseFind`).not.toBe('')
      expect(word.why.trim(), `${word.name} why`).not.toBe('')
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

  it('cites D2Runewizard and no RPGStash source for the Reign of the Warlock runewords', () => {
    expect(rotwRunewords.length).toBeGreaterThan(0)
    for (const word of rotwRunewords) {
      expect(
        word.sources.some((source) => /D2Runewizard/i.test(source.label)),
        `${word.name} has a D2Runewizard source`,
      ).toBe(true)
      expect(
        word.sources.some(
          (source) =>
            source.label === D2R_ADDED_SOURCE.label && source.url === D2R_ADDED_SOURCE.url,
        ),
        `${word.name} cites the shared D2Runewizard source`,
      ).toBe(true)
      for (const source of word.sources) {
        expect(source.label, `${word.name} source label`).not.toMatch(/RPGStash/i)
        expect(source.url, `${word.name} source url`).not.toMatch(/rpgstash/i)
      }
    }
  })

  it('looks runewords up by id case-insensitively and returns undefined for unknown', () => {
    expect(findRunewordById('STEALTH')?.name).toBe('Stealth')
    expect(findRunewordById('enigma')?.name).toBe('Enigma')
    expect(findRunewordById('pattern-pd2')?.level).toBe(21)
    expect(findRunewordById('missing')).toBeUndefined()
  })

  it('gives every runeword a non-empty list of valid versions and all four on the classic 24', () => {
    for (const word of runewords) {
      expect(Array.isArray(word.versions), `${word.name} versions array`).toBe(true)
      expect(word.versions.length, `${word.name} versions non-empty`).toBeGreaterThan(0)
      for (const version of word.versions) {
        expect(VERSION_IDS, `${word.name} version ${version}`).toContain(version)
      }
    }

    const classic = [...earlyRunewords, ...midRunewords, ...endgameRunewords]
    expect(classic.map((word) => word.id)).toEqual(CLASSIC_IDS)
    for (const word of classic) {
      expect([...word.versions].sort(), `${word.name} classic versions`).toEqual(
        [...VERSION_IDS].sort(),
      )
    }
  })

  it('gives each classic runeword its own versions array copy', () => {
    const classic = [...earlyRunewords, ...midRunewords, ...endgameRunewords]
    expect(classic).toHaveLength(24)
    expect(new Set(classic.map((word) => word.versions)).size, 'distinct versions arrays').toBe(
      classic.length,
    )
    expect(classic[0].versions).not.toBe(classic[1].versions)
  })

  it('gives the PD2 Pattern a PD2-appropriate replacement without Mosaic', () => {
    const pattern = findRunewordById('pattern-pd2')!
    expect(pattern.useful.replacedBy).toBe('a good rare claw')
    expect(pattern.useful.replacedBy).not.toMatch(/Mosaic/i)
    expect(pattern.useful.until).not.toMatch(/Mosaic/i)
    expect(pattern.useful.until).toContain('better claw')
    expect(findRunewordById('pattern')!.useful.replacedBy).toMatch(/Mosaic/)

    for (const word of pd2Runewords) {
      expect(word.useful.until, `${word.name} PD2 until guidance`).not.toMatch(/Mosaic/i)
      if (word.useful.replacedBy !== undefined) {
        expect(word.useful.replacedBy, `${word.name} PD2 replacement guidance`).not.toMatch(
          /Mosaic/i,
        )
      }
    }
  })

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

  it('records PD2 notes on the rebalanced classics and the PD2-shared D2R entries only', () => {
    const expectedClassicNotes = [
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
    for (const id of expectedClassicNotes) {
      const note = findRunewordById(id)?.pd2Note
      expect(typeof note, `${id} pd2Note type`).toBe('string')
      expect(note!.trim(), `${id} pd2Note`).not.toBe('')
    }
    for (const id of PD2_SHARED) {
      const word = findRunewordById(id)!
      expect(word.pd2Note?.trim(), `${id} shared pd2Note`).not.toBe('')
    }
    expect(findRunewordById('steel')?.pd2Note).toBeUndefined()
    expect(findRunewordById('ancients-pledge')?.pd2Note).toBeUndefined()
    expect(findRunewordById('pattern')?.pd2Note).toBeUndefined()
    expect(findRunewordById('pattern-pd2')?.pd2Note).toBeUndefined()

    for (const word of runewords) {
      if (word.pd2Note) {
        expect(word.versions, `${word.name} with pd2Note includes pd2`).toContain('pd2')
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
