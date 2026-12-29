import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import { formatUpgradeRecipe, runes as sourceRunes } from './data/runes/runes'
import { runewordsUsingRune } from './data/runes/runewords'
import { CHECKED_VERSIONS, LAST_UPDATED } from './data/siteMeta'
import {
  VERSION_IDS,
  VERSION_LABELS,
  VERSION_NAMES,
  VERSIONS,
  type VersionId,
} from './lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'
const DATA_FILES = ['runewords', 'runes', 'areas', 'recipes', 'bases', 'builds'] as const
const EXPECTED_CHECKED = CHECKED_VERSIONS.map(({ label, patch }) => ({ label, patch }))

const files = exportData()

interface IndexFile {
  schemaVersion: number
  siteName: string
  siteUrl: string
  lastUpdated: string
  checkedVersions: { label: string; patch: string }[]
  versions: { id: VersionId; label: string; name: string }[]
  versionIds: VersionId[]
  versionLabels: Record<VersionId, string>
  versionNames: Record<VersionId, string>
  files: Record<VersionId, string[]>
}

interface ExportedRune {
  id: string
  order: number
  name: string
  levelRequirement: number | null
  bracket: string
  weapon: string[]
  armor: string[]
  upgrade: { count: number; to: string; gem?: string } | null
  makeRecipe: string | null
  foundFrom: string
  bestFarm: string
  wastefulUpgrade?: string
  usedIn: { id: string; name: string; url: string }[]
  sources: { label: string; url: string }[]
  url: string
}

interface ExportedAreas {
  areas: {
    id: string
    hasWaypoint: boolean
    waypoint: { where: string; random: boolean } | null
  }[]
}

function readText(path: string): string {
  const raw = files[path]
  if (raw === undefined) {
    throw new Error(`Missing exported file: ${path}`)
  }
  return raw
}

function parseFile<T>(path: string): T {
  return JSON.parse(readText(path)) as T
}

function collectNullPaths(value: unknown, path: (string | number)[] = []): string[] {
  if (value === null) return [path.join('.')]
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectNullPaths(entry, [...path, index]))
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      collectNullPaths(child, [...path, key]),
    )
  }
  return []
}

const index = parseFile<IndexFile>('data/index.json')

describe('agent export index', () => {
  it('includes schemaVersion, site URL and metadata matching siteMeta', () => {
    expect(index.schemaVersion).toBe(1)
    expect(index.siteName.trim()).not.toBe('')
    expect(index.siteUrl).toBe(SITE_URL)
    expect(index.lastUpdated).toBe(LAST_UPDATED)
    expect(index.checkedVersions).toEqual(EXPECTED_CHECKED)
  })

  it('lists all four versions with labels and the complete file manifest', () => {
    expect(index.versions).toEqual(VERSIONS.map(({ id, label, name }) => ({ id, label, name })))
    expect(index.versionIds).toEqual(VERSION_IDS)
    expect(index.versionLabels).toEqual(VERSION_LABELS)
    expect(index.versionNames).toEqual(VERSION_NAMES)
    expect(Object.keys(index.files).sort()).toEqual([...VERSION_IDS].sort())

    const manifestFiles: string[] = []
    for (const version of VERSION_IDS) {
      const expected = DATA_FILES.map((name) => `data/${version}/${name}.json`)
      expect(index.files[version]).toEqual(expected)
      manifestFiles.push(...expected)
    }

    expect(Object.keys(files).sort()).toEqual(['data/index.json', ...manifestFiles].sort())
  })

  it('emits builds.json for every version and lists it in the manifest', () => {
    for (const version of VERSION_IDS) {
      const path = `data/${version}/builds.json`
      expect(index.files[version]).toContain(path)
      expect(files[path], `${path} emitted`).toBeTypeOf('string')
      const parsed = parseFile<{ version: VersionId; builds: unknown[] }>(path)
      expect(parsed.version).toBe(version)
      expect(Array.isArray(parsed.builds)).toBe(true)
    }
  })
})

