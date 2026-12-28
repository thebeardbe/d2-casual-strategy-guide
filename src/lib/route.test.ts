import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { DEFAULT_ROUTE, parseRoute, routeToHash, type Route } from './route'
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

  it('parses every built act from 1 to 5', () => {
    for (const act of [1, 2, 3, 4, 5]) {
      expect(parseRoute(`#/lod/act/${act}`), `act ${act}`).toEqual({
        kind: 'act',
        version: 'lod',
        act,
      })
    }
  })

  it('falls back to the version menu for act numbers that are not built', () => {
    expect(parseRoute('#/lod/act/6')).toEqual({ kind: 'menu', version: 'lod' })
    window.localStorage.clear()
    expect(parseRoute('#/act/6')).toEqual({ kind: 'menu', version: 'lod' })
    window.localStorage.clear()
    expect(parseRoute('#/d2r/act/99')).toEqual({ kind: 'menu', version: 'd2r' })
  })

  it('resolves a legacy unbuilt act link to the stored version menu', () => {
    window.localStorage.setItem(VERSION_STORAGE_KEY, 'pd2')

    expect(parseRoute('#/act/6')).toEqual({ kind: 'menu', version: 'pd2' })
  })

  it('parses the legacy Act V link now that Act V is built', () => {
    expect(parseRoute('#/act/5')).toEqual({ kind: 'act', version: 'lod', act: 5 })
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
