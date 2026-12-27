import { describe, expect, it } from 'vitest'
import { runes } from './runes'
import {
  RUNEWORD_STAGES,
  earlyRunewords,
  endgameRunewords,
  findRunewordById,
  midRunewords,
  runewords,
} from './runewords'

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
})
