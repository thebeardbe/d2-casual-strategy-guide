import { availableActs } from '../src/data/acts'
import { exportBuilds } from './buildsExport'
import { BASE_NOTES } from '../src/data/runes/baseFind'
import { itemKindsFor } from '../src/data/runes/baseKinds'
import { CLASS_LABELS, MERCENARY_LABELS, classesForRuneword } from '../src/data/runes/classes'
import { ITEM_GUIDES, type ItemGuide } from '../src/data/runes/itemGuides'
import { findRuneById, formatUpgradeRecipe, runes } from '../src/data/runes/runes'
import {
  RUNEWORD_PAGE_SOURCES,
  runewordsForVersion,
  runewordsUsingRune,
  runewordStatsFor,
} from '../src/data/runes/runewords'
import {
  SOCKET_GUIDE_SOURCES,
  cubeGuidesFor,
  itemGuidesFor,
} from '../src/data/runes/socketGuide'
import type { Runeword, Source } from '../src/data/runes/types'
import { CHECKED_VERSIONS, LAST_UPDATED } from '../src/data/siteMeta'
import { routeToHash } from '../src/lib/route'
import {
  VERSION_IDS,
  VERSION_LABELS,
  VERSION_NAMES,
  VERSIONS,
  type VersionId,
} from '../src/lib/version'
import type { Area, AreaLevels, NavigationRule } from '../src/types'
import type { SocketAreaLink } from '../src/data/runes/areaLinks'

const SITE_NAME = 'Diablo II Casual Strategy Guide'
const SITE_URL = 'https://diablo2.strategy-guide.net'
const SCHEMA_VERSION = 1
const DATA_FILES = ['runewords', 'runes', 'areas', 'recipes', 'bases', 'builds'] as const

function absoluteUrl(hash: string): string {
  return `${SITE_URL}/${hash}`
}

function runewordUrl(version: VersionId, runewordId: string): string {
  return absoluteUrl(routeToHash({ kind: 'runeword', version, runewordId }))
}

function runeUrl(version: VersionId, runeId: string): string {
  return absoluteUrl(routeToHash({ kind: 'rune', version, runeId }))
}

function areaUrl(version: VersionId, act: number, areaId: string): string {
  return absoluteUrl(routeToHash({ kind: 'act', version, act, areaId }))
}

function areaFilterUrl(version: VersionId, link: SocketAreaLink): string {
  return absoluteUrl(
    routeToHash({
      kind: 'areas',
      version,
      filter: { difficulty: link.difficulty, min: link.min, max: link.max },
    }),
  )
}

function json(value: unknown, compact = false): string {
  return `${JSON.stringify(value, null, compact ? undefined : 2)}\n`
}

function sortedRunewordsForVersion(version: VersionId): Runeword[] {
  return [...runewordsForVersion(version)].sort(
    (a, b) => a.level - b.level || a.name.localeCompare(b.name),
  )
}

function copySource(source: Source): Source {
  return { label: source.label, url: source.url }
}

function mergedRunewordSources(word: Runeword): Source[] {
  const sources = word.sources.map(copySource)
  for (const source of RUNEWORD_PAGE_SOURCES) {
    if (!sources.some((entry) => entry.url === source.url)) {
      sources.push(copySource(source))
    }
  }
  return sources
}

function checkedVersions(): { label: string; patch: string }[] {
  return CHECKED_VERSIONS.map((entry) => ({ label: entry.label, patch: entry.patch }))
}

function exportItemGuide(guide: ItemGuide, version: VersionId) {
  return {
    name: guide.name,
    ...(guide.larzuk ? { larzuk: guide.larzuk } : {}),
    ...(guide.find ? { find: guide.find } : {}),
    ...(guide.findAreas && guide.findAreas.length > 0
      ? {
          findAreas: guide.findAreas.map((area) => ({
            difficulty: area.difficulty,
            min: area.min,
            max: area.max,
            url: areaFilterUrl(version, area),
          })),
        }
      : {}),
    buy: guide.buy,
  }
}

function exportItemGuideLibrary(version: VersionId) {
  const entries = Object.entries(ITEM_GUIDES).sort(([a], [b]) => a.localeCompare(b))
  return Object.fromEntries(
    entries.map(([key, guide]) => [key, exportItemGuide(guide, version)]),
  )
}

function exportCubeLines(word: Pick<Runeword, 'id' | 'base' | 'sockets' | 'itemKinds'>) {
  return cubeGuidesFor(word).map((line) => ({
    recipe: line.recipe,
    notes: [...line.notes],
  }))
}

