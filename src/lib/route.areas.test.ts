import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { parseRoute, routeToHash, useRoute, type Route } from './route'
import { VERSION_IDS, VERSION_STORAGE_KEY } from './version'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('areas by level routes', () => {
  it('parses the unfiltered areas route for every version', () => {
    for (const version of VERSION_IDS) {
      expect(parseRoute(`#/${version}/areas`), `${version} areas`).toEqual({
        kind: 'areas',
        version,
      })
      expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe(version)
    }
  })

  it('parses filtered areas routes for every difficulty and boundary range', () => {
    for (const version of VERSION_IDS) {
      for (const difficulty of ['normal', 'nightmare', 'hell'] as const) {
        expect(
          parseRoute(`#/${version}/areas/${difficulty}/26-40`),
          `${version} ${difficulty}`,
        ).toEqual({
          kind: 'areas',
          version,
          filter: { difficulty, min: 26, max: 40 },
        })
      }
    }
    expect(parseRoute('#/lod/areas/normal/1-1')).toEqual({
      kind: 'areas',
      version: 'lod',
      filter: { difficulty: 'normal', min: 1, max: 1 },
    })
    expect(parseRoute('#/pd2/areas/hell/99-99')).toEqual({
      kind: 'areas',
      version: 'pd2',
      filter: { difficulty: 'hell', min: 99, max: 99 },
    })
  })

  it('round-trips both areas route forms through routeToHash', () => {
    const routes: Extract<Route, { kind: 'areas' }>[] = [
      { kind: 'areas', version: 'lod' },
      { kind: 'areas', version: 'd2r' },
      { kind: 'areas', version: 'd2r-rotw' },
      { kind: 'areas', version: 'pd2' },
      {
        kind: 'areas',
        version: 'lod',
        filter: { difficulty: 'normal', min: 26, max: 40 },
      },
      {
        kind: 'areas',
        version: 'pd2',
        filter: { difficulty: 'nightmare', min: 1, max: 54 },
      },
      {
        kind: 'areas',
        version: 'd2r',
        filter: { difficulty: 'hell', min: 85, max: 99 },
      },
    ]
    for (const route of routes) {
      const hash = routeToHash(route)
      if (route.filter) {
        expect(hash).toBe(
          `#/${route.version}/areas/${route.filter.difficulty}/${route.filter.min}-${route.filter.max}`,
        )
      } else {
        expect(hash).toBe(`#/${route.version}/areas`)
      }
      expect(parseRoute(hash), hash).toEqual(route)
    }
  })

  it('resolves legacy areas links through the stored version', () => {
    expect(parseRoute('#/areas')).toEqual({ kind: 'areas', version: 'lod' })
    expect(parseRoute('#/areas/normal/26-40')).toEqual({
      kind: 'areas',
      version: 'lod',
      filter: { difficulty: 'normal', min: 26, max: 40 },
    })

    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    expect(parseRoute('#/areas')).toEqual({ kind: 'areas', version: 'pd2' })
    expect(parseRoute('#/areas/hell/85-99')).toEqual({
      kind: 'areas',
      version: 'pd2',
      filter: { difficulty: 'hell', min: 85, max: 99 },
    })
  })

  it('falls back to the unfiltered areas page for invalid difficulties and ranges', () => {
    const invalidVersioned = [
      '#/lod/areas/abc/26-40',
      '#/lod/areas/normal/40-26',
      '#/lod/areas/normal/0-40',
      '#/lod/areas/normal/26-100',
      '#/lod/areas/normal/abc',
      '#/lod/areas/normal/26',
      '#/lod/areas/normal/26-40-extra',
      '#/lod/areas/26-40',
      '#/lod/areas/extra',
      '#/lod/areas/-1-40',
      '#/lod/areas/normal/1.5-40',
    ]
    for (const hash of invalidVersioned) {
      expect(() => parseRoute(hash), `${hash} does not throw`).not.toThrow()
      expect(parseRoute(hash), hash).toEqual({ kind: 'areas', version: 'lod' })
    }

    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    expect(parseRoute('#/areas/bogus/26-40')).toEqual({ kind: 'areas', version: 'pd2' })
    expect(parseRoute('#/areas/normal/99-1')).toEqual({ kind: 'areas', version: 'pd2' })
  })

  it('navigates to an areas route, writes the hash and stores the version', () => {
    const { result } = renderHook(() => useRoute())

    act(() =>
      result.current[1]({
        kind: 'areas',
        version: 'd2r',
        filter: { difficulty: 'normal', min: 26, max: 40 },
      }),
    )

    expect(window.location.hash).toBe('#/d2r/areas/normal/26-40')
    expect(result.current[0]).toEqual({
      kind: 'areas',
      version: 'd2r',
      filter: { difficulty: 'normal', min: 26, max: 40 },
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')

    act(() => result.current[1]({ kind: 'areas', version: 'pd2' }))
    expect(window.location.hash).toBe('#/pd2/areas')
    expect(result.current[0]).toEqual({ kind: 'areas', version: 'pd2' })
  })
})
