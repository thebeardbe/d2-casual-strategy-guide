import { describe, expect, it } from 'vitest'
import { BUILDS, buildsForVersion, findBuildById } from './index'
import type { CharacterBuild } from './types'
import { runewordsForVersion } from '../runes/runewords'

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

function gearRunewordIds(build: CharacterBuild): string[] {
  const ids: string[] = []
  for (const milestone of build.milestones.gear) {
    if (milestone.runewordId) ids.push(milestone.runewordId)
  }
  for (const slot of build.endgame.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  for (const slot of build.endgame.mercenary.gear) {
    for (const option of slot.options) {
      if (option.runewordId) ids.push(option.runewordId)
    }
  }
  return ids
}

describe('build data catalog', () => {
  it('contains the zealot-paladin-sc pilot build with its metadata', () => {
    const build = BUILDS.find((entry) => entry.id === 'zealot-paladin-sc')
    expect(build).toBeDefined()
    expect(build?.classId).toBe('paladin')
    expect(build?.mode).toBe('softcore')
    expect(build?.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build?.lastLevel).toBe(75)
  })

  it('finds builds case-insensitively and returns undefined for unknown ids', () => {
    expect(findBuildById('zealot-paladin-sc')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('ZEALOT-PALADIN-SC')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('Zealot-Paladin-Sc')?.id).toBe('zealot-paladin-sc')
    expect(findBuildById('not-a-build')).toBeUndefined()
    expect(findBuildById('')).toBeUndefined()
  })

  it('returns builds only for versions that include them', () => {
    expect(buildsForVersion('lod')).toEqual([])
    expect(buildsForVersion('pd2')).toEqual([])
    expect(buildsForVersion('d2r').map((build) => build.id)).toEqual(['zealot-paladin-sc'])
    expect(buildsForVersion('d2r-rotw').map((build) => build.id)).toEqual([
      'zealot-paladin-sc',
    ])
  })
})

describe('build data integrity', () => {
  it('only references runewords that exist in both d2r and d2r-rotw', () => {
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    for (const build of BUILDS) {
      const ids = gearRunewordIds(build)
      expect(ids.length, `${build.id} gear runeword references`).toBeGreaterThan(0)
      for (const id of ids) {
        expect(d2rIds.has(id), `${build.id} ${id} exists in d2r`).toBe(true)
        expect(rotwIds.has(id), `${build.id} ${id} exists in d2r-rotw`).toBe(true)
      }
    }
  })

  it('does not use em-dashes in any build content string', () => {
    for (const build of BUILDS) {
      for (const text of collectStrings(build)) {
        expect(text, `${build.id} em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      }
    }
  })

  it('gives every build non-empty playstyle tags', () => {
    for (const build of BUILDS) {
      expect(build.playstyleTags.length, `${build.id} tags`).toBeGreaterThan(0)
      for (const tag of build.playstyleTags) {
        expect(tag.trim(), `${build.id} tag`).not.toBe('')
      }
    }
  })

  it('gives every build unique source ids and valid http(s) source urls', () => {
    for (const build of BUILDS) {
      const ids = build.sources.map((source) => source.id)
      expect(build.sources.length, `${build.id} sources`).toBeGreaterThan(0)
      expect(new Set(ids).size, `${build.id} unique source ids`).toBe(ids.length)
      for (const source of build.sources) {
        expect(source.id.trim(), `${build.id} source id`).not.toBe('')
        expect(source.label.trim(), `${build.id} ${source.id} label`).not.toBe('')
        expect(source.url, `${build.id} ${source.id} url`).toMatch(/^https?:\/\//)
        expect(() => new URL(source.url), `${build.id} ${source.id} parses`).not.toThrow()
      }
    }
  })
})