function exportRuneword(word: Runeword, version: VersionId) {
  const classes = classesForRuneword(word, version)
  const statsView = runewordStatsFor(word, version)
  const itemKinds = word.itemKinds ?? itemKindsFor(word.id, word.base)
  const useful = {
    untilLevel: word.useful.untilLevel,
    untilLabel: word.useful.untilLabel,
    until: word.useful.until,
    ...(word.useful.replacedBy ? { replacedBy: word.useful.replacedBy } : {}),
  }
  return {
    id: word.id,
    name: word.name,
    stage: word.stage,
    level: word.level,
    runes: [...word.runes],
    sockets: word.sockets,
    base: word.base,
    ...(word.baseNote ? { baseNote: word.baseNote } : {}),
    shortlist: word.shortlist.includes(version),
    classes,
    classLabels: classes.map((classId) => CLASS_LABELS[classId]),
    mercenaries: [...word.mercenaries],
    mercenaryLabels: word.mercenaries.map((mercenaryId) => MERCENARY_LABELS[mercenaryId]),
    useful,
    stats: [...statsView.stats],
    statsByItem: statsView.byItem
      ? statsView.byItem.map((entry) => ({ item: entry.item, stats: [...entry.stats] }))
      : [],
    why: word.why,
    itemKinds,
    bases: itemGuidesFor(word).map((guide) => exportItemGuide(guide, version)),
    ...(word.vendor ? { vendor: { ...word.vendor } } : {}),
    cubeRecipes: exportCubeLines({ ...word, itemKinds }),
    sources: mergedRunewordSources(word),
    url: runewordUrl(version, word.id),
  }
}

function exportRunewords(version: VersionId) {
  return sortedRunewordsForVersion(version).map((word) => exportRuneword(word, version))
}

function exportRunes(version: VersionId) {
  return runes.map((rune) => ({
    id: rune.id,
    order: rune.order,
    name: rune.name,
    levelRequirement: rune.levelRequirement,
    bracket: rune.bracket,
    weapon: [...rune.weapon],
    armor: [...rune.armor],
    upgrade: rune.upgrade
      ? {
          count: rune.upgrade.count,
          to: rune.upgrade.to,
          ...(rune.upgrade.gem ? { gem: rune.upgrade.gem } : {}),
        }
      : null,
    makeRecipe: formatUpgradeRecipe(rune) || null,
    foundFrom: rune.find.startsAt,
    bestFarm: rune.find.source,
    ...(rune.wastefulUpgrade ? { wastefulUpgrade: rune.wastefulUpgrade } : {}),
    usedIn: runewordsUsingRune(rune.name, version).map((word) => ({
      id: word.id,
      name: word.name,
      url: runewordUrl(version, word.id),
    })),
    sources: rune.sources.map(copySource),
    url: runeUrl(version, rune.id),
  }))
}

function exportAreaLevels(entries: AreaLevels[]) {
  return entries.map((levels) => ({
    ...(levels.label ? { label: levels.label } : {}),
    normal: levels.normal,
    nightmare: levels.nightmare,
    hell: levels.hell,
  }))
}

function exportRule(rule: NavigationRule): NavigationRule {
  return {
    turn: rule.turn,
    ...(rule.from ? { from: rule.from } : {}),
    ...(rule.towards ? { towards: rule.towards } : {}),
    ...(rule.note ? { note: rule.note } : {}),
  }
}

function exportArea(area: Area, version: VersionId) {
  return {
    id: area.id,
    name: area.name,
    label: area.label,
    act: area.act,
    mapType: Array.isArray(area.mapType) ? [...area.mapType] : area.mapType,
    optional: Boolean(area.optional),
    row: area.row,
    column: area.column,
    areaLevels: exportAreaLevels(area.areaLevels ?? []),
    hasWaypoint: Boolean(area.waypoint),
    waypoint: area.waypoint
      ? {
          where: area.waypoint.where,
          random: Boolean(area.waypoint.random),
        }
      : null,
    waypointRandom: Boolean(area.waypoint?.random),
    features: [...area.features],
    entrance: [...area.entrance],
    exit: [...area.exit],
    rules: area.rules.map(exportRule),
    ...(area.variants
      ? { variants: area.variants.map((variant) => ({ ...variant })) }
      : {}),
    ...(area.farming
      ? { farming: area.farming.map((entry) => ({ ...entry })) }
      : {}),
    ...(area.notes ? { notes: [...area.notes] } : {}),
    videoTime: area.videoTime,
    ...(area.example
      ? { example: area.example, exampleUrl: `${SITE_URL}${area.example}` }
      : {}),
    url: areaUrl(version, area.act, area.id),
  }
}

function exportAreas(version: VersionId) {
  const acts = availableActs.map((act) => ({
    number: act.number,
    roman: act.roman,
    title: act.title,
    connectors: act.connectors.map((connector) => ({
      from: connector.from,
      to: connector.to,
      necessary: Boolean(connector.necessary),
    })),
    areas: act.areas.map((area) => exportArea(area, version)),
  }))
  return {
    version,
    versionLabel: VERSION_LABELS[version],
    lastUpdated: LAST_UPDATED,
    checkedVersions: checkedVersions(),
    acts,
    areas: acts.flatMap((act) => act.areas),
  }
}

