import { describe, expect, it } from 'vitest'
import { exportData } from '../tools/exportData'
import { availableActs } from './data/acts'
import { CHECKED_VERSIONS, LAST_UPDATED } from './data/siteMeta'
import { VERSION_IDS, VERSION_LABELS, type VersionId } from './lib/version'
import type { AreaLevels, NavigationRule } from './types'

const SITE_URL = 'https://diablo2.strategy-guide.net'
const EXPECTED_CHECKED = CHECKED_VERSIONS.map(({ label, patch }) => ({ label, patch }))

const files = exportData()

interface ExportedAreaLevels {
  label?: string
  normal: number
  nightmare: number
  hell: number
}

interface ExportedRule {
  turn: string
  from?: string
  towards?: string
  note?: string
}

interface ExportedArea {
  id: string
  name: string
  label: string
  act: number
  mapType: string | string[]
  optional: boolean
  row: number
  column: number
  areaLevels: ExportedAreaLevels[]
  hasWaypoint: boolean
  waypoint: { where: string; random: boolean } | null
  waypointRandom: boolean
  features: string[]
  entrance: string[]
  exit: string[]
  rules: ExportedRule[]
  variants?: { label: string; detail: string }[]
  farming?: { topic: string; detail: string }[]
  notes?: string[]
  videoTime: number
  example?: string
  exampleUrl?: string
  url: string
}

interface ExportedAct {
  number: number
  roman: string
  title: string
  connectors: { from: string; to: string; necessary: boolean }[]
  areas: ExportedArea[]
}

interface ExportedAreas {
  version: VersionId
  versionLabel: string
  lastUpdated: string
  checkedVersions: { label: string; patch: string }[]
  acts: ExportedAct[]
  areas: ExportedArea[]
}

function parseFile<T>(path: string): T {
  const raw = files[path]
  if (raw === undefined) throw new Error(`Missing exported file: ${path}`)
  return JSON.parse(raw) as T
}

function expectedAreaLevels(levels: AreaLevels[] | undefined): ExportedAreaLevels[] {
  return (levels ?? []).map((entry) => ({
    ...(entry.label ? { label: entry.label } : {}),
    normal: entry.normal,
    nightmare: entry.nightmare,
    hell: entry.hell,
  }))
}

function expectedRule(rule: NavigationRule): ExportedRule {
  return {
    turn: rule.turn,
    ...(rule.from ? { from: rule.from } : {}),
    ...(rule.towards ? { towards: rule.towards } : {}),
    ...(rule.note ? { note: rule.note } : {}),
  }
}

describe.each(VERSION_IDS)('agent export areas for %s', (version) => {
  const data = parseFile<ExportedAreas>(`data/${version}/areas.json`)

  it('has 5 acts and 127 areas with preserved levels, waypoints and navigation rules', () => {
    expect(data.version).toBe(version)
    expect(data.versionLabel).toBe(VERSION_LABELS[version])
    expect(data.lastUpdated).toBe(LAST_UPDATED)
    expect(data.checkedVersions).toEqual(EXPECTED_CHECKED)
    expect(data.acts).toHaveLength(5)
    expect(data.acts).toHaveLength(availableActs.length)
    expect(data.areas).toHaveLength(127)
    expect(data.areas).toHaveLength(
      availableActs.reduce((total, act) => total + act.areas.length, 0),
    )
    expect(data.areas.map((area) => area.id)).toEqual(
      data.acts.flatMap((act) => act.areas.map((area) => area.id)),
    )
    expect(new Set(data.areas.map((area) => area.id)).size).toBe(127)

    let withLevels = 0
    let withWaypoint = 0
    let withRandomWaypoint = 0
    let withRules = 0

    for (let actIndex = 0; actIndex < availableActs.length; actIndex += 1) {
      const sourceAct = availableActs[actIndex]
      const exportedAct = data.acts[actIndex]
      expect(exportedAct.number).toBe(sourceAct.number)
      expect(exportedAct.roman).toBe(sourceAct.roman)
      expect(exportedAct.title).toBe(sourceAct.title)
      expect(exportedAct.connectors).toEqual(
        sourceAct.connectors.map((connector) => ({
          from: connector.from,
          to: connector.to,
          necessary: Boolean(connector.necessary),
        })),
      )
      expect(exportedAct.areas.map((area) => area.id)).toEqual(
        sourceAct.areas.map((area) => area.id),
      )

      for (let index = 0; index < sourceAct.areas.length; index += 1) {
        const source = sourceAct.areas[index]
        const area = exportedAct.areas[index]
        expect(area.id).toBe(source.id)
        expect(area.name).toBe(source.name)
        expect(area.label).toBe(source.label)
        expect(area.act).toBe(source.act)
        expect(area.mapType).toEqual(source.mapType)
        expect(area.optional).toBe(Boolean(source.optional))
        expect(area.row).toBe(source.row)
        expect(area.column).toBe(source.column)
        expect(area.areaLevels, `${version} ${source.id} areaLevels`).toEqual(
          expectedAreaLevels(source.areaLevels),
        )
        expect(area.hasWaypoint, `${version} ${source.id} hasWaypoint`).toBe(
          Boolean(source.waypoint),
        )
        expect(area.waypoint, `${version} ${source.id} waypoint`).toEqual(
          source.waypoint
            ? { where: source.waypoint.where, random: Boolean(source.waypoint.random) }
            : null,
        )
        expect(area.waypointRandom).toBe(Boolean(source.waypoint?.random))
        expect(area.features).toEqual([...source.features])
        expect(area.entrance).toEqual([...source.entrance])
        expect(area.exit).toEqual([...source.exit])
        expect(area.rules, `${version} ${source.id} rules`).toEqual(
          source.rules.map(expectedRule),
        )
        expect(area.variants).toEqual(source.variants)
        expect(area.farming).toEqual(source.farming)
        expect(area.notes).toEqual(source.notes)
        expect(area.videoTime).toBe(source.videoTime)
        expect(area.example).toBe(source.example)
        if (source.example) {
          expect(area.exampleUrl).toBe(`${SITE_URL}${source.example}`)
        } else {
          expect(area.exampleUrl).toBeUndefined()
        }
        expect(area.url).toBe(`${SITE_URL}/#/${version}/act/${source.act}/${source.id}`)

        if (area.areaLevels.length > 0) withLevels += 1
        if (area.hasWaypoint) withWaypoint += 1
        if (area.waypointRandom) withRandomWaypoint += 1
        if (area.rules.length > 0) withRules += 1
      }
    }

    expect(withLevels, `${version} areas with area levels`).toBeGreaterThan(0)
    expect(withWaypoint, `${version} areas with waypoints`).toBeGreaterThan(0)
    expect(withRandomWaypoint, `${version} random waypoints`).toBeGreaterThan(0)
    expect(withRules, `${version} areas with navigation rules`).toBeGreaterThan(0)
  })
})
