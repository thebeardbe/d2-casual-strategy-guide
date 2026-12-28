import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { parseRoute, routeToHash, useRoute, type Route } from './route'
import { VERSION_STORAGE_KEY, type VersionId } from './version'

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('build routes', () => {
  it('parses the builds list and build pages for versions with builds', () => {
    for (const version of ['d2r', 'd2r-rotw'] as VersionId[]) {
      expect(parseRoute(`#/${version}/builds`), `${version} list`).toEqual({
        kind: 'builds',
        version,
      })
      expect(parseRoute(`#/${version}/builds/zealot-paladin-sc`), `${version} build`).toEqual({
        kind: 'build',
        version,
        buildId: 'zealot-paladin-sc',
      })
      expect(
        parseRoute(`#/${version}/builds/zealot-paladin-sc/12`),
        `${version} level`,
      ).toEqual({
        kind: 'build',
        version,
        buildId: 'zealot-paladin-sc',
        level: 12,
      })
      expect(
        parseRoute(`#/${version}/builds/zealot-paladin-sc/endgame`),
        `${version} endgame`,
      ).toEqual({
        kind: 'build',
        version,
        buildId: 'zealot-paladin-sc',
        level: 'endgame',
      })
    }
  })

  it('parses build ids case-insensitively to their canonical id', () => {
    expect(parseRoute('#/d2r/builds/ZEALOT-PALADIN-SC/12')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'zealot-paladin-sc',
      level: 12,
    })
  })

  it('falls back to the build without a level for invalid levels', () => {
    const invalid = ['0', '76', 'abc', '2.5', '-1', '1e2', 'endgame/extra', '12/extra']
    for (const value of invalid) {
      const hash = `#/d2r/builds/zealot-paladin-sc/${value}`
      expect(parseRoute(hash), hash).toEqual({
        kind: 'build',
        version: 'd2r',
        buildId: 'zealot-paladin-sc',
      })
    }
  })

  it('falls back to the builds list for an unknown build id', () => {
    for (const version of ['d2r', 'd2r-rotw'] as VersionId[]) {
      expect(parseRoute(`#/${version}/builds/not-a-build`), `${version} unknown`).toEqual({
        kind: 'builds',
        version,
      })
      expect(parseRoute(`#/${version}/builds/not-a-build/12`), `${version} unknown level`).toEqual({
        kind: 'builds',
        version,
      })
    }
  })

  it('falls back to the builds list when the build is not available in the version', () => {
    expect(parseRoute('#/lod/builds/zealot-paladin-sc')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/lod/builds/zealot-paladin-sc/12')).toEqual({
      kind: 'builds',
      version: 'lod',
    })
    expect(parseRoute('#/pd2/builds/zealot-paladin-sc/endgame')).toEqual({
      kind: 'builds',
      version: 'pd2',
    })
  })

  it('resolves legacy builds links through the stored version', () => {
    expect(parseRoute('#/builds')).toEqual({ kind: 'builds', version: 'lod' })
    expect(parseRoute('#/builds/zealot-paladin-sc/13')).toEqual({
      kind: 'builds',
      version: 'lod',
    })

    window.localStorage.setItem(VERSION_STORAGE_KEY, 'd2r-rotw')
    expect(parseRoute('#/builds')).toEqual({ kind: 'builds', version: 'd2r-rotw' })
    expect(parseRoute('#/builds/zealot-paladin-sc')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
    })
    expect(parseRoute('#/builds/zealot-paladin-sc/13')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 13,
    })
    expect(parseRoute('#/builds/zealot-paladin-sc/endgame')).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 'endgame',
    })
  })

  it('writes build routes and round-trips every variant', () => {
    const routes: Route[] = []
    for (const version of ['d2r', 'd2r-rotw'] as VersionId[]) {
      routes.push(
        { kind: 'builds', version },
        { kind: 'build', version, buildId: 'zealot-paladin-sc' },
        { kind: 'build', version, buildId: 'zealot-paladin-sc', level: 1 },
        { kind: 'build', version, buildId: 'zealot-paladin-sc', level: 12 },
        { kind: 'build', version, buildId: 'zealot-paladin-sc', level: 75 },
        { kind: 'build', version, buildId: 'zealot-paladin-sc', level: 'endgame' },
      )
    }
    for (const route of routes) {
      const hash = routeToHash(route)
      if (route.kind === 'builds') {
        expect(hash).toBe(`#/${route.version}/builds`)
      } else if (route.kind === 'build') {
        if (route.level === undefined) {
          expect(hash).toBe(`#/${route.version}/builds/${route.buildId}`)
        } else {
          expect(hash).toBe(`#/${route.version}/builds/${route.buildId}/${route.level}`)
        }
      }
      expect(parseRoute(hash), hash).toEqual(route)
    }
  })

  it('updates the stored version when parsing a versioned build hash', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'lod')
    expect(parseRoute('#/d2r-rotw/builds')).toEqual({ kind: 'builds', version: 'd2r-rotw' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')

    expect(parseRoute('#/d2r/builds/zealot-paladin-sc/13')).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'zealot-paladin-sc',
      level: 13,
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })

  it('updates the route and stored version when the hash changes to a build URL', () => {
    window.location.hash = '#/lod/builds'
    const { result } = renderHook(() => useRoute())
    expect(result.current[0]).toEqual({ kind: 'builds', version: 'lod' })

    act(() => {
      window.location.hash = '#/d2r-rotw/builds/zealot-paladin-sc/13'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })

    expect(result.current[0]).toEqual({
      kind: 'build',
      version: 'd2r-rotw',
      buildId: 'zealot-paladin-sc',
      level: 13,
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
  })

  it('navigates to build routes, writes the hash and stores the version', () => {
    const { result } = renderHook(() => useRoute())

    act(() =>
      result.current[1]({
        kind: 'build',
        version: 'd2r',
        buildId: 'zealot-paladin-sc',
        level: 12,
      }),
    )
    expect(window.location.hash).toBe('#/d2r/builds/zealot-paladin-sc/12')
    expect(result.current[0]).toEqual({
      kind: 'build',
      version: 'd2r',
      buildId: 'zealot-paladin-sc',
      level: 12,
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')

    act(() => result.current[1]({ kind: 'builds', version: 'd2r-rotw' }))
    expect(window.location.hash).toBe('#/d2r-rotw/builds')
    expect(result.current[0]).toEqual({ kind: 'builds', version: 'd2r-rotw' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
  })

  it('never throws on hostile or empty hashes', () => {
    const hashes = [
      '',
      '#',
      '#/',
      '#/builds',
      '#//builds//',
      '#/d2r/builds/',
      '#/d2r/builds//',
      '#/d2r/builds/zealot-paladin-sc/',
      '#/d2r/builds/zealot-paladin-sc/12/',
      '#/d2r/builds/zealot-paladin-sc/999999999999999999999',
      '#/d2r/builds/zealot-paladin-sc/endgame/extra',
      '#/d2r/builds/../..',
      '#/d2r/builds/zealot-paladin-sc/12?x=1',
      '#/d2r/builds/%00',
      '#/lod/builds/zealot-paladin-sc/12',
    ]
    for (const hash of hashes) {
      expect(() => parseRoute(hash), hash).not.toThrow()
      const route = parseRoute(hash)
      expect(route, hash).toHaveProperty('kind')
    }
  })
})