function exportRecipes(version: VersionId) {
  const versionWords = sortedRunewordsForVersion(version)
  const runeUpgrades = runes.flatMap((rune) => {
    if (!rune.upgrade) return []
    const target = findRuneById(rune.upgrade.to)
    const gem = rune.upgrade.gem ? ` + ${rune.upgrade.gem}` : ''
    return [
      {
        runeId: rune.id,
        runeName: rune.name,
        order: rune.order,
        count: rune.upgrade.count,
        ...(rune.upgrade.gem ? { gem: rune.upgrade.gem } : {}),
        to: rune.upgrade.to,
        toName: target?.name ?? rune.upgrade.to,
        recipe: target
          ? formatUpgradeRecipe(target)
          : `${rune.upgrade.count} × ${rune.name}${gem}`,
        ...(rune.wastefulUpgrade ? { wastefulUpgrade: rune.wastefulUpgrade } : {}),
      },
    ]
  })
  const cubeRecipes = versionWords.flatMap((word) => {
    const itemKinds = word.itemKinds ?? itemKindsFor(word.id, word.base)
    return cubeGuidesFor(word).map((line, index) => ({
      runewordId: word.id,
      runewordName: word.name,
      runewordUrl: runewordUrl(version, word.id),
      itemKind: itemKinds[index] ?? itemKinds[0] ?? 'weapon',
      recipe: line.recipe,
      notes: [...line.notes],
    }))
  })
  return {
    version,
    versionLabel: VERSION_LABELS[version],
    lastUpdated: LAST_UPDATED,
    runeUpgrades,
    wastefulUpgrades: runes.flatMap((rune) =>
      rune.wastefulUpgrade ? [rune.wastefulUpgrade] : [],
    ),
    cubeRecipes,
  }
}

function exportBases(version: VersionId) {
  const versionWords = sortedRunewordsForVersion(version)
  const baseKinds = Object.fromEntries(
    versionWords.map((word) => [
      word.id,
      word.itemKinds ?? itemKindsFor(word.id, word.base),
    ]),
  )
  const baseFind = Object.fromEntries(
    Object.entries(BASE_NOTES)
      .filter(([id]) => versionWords.some((word) => word.id === id))
      .sort(([a], [b]) => a.localeCompare(b)),
  )
  return {
    version,
    versionLabel: VERSION_LABELS[version],
    lastUpdated: LAST_UPDATED,
    itemGuides: exportItemGuideLibrary(version),
    baseKinds,
    baseFind,
    socketGuide: {
      sources: SOCKET_GUIDE_SOURCES.map(copySource),
      runewords: versionWords.map((word) => ({
        id: word.id,
        name: word.name,
        url: runewordUrl(version, word.id),
        base: word.base,
        ...(word.baseNote ? { baseNote: word.baseNote } : {}),
        sockets: word.sockets,
        itemKinds: word.itemKinds ?? itemKindsFor(word.id, word.base),
        ...(word.vendor ? { vendor: { ...word.vendor } } : {}),
        bases: itemGuidesFor(word).map((guide) => exportItemGuide(guide, version)),
        cubeRecipes: exportCubeLines(word),
      })),
    },
  }
}
function exportIndex() {
  const files: Record<VersionId, string[]> = {} as Record<VersionId, string[]>
  for (const version of VERSION_IDS) {
    files[version] = DATA_FILES.map((name) => `data/${version}/${name}.json`)
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    siteName: SITE_NAME,
    siteUrl: SITE_URL,
    lastUpdated: LAST_UPDATED,
    checkedVersions: checkedVersions(),
    versions: VERSIONS.map((version) => ({
      id: version.id,
      label: version.label,
      name: version.name,
    })),
    versionIds: [...VERSION_IDS],
    versionLabels: Object.fromEntries(
      VERSION_IDS.map((version) => [version, VERSION_LABELS[version]])),
    versionNames: Object.fromEntries(
      VERSION_IDS.map((version) => [version, VERSION_NAMES[version]])),
    files,
  }
}
/**
 * Build the machine-readable agent data set. Returns a map of relative output
 * paths to file contents. It performs no filesystem writes so it can be reused
 * by tests and other build tooling.
 */
export function exportData(): Record<string, string> {
  const files: Record<string, string> = {
    'data/index.json': json(exportIndex()),
  }
  for (const version of VERSION_IDS) {
    files[`data/${version}/runewords.json`] = json(exportRunewords(version))
    files[`data/${version}/runes.json`] = json(exportRunes(version))
    files[`data/${version}/areas.json`] = json(exportAreas(version))
    files[`data/${version}/recipes.json`] = json(exportRecipes(version))
    files[`data/${version}/bases.json`] = json(exportBases(version))
    files[`data/${version}/builds.json`] = json(exportBuilds(version), true)
  }
  return files
}
