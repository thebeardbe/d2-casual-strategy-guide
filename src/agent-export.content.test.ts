import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import { BASE_NOTES } from './data/runes/baseFind'
import { ITEM_GUIDES } from './data/runes/itemGuides'
import { formatUpgradeRecipe, runes } from './data/runes/runes'
import { runewordsForVersion } from './data/runes/runewords'
import { cubeGuidesFor } from './data/runes/socketGuide'
import { LAST_UPDATED } from './data/siteMeta'
import { VERSION_IDS, VERSION_LABELS, type VersionId } from './lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'

const files = exportData()

interface ExportedRecipes {
  version: VersionId
  versionLabel: string
  lastUpdated: string
  runeUpgrades: {
    runeId: string
    runeName: string
    order: number
    count: number
    gem?: string
    to: string
    toName: string
    recipe: string
    wastefulUpgrade?: string
  }[]
  wastefulUpgrades: string[]
  cubeRecipes: {
    runewordId: string
    runewordName: string
    runewordUrl: string
    itemKind: string
    recipe: string
    notes: string[]
  }[]
}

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

interface ExportedRunewordLite {
  id: string
  name: string
  base: string
  baseNote?: string
  sockets: number
  itemKinds: string[]
  url: string
}

interface ExportedBases {
  version: VersionId
  versionLabel: string
  lastUpdated: string
  itemGuides: Record<string, ExportedItemGuide>
  baseKinds: Record<string, string[]>
  baseFind: Record<string, string>
  socketGuide: {
    sources: { label: string; url: string }[]
    runewords: {
      id: string
      name: string
      url: string
      base: string
      baseNote?: string
      sockets: number
      itemKinds: string[]
      bases: ExportedItemGuide[]
      cubeRecipes: { recipe: string; notes: string[] }[]
    }[]
  }
}

interface ExportedAreasUrls {
  areas: { id: string; act: number; url: string }[]
}

function parseFile<T>(path: string): T {
  const raw = files[path]
  if (raw === undefined) throw new Error(`Missing exported file: ${path}`)
  return JSON.parse(raw) as T
}

function collectPageUrls(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(collectPageUrls)
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
      if (key === 'sources' || key === 'exampleUrl') return []
      if ((key === 'url' || key === 'runewordUrl') && typeof child === 'string') {
        return [child]
      }
      return collectPageUrls(child)
    })
  }
  return []
}

