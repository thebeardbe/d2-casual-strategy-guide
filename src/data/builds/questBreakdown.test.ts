import { describe, expect, it } from 'vitest'
import { BUILDS, findBuildById, resolveBuildLevel } from './index'
import type { CharacterBuild } from './types'

const KNOWN_QUEST_IDS = new Set(['den-of-evil', 'radament', 'izual'])

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

function breakdownTotal(entries: Array<{ quest: string; count: number }>): number {
  return entries.reduce((sum, entry) => sum + entry.count, 0)
}

describe('questBreakdown data invariants', () => {
  it.each(BUILDS.map((build) => [build.id, build] as const))(
    '%s keeps questBreakdown valid and equal to questTotal at every level',
    (_id, build) => {
      const planQuestIds = new Set(
        [...build.skillPlan.preRespec, ...build.skillPlan.postRespec]
          .map((step) => step.quest)
          .filter((quest): quest is string => Boolean(quest)),
      )
      for (let level = 1; level <= build.lastLevel; level += 1) {
        const page = resolveBuildLevel(build, level)
        const { questBreakdown, questTotal } = page.skillPoints
        const context = `${build.id} level ${level}`
        expect(Array.isArray(questBreakdown), `${context} questBreakdown array`).toBe(true)
        expect(questTotal, `${context} non-negative quest total`).toBeGreaterThanOrEqual(0)
        const seen = new Set<string>()
        for (const entry of questBreakdown) {
          expect(typeof entry.quest, `${context} quest id type`).toBe('string')
          expect(entry.quest.trim(), `${context} quest id non-empty`).not.toBe('')
          expect(KNOWN_QUEST_IDS.has(entry.quest), `${context} known quest ${entry.quest}`).toBe(
            true,
          )
          expect(planQuestIds.has(entry.quest), `${context} plan quest ${entry.quest}`).toBe(true)
          expect(Number.isInteger(entry.count), `${context} ${entry.quest} integer count`).toBe(
            true,
          )
          expect(entry.count, `${context} ${entry.quest} positive count`).toBeGreaterThan(0)
          expect(seen.has(entry.quest), `${context} duplicate quest ${entry.quest}`).toBe(false)
          seen.add(entry.quest)
        }
        expect(breakdownTotal(questBreakdown), `${context} breakdown total`).toBe(questTotal)
      }
    },
  )
})

describe('trapsin-hc questBreakdown', () => {
  const build = requireBuild('trapsin-hc')

  it('has an empty breakdown before any quest point is earned', () => {
    const page = resolveBuildLevel(build, 1)
    expect(page.skillPoints.questBreakdown).toEqual([])
    expect(page.skillPoints.questTotal).toBe(0)
    expect(page.skillPoints.totalAvailable).toBe(0)
  })

  it('lists Den of Evil and Radament at level 17 while totalAvailable is 18', () => {
    const page = resolveBuildLevel(build, 17)
    expect(page.skillPoints.questBreakdown).toEqual([
      { quest: 'den-of-evil', count: 1 },
      { quest: 'radament', count: 1 },
    ])
    expect(breakdownTotal(page.skillPoints.questBreakdown)).toBe(2)
    expect(page.skillPoints.questTotal).toBe(2)
    expect(page.skillPoints.totalAvailable).toBe(18)
  })

  it('keeps the four Normal quest points at level 75', () => {
    const page = resolveBuildLevel(build, 75)
    expect(page.skillPoints.questBreakdown).toEqual([
      { quest: 'den-of-evil', count: 1 },
      { quest: 'radament', count: 1 },
      { quest: 'izual', count: 2 },
    ])
    expect(breakdownTotal(page.skillPoints.questBreakdown)).toBe(4)
    expect(page.skillPoints.questTotal).toBe(4)
  })

  it('keeps the full breakdown after the level 38 respec', () => {
    const page = resolveBuildLevel(build, 38)
    expect(page.skillPoints.respec).toBe(true)
    expect(page.skillPoints.questBreakdown).toEqual([
      { quest: 'den-of-evil', count: 1 },
      { quest: 'radament', count: 1 },
      { quest: 'izual', count: 2 },
    ])
    expect(breakdownTotal(page.skillPoints.questBreakdown)).toBe(4)
    expect(page.skillPoints.questTotal).toBe(4)
  })
})
