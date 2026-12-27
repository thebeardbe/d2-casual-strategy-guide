import { describe, expect, it } from 'vitest'
import { runes } from './runes'
import {
  CLASS_LABELS,
  CLASS_SHORT_LABELS,
  MERCENARY_LABELS,
  MERCENARY_SHORT_LABELS,
} from './classes'
import {
  RUNEWORD_STAGES,
  d2rRunewords,
  earlyRunewords,
  endgameRunewords,
  findRunewordById,
  midRunewords,
  pd2Runewords,
  rotwRunewords,
  runewords,
  runewordsForVersion,
} from './runewords'
import { VERSION_IDS } from '../../lib/version'
import { D2R_ADDED_SOURCE } from './sources'
import * as baseFindModule from './baseFind'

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

function canonicalName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim()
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

  it('gives every runeword base examples, an optional note, a version shortlist list, why and stats', () => {
    for (const word of runewords) {
      expect(word.base.trim(), `${word.name} base`).not.toBe('')
      expect(Array.isArray(word.baseExamples), `${word.name} baseExamples array`).toBe(true)
      expect(word.baseExamples.length, `${word.name} baseExamples`).toBeGreaterThan(0)
      for (const example of word.baseExamples) {
        expect(example.trim(), `${word.name} base example`).not.toBe('')
      }
      if (word.baseNote !== undefined) {
        expect(word.baseNote.trim(), `${word.name} baseNote`).not.toBe('')
      }
      expect(Array.isArray(word.shortlist), `${word.name} shortlist array`).toBe(true)
      for (const version of word.shortlist) {
        expect(VERSION_IDS, `${word.name} shortlist version ${version}`).toContain(version)
      }
      expect(word.why.trim(), `${word.name} why`).not.toBe('')
      expect(word.sockets, `${word.name} sockets`).toBeGreaterThanOrEqual(2)
      expect(Number.isInteger(word.level), `${word.name} level is an integer`).toBe(true)
      expect(word.level, `${word.name} level`).toBeGreaterThan(0)
      const statsCount =
        word.stats.length + (word.statsByItem?.reduce((total, entry) => total + entry.stats.length, 0) ?? 0)
      expect(statsCount, `${word.name} stats`).toBeGreaterThan(0)
    }
  })

  it('attaches BASE_NOTES to runewords and exposes no BASE_FIND map', () => {
    expect('BASE_FIND' in baseFindModule).toBe(false)
    expect(Object.keys(baseFindModule)).toEqual(['BASE_NOTES'])
    const notes = baseFindModule.BASE_NOTES
    for (const [id, note] of Object.entries(notes)) {
      const word = findRunewordById(id)
      expect(word, `${id} runeword exists`).toBeDefined()
      expect(word!.baseNote, `${id} baseNote`).toBe(note)
      expect(note.trim(), `${id} BASE_NOTES value`).not.toBe('')
    }
    expect(
      runewords.filter((word) => word.baseNote !== undefined),
      'every baseNote comes from BASE_NOTES',
    ).toHaveLength(Object.keys(notes).length)
    expect(findRunewordById('spirit')!.baseNote).toBe('The shield version needs 156 Strength.')
  })

  it('shortlists exactly the specified runewords for each version', () => {
    const allFour = [
      'stealth',
      'steel',
      'leaf',
      'ancients-pledge',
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
      'enigma',
    ]
    const d2rShared = [
      'pattern',
      'unbending-will',
      'wisdom',
      'flickering-flame',
      'hustle',
      'mosaic',
      'metamorphosis',
    ]
    const rotwOnly = ['authority', 'coven', 'void']
    const pd2Only = [
      'pattern-pd2',
      'deception',
      'finesse',
      'neophyte',
      'purity',
      'epiphany',
    ]
    const expected: Record<(typeof VERSION_IDS)[number], string[]> = {
      lod: allFour,
      d2r: [...allFour, ...d2rShared],
      'd2r-rotw': [...allFour, ...d2rShared, ...rotwOnly],
      pd2: [...allFour, ...pd2Only],
    }

    for (const version of VERSION_IDS) {
      const shortlisted = runewordsForVersion(version)
        .filter((word) => word.shortlist.includes(version))
        .map((word) => word.id)
      expect(shortlisted.sort(), `${version} shortlist membership`).toEqual(
        [...expected[version]].sort(),
      )
    }

    for (const word of runewords) {
      const versions = VERSION_IDS.filter((version) => expected[version].includes(word.id))
      expect([...word.shortlist].sort(), `${word.name} shortlist versions`).toEqual(
        [...versions].sort(),
      )
    }
  })

  it('keeps each version total and the shortlist count for the two views', () => {
    const totals = { lod: 24, d2r: 39, 'd2r-rotw': 44, pd2: 45 } as const
    const shortlistCounts = { lod: 20, d2r: 27, 'd2r-rotw': 30, pd2: 26 } as const
    for (const version of VERSION_IDS) {
      const words = runewordsForVersion(version)
      expect(words, `${version} total`).toHaveLength(totals[version])
      expect(
        words.filter((word) => word.shortlist.includes(version)),
        `${version} shortlist`,
      ).toHaveLength(shortlistCounts[version])
    }
  })

  it('defines short abbreviations for all eight classes and short tags for all four mercenaries', () => {
    expect(CLASS_SHORT_LABELS).toEqual({
      amazon: 'Ama',
      assassin: 'Sin',
      barbarian: 'Barb',
      druid: 'Dru',
      necromancer: 'Necro',
      paladin: 'Pala',
      sorceress: 'Sorc',
      warlock: 'Lock',
    })
    expect(Object.keys(CLASS_SHORT_LABELS)).toEqual(Object.keys(CLASS_LABELS))
    expect(MERCENARY_SHORT_LABELS).toEqual({
      act1: 'Merc I',
      act2: 'Merc II',
      act3: 'Merc III',
      act5: 'Merc V',
    })
    expect(Object.keys(MERCENARY_SHORT_LABELS)).toEqual(Object.keys(MERCENARY_LABELS))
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
})