describe.each(VERSION_IDS)('agent export recipes for %s', (version) => {
  const data = parseFile<ExportedRecipes>(`data/${version}/recipes.json`)

  it('has 32 rune upgrade recipes matching the source rune ladder', () => {
    expect(data.version).toBe(version)
    expect(data.versionLabel).toBe(VERSION_LABELS[version])
    expect(data.lastUpdated).toBe(LAST_UPDATED)
    expect(data.runeUpgrades).toHaveLength(32)

    const upgraded = runes.filter((rune) => rune.upgrade)
    expect(data.runeUpgrades).toHaveLength(upgraded.length)
    for (const rune of upgraded) {
      const entry = data.runeUpgrades.find((candidate) => candidate.runeId === rune.id)
      expect(entry, `${version} ${rune.id} upgrade recipe`).toBeDefined()
      if (!entry) continue
      const upgrade = rune.upgrade
      if (!upgrade) throw new Error(`Expected upgrade for ${rune.id}`)
      const target = runes.find((candidate) => candidate.id === upgrade.to)
      expect(entry.runeName).toBe(rune.name)
      expect(entry.order).toBe(rune.order)
      expect(entry.count).toBe(upgrade.count)
      expect(entry.to).toBe(upgrade.to)
      expect(entry.toName).toBe(target?.name ?? upgrade.to)
      if (upgrade.gem) {
        expect(entry.gem).toBe(upgrade.gem)
      } else {
        expect(entry.gem).toBeUndefined()
      }
      expect(entry.recipe).toBe(
        target
          ? formatUpgradeRecipe(target)
          : `${upgrade.count} × ${rune.name}${upgrade.gem ? ` + ${upgrade.gem}` : ''}`,
      )
      if (rune.wastefulUpgrade) {
        expect(entry.wastefulUpgrade).toBe(rune.wastefulUpgrade)
      } else {
        expect(entry.wastefulUpgrade).toBeUndefined()
      }
    }

    expect(data.wastefulUpgrades).toEqual(
      runes.flatMap((rune) => (rune.wastefulUpgrade ? [rune.wastefulUpgrade] : [])),
    )
  })

  it('includes version-filtered cube recipes with valid runeword links', () => {
    const versionWords = runewordsForVersion(version)
    const expectedIds = new Set(versionWords.map((word) => word.id))
    const expectedCount = versionWords.reduce(
      (total, word) => total + cubeGuidesFor(word).length,
      0,
    )
    expect(data.cubeRecipes).toHaveLength(expectedCount)
    expect(data.cubeRecipes.length).toBeGreaterThan(0)

    for (const entry of data.cubeRecipes) {
      expect(expectedIds.has(entry.runewordId), `${version} ${entry.runewordId} present`).toBe(
        true,
      )
      expect(entry.runewordName.trim()).not.toBe('')
      expect(entry.runewordUrl).toBe(
        `${SITE_URL}/#/${version}/runewords/${entry.runewordId}`,
      )
      expect(entry.itemKind).toMatch(/^(weapon|armor|helm|shield)$/)
      expect(entry.recipe.trim()).not.toBe('')
      expect(entry.notes.length).toBeGreaterThan(0)
      for (const note of entry.notes) {
        expect(note.trim()).not.toBe('')
      }
    }
  })
})

