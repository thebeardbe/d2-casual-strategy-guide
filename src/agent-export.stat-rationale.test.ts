import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import { findBuildById, resolveBuildLevel } from './data/builds'
import type { BuildEndgamePage, BuildLevelPage } from './data/builds/types'
import type { VersionId } from './lib/version'

type ExportedLevel = Omit<BuildLevelPage, 'statRationale'> & {
  url: string
  statRationale?: BuildLevelPage['statRationale']
}

type ExportedEndgame = Omit<BuildEndgamePage, 'statRationale'> & {
  url: string
  statRationale?: BuildLevelPage['statRationale']
}

interface ExportedBuild {
  id: string
  statRationale: BuildLevelPage['statRationale']
  levels: ExportedLevel[]
  endgame: ExportedEndgame
}

interface ExportedBuildsFile {
  version: VersionId
  builds: ExportedBuild[]
}

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const files = exportData()
const VERSIONS: VersionId[] = ['d2r', 'd2r-rotw']
const EXPECTED_BUILD_COUNTS: Record<VersionId, number> = {
  lod: 0,
  d2r: 22,
  'd2r-rotw': 25,
  pd2: 0,
}

function parseBuilds(version: VersionId): ExportedBuildsFile {
  const raw = files[`data/${version}/builds.json`]
  if (raw === undefined) throw new Error(`Missing builds.json for ${version}`)
  return JSON.parse(raw) as ExportedBuildsFile
}

describe.each(VERSIONS)('exported builds.json statRationale for %s', (version) => {
  const data = parseBuilds(version)
  const raw = files[`data/${version}/builds.json`] ?? ''

  it('hoists four resolved statRationale entries to each build root', () => {
    expect(data.builds).toHaveLength(EXPECTED_BUILD_COUNTS[version])
    for (const exported of data.builds) {
      const build = findBuildById(exported.id)
      if (!build) throw new Error(`Missing source build ${exported.id}`)
      const expected = build.statPlan.statRationale
      const resolvedLevelOne = resolveBuildLevel(build, 1).statRationale
      expect(exported.levels).toHaveLength(build.lastLevel)

      expect(exported.statRationale, `${version} ${exported.id} root rationale`).toHaveLength(4)
      expect(
        exported.statRationale.map((item) => item.stat),
        `${version} ${exported.id} root stats`,
      ).toEqual(['Strength', 'Dexterity', 'Vitality', 'Energy'])

      for (const [index, item] of exported.statRationale.entries()) {
        const source = expected[index]
        const context = `${version} ${exported.id} ${item.stat}`
        expect(item.why, `${context} why`).toBe(source.why)
        expect(item.derived, `${context} derived`).not.toBe(true)
        expect(item.derived, `${context} resolved derived`).toBe(resolvedLevelOne[index].derived)
        expect(item.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of item.sources) {
          const buildSource = build.sources.find((entry) => entry.id === ref.sourceId)
          expect(buildSource, `${context} source ${ref.sourceId}`).toBeDefined()
          expect(ref.label.trim(), `${context} source label`).not.toBe('')
          expect(ref.url, `${context} source url`).toMatch(/^https?:\/\//)
          expect(() => new URL(ref.url), `${context} source url parses`).not.toThrow()
        }
      }

      expect(
        exported.statRationale,
        `${version} ${exported.id} root rationale matches resolved level 1 rationale`,
      ).toEqual(resolvedLevelOne)

      for (const page of exported.levels) {
        const context = `${version} ${exported.id} level ${page.level}`
        const pageKeys = new Set(page.sources.map((ref) => refKey(ref as ResolvedRefLike)))
        for (const item of exported.statRationale) {
          for (const ref of item.sources) {
            expect(
              pageKeys.has(refKey(ref as ResolvedRefLike)),
              `${context} page source for ${item.stat} ${refKey(ref as ResolvedRefLike)}`,
            ).toBe(true)
          }
        }
      }
    }
  })

  it('strips statRationale from every exported level page and endgame page', () => {
    for (const build of data.builds) {
      const sourceBuild = findBuildById(build.id)
      if (!sourceBuild) throw new Error(`Missing source build ${build.id}`)
      expect(build.levels, `${version} ${build.id} level count`).toHaveLength(
        sourceBuild.lastLevel,
      )
      for (const page of build.levels) {
        expect(
          Object.prototype.hasOwnProperty.call(page, 'statRationale'),
          `${version} ${build.id} level ${page.level} statRationale own property`,
        ).toBe(false)
        expect(
          page,
          `${version} ${build.id} level ${page.level} statRationale`,
        ).not.toHaveProperty('statRationale')
      }
      expect(
        Object.prototype.hasOwnProperty.call(build.endgame, 'statRationale'),
        `${version} ${build.id} endgame statRationale own property`,
      ).toBe(false)
      expect(
        build.endgame,
        `${version} ${build.id} endgame statRationale`,
      ).not.toHaveProperty('statRationale')
    }
  })

  it('serializes one statRationale key per build root in compact single-line builds.json', () => {
    expect(raw.endsWith('\n'), `${version} builds.json trailing newline`).toBe(true)
    expect(raw.split('\n'), `${version} builds.json line count`).toHaveLength(2)
    expect(raw.slice(0, -1), `${version} builds.json single line`).not.toContain('\n')
    expect(raw, `${version} builds.json compact JSON`).toBe(`${JSON.stringify(data)}\n`)
    expect(
      (raw.match(/"statRationale":/g) ?? []).length,
      `${version} statRationale key count equals build count`,
    ).toBe(data.builds.length)
  })
})
