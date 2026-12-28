import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { DEFAULT_ROUTE, parseRoute, routeToHash, useRoute, type Route } from './route'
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

describe('routeToHash', () => {
  it('writes the home route', () => {
    expect(routeToHash({ kind: 'home' })).toBe('#/')
  })

  it('writes every versioned route and round-trips through parseRoute', () => {
    const cases: { route: Route; hash: string }[] = [
      { route: { kind: 'menu', version: 'lod' }, hash: '#/lod' },
      { route: { kind: 'act', version: 'lod', act: 2 }, hash: '#/lod/act/2' },
      {
        route: { kind: 'act', version: 'd2r', act: 3, areaId: 'jail-2' },
        hash: '#/d2r/act/3/jail-2',
      },
      { route: { kind: 'guide', version: 'pd2' }, hash: '#/pd2/guide' },
      { route: { kind: 'runes', version: 'd2r-rotw' }, hash: '#/d2r-rotw/runes' },
      { route: { kind: 'runewords', version: 'lod' }, hash: '#/lod/runewords' },
    ]

    for (const { route, hash } of cases) {
      expect(routeToHash(route)).toBe(hash)
      expect(parseRoute(hash)).toEqual(route)
    }
  })

  it('writes a rune focus route and round-trips through parseRoute', () => {
    for (const version of VERSION_IDS) {
      const route: Route = { kind: 'rune', version, runeId: 'tal' }
      const hash = routeToHash(route)
      expect(hash, `${version} hash`).toBe(`#/${version}/runes/tal`)
      expect(parseRoute(hash), `${version} parse`).toEqual(route)
    }
  })

  it('writes a guide route and round-trips through parseRoute', () => {
    const route: Route = { kind: 'guide', version: 'lod' }
    const hash = routeToHash(route)
    expect(hash).toBe('#/lod/guide')
    expect(parseRoute(hash)).toEqual(route)
  })

  it('drops an empty area id instead of emitting a trailing slash', () => {
    expect(routeToHash({ kind: 'act', version: 'lod', act: 1, areaId: '' })).toBe('#/lod/act/1')
  })
})

describe('useRoute', () => {
  it('keeps the navigate callback stable across rerenders', () => {
    const { result, rerender } = renderHook(() => useRoute())
    const navigate = result.current[1]

    rerender()

    expect(result.current[0]).toEqual(DEFAULT_ROUTE)
    expect(result.current[1]).toBe(navigate)
  })

  it('writes the hash and updates the route when navigating to a versioned area', () => {
    const { result } = renderHook(() => useRoute())

    act(() =>
      result.current[1]({ kind: 'act', version: 'd2r', act: 1, areaId: 'cathedral' }),
    )

    expect(window.location.hash).toBe('#/d2r/act/1/cathedral')
    expect(result.current[0]).toEqual({
      kind: 'act',
      version: 'd2r',
      act: 1,
      areaId: 'cathedral',
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })

  it('writes the hash and updates the route when navigating to the guide', () => {
    const { result } = renderHook(() => useRoute())

    act(() => result.current[1]({ kind: 'guide', version: 'pd2' }))

    expect(window.location.hash).toBe('#/pd2/guide')
    expect(result.current[0]).toEqual({ kind: 'guide', version: 'pd2' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('pd2')
  })

  it('navigates to the version menu, runes and runewords routes', () => {
    const { result } = renderHook(() => useRoute())

    act(() => result.current[1]({ kind: 'menu', version: 'lod' }))
    expect(window.location.hash).toBe('#/lod')
    expect(result.current[0]).toEqual({ kind: 'menu', version: 'lod' })

    act(() => result.current[1]({ kind: 'runes', version: 'lod' }))
    expect(window.location.hash).toBe('#/lod/runes')
    expect(result.current[0]).toEqual({ kind: 'runes', version: 'lod' })

    act(() => result.current[1]({ kind: 'runewords', version: 'd2r-rotw' }))
    expect(window.location.hash).toBe('#/d2r-rotw/runewords')
    expect(result.current[0]).toEqual({ kind: 'runewords', version: 'd2r-rotw' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
  })

  it('navigates to a rune focus route and writes its hash', () => {
    const { result } = renderHook(() => useRoute())

    act(() => result.current[1]({ kind: 'rune', version: 'd2r', runeId: 'tal' }))

    expect(window.location.hash).toBe('#/d2r/runes/tal')
    expect(result.current[0]).toEqual({
      kind: 'rune',
      version: 'd2r',
      runeId: 'tal',
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })

  it('navigates to a runeword detail route and writes its hash', () => {
    const { result } = renderHook(() => useRoute())

    act(() => result.current[1]({ kind: 'runeword', version: 'd2r', runewordId: 'enigma' }))

    expect(window.location.hash).toBe('#/d2r/runewords/enigma')
    expect(result.current[0]).toEqual({
      kind: 'runeword',
      version: 'd2r',
      runewordId: 'enigma',
    })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })

  it('navigates home and writes the home hash', () => {
    window.location.hash = '#/pd2/runes'
    const { result } = renderHook(() => useRoute())
    expect(result.current[0]).toEqual({ kind: 'runes', version: 'pd2' })

    act(() => result.current[1]({ kind: 'home' }))

    expect(window.location.hash).toBe('#/')
    expect(result.current[0]).toEqual({ kind: 'home' })
  })

  it('picks up an initial legacy guide hash using the stored version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    window.location.hash = '#/guide'
    const { result } = renderHook(() => useRoute())

    expect(result.current[0]).toEqual({ kind: 'guide', version: 'pd2' })
  })

  it('picks up an initial versioned hash and updates the stored version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'lod')
    window.location.hash = '#/d2r/runes'
    const { result } = renderHook(() => useRoute())

    expect(result.current[0]).toEqual({ kind: 'runes', version: 'd2r' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r')
  })
})
