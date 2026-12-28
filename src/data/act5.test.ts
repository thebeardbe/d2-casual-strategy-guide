import { describe, expect, it } from 'vitest'
import type { Area, MapTypeKey } from '../types'
import { act5 } from './act5'
import { availableActs, findAct } from './acts'
import palette from './mapTypes.json'

const publicExampleFiles = new Set(
  Object.keys(import.meta.glob('/public/examples/*')).map((path) => path.replace(/^\/public/, '')),
)

const paletteTypes = (palette as { types: Record<string, unknown> }).types

const AREA_IDS = [
  'harrogath',
  'bloody-foothills',
  'frigid-highlands',
  'abaddon',
  'arreat-plateau',
  'pit-of-acheron',
  'crystalline-passage',
  'frozen-river',
  'glacial-trail',
  'drifter-cavern',
  'frozen-tundra',
  'infernal-pit',
  'ancients-way',
  'icy-cellar',
  'arreat-summit',
  'worldstone-keep-1',
  'worldstone-keep-2',
  'worldstone-keep-3',
  'throne-of-destruction',
  'worldstone-chamber',
  'nihlathaks-temple',
  'halls-of-anguish',
  'halls-of-pain',
  'halls-of-vaught',
  'forgotten-sands',
  'matrons-den',
  'furnace-of-pain',
  'uber-tristram',
]

const OPTIONAL_IDS = [
  'abaddon',
  'pit-of-acheron',
  'frozen-river',
  'drifter-cavern',
  'infernal-pit',
  'icy-cellar',
  'nihlathaks-temple',
  'halls-of-anguish',
  'halls-of-pain',
  'halls-of-vaught',
  'forgotten-sands',
  'matrons-den',
  'furnace-of-pain',
  'uber-tristram',
]

const NECESSARY_CHAIN = [
  'harrogath->bloody-foothills',
  'bloody-foothills->frigid-highlands',
  'frigid-highlands->arreat-plateau',
  'arreat-plateau->crystalline-passage',
  'crystalline-passage->glacial-trail',
  'glacial-trail->frozen-tundra',
  'frozen-tundra->ancients-way',
  'ancients-way->arreat-summit',
  'arreat-summit->worldstone-keep-1',
  'worldstone-keep-1->worldstone-keep-2',
  'worldstone-keep-2->worldstone-keep-3',
  'worldstone-keep-3->throne-of-destruction',
  'throne-of-destruction->worldstone-chamber',
]

const OPTIONAL_DETOURS = [
  'frigid-highlands->abaddon',
  'arreat-plateau->pit-of-acheron',
  'crystalline-passage->frozen-river',
  'glacial-trail->drifter-cavern',
  'frozen-tundra->infernal-pit',
  'ancients-way->icy-cellar',
  'harrogath->nihlathaks-temple',
  'nihlathaks-temple->halls-of-anguish',
  'halls-of-anguish->halls-of-pain',
  'halls-of-pain->halls-of-vaught',
  'halls-of-vaught->forgotten-sands',
  'forgotten-sands->matrons-den',
  'matrons-den->furnace-of-pain',
  'furnace-of-pain->uber-tristram',
]

function byId(id: string): Area {
  const area = act5.areas.find((candidate) => candidate.id === id)
  if (!area) throw new Error(`Missing Act V area ${id}`)
  return area
}

function connectorKeys(necessary: boolean): string[] {
  return act5.connectors
    .filter((connector) => Boolean(connector.necessary) === necessary)
    .map((connector) => `${connector.from}->${connector.to}`)
}

function ruleShape(areaId: string) {
  return byId(areaId).rules.map((rule) => ({
    turn: rule.turn,
    from: rule.from,
    towards: rule.towards,
  }))
}