describe('agent export files', () => {
  it('are all valid JSON and newline terminated', () => {
    const paths = Object.keys(files)
    expect(paths).toHaveLength(25)
    for (const path of paths) {
      const raw = readText(path)
      expect(raw.endsWith('\n'), `${path} ends with a newline`).toBe(true)
      expect(() => JSON.parse(raw), `${path} parses as JSON`).not.toThrow()
    }
  })

  it('never leaks undefined, NaN or quoted sentinel strings', () => {
    for (const [path, raw] of Object.entries(files)) {
      expect(raw, `${path} undefined`).not.toMatch(/\bundefined\b/)
      expect(raw, `${path} NaN`).not.toMatch(/\bNaN\b/)
      expect(raw, `${path} quoted undefined`).not.toContain('"undefined"')
      expect(raw, `${path} quoted NaN`).not.toContain('"NaN"')
      expect(raw, `${path} quoted null`).not.toContain('"null"')
    }
  })

  it('only emits null for documented optional gaps and never in key arrays', () => {
    expect(collectNullPaths(parseFile<unknown>('data/index.json'))).toEqual([])

    for (const version of VERSION_IDS) {
      for (const file of ['runewords', 'recipes', 'bases'] as const) {
        expect(
          collectNullPaths(parseFile<unknown>(`data/${version}/${file}.json`)),
          `${version} ${file} must not contain null`,
        ).toEqual([])
      }

      const runesData = parseFile<ExportedRune[]>(`data/${version}/runes.json`)
      const runeNulls = collectNullPaths(runesData)
        .map((nullPath) => {
          const match = /^(\d+)\.(.+)$/.exec(nullPath)
          if (!match) throw new Error(`Unexpected rune null path: ${nullPath}`)
          return `${runesData[Number(match[1])].id}.${match[2]}`
        })
        .sort()
      expect(runeNulls, `${version} rune nulls`).toEqual([
        'el.makeRecipe',
        'hel.levelRequirement',
        'zod.upgrade',
      ])

      const areasData = parseFile<ExportedAreas>(`data/${version}/areas.json`)
      for (const nullPath of collectNullPaths(areasData)) {
        expect(nullPath, `${version} area null path`).toMatch(
          /^(?:acts\.\d+\.areas\.\d+|areas\.\d+)\.waypoint$/,
        )
      }
      for (const area of areasData.areas) {
        if (area.hasWaypoint) {
          expect(area.waypoint, `${version} ${area.id} has a waypoint object`).not.toBeNull()
        } else {
          expect(area.waypoint, `${version} ${area.id} has no waypoint`).toBeNull()
        }
      }
    }
  })

  it('is deterministic across repeated exportData calls', { timeout: 20000 }, () => {
    const first = exportData()
    const second = exportData()
    expect(second).toEqual(first)
    expect(Object.keys(second)).toEqual(Object.keys(first))
    for (const path of Object.keys(first)) {
      expect(second[path], `${path} stable string`).toBe(first[path])
    }
  })
})

describe.each(VERSION_IDS)('agent export runes for %s', (version) => {
  const runesData = parseFile<ExportedRune[]>(`data/${version}/runes.json`)
  const words = parseFile<{ id: string; name: string; url: string }[]>(
    `data/${version}/runewords.json`,
  )
  const sourceById = new Map(sourceRunes.map((rune) => [rune.id, rune]))

  it('exports all 33 runes in order with upgrades, metadata and page urls', () => {
    expect(runesData).toHaveLength(33)
    expect(runesData.map((rune) => rune.id)).toEqual(sourceRunes.map((rune) => rune.id))
    expect(runesData.map((rune) => rune.order)).toEqual(sourceRunes.map((rune) => rune.order))
    for (const rune of runesData) {
      const source = sourceById.get(rune.id)
      if (!source) throw new Error(`Missing source rune ${rune.id}`)
      expect(rune.name).toBe(source.name)
      expect(rune.order).toBe(source.order)
      expect(rune.levelRequirement).toBe(source.levelRequirement)
      expect(rune.bracket).toBe(source.bracket)
      expect(rune.weapon).toEqual([...source.weapon])
      expect(rune.armor).toEqual([...source.armor])
      expect(rune.upgrade).toEqual(
        source.upgrade
          ? {
              count: source.upgrade.count,
              to: source.upgrade.to,
              ...(source.upgrade.gem ? { gem: source.upgrade.gem } : {}),
            }
          : null,
      )
      expect(rune.makeRecipe).toBe(formatUpgradeRecipe(source) || null)
      expect(rune.foundFrom).toBe(source.find.startsAt)
      expect(rune.bestFarm).toBe(source.find.source)
      expect(rune.sources).toEqual(
        source.sources.map((entry) => ({ label: entry.label, url: entry.url })),
      )
      if (source.wastefulUpgrade) {
        expect(rune.wastefulUpgrade).toBe(source.wastefulUpgrade)
      } else {
        expect(rune.wastefulUpgrade).toBeUndefined()
      }
      expect(rune.url).toBe(`${SITE_URL}/#/${version}/runes/${rune.id}`)
    }
  })

  it('links usedIn only to runewords present in this version with matching urls', () => {
    const wordById = new Map(words.map((word) => [word.id, word]))
    for (const rune of runesData) {
      const source = sourceById.get(rune.id)
      if (!source) throw new Error(`Missing source rune ${rune.id}`)
      const expectedIds = runewordsUsingRune(source.name, version).map((word) => word.id)
      expect(rune.usedIn.map((entry) => entry.id), `${version} ${rune.name} usedIn`).toEqual(
        expectedIds,
      )
      for (const used of rune.usedIn) {
        const word = wordById.get(used.id)
        expect(word, `${version} ${rune.name} usedIn ${used.id} is present`).toBeDefined()
        if (!word) continue
        expect(used.name).toBe(word.name)
        expect(used.url).toBe(word.url)
        expect(used.url).toBe(`${SITE_URL}/#/${version}/runewords/${used.id}`)
      }
    }
  })
})
