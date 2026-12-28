import { useCallback, useEffect, useState } from 'react'
import { findAct } from '../data/acts'
import { buildsForVersion } from '../data/builds'
import { findRuneById } from '../data/runes/runes'
import { findRunewordById } from '../data/runes/runewords'
import {
  isVersionId,
  readStoredVersion,
  writeStoredVersion,
  type VersionId,
} from './version'

export type AreaDifficulty = 'normal' | 'nightmare' | 'hell'

export interface AreaLevelFilter {
  difficulty: AreaDifficulty
  min: number
  max: number
}

export type Route =
  | { kind: 'home' }
  | { kind: 'menu'; version: VersionId }
  | { kind: 'areas'; version: VersionId; filter?: AreaLevelFilter }
  | { kind: 'act'; version: VersionId; act: number; areaId?: string }
  | { kind: 'guide'; version: VersionId }
  | { kind: 'runes'; version: VersionId }
  | { kind: 'rune'; version: VersionId; runeId: string }
  | { kind: 'runewords'; version: VersionId }
  | { kind: 'runeword'; version: VersionId; runewordId: string }
  | { kind: 'builds'; version: VersionId }
  | { kind: 'build'; version: VersionId; buildId: string; level?: number | 'endgame' }

export const DEFAULT_ROUTE: Route = { kind: 'home' }

function parseAreasFilter(rest: string[]): AreaLevelFilter | undefined {
  if (rest.length !== 2) return undefined
  const [difficulty, range] = rest
  if (difficulty !== 'normal' && difficulty !== 'nightmare' && difficulty !== 'hell') {
    return undefined
  }
  const match = /^(\d+)-(\d+)$/.exec(range)
  if (!match) return undefined
  const min = Number(match[1])
  const max = Number(match[2])
  if (!Number.isInteger(min) || !Number.isInteger(max)) return undefined
  if (min < 1 || max > 99 || min > max) return undefined
  return { difficulty, min, max }
}

function parseVersionedRoute(version: VersionId, parts: string[]): Route {
  if (parts.length === 0) return { kind: 'menu', version }

  const [section, ...rest] = parts
  if (section === 'guide' && rest.length === 0) return { kind: 'guide', version }
  if (section === 'areas') {
    const filter = parseAreasFilter(rest)
    return filter ? { kind: 'areas', version, filter } : { kind: 'areas', version }
  }
  if (section === 'runes') {
    if (rest.length === 0) return { kind: 'runes', version }
    if (rest.length === 1) {
      const rune = findRuneById(rest[0])
      if (rune) return { kind: 'rune', version, runeId: rune.id }
    }
    return { kind: 'runes', version }
  }
  if (section === 'runewords') {
    if (rest.length === 1) {
      const word = findRunewordById(rest[0])
      if (word) return { kind: 'runeword', version, runewordId: word.id }
    }
    return { kind: 'runewords', version }
  }
  if (section === 'builds') {
    if (rest.length === 0) return { kind: 'builds', version }
    const build = buildsForVersion(version).find(
      (entry) => entry.id === rest[0].toLowerCase(),
    )
    if (!build) return { kind: 'builds', version }
    if (rest.length === 1) return { kind: 'build', version, buildId: build.id }
    if (rest.length === 2) {
      const value = rest[1]
      if (value === 'endgame') {
        return { kind: 'build', version, buildId: build.id, level: 'endgame' }
      }
      if (/^\d+$/.test(value)) {
        const level = Number(value)
        if (Number.isInteger(level) && level >= 1 && level <= build.lastLevel) {
          return { kind: 'build', version, buildId: build.id, level }
        }
      }
    }
    return { kind: 'build', version, buildId: build.id }
  }

  if (section === 'act' && rest.length > 0) {
    const act = Number(rest[0])
    if (Number.isInteger(act) && act >= 1 && findAct(act)) {
      const areaId = rest[1]
      return areaId ? { kind: 'act', version, act, areaId } : { kind: 'act', version, act }
    }
  }

  return { kind: 'menu', version }
}

/**
 * Parse a hash into a route. Version-prefixed links update the stored version so
 * a shared link keeps its context. Legacy `#/act/...`, `#/areas/...` and
 * `#/guide` links use the stored version. Anything unparseable lands on a sensible
 * page, never a throw.
 */
export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts.length === 0) return { kind: 'home' }

  const [first, ...rest] = parts
  if (isVersionId(first)) {
    writeStoredVersion(first)
    return parseVersionedRoute(first, rest)
  }

  const stored = readStoredVersion()
  if (
    first === 'act' ||
    first === 'areas' ||
    first === 'guide' ||
    first === 'runes' ||
    first === 'runewords' ||
    first === 'builds'
  ) {
    return parseVersionedRoute(stored, parts)
  }

  // Unknown version segment or path: show the menu for the stored/default game.
  return { kind: 'menu', version: stored }
}

function isActPath(hash: string): boolean {
  return /(^|\/)act(\/|$)/.test(hash.replace(/^#\/?/, ''))
}

export function routeToHash(route: Route): string {
  switch (route.kind) {
    case 'home':
      return '#/'
    case 'menu':
      return `#/${route.version}`
    case 'areas':
      return route.filter
        ? `#/${route.version}/areas/${route.filter.difficulty}/${route.filter.min}-${route.filter.max}`
        : `#/${route.version}/areas`
    case 'guide':
      return `#/${route.version}/guide`
    case 'runes':
      return `#/${route.version}/runes`
    case 'rune':
      return `#/${route.version}/runes/${route.runeId}`
    case 'runewords':
      return `#/${route.version}/runewords`
    case 'runeword':
      return `#/${route.version}/runewords/${route.runewordId}`
    case 'builds':
      return `#/${route.version}/builds`
    case 'build':
      return route.level === undefined
        ? `#/${route.version}/builds/${route.buildId}`
        : `#/${route.version}/builds/${route.buildId}/${route.level}`
    case 'act':
      return route.areaId
        ? `#/${route.version}/act/${route.act}/${route.areaId}`
        : `#/${route.version}/act/${route.act}`
  }
}

/**
 * Route state backed by the URL hash, so every page has a link that can be
 * shared or reloaded. Listens for back/forward and for hand-edited hashes.
 */
export function useRoute(): [Route, (next: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const hash = window.location.hash
    const normalized = routeToHash(route)
    if (route.kind === 'menu' && isActPath(hash) && hash !== normalized) {
      window.history.replaceState(null, '', normalized)
    }
  }, [route])

  const navigate = useCallback((next: Route) => {
    if ('version' in next) writeStoredVersion(next.version)
    const hash = routeToHash(next)
    if (window.location.hash !== hash) {
      window.location.hash = hash
    }
    setRoute(next)
  }, [])

  return [route, navigate]
}