describe('Act V data', () => {
  it('registers Act V in availableActs with exactly the 28 expected area ids', () => {
    expect(findAct(5)).toBe(act5)
    expect(availableActs.map((act) => act.number)).toContain(5)
    expect(act5.areas).toHaveLength(28)
    expect(AREA_IDS).toHaveLength(28)
    expect(act5.areas.map((area) => area.id).sort()).toEqual([...AREA_IDS].sort())
  })

  it('places every Act V area on a unique grid cell', () => {
    const cells = act5.areas.map((area) => `${area.row}@${area.column}`)
    expect(new Set(cells).size).toBe(cells.length)
  })

  it('flags exactly the 14 off-path areas as optional', () => {
    expect(act5.areas.filter((area) => area.optional).map((area) => area.id).sort()).toEqual(
      [...OPTIONAL_IDS].sort(),
    )
  })

  it('follows the exact necessary chain from Harrogath to the Worldstone Chamber', () => {
    expect(connectorKeys(true)).toEqual(NECESSARY_CHAIN)
  })

  it('keeps the optional red portals, Nihlathak chain and Uber chain in the documented order', () => {
    expect(connectorKeys(false)).toEqual(OPTIONAL_DETOURS)
  })

  it('places the four Uber areas on row 2 columns 4-7 chained from Halls of Vaught', () => {
    expect(
      ['forgotten-sands', 'matrons-den', 'furnace-of-pain', 'uber-tristram'].map((id) => {
        const area = byId(id)
        return { id: area.id, row: area.row, column: area.column, optional: area.optional }
      }),
    ).toEqual([
      { id: 'forgotten-sands', row: 2, column: 4, optional: true },
      { id: 'matrons-den', row: 2, column: 5, optional: true },
      { id: 'furnace-of-pain', row: 2, column: 6, optional: true },
      { id: 'uber-tristram', row: 2, column: 7, optional: true },
    ])
    expect(connectorKeys(false).slice(-4)).toEqual([
      'halls-of-vaught->forgotten-sands',
      'forgotten-sands->matrons-den',
      'matrons-den->furnace-of-pain',
      'furnace-of-pain->uber-tristram',
    ])
  })

  it('uses the expected map type key for every Act V area', () => {
    const expected: Record<string, MapTypeKey | MapTypeKey[]> = {
      harrogath: 'fixed',
      'bloody-foothills': 'fixed',
      'frigid-highlands': 'big-rectangle',
      abaddon: 'alternating-fixed',
      'arreat-plateau': 'big-rectangle',
      'pit-of-acheron': 'alternating-fixed',
      'crystalline-passage': ['counter-clockwise', 'straight', 'clockwise'],
      'frozen-river': 'alternating-fixed',
      'glacial-trail': ['counter-clockwise', 'straight'],
      'drifter-cavern': 'alternating-fixed',
      'frozen-tundra': 'big-rectangle',
      'infernal-pit': 'alternating-fixed',
      'ancients-way': ['counter-clockwise', 'straight', 'clockwise'],
      'icy-cellar': 'alternating-fixed',
      'arreat-summit': 'fixed',
      'worldstone-keep-1': 'random',
      'worldstone-keep-2': 'clockwise',
      'worldstone-keep-3': 'random',
      'throne-of-destruction': 'fixed',
      'worldstone-chamber': 'fixed',
      'nihlathaks-temple': 'fixed',
      'halls-of-anguish': 'fixed-enough',
      'halls-of-pain': 'fixed-enough',
      'halls-of-vaught': 'alternating-fixed',
      'forgotten-sands': 'fixed-enough',
      'matrons-den': 'counter-clockwise',
      'furnace-of-pain': 'alternating-fixed',
      'uber-tristram': 'fixed',
    }
    for (const id of AREA_IDS) {
      expect(byId(id).mapType, id).toEqual(expected[id])
    }
  })

  it('gives Crystalline Passage the six master-list rules in order', () => {
    expect(ruleShape('crystalline-passage')).toEqual([
      { turn: 'counter-clockwise', from: 'entrance', towards: 'Glacial Trail' },
      { turn: 'straight', from: 'entrance', towards: 'Frozen River' },
      { turn: 'clockwise', from: 'entrance', towards: 'the waypoint' },
      { turn: 'straight', from: 'waypoint', towards: 'Glacial Trail' },
      { turn: 'clockwise', from: 'waypoint', towards: 'Frozen River' },
      { turn: 'counter-clockwise', from: 'waypoint', towards: 'Arreat Plateau' },
    ])
  })

  it("gives Glacial Trail and Ancient's Way their six master-list rules in order", () => {
    expect(ruleShape('glacial-trail')).toEqual([
      { turn: 'counter-clockwise', from: 'entrance', towards: 'Frozen Tundra' },
      { turn: 'straight', from: 'entrance', towards: 'Drifter Cavern' },
      { turn: 'straight', from: 'entrance', towards: 'the waypoint' },
      { turn: 'counter-clockwise', from: 'waypoint', towards: 'Frozen Tundra' },
      { turn: 'straight', from: 'waypoint', towards: 'Drifter Cavern' },
      { turn: 'straight', from: 'waypoint', towards: 'the entrance' },
    ])
    expect(ruleShape('ancients-way')).toEqual([
      { turn: 'counter-clockwise', from: 'entrance', towards: 'Arreat Summit' },
      { turn: 'straight', from: 'entrance', towards: 'Icy Cellar' },
      { turn: 'clockwise', from: 'entrance', towards: 'the waypoint' },
      { turn: 'counter-clockwise', from: 'waypoint', towards: 'Frozen Tundra' },
      { turn: 'straight', from: 'waypoint', towards: 'Arreat Summit' },
      { turn: 'clockwise', from: 'waypoint', towards: 'Icy Cellar' },
    ])
  })

  it('uses clockwise-from-waypoint for Worldstone Keep L2 and random for L1 and L3', () => {
    expect(byId('worldstone-keep-2').mapType).toBe('clockwise')
    expect(byId('worldstone-keep-2').rules).toEqual([
      expect.objectContaining({
        turn: 'clockwise',
        from: 'waypoint',
        towards: 'Worldstone Keep L3',
      }),
    ])
    for (const id of ['worldstone-keep-1', 'worldstone-keep-3']) {
      expect(byId(id).mapType, id).toBe('random')
      expect(byId(id).rules[0].turn, id).toBe('random')
    }
  })

  it('uses only map type keys that exist in the palette', () => {
    for (const area of act5.areas) {
      const keys = Array.isArray(area.mapType) ? area.mapType : [area.mapType]
      for (const key of keys) {
        expect(paletteTypes, `${area.id} ${key}`).toHaveProperty(key)
      }
    }
  })
})

