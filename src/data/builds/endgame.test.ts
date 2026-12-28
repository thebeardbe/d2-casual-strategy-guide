import { describe, expect, it } from 'vitest'
import { findBuildById, resolveBuildEndgame } from './index'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

function collectRefs(value: unknown): ResolvedRefLike[] {
  if (Array.isArray(value)) return value.flatMap(collectRefs)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (
      typeof record.sourceId === 'string' &&
      typeof record.label === 'string' &&
      typeof record.url === 'string'
    ) {
      return [record as unknown as ResolvedRefLike]
    }
    return Object.values(record).flatMap(collectRefs)
  }
  return []
}

const build = requireBuild('zealot-paladin-sc')
const page = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('resolveBuildEndgame', () => {
  it('returns build metadata and non-empty endgame sections', () => {
    expect(page.buildId).toBe('zealot-paladin-sc')
    expect(page.buildName).toBe(build.name)
    expect(page.classId).toBe('paladin')
    expect(page.mode).toBe('softcore')

    const endgame = page.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.skillPlan.currentAt75.trim()).not.toBe('')
    expect(endgame.skillPlan.finalTarget.trim()).not.toBe('')
    expect(endgame.skillPlan.remaining.trim()).not.toBe('')
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.length).toBeGreaterThan(0)
    for (const target of endgame.statTargets) {
      expect(target.stat.trim()).not.toBe('')
      expect(target.target.trim()).not.toBe('')
      expect(target.note.trim()).not.toBe('')
      expect(target.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.gear.length).toBeGreaterThan(0)
    for (const slot of endgame.gear) {
      expect(slot.label.trim()).not.toBe('')
      expect(slot.options.length).toBeGreaterThan(0)
      for (const option of slot.options) {
        expect(option.item.trim()).not.toBe('')
        expect(option.why.trim()).not.toBe('')
        expect(option.requirement.trim()).not.toBe('')
        expect(option.sources.length).toBeGreaterThan(0)
      }
    }

    expect(endgame.mercenary.choice.trim()).not.toBe('')
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)
    for (const slot of endgame.mercenary.gear) {
      expect(slot.options.length).toBeGreaterThan(0)
      for (const option of slot.options) {
        expect(option.sources.length).toBeGreaterThan(0)
      }
    }

    expect(endgame.breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim()).not.toBe('')
      expect(farm.why.trim()).not.toBe('')
      expect(farm.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.text.trim()).not.toBe('')
      expect(note.sources.length).toBeGreaterThan(0)
    }
  })

  it('includes the Normal-only quest point scope note and remaining quest point wording', () => {
    expect(page.questPointScope).toMatch(
      /Level pages assign only the four Normal-difficulty quest skill points.*The Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further skill points, unassigned here and covered in the endgame remaining plan\./,
    )
    expect(page.endgame.skillPlan.remaining).toContain(
      'the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points',
    )
    expect(page.endgame.skillPlan.differenceNote).toContain(
      'the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points, unassigned on the level pages',
    )
  })

  it('resolves every endgame source reference to a label and valid url', () => {
    expect(page.sources.length).toBeGreaterThan(0)
    const refs = collectRefs(page)
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), ref.url).toBe(true)
      }
    }
  })
})
