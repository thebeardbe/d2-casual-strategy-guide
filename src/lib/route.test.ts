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

describe('parseRoute', () => {
  it('parses the home route from empty hashes', () => {
    for (const hash of ['', '#', '#/']) {
      expect(parseRoute(hash), `hash: ${JSON.stringify(hash)}`).toEqual({ kind: 'home' })
    }
  })

  it('parses a versioned act route', () => {
    expect(parseRoute('#/lod/act/1')).toEqual({ kind: 'act', version: 'lod', act: 1 })
    expect(parseRoute('#/pd2/act/4')).toEqual({ kind: 'act', version: 'pd2', act: 4 })
  })

  it('parses every built act from 1 to 4', () => {
    for (const act of [1, 2, 3, 4]) {
      expect(parseRoute(`#/lod/act/${act}`), `act ${act}`).toEqual({
        kind: 'act',
        version: 'lod',
        act,
      })
    }
  })

  it('falls back to the version menu for act numbers that are not built', () => {
    expect(parseRoute('#/lod/act/5')).toEqual({ kind: 'menu', version: 'lod' })
    window.localStorage.clear()
    expect(parseRoute('#/act/5')).toEqual({ kind: 'menu', version: 'lod' })
    window.localStorage.clear()
    expect(parseRoute('#/d2r/act/99')).toEqual({ kind: 'menu', version: 'd2r' })
  })

  it('resolves a legacy unbuilt act link to the stored version menu', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')

    expect(parseRoute('#/act/5')).toEqual({ kind: 'menu', version: 'pd2' })
  })

  it('parses a versioned area route', () => {
    expect(parseRoute('#/d2r/act/3/jail-2')).toEqual({
      kind: 'act',
      version: 'd2r',
      act: 3,
      areaId: 'jail-2',
    })
  })

  it('parses menu, guide, runes and runewords routes for every version', () => {
    for (const version of VERSION_IDS) {
      expect(parseRoute(`#/${version}`), `${version} menu`).toEqual({ kind: 'menu', version })
      expect(parseRoute(`#/${version}/guide`), `${version} guide`).toEqual({
        kind: 'guide',
        version,
      })
      expect(parseRoute(`#/${version}/runes`), `${version} runes`).toEqual({
        kind: 'runes',
        version,
      })
      expect(parseRoute(`#/${version}/runewords`), `${version} runewords`).toEqual({
        kind: 'runewords',
        version,
      })
    }
  })

  it('parses legacy act and guide routes using the default version', () => {
    expect(parseRoute('#/act/1')).toEqual({ kind: 'act', version: 'lod', act: 1 })
    expect(parseRoute('#/act/3/jail-2')).toEqual({
      kind: 'act',
      version: 'lod',
      act: 3,
      areaId: 'jail-2',
    })
    expect(parseRoute('#/guide')).toEqual({ kind: 'guide', version: 'lod' })
    expect(parseRoute('#/guide/')).toEqual({ kind: 'guide', version: 'lod' })
    expect(parseRoute('guide')).toEqual({ kind: 'guide', version: 'lod' })
  })

  it('resolves legacy routes to the stored version', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')

    expect(parseRoute('#/act/1')).toEqual({ kind: 'act', version: 'pd2', act: 1 })
    expect(parseRoute('#/act/3/jail-2')).toEqual({
      kind: 'act',
      version: 'pd2',
      act: 3,
      areaId: 'jail-2',
    })
    expect(parseRoute('#/guide')).toEqual({ kind: 'guide', version: 'pd2' })
    expect(parseRoute('#/runes')).toEqual({ kind: 'runes', version: 'pd2' })
    expect(parseRoute('#/runewords')).toEqual({ kind: 'runewords', version: 'pd2' })
  })

  it('updates the stored version when opening a version-prefixed hash', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'lod')

    expect(parseRoute('#/pd2/act/1')).toEqual({ kind: 'act', version: 'pd2', act: 1 })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('pd2')

    expect(parseRoute('#/d2r-rotw')).toEqual({ kind: 'menu', version: 'd2r-rotw' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('d2r-rotw')
  })

  it('replaces an unrecognised stored version when a version hash is opened', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'corrupt-value')

    expect(parseRoute('#/lod')).toEqual({ kind: 'menu', version: 'lod' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('lod')
  })

  it('tolerates trailing and repeated slashes', () => {
    expect(parseRoute('#/lod/act/1/')).toEqual({ kind: 'act', version: 'lod', act: 1 })
    expect(parseRoute('#/lod/act/1/jail-2/')).toEqual({
      kind: 'act',
      version: 'lod',
      act: 1,
      areaId: 'jail-2',
    })
    expect(parseRoute('#/lod/act/1//jail-2')).toEqual({
      kind: 'act',
      version: 'lod',
      act: 1,
      areaId: 'jail-2',
    })
  })

  it('falls back to the stored version menu for unknown versions and paths', () => {
    const hashes = [
      '#/nonsense',
      '#/act',
      '#/act/abc',
      '#/act/0',
      '#/act/-1',
      '#/act/1.5',
      '#/lod/nonsense',
      '#/lod/guide/extra',
      '#/lod/act',
      '#/lod/act/abc',
      '#/lod/act/0',
      '#/lod/act/-1',
      '#/lod/act/1.5',
    ]
    for (const hash of hashes) {
      expect(() => parseRoute(hash), `hash: ${JSON.stringify(hash)} does not throw`).not.toThrow()
      expect(parseRoute(hash), `hash: ${JSON.stringify(hash)}`).toEqual({
        kind: 'menu',
        version: 'lod',
      })
    }
  })

  it('keeps the stored version in the fallback menu and updates it for a known prefix', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')

    expect(parseRoute('#/nonsense')).toEqual({ kind: 'menu', version: 'pd2' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('pd2')

    expect(parseRoute('#/lod/nonsense')).toEqual({ kind: 'menu', version: 'lod' })
    expect(window.localStorage.getItem(VERSION_STORAGE_KEY)).toBe('lod')
  })

  it('keeps the default route as home', () => {
    expect(DEFAULT_ROUTE).toEqual({ kind: 'home' })
  })

  it('parses a versioned rune focus route', () => {
    for (const version of VERSION_IDS) {
      expect(parseRoute(`#/${version}/runes/tal`), `${version} Tal focus`).toEqual({
        kind: 'rune',
        version,
        runeId: 'tal',
      })
    }
    expect(parseRoute('#/lod/runes/TAL')).toEqual({
      kind: 'rune',
      version: 'lod',
      runeId: 'tal',
    })
  })

  it('falls back to the plain runes page for an unknown rune id', () => {
    for (const version of VERSION_IDS) {
      expect(parseRoute(`#/${version}/runes/not-a-rune`), `${version} unknown rune`).toEqual({
        kind: 'runes',
        version,
      })
    }
  })

  it('resolves legacy rune focus links using the stored version', () => {
    expect(parseRoute('#/runes/tal')).toEqual({
      kind: 'rune',
      version: 'lod',
      runeId: 'tal',
    })

    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    expect(parseRoute('#/runes/tal')).toEqual({
      kind: 'rune',
      version: 'pd2',
      runeId: 'tal',
    })
    expect(parseRoute('#/runes/not-a-rune')).toEqual({
      kind: 'runes',
      version: 'pd2',
    })
  })

  it('parses a versioned runeword detail route and round-trips it', () => {
    for (const version of VERSION_IDS) {
      const route: Route = { kind: 'runeword', version, runewordId: 'stealth' }
      const hash = routeToHash(route)
      expect(hash, `${version} hash`).toBe(`#/${version}/runewords/stealth`)
      expect(parseRoute(hash), `${version} parse`).toEqual(route)
    }
    expect(parseRoute('#/lod/runewords/stealth')).toEqual({
      kind: 'runeword',
      version: 'lod',
      runewordId: 'stealth',
    })
  })

  it('falls back to the runewords list for an unknown runeword id', () => {
    for (const version of VERSION_IDS) {
      expect(parseRoute(`#/${version}/runewords/not-a-runeword`), `${version} unknown id`).toEqual({
        kind: 'runewords',
        version,
      })
    }
  })

  it('resolves legacy runeword detail links using the stored version', () => {
    expect(parseRoute('#/runewords/stealth')).toEqual({
      kind: 'runeword',
      version: 'lod',
      runewordId: 'stealth',
    })
    expect(parseRoute('#/runewords/not-a-runeword')).toEqual({
      kind: 'runewords',
      version: 'lod',
    })

    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')
    expect(parseRoute('#/runewords/stealth')).toEqual({
      kind: 'runeword',
      version: 'pd2',
      runewordId: 'stealth',
    })
    expect(parseRoute('#/runewords/not-a-runeword')).toEqual({
      kind: 'runewords',
      version: 'pd2',
    })
  })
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