describe('Act V area levels', () => {
  const levels = [
    ['bloody-foothills', 24, 58, 80],
    ['frigid-highlands', 25, 59, 81],
    ['arreat-plateau', 26, 60, 81],
    ['crystalline-passage', 29, 61, 82],
    ['frozen-river', 29, 61, 83],
    ['glacial-trail', 29, 61, 83],
    ['drifter-cavern', 29, 61, 85],
    ['frozen-tundra', 27, 60, 81],
    ['ancients-way', 29, 62, 82],
    ['icy-cellar', 29, 62, 85],
    ['arreat-summit', 37, 68, 87],
    ['nihlathaks-temple', 32, 63, 83],
    ['halls-of-anguish', 33, 63, 83],
    ['halls-of-pain', 34, 64, 84],
    ['halls-of-vaught', 36, 64, 84],
    ['abaddon', 39, 60, 85],
    ['pit-of-acheron', 39, 61, 85],
    ['infernal-pit', 39, 62, 85],
    ['worldstone-keep-1', 39, 65, 85],
    ['worldstone-keep-2', 40, 65, 85],
    ['worldstone-keep-3', 42, 66, 85],
    ['throne-of-destruction', 43, 66, 85],
    ['worldstone-chamber', 43, 66, 85],
  ] as const

  it('matches the PureDiablo / D2R table for every Act V area with levels', () => {
    for (const [id, normal, nightmare, hell] of levels) {
      expect(byId(id).areaLevels, id).toEqual([{ normal, nightmare, hell }])
    }
  })

  it('leaves Harrogath and the four Uber areas without area levels', () => {
    for (const id of [
      'harrogath',
      'forgotten-sands',
      'matrons-den',
      'furnace-of-pain',
      'uber-tristram',
    ]) {
      expect(byId(id).areaLevels, id).toBeUndefined()
    }
  })

  it('flags exactly the Hell 85+ areas for the L85 tier', () => {
    expect(
      act5.areas
        .filter((area) => (area.areaLevels ?? []).some((entry) => entry.hell >= 85))
        .map((area) => area.id)
        .sort(),
    ).toEqual(
      [
        'abaddon',
        'arreat-summit',
        'drifter-cavern',
        'icy-cellar',
        'infernal-pit',
        'pit-of-acheron',
        'throne-of-destruction',
        'worldstone-chamber',
        'worldstone-keep-1',
        'worldstone-keep-2',
        'worldstone-keep-3',
      ].sort(),
    )
  })
})

describe('Act V example images', () => {
  const expectedExamples: Record<string, string> = {
    'frozen-river': '/examples/frozen-river.webp',
    'nihlathaks-temple': '/examples/nihlathaks-temple.webp',
    'halls-of-anguish': '/examples/halls-of-anguish.webp',
    'halls-of-pain': '/examples/halls-of-pain.webp',
    'halls-of-vaught': '/examples/halls-of-vaught.webp',
  }

  it('references the five extracted Act V examples and no others', () => {
    const examples = Object.fromEntries(
      act5.areas
        .filter((area) => area.example)
        .map((area) => [area.id, area.example]),
    )
    expect(examples).toEqual(expectedExamples)
  })

  it('has every referenced Act V example file under public/examples', () => {
    for (const [id, path] of Object.entries(expectedExamples)) {
      expect(publicExampleFiles.has(path), `${id} ${path}`).toBe(true)
    }
  })
})
