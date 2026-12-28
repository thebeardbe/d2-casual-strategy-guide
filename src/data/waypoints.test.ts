import { describe, expect, it } from 'vitest'
import { availableActs } from './acts'
import type { Area } from '../types'

/**
 * The canonical Diablo II waypoint list, one entry per waypoint area id. Kept
 * literal so a missing or stray waypoint is visible in the diff.
 */
const EXPECTED_WAYPOINTS: Record<number, string[]> = {
  1: [
    'rogue-encampment',
    'cold-plains',
    'stony-field',
    'dark-wood',
    'black-marsh',
    'monastery-gate-outer-cloister',
    'jail-1',
    'inner-cloister',
    'catacombs-2',
  ],
  2: [
    'lut-gholein',
    'sewers-2',
    'dry-hills',
    'halls-of-the-dead-2',
    'far-oasis',
    'lost-city',
    'palace-cellar-1',
    'arcane-sanctuary',
    'canyon-of-the-magi',
  ],
  3: [
    'kurast-docks',
    'spider-forest',
    'great-marsh',
    'flayer-jungle',
    'lower-kurast',
    'kurast-bazaar',
    'upper-kurast',
    'travincal',
    'durance-2',
  ],
  4: ['pandemonium-fortress', 'city-of-the-damned', 'river-of-flame-end'],
  5: [
    'harrogath',
    'frigid-highlands',
    'arreat-plateau',
    'crystalline-passage',
    'glacial-trail',
    'halls-of-pain',
    'frozen-tundra',
    'ancients-way',
    'worldstone-keep-2',
  ],
}

/** Waypoints the data marks as randomly placed each game. */
const EXPECTED_RANDOM = [
  'stony-field',
  'dark-wood',
  'black-marsh',
  'dry-hills',
  'far-oasis',
  'lost-city',
  'spider-forest',
  'great-marsh',
  'flayer-jungle',
  'lower-kurast',
  'kurast-bazaar',
  'upper-kurast',
  'city-of-the-damned',
]

function allAreas(): Area[] {
  return availableActs.flatMap((act) => act.areas)
}

function areaById(id: string): Area {
  const area = allAreas().find((candidate) => candidate.id === id)
  if (!area) throw new Error(`No area carries the id "${id}"`)
  return area
}

describe('waypoint data', () => {
  it('covers every available act', () => {
    expect(Object.keys(EXPECTED_WAYPOINTS).map(Number).sort()).toEqual(
      availableActs.map((act) => act.number).sort(),
    )
  })

  for (const act of availableActs) {
    it(`lists exactly the canonical waypoint areas for Act ${act.number}`, () => {
      const actual = act.areas
        .filter((area) => area.waypoint)
        .map((area) => area.id)
        .sort()
      const expected = [...(EXPECTED_WAYPOINTS[act.number] ?? [])].sort()

      expect(actual, `Act ${act.number} waypoint areas`).toEqual(expected)
    })
  }

  it('gives every waypoint a non-empty where description', () => {
    for (const area of allAreas()) {
      if (!area.waypoint) continue
      expect(typeof area.waypoint.where, `${area.id} where type`).toBe('string')
      expect(area.waypoint.where.trim(), `${area.id} where`).not.toBe('')
    }
  })

  it('flags the random waypoints named in the data', () => {
    const flagged = allAreas()
      .filter((area) => area.waypoint?.random)
      .map((area) => area.id)
      .sort()

    expect(flagged, 'waypoints marked random').toEqual([...EXPECTED_RANDOM].sort())
  })

  it('flags dry-hills, far-oasis, lost-city and upper-kurast as random', () => {
    for (const id of ['dry-hills', 'far-oasis', 'lost-city', 'upper-kurast']) {
      expect(areaById(id).waypoint?.random, id).toBe(true)
    }
  })

  it('flags the Act III camp and city waypoints as random', () => {
    for (const id of [
      'spider-forest',
      'great-marsh',
      'flayer-jungle',
      'lower-kurast',
      'kurast-bazaar',
    ]) {
      expect(areaById(id).waypoint?.random, id).toBe(true)
    }
  })

  it('does not mark fixed town or landmark waypoints as random', () => {
    for (const id of [
      'rogue-encampment',
      'lut-gholein',
      'kurast-docks',
      'pandemonium-fortress',
      'harrogath',
      'worldstone-keep-2',
    ]) {
      expect(areaById(id).waypoint?.random, id).not.toBe(true)
    }
  })

  it('leaves ubers, side caves, Halls of Vaught and towns without a waypoint out of the list', () => {
    const withoutWaypoint = [
      'halls-of-vaught',
      'forgotten-sands',
      'matrons-den',
      'furnace-of-pain',
      'uber-tristram',
      'abaddon',
      'pit-of-acheron',
      'infernal-pit',
      'drifter-cavern',
      'icy-cellar',
      'frozen-river',
      'cave-1',
      'hole-1',
    ]

    for (const id of withoutWaypoint) {
      expect(areaById(id).waypoint, id).toBeUndefined()
    }
  })
})