describe.each(VERSION_IDS)('agent export bases for %s', (version) => {
  const data = parseFile<ExportedBases>(`data/${version}/bases.json`)
  const words = parseFile<ExportedRunewordLite[]>(`data/${version}/runewords.json`)

  it('exports item guides, base kinds, base notes and non-empty socket guide data', () => {
    expect(data.version).toBe(version)
    expect(data.versionLabel).toBe(VERSION_LABELS[version])
    expect(data.lastUpdated).toBe(LAST_UPDATED)
    expect(Object.keys(data.itemGuides).sort()).toEqual(Object.keys(ITEM_GUIDES).sort())
    expect(Object.keys(data.itemGuides).length).toBeGreaterThan(0)

    const wordIds = words.map((word) => word.id).sort()
    expect(Object.keys(data.baseKinds).sort()).toEqual(wordIds)
    for (const word of words) {
      expect(data.baseKinds[word.id]).toEqual(word.itemKinds)
      expect(data.baseKinds[word.id].length).toBeGreaterThan(0)
    }

    for (const guide of Object.values(data.itemGuides)) {
      expect(guide.name.trim()).not.toBe('')
      expect(guide.buy.trim()).not.toBe('')
      for (const link of guide.findAreas ?? []) {
        expect(link.min).toBeLessThanOrEqual(link.max)
        expect(link.url).toBe(
          `${SITE_URL}/#/${version}/areas/${link.difficulty}/${link.min}-${link.max}`,
        )
      }
    }

    const expectedBaseFind = Object.fromEntries(
      Object.entries(BASE_NOTES)
        .filter(([id]) => wordIds.includes(id))
        .sort(([left], [right]) => left.localeCompare(right)),
    )
    expect(data.baseFind).toEqual(expectedBaseFind)
    expect(Object.keys(data.baseFind).length).toBeGreaterThan(0)
  })

  it('publishes a socket guide that mirrors the version runewords and urls', () => {
    expect(data.socketGuide.sources.length).toBeGreaterThan(0)
    for (const source of data.socketGuide.sources) {
      expect(source.label.trim()).not.toBe('')
      expect(source.url).toMatch(/^https?:\/\//)
    }
    expect(data.socketGuide.runewords.map((entry) => entry.id)).toEqual(
      words.map((word) => word.id),
    )

    for (const entry of data.socketGuide.runewords) {
      const word = words.find((candidate) => candidate.id === entry.id)
      if (!word) throw new Error(`Missing runeword ${entry.id}`)
      expect(entry.name).toBe(word.name)
      expect(entry.url).toBe(`${SITE_URL}/#/${version}/runewords/${entry.id}`)
      expect(entry.base).toBe(word.base)
      if (word.baseNote) {
        expect(entry.baseNote).toBe(word.baseNote)
      } else {
        expect(entry.baseNote).toBeUndefined()
      }
      expect(entry.sockets).toBe(word.sockets)
      expect(entry.itemKinds).toEqual(word.itemKinds)
      expect(entry.bases.length).toBeGreaterThan(0)
      for (const guide of entry.bases) {
        expect(guide.name.trim()).not.toBe('')
        expect(guide.buy.trim()).not.toBe('')
        for (const link of guide.findAreas ?? []) {
          expect(link.url).toBe(
            `${SITE_URL}/#/${version}/areas/${link.difficulty}/${link.min}-${link.max}`,
          )
        }
      }
      expect(entry.cubeRecipes.length).toBeGreaterThan(0)
      for (const line of entry.cubeRecipes) {
        expect(line.recipe.trim()).not.toBe('')
        expect(line.notes.length).toBeGreaterThan(0)
      }
    }
  })
})

describe('agent export page urls', () => {
  it.each(VERSION_IDS)(
    '%s urls are absolute site hash routes to emitted entities',
    (version) => {
      const words = parseFile<ExportedRunewordLite[]>(`data/${version}/runewords.json`)
      const runesData = parseFile<{ id: string; url: string }[]>(
        `data/${version}/runes.json`,
      )
      const areasData = parseFile<ExportedAreasUrls>(`data/${version}/areas.json`)
      const recipes = parseFile<ExportedRecipes>(`data/${version}/recipes.json`)
      const bases = parseFile<ExportedBases>(`data/${version}/bases.json`)

      const allUrls = collectPageUrls({ words, runesData, areasData, recipes, bases })
      const wordIds = new Set(words.map((word) => word.id))
      const runeIds = new Set(runesData.map((rune) => rune.id))
      const areaById = new Map(areasData.areas.map((area) => [area.id, area]))
      const prefix = `${SITE_URL}/#/${version}/`

      expect(allUrls.length).toBeGreaterThan(0)
      for (const url of allUrls) {
        expect(url.startsWith(prefix), `${version} url ${url}`).toBe(true)
        const route = url.slice(prefix.length)
        if (route.startsWith('runewords/')) {
          const id = route.slice('runewords/'.length)
          expect(id).toMatch(/^[a-z0-9-]+$/)
          expect(wordIds.has(id), `${version} runeword ${id}`).toBe(true)
        } else if (route.startsWith('runes/')) {
          const id = route.slice('runes/'.length)
          expect(id).toMatch(/^[a-z0-9-]+$/)
          expect(runeIds.has(id), `${version} rune ${id}`).toBe(true)
        } else if (route.startsWith('act/')) {
          const match = /^act\/(\d+)\/([a-z0-9-]+)$/.exec(route)
          expect(match, `${version} act url ${url}`).not.toBeNull()
          if (!match) continue
          const area = areaById.get(match[2])
          expect(area, `${version} area ${match[2]}`).toBeDefined()
          expect(Number(match[1])).toBe(area?.act)
        } else if (route.startsWith('areas/')) {
          const match = /^areas\/(normal|nightmare|hell)\/(\d+)-(\d+)$/.exec(route)
          expect(match, `${version} area filter ${url}`).not.toBeNull()
          if (!match) continue
          const min = Number(match[2])
          const max = Number(match[3])
          expect(min).toBeGreaterThanOrEqual(1)
          expect(min).toBeLessThanOrEqual(max)
          expect(max).toBeLessThanOrEqual(99)
        } else {
          throw new Error(`Unexpected route for ${version}: ${url}`)
        }
      }
    },
  )
})
