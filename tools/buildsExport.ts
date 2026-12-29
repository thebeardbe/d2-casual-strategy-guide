import {
  buildsForVersion,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveBuildOverview,
  resolveBuildPhases,
  resolveGearGuide,
} from '../src/data/builds'
import type {
  BuildEndgamePage,
  BuildLevelPage,
  CharacterBuild,
} from '../src/data/builds/types'
import { findRunewordById } from '../src/data/runes/runewords'
import { LAST_UPDATED } from '../src/data/siteMeta'
import { VERSION_LABELS, type VersionId } from '../src/lib/version'

const SITE_URL = 'https://diablo2.strategy-guide.net'

function buildUrl(version: VersionId, buildId: string): string {
  return `${SITE_URL}/#/${version}/builds/${buildId}`
}

function pageUrl(version: VersionId, buildId: string, page: string): string {
  return `${SITE_URL}/#/${version}/builds/${buildId}/${page}`
}

const GUIDE_FIELDS = ['gearGuide', 'gearPriorities', 'scepters', 'scepterSources', 'statRationale'] as const
type GuideField = (typeof GUIDE_FIELDS)[number]

function withoutGearGuide<T extends object>(page: T): Omit<T, GuideField> {
  const copy: Record<string, unknown> = { ...(page as Record<string, unknown>) }
  for (const field of GUIDE_FIELDS) delete copy[field]
  return copy as Omit<T, GuideField>
}

function assertRunewordIds(
  pages: Array<Pick<BuildLevelPage, 'gear'>>,
  endgame: Pick<BuildEndgamePage, 'endgame'>,
): void {
  const ids: string[] = []
  for (const page of pages) {
    for (const gear of page.gear) {
      if (gear.runewordId) ids.push(gear.runewordId)
    }
  }
  for (const slot of endgame.endgame.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const slot of endgame.endgame.mercenary.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const id of ids) {
    if (!findRunewordById(id)) {
      throw new Error(`Unknown runeword id in build export: ${id}`)
    }
  }
}

function exportBuild(build: CharacterBuild, version: VersionId) {
  const levels: Array<
    Omit<BuildLevelPage, GuideField> & { url: string }
  > = []
  let statRationale: BuildLevelPage['statRationale'] = []
  for (let level = 1; level <= build.lastLevel; level += 1) {
    const page = resolveBuildLevel(build, level)
    if (level === 1) statRationale = page.statRationale
    levels.push({
      ...withoutGearGuide(page),
      url: pageUrl(version, build.id, String(level)),
    })
  }
  const endgamePage = resolveBuildEndgame(build)
  const gearGuide = resolveGearGuide(build)
  assertRunewordIds(levels, endgamePage)
  return {
    id: build.id,
    name: build.name,
    classId: build.classId,
    mode: build.mode,
    versions: [...build.versions],
    summary: build.summary,
    playstyleTags: [...build.playstyleTags],
    howToUse: [...build.howToUse],
    overview: resolveBuildOverview(build),
    phases: resolveBuildPhases(build),
    gearGuide: gearGuide.gearGuide,
    gearPriorities: gearGuide.gearPriorities,
    scepters: gearGuide.scepters,
    scepterSources: gearGuide.scepterSources,
    statRationale,
    lastLevel: build.lastLevel,
    url: buildUrl(version, build.id),
    sources: build.sources.map((source) => ({ ...source })),
    levels,
    endgame: {
      ...withoutGearGuide(endgamePage),
      url: pageUrl(version, build.id, 'endgame'),
    },
  }
}

export function exportBuilds(version: VersionId) {
  return {
    version,
    versionLabel: VERSION_LABELS[version],
    lastUpdated: LAST_UPDATED,
    builds: buildsForVersion(version).map((build) => exportBuild(build, version)),
  }
}
