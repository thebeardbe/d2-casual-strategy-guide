import { describe, expect, it } from 'vitest'
import { findBuildById, resolveBuildLevel } from './index'
import type { CharacterBuild } from './types'

function requireBuild(): CharacterBuild {
  const build = findBuildById('zealot-paladin-sc')
  if (!build) throw new Error('Missing pilot build')
  return build
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

const build = requireBuild()
const sourceIds = new Set(build.sources.map((source) => source.id))

describe('phase guidance wording', () => {
  it('keeps point-allocation wording and historical commands out of phase guidance', () => {
    expect(build.phases.length).toBeGreaterThan(0)
    for (const phase of build.phases) {
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) paladin/i,
        )
        expect(line, `Zeal timing command in ${context}`).not.toMatch(/\btake zeal at\b/i)
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy|holy fire|zeal|sacrifice|resist fire)\b/i,
        )
        expect(line, `numbered point allocation in ${context}`).not.toMatch(
          /\b(?:1|one|\d+|all\s+5)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
      }
    }
  })

  it('keeps the Create the Paladin action on level 1 only', () => {
    const createPattern = /create (?:your|the) paladin/i
    for (let level = 1; level <= build.lastLevel; level += 1) {
      const page = resolveBuildLevel(build, level)
      const matches = page.actions.filter((action) => createPattern.test(action))
      if (level === 1) {
        expect(matches, 'level 1 create action').toHaveLength(1)
      } else {
        expect(matches, `level ${level} create action`).toEqual([])
      }
    }
  })
})

describe('gear priorities and scepter guidance', () => {
  it('describes each gear priority with a reason and sourcing', () => {
    expect(build.gearPriorities.length).toBeGreaterThan(0)
    for (const priority of build.gearPriorities) {
      expect(priority.name.trim(), 'gear priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      for (const ref of priority.sources) {
        expect(sourceIds.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
  })

  it('covers the required gear priorities and limits FCR to swaps', () => {
    const expected: Array<{ label: string; pattern: RegExp }> = [
      { label: 'IAS', pattern: /\bIAS\b|Increased Attack Speed/i },
      { label: 'Crushing Blow', pattern: /Crushing Blow/i },
      { label: 'Deadly Strike', pattern: /Deadly Strike/i },
      { label: 'Open Wounds', pattern: /Open Wounds/i },
      { label: 'leech', pattern: /\bleech\b/i },
      { label: 'Cannot Be Frozen', pattern: /Cannot Be Frozen/i },
      { label: 'resistances', pattern: /resistan(?:ce|ces)/i },
      { label: 'FHR', pattern: /\bFHR\b|Faster Hit Recovery/i },
      { label: 'FRW', pattern: /\bFRW\b|Faster Run\/Walk/i },
      { label: 'FCR', pattern: /\bFCR\b|Faster Cast Rate/i },
      { label: '+skills', pattern: /\+\s*skills?\b|plus skills/i },
      { label: 'Attack Rating', pattern: /Attack Rating/i },
    ]

    for (const entry of expected) {
      const match = build.gearPriorities.some((priority) =>
        entry.pattern.test(`${priority.name} ${priority.why}`),
      )
      expect(match, `gear priorities cover ${entry.label}`).toBe(true)
    }

    const fcrPriorities = build.gearPriorities.filter((priority) =>
      /\bFCR\b|Faster Cast Rate/i.test(`${priority.name} ${priority.why}`),
    )
    expect(fcrPriorities.length, 'FCR priority entries').toBeGreaterThan(0)
    for (const priority of fcrPriorities) {
      expect(
        `${priority.name} ${priority.why}`,
        `${priority.name} restricts FCR to swap or teleport`,
      ).toMatch(/teleport|swap/i)
    }
    const fcrText = fcrPriorities.map((priority) => `${priority.name} ${priority.why}`).join(' ')
    expect(fcrText).toMatch(/Zeal does not use FCR/i)
    expect(fcrText).toMatch(/ignore it on your main weapon/i)
    expect(fcrText).toMatch(/48%/)
  })

  it('cites the FCR Teleport swap advice at guide 57 and drops guide 353 from +skills', () => {
    const guideId = 'mrllama-zealot-guide'
    const fcrPriority = build.gearPriorities.find((priority) =>
      /\bFCR\b|Faster Cast Rate/i.test(`${priority.name} ${priority.why}`),
    )
    expect(fcrPriority, 'FCR priority').toBeDefined()
    expect(
      fcrPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 57),
      'FCR priority cites the Zealot guide at 57s',
    ).toBe(true)

    const skillsPriority = build.gearPriorities.find((priority) =>
      /\+\s*skills?\b|plus skills/i.test(`${priority.name} ${priority.why}`),
    )
    expect(skillsPriority, '+skills priority').toBeDefined()
    expect(
      skillsPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 353),
      '+skills priority no longer cites the Zealot guide at 353s',
    ).toBe(false)
    expect(
      skillsPriority?.sources.some((ref) => ref.sourceId === guideId && ref.at === 588),
      '+skills priority still cites the Zealot guide at 588s',
    ).toBe(true)
  })

  it('gives scepter guidance, scepter sources and the FCR advice with no em-dashes', () => {
    expect(build.scepters.length).toBeGreaterThan(0)
    for (const line of build.scepters) {
      expect(line.trim(), 'scepter line').not.toBe('')
      expect(line, `em-dash in ${line}`).not.toContain('\u2014')
    }
    expect(build.scepterSources.length).toBeGreaterThan(0)
    for (const ref of build.scepterSources) {
      expect(sourceIds.has(ref.sourceId), `scepter source ${ref.sourceId}`).toBe(true)
    }

    const text = build.scepters.join(' ')
    expect(text).toMatch(/\+(?:Paladin|Combat) skills/i)
    expect(text).toMatch(/\+(?:Holy Fire|Zeal|Fanaticism)/i)
    expect(text).toMatch(/Faster Cast Rate|\bFCR\b/i)
    expect(text).toMatch(/Zeal/i)
    expect(text).toMatch(/Weapon damage and attack speed matter more than Faster Cast Rate/i)
    expect(text).toMatch(/plain white Scepter from Akara/i)
    expect(text).toMatch(/Den of Evil/i)
    expect(text).toMatch(/Reroll magic Scepters with chipped gems/i)

    const strings = collectStrings({
      phases: build.phases,
      gearPriorities: build.gearPriorities,
      scepters: build.scepters,
      scepterSources: build.scepterSources,
    })
    for (const value of strings) {
      expect(value, `em-dash in ${JSON.stringify(value)}`).not.toContain('\u2014')
    }
  })
})
