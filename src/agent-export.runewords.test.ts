import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from './data/runes/classes'
import { itemKindsFor } from './data/runes/baseKinds'
import {
  findRunewordById,
  runewordStatsFor,
  runewordsForVersion,
} from './data/runes/runewords'
import { VERSION_IDS, type VersionId } from './lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'
const EXPECTED_COUNTS: Record<VersionId, { total: number; shortlist: number }> = {
  lod: { total: 24, shortlist: 20 },
  d2r: { total: 39, shortlist: 27 },
  'd2r-rotw': { total: 44, shortlist: 30 },
  pd2: { total: 45, shortlist: 26 },
}
const ROTW_ONLY_IDS = ['authority', 'coven', 'vigilance', 'ritual', 'void']

const files = exportData()

interface ExportedItemLink {
  difficulty: 'normal' | 'nightmare' | 'hell'
  min: number
  max: number
  url: string
}

interface ExportedItemGuide {
  name: string
  larzuk?: string
  find?: string
  findAreas?: ExportedItemLink[]
  buy: string
}

interface ExportedRuneword {
  id: string
  name: string
  level: number
  runes: string[]
  sockets: number
  base: string
  baseNote?: string
  shortlist: boolean
  classes: string[]
  classLabels: string[]
  mercenaries: string[]
  mercenaryLabels: string[]
  useful: {
    untilLevel: number
    untilLabel: string
    until: string
    replacedBy?: string
  }
  stats: string[]
  statsByItem: { item: string; stats: string[] }[]
  why: string
  itemKinds: string[]
  bases: ExportedItemGuide[]
  vendor?: { npc: string; where: string; difficulty: string; what: string }
  cubeRecipes: { recipe: string; notes: string[] }[]
  sources: { label: string; url: string }[]
  url: string
}

function parseFile<T>(path: string): T {
  const raw = files[path]
  if (raw === undefined) throw new Error(`Missing exported file: ${path}`)
  return JSON.parse(raw) as T
}

