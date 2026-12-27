import { describe, expect, it } from 'vitest'
import { findRunewordById, runewordStatsFor, runewords } from './runewords'

const EXPECTED_ITEM_LABELS: Record<string, string[]> = {
  spirit: ['Sword', 'Shield'],
  fortitude: ['Body armor', 'Weapon'],
  hustle: ['Weapon', 'Body armor'],
  neophyte: ['Staves', 'Other bases'],
  loyalty: ['Spears', 'Bows and crossbows'],
}

describe('runeword per-item stats data', () => {
  it('stores statsByItem with the expected item labels for Spirit, Fortitude, Hustle, Neophyte and Loyalty', () => {
    for (const [id, labels] of Object.entries(EXPECTED_ITEM_LABELS)) {
      const word = findRunewordById(id)!
      expect(Array.isArray(word.statsByItem), `${id} statsByItem array`).toBe(true)
      expect(word.statsByItem!.map((entry) => entry.item), `${id} item labels`).toEqual(labels)
      for (const entry of word.statsByItem!) {
        expect(entry.stats.length, `${id} ${entry.item} stats`).toBeGreaterThan(0)
        for (const stat of entry.stats) {
          expect(stat.trim(), `${id} ${entry.item} stat`).not.toBe('')
        }
      }
    }
  })

  it('uses statsByItem tables with empty flat stats for Neophyte and Loyalty', () => {
    for (const id of ['neophyte', 'loyalty']) {
      const word = findRunewordById(id)!
      expect(word.stats, `${id} flat stats`).toEqual([])
      expect(Array.isArray(word.statsByItem), `${id} statsByItem array`).toBe(true)
      expect(word.statsByItem!.length, `${id} item tables`).toBeGreaterThan(1)
      const view = runewordStatsFor(word, 'pd2')
      expect(view.byItem, `${id} byItem view`).toEqual(word.statsByItem)
      expect(view.stats, `${id} view flat stats`).toEqual([])
    }
  })

  it('leaves flat words without a statsByItem table', () => {
    for (const word of runewords) {
      if (word.id in EXPECTED_ITEM_LABELS) continue
      expect(word.statsByItem, `${word.name} has no statsByItem`).toBeUndefined()
    }
    for (const id of [
      'steel',
      'ancients-pledge',
      'insight',
      'call-to-arms',
      'oath',
      'heart-of-the-oak',
      'plague',
    ]) {
      const word = findRunewordById(id)!
      expect(word.stats.length, `${id} flat stats`).toBeGreaterThan(0)
      expect(runewordStatsFor(word, 'lod').byItem, `${id} no byItem view`).toBeUndefined()
    }
  })

  it('removes the old prefixed combined prose from all stats arrays', () => {
    for (const word of runewords) {
      for (const stat of word.stats) {
        expect(stat, `${word.name}: ${stat}`).not.toMatch(
          /^(?:Sword|Shield|Body armor|Weapon|Armor):\s/,
        )
        expect(stat, `${word.name}: ${stat}`).not.toMatch(/same skills/i)
      }
    }
    for (const id of ['spirit', 'fortitude', 'hustle']) {
      const word = findRunewordById(id)!
      expect(word.stats.join('\n'), `${id} no old combined stats`).not.toMatch(
        /Sword:|Shield:|Body armor:|Weapon:|Armor:|same skills/i,
      )
    }
    const spirit = findRunewordById('spirit')!
    expect(spirit.statsByItem!.find((entry) => entry.item === 'Sword')!.stats).toContain(
      '+2 to All Skills',
    )
    expect(spirit.statsByItem!.find((entry) => entry.item === 'Shield')!.stats).toContain(
      'Attacker Takes Damage of 14',
    )
  })

  it('stores pd2StatsByItem only for Spirit and Fortitude and keeps PD2 Hustle flat', () => {
    for (const id of ['spirit', 'fortitude']) {
      const word = findRunewordById(id)!
      expect(Array.isArray(word.pd2StatsByItem), `${id} pd2StatsByItem array`).toBe(true)
      expect(word.pd2StatsByItem!.map((entry) => entry.item), `${id} pd2 items`).toEqual(
        EXPECTED_ITEM_LABELS[id],
      )
      expect(word.pd2Stats, `${id} no flat pd2Stats`).toBeUndefined()
      expect(runewordStatsFor(word, 'pd2').byItem, `${id} PD2 table view`).toEqual(
        word.pd2StatsByItem,
      )
      expect(runewordStatsFor(word, 'lod').byItem, `${id} classic table view`).toEqual(
        word.statsByItem,
      )
    }
    for (const word of runewords) {
      if (word.id === 'spirit' || word.id === 'fortitude') continue
      expect(word.pd2StatsByItem, `${word.name} has no pd2StatsByItem`).toBeUndefined()
    }

    const hustle = findRunewordById('hustle')!
    expect(Array.isArray(hustle.pd2Stats), 'hustle pd2Stats array').toBe(true)
    expect(hustle.pd2Stats!.length, 'hustle pd2Stats length').toBeGreaterThan(0)
    expect(hustle.pd2StatsByItem, 'hustle no pd2StatsByItem').toBeUndefined()
    expect(hustle.pd2Stats!.join('\n'), 'hustle flat armor-only list').not.toMatch(
      /Fanaticism|Enhanced Damage|^(?:Weapon|Armor):/m,
    )
    const pd2View = runewordStatsFor(hustle, 'pd2')
    expect(pd2View.byItem, 'hustle PD2 flat view').toBeUndefined()
    expect(pd2View.stats, 'hustle PD2 stats view').toEqual(hustle.pd2Stats)
  })
})
