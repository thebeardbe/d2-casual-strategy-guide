import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import type {
  BuildEndgamePage,
  BuildLevelPage,
  BuildSource,
} from './data/builds/types'
import { LAST_UPDATED } from './data/siteMeta'
import { routeToHash } from './lib/route'
import {
  VERSION_IDS,
  VERSION_LABELS,
  type VersionId,
} from './lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'
const EXPECTED_BUILD_COUNTS: Record<VersionId, number> = {
  lod: 0,
  d2r: 1,
  'd2r-rotw': 1,
  pd2: 0,
}

interface ExportedBuild {
  id: string
  name: string
  classId: string
  mode: string
  versions: VersionId[]
  summary: string
  playstyleTags: string[]
  lastLevel: number
  url: string
  sources: BuildSource[]
  levels: Array<BuildLevelPage & { url: string }>
  endgame: BuildEndgamePage & { url: string }
}

interface ExportedBuildsFile {
  version: VersionId
  versionLabel: string
  lastUpdated: string
  builds: ExportedBuild[]
}

const files = exportData()

function parseFile<T>(path: string): T {
  const raw = files[path]
  if (raw === undefined) throw new Error(`Missing exported file: ${path}`)
  return JSON.parse(raw) as T
}

function expectValidSources(sources: { label: string; url: string }[], context: string): void {
  expect(sources.length, `${context} sources`).toBeGreaterThan(0)
  for (const source of sources) {
    expect(source.label.trim(), `${context} source label`).not.toBe('')
    expect(source.url, `${context} source url`).toMatch(/^https?:\/\//)
    expect(() => new URL(source.url), `${context} source url parses`).not.toThrow()
  }
}

describe.each(VERSION_IDS)('agent export builds for %s', (version) => {
  const data = parseFile<ExportedBuildsFile>(`data/${version}/builds.json`)

  it('has the expected build count and file metadata', () => {
    expect(data.version).toBe(version)
    expect(data.versionLabel).toBe(VERSION_LABELS[version])
    expect(data.lastUpdated).toBe(LAST_UPDATED)
    expect(Array.isArray(data.builds)).toBe(true)
    expect(data.builds).toHaveLength(EXPECTED_BUILD_COUNTS[version])
  })

  if (EXPECTED_BUILD_COUNTS[version] > 0) {
    it('exports the zealot build metadata, level pages and endgame url', () => {
      expect(data.builds).toHaveLength(1)
      const build = data.builds[0]
      expect(build.id).toBe('zealot-paladin-sc')
      expect(build.name).toBe('Zealot Paladin')
      expect(build.classId).toBe('paladin')
      expect(build.mode).toBe('softcore')
      expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
      expect(build.lastLevel).toBe(75)
      expect(build.url).toBe(
        `${SITE_URL}/#/${version}/builds/${build.id}`,
      )
      expect(new URL(build.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: build.id }),
      )
      expectValidSources(build.sources, `${version} build`)

      const questPointScopePattern =
        /Level pages assign only the four Normal-difficulty quest skill points.*The Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further skill points, unassigned here and covered in the endgame remaining plan\./
      expect(build.levels).toHaveLength(75)
      const seenUrls = new Set<string>()
      for (let level = 1; level <= 75; level += 1) {
        const page = build.levels[level - 1]
        expect(page.level, `${version} level ${level}`).toBe(level)
        expect(page.buildId).toBe(build.id)
        expect(page.buildName).toBe(build.name)
        expect(page.questPointScope, `${version} level ${level} questPointScope`).toMatch(
          questPointScopePattern,
        )
        expect(page.url, `${version} level ${level} url`).toBe(
          `${SITE_URL}/#/${version}/builds/${build.id}/${level}`,
        )
        expect(new URL(page.url).hash).toBe(
          routeToHash({ kind: 'build', version, buildId: build.id, level }),
        )
        expect(seenUrls.has(page.url)).toBe(false)
        seenUrls.add(page.url)
        expectValidSources(page.sources, `${version} level ${level}`)
      }

      expect(build.endgame.url).toBe(
        `${SITE_URL}/#/${version}/builds/${build.id}/endgame`,
      )
      expect(new URL(build.endgame.url).hash).toBe(
        routeToHash({ kind: 'build', version, buildId: build.id, level: 'endgame' }),
      )
      expect(seenUrls.has(build.endgame.url)).toBe(false)
      expect(build.endgame.buildId).toBe(build.id)
      expect(build.endgame.buildName).toBe(build.name)
      expect(build.endgame.questPointScope, `${version} endgame questPointScope`).toMatch(
        questPointScopePattern,
      )
      expect(build.endgame.endgame.summary.trim()).not.toBe('')
      expectValidSources(build.endgame.sources, `${version} endgame`)
    })
  }
})