describe.each(VERSION_IDS)('agent export runewords for %s', (version) => {
  const words = parseFile<ExportedRuneword[]>(`data/${version}/runewords.json`)
  const sourceWords = runewordsForVersion(version)

  it('has the expected version total and shortlist count', () => {
    expect(words, `${version} total`).toHaveLength(EXPECTED_COUNTS[version].total)
    expect(
      words.filter((word) => word.shortlist),
      `${version} shortlist`,
    ).toHaveLength(EXPECTED_COUNTS[version].shortlist)
    expect(words.every((word) => typeof word.shortlist === 'boolean')).toBe(true)
  })

  it('contains exactly the version-filtered runewords in stable sorted order', () => {
    expect(words.map((word) => word.id).sort()).toEqual(
      sourceWords.map((word) => word.id).sort(),
    )
    const expectedOrder = [...sourceWords]
      .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
      .map((word) => word.id)
    expect(words.map((word) => word.id)).toEqual(expectedOrder)
    expect(new Set(words.map((word) => word.id)).size).toBe(words.length)
  })

  it('preserves classes, labels, metadata and version-gated shortlist flags', () => {
    for (const word of words) {
      const source = findRunewordById(word.id)
      expect(source, `${version} ${word.id} source`).toBeDefined()
      if (!source) continue

      expect(word.name).toBe(source.name)
      expect(word.level).toBe(source.level)
      expect(word.runes).toEqual([...source.runes])
      expect(word.sockets).toBe(source.sockets)
      expect(word.base).toBe(source.base)
      if (source.baseNote) {
        expect(word.baseNote).toBe(source.baseNote)
      } else {
        expect(word.baseNote).toBeUndefined()
      }
      expect(word.shortlist).toBe(source.shortlist.includes(version))
      expect(word.classes).toEqual(classesForRuneword(source, version))
      expect(word.classLabels).toEqual(
        classesForRuneword(source, version).map((classId) => CLASS_LABELS[classId]),
      )
      expect(word.mercenaries).toEqual([...source.mercenaries])
      expect(word.mercenaryLabels).toEqual(
        source.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
      )
      expect(word.useful).toEqual(source.useful)
      expect(word).not.toHaveProperty('usefulWindow')
      expect(word).not.toHaveProperty('usefulWindows')
      expect(word.itemKinds).toEqual(source.itemKinds ?? itemKindsFor(source.id, source.base))
      if (source.vendor) {
        expect(word.vendor).toEqual({ ...source.vendor })
      } else {
        expect(word.vendor).toBeUndefined()
      }
    }
  })

  it('resolves stats and keeps bases, cube recipes, sources and urls populated', () => {
    for (const word of words) {
      const source = findRunewordById(word.id)
      if (!source) throw new Error(`Missing source runeword ${word.id}`)
      const statsView = runewordStatsFor(source, version)
      expect(word.stats, `${version} ${word.id} stats`).toEqual([...statsView.stats])
      expect(word.statsByItem, `${version} ${word.id} statsByItem`).toEqual(
        statsView.byItem
          ? statsView.byItem.map((entry) => ({ item: entry.item, stats: [...entry.stats] }))
          : [],
      )
      expect(
        word.stats.length +
          word.statsByItem.reduce((total, entry) => total + entry.stats.length, 0),
        `${version} ${word.id} has resolved stats`,
      ).toBeGreaterThan(0)
      expect(word.why).toBe(source.why)

      expect(word.bases.length, `${version} ${word.id} bases`).toBeGreaterThan(0)
      for (const guide of word.bases) {
        expect(guide.name.trim()).not.toBe('')
        expect(guide.buy.trim()).not.toBe('')
        for (const link of guide.findAreas ?? []) {
          expect(link.url).toBe(
            `${SITE_URL}/#/${version}/areas/${link.difficulty}/${link.min}-${link.max}`,
          )
        }
      }

      expect(word.cubeRecipes.length, `${version} ${word.id} cube recipes`).toBeGreaterThan(0)
      for (const line of word.cubeRecipes) {
        expect(line.recipe.trim()).not.toBe('')
        expect(line.notes.length).toBeGreaterThan(0)
      }

      expect(word.sources.length, `${version} ${word.id} sources`).toBeGreaterThan(0)
      for (const sourceEntry of word.sources) {
        expect(sourceEntry.label.trim()).not.toBe('')
        expect(sourceEntry.url).toMatch(/^https?:\/\//)
      }
      expect(word.url).toBe(`${SITE_URL}/#/${version}/runewords/${word.id}`)
    }
  })
})

describe('agent export Warlock gating', () => {
  it.each(['lod', 'd2r', 'pd2'] as const)(
    '%s excludes Warlock-only words and the Warlock class',
    (version) => {
      const words = parseFile<ExportedRuneword[]>(`data/${version}/runewords.json`)
      const ids = words.map((word) => word.id)
      for (const id of ROTW_ONLY_IDS) {
        expect(ids, `${version} excludes ${id}`).not.toContain(id)
      }
      for (const word of words) {
        expect(word.classes, `${version} ${word.id} classes`).not.toContain('warlock')
        expect(word.classLabels, `${version} ${word.id} labels`).not.toContain('Warlock')
      }
    },
  )

  it('d2r-rotw includes the Warlock-only words and matches source class gating', () => {
    const words = parseFile<ExportedRuneword[]>('data/d2r-rotw/runewords.json')
    const ids = words.map((word) => word.id)
    for (const id of ROTW_ONLY_IDS) {
      expect(ids, `d2r-rotw includes ${id}`).toContain(id)
    }
    for (const word of words) {
      const source = findRunewordById(word.id)
      if (!source) throw new Error(`Missing source runeword ${word.id}`)
      expect(word.classes).toEqual(classesForRuneword(source, 'd2r-rotw'))
      expect(word.classes.includes('warlock')).toBe(source.classes.includes('warlock'))
      expect(word.classLabels.includes('Warlock')).toBe(source.classes.includes('warlock'))
    }
  })
})

describe('agent export PD2 stats', () => {
  const pd2Words = parseFile<ExportedRuneword[]>('data/pd2/runewords.json')

  it('resolves PD2-specific stats instead of classic stats', () => {
    const overridden = pd2Words.filter((word) => {
      const source = findRunewordById(word.id)
      return Boolean(source?.pd2Stats || source?.pd2StatsByItem)
    })
    expect(overridden.length).toBeGreaterThan(0)

    for (const word of overridden) {
      const source = findRunewordById(word.id)
      if (!source) throw new Error(`Missing source runeword ${word.id}`)
      const normalize = (view: ReturnType<typeof runewordStatsFor>) => ({
        stats: [...view.stats],
        statsByItem: view.byItem
          ? view.byItem.map((entry) => ({ item: entry.item, stats: [...entry.stats] }))
          : [],
      })
      const exportedView = { stats: word.stats, statsByItem: word.statsByItem }
      expect(exportedView, `${word.id} uses PD2 stats`).toEqual(
        normalize(runewordStatsFor(source, 'pd2')),
      )
      expect(exportedView, `${word.id} does not use classic stats`).not.toEqual(
        normalize(runewordStatsFor(source, 'lod')),
      )
    }
  })

  it('keeps by-item PD2 tables for Spirit and Fortitude and flat PD2 stats for Hustle', () => {
    const spirit = pd2Words.find((word) => word.id === 'spirit')
    const fortitude = pd2Words.find((word) => word.id === 'fortitude')
    const hustle = pd2Words.find((word) => word.id === 'hustle')
    expect(spirit?.statsByItem.length).toBeGreaterThan(1)
    expect(spirit?.statsByItem.every((entry) => entry.stats.length > 0)).toBe(true)
    expect(fortitude?.statsByItem.length).toBeGreaterThan(1)
    expect(hustle?.stats.length).toBeGreaterThan(0)
    expect(hustle?.stats.join('\n')).not.toMatch(/Fanaticism|Enhanced Damage/)
  })
})
