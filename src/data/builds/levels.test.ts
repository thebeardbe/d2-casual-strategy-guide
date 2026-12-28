import { describe, expect, it } from 'vitest'
import { findBuildById, resolveBuildLevel, resolveBuildPhases } from './index'
import type { CharacterBuild } from './types'

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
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

function allocationTotal(allocation: {
  strength: number
  dexterity: number
  vitality: number
  energy: number
}): number {
  return allocation.strength + allocation.dexterity + allocation.vitality + allocation.energy
}

function expectedStatTotal(level: number): number {
  const levelUpPoints = (level - 1) * 5
  return level >= 25 ? levelUpPoints + 5 : levelUpPoints
}

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireBuild('zealot-paladin-sc')
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('resolveBuildLevel pages 1 to 75', () => {
  it('resolves every level from 1 to 75 with matching metadata', () => {
    expect(pages).toHaveLength(75)
    for (const page of pages) {
      expect(page.buildId).toBe('zealot-paladin-sc')
      expect(page.buildName).toBe(build.name)
      expect(page.classId).toBe('paladin')
      expect(page.mode).toBe('softcore')
      expect(page.level).toBeGreaterThanOrEqual(1)
      expect(page.level).toBeLessThanOrEqual(75)
      expect(page.summary.trim()).not.toBe('')
    }
  })
})

describe('resolveBuildLevel points accounting', () => {
  it('gives level 1 no level-up or stat points', () => {
    const page = pages[0]
    expect(page.skillPoints.levelUp).toBe(0)
    expect(page.skillPoints.quest).toBe(0)
    expect(page.skillPoints.newTotal).toBe(0)
    expect(page.skillPoints.totalAvailable).toBe(0)
    expect(allocationTotal(page.statPoints.allocation)).toBe(0)
    expect(page.statPoints.total).toBe(0)
    expect(allocationTotal(page.statTotals)).toBe(0)
  })

  it('gives every level from 2 to 75 5 level-up stat points, plus 5 Lam Esen points at level 25', () => {
    for (const page of pages) {
      const total = allocationTotal(page.statPoints.allocation)
      if (page.level === 1) {
        expect(total, `level ${page.level}`).toBe(0)
      } else if (page.level === 25) {
        expect(total, `level ${page.level}`).toBe(10)
      } else {
        expect(total, `level ${page.level}`).toBe(5)
      }
      expect(page.statPoints.total, `level ${page.level} total`).toBe(total)
    }
  })

  it('keeps cumulative stat totals at level-up points plus the 5 Lam Esen points from level 25', () => {
    for (const page of pages) {
      expect(allocationTotal(page.statTotals), `level ${page.level}`).toBe(
        expectedStatTotal(page.level),
      )
    }
    expect(allocationTotal(pages[24].statTotals), 'level 25 total spent').toBe(125)
    expect(allocationTotal(pages[74].statTotals), 'level 75 total spent').toBe(375)
  })

  it('matches skill point totals to level-up points plus quest points', () => {
    for (const page of pages) {
      const expectedTotal = page.level - 1 + page.skillPoints.questTotal
      expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(
        expectedTotal,
      )
      expect(page.skillPoints.newTotal, `level ${page.level} new`).toBe(
        page.skillPoints.levelUp + page.skillPoints.quest,
      )
      expect(page.skillTotal, `level ${page.level} spent`).toBe(expectedTotal)
      expect(page.skillPoints.questTotal, `level ${page.level} quest total`).toBeGreaterThanOrEqual(
        0,
      )
    }
    expect(pages[0].skillPoints.questTotal).toBe(0)
    expect(pages[2].skillPoints.questTotal).toBe(1)
    expect(pages[18].skillPoints.questTotal).toBe(2)
    expect(pages[26].skillPoints.questTotal).toBe(4)
    expect(pages[74].skillPoints.questTotal).toBe(4)
  })

  it('never lets any skill exceed 20 points', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
    }
  })

  it('includes respec data and respec point totals at level 30', () => {
    const level30 = resolveBuildLevel(build, 30)
    expect(level30.respec).toBeDefined()
    expect(level30.respec?.level).toBe(30)
    expect(level30.respec?.totalPoints).toBe(33)
    expect(level30.respec?.note.trim()).not.toBe('')
    expect(level30.respec?.note).toContain('four Normal-difficulty quest points')
    expect(level30.respec?.note).not.toContain('four quest points')
    expect(level30.respec?.sources.length).toBeGreaterThan(0)
    expect(level30.skillPoints.respec).toBe(true)
    expect(level30.skillPoints.respecTotal).toBe(33)
    expect(level30.statPoints.respec).toBe(true)
    expect(level30.statPoints.respecTotal).toBe(150)
    expect(level30.statTotals).toEqual({ strength: 0, dexterity: 58, vitality: 92, energy: 0 })
  })

  it('includes the Normal-only quest point scope note on every level page', () => {
    const notePattern =
      /Level pages assign only the four Normal-difficulty quest skill points \(Den of Evil \+1, Radament \+1, Izual \+2\)\. The Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further skill points, unassigned here and covered in the endgame remaining plan\./
    for (const page of pages) {
      expect(page.questPointScope, `level ${page.level} questPointScope`).toMatch(notePattern)
    }
  })
})

describe('resolveBuildLevel sources and derived flags', () => {
  it('gives every page resolved sources with non-empty labels and valid urls', () => {
    for (const page of pages) {
      expect(page.sources.length, `level ${page.level} sources`).toBeGreaterThan(0)
      const refs = collectRefs(page)
      expect(refs.length, `level ${page.level} refs`).toBeGreaterThan(0)
      for (const ref of refs) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `level ${page.level} source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label.trim(), `level ${page.level} ${ref.sourceId} label`).not.toBe('')
        expect(ref.label).toBe(source.label)
        expect(ref.url, `level ${page.level} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
        if (ref.at !== undefined) {
          expect(source.kind, `level ${page.level} ${ref.sourceId} video`).toBe('video')
          expect(
            ref.url.endsWith(`&t=${ref.at}s`),
            `level ${page.level} ${ref.sourceId} timestamp ${ref.url}`,
          ).toBe(true)
        }
      }
    }
  })

  it('includes currentGear and nextGear sources in page sources between gear milestones', () => {
    const level10 = resolveBuildLevel(build, 10)
    expect(level10.currentGear.map((item) => item.item)).toEqual(['Scepter'])
    expect(level10.nextGear.map((item) => item.item)).toEqual(['Steel', 'Nadir'])
    const level10PageKeys = new Set(level10.sources.map(refKey))
    for (const item of [...level10.currentGear, ...level10.nextGear]) {
      for (const ref of item.sources) {
        expect(
          level10PageKeys.has(refKey(ref)),
          `level 10 page source for ${item.item} ${refKey(ref)}`,
        ).toBe(true)
      }
    }

    const level14 = resolveBuildLevel(build, 14)
    const currentItems = level14.currentGear.map((item) => item.item)
    const nextItems = level14.nextGear.map((item) => item.item)
    expect(currentItems).toContain('Steel')
    expect(nextItems).toContain('Stealth')
    const level14PageKeys = new Set(level14.sources.map(refKey))
    for (const item of [...level14.currentGear, ...level14.nextGear]) {
      for (const ref of item.sources) {
        expect(
          level14PageKeys.has(refKey(ref)),
          `level 14 page source for ${item.item} ${refKey(ref)}`,
        ).toBe(true)
      }
    }
  })

  it('propagates derived flags to skill steps, quests and notes', () => {
    const level3 = resolveBuildLevel(build, 3)
    expect(
      level3.skillSteps.some((step) => step.skill === 'Resist Fire' && step.derived === true),
    ).toBe(true)

    const level27 = resolveBuildLevel(build, 27)
    expect(level27.quests.find((quest) => quest.id === 'mid-izual')?.derived).toBe(true)
    expect(
      level27.notes.find((note) => note.title === 'Holy Fire reaches the cap')?.derived,
    ).toBe(true)

    const level30 = resolveBuildLevel(build, 30)
    expect(level30.skillSteps.length).toBeGreaterThan(0)
    expect(level30.skillSteps.every((step) => step.derived === true)).toBe(true)
    expect(level30.notes.find((note) => note.level === 30)?.derived).toBeUndefined()
  })
})

describe('resolveBuildLevel milestones by level', () => {
  it('shows Zeal and the Zeal note at level 12', () => {
    const page = resolveBuildLevel(build, 12)
    expect(page.skillSteps.some((step) => step.skill === 'Zeal')).toBe(true)
    expect(page.notes.some((note) => note.title === 'One point in Zeal')).toBe(true)
  })

  it('shows an early shop window and farm stop at level 12', () => {
    const page = resolveBuildLevel(build, 12)
    expect(page.shops.some((shop) => shop.id === 'early-charsi-bases')).toBe(true)
    expect(page.farms.some((farm) => farm.id === 'early-normal-countess')).toBe(true)
  })

  it('shows the early shop windows and Den of Evil reminder at level 3', () => {
    const page = resolveBuildLevel(build, 3)
    expect(page.shops.some((shop) => shop.id === 'early-akara-scepter')).toBe(true)
    expect(page.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(page.gear.some((item) => item.item === 'Scepter')).toBe(true)
    expect(page.gear.find((item) => item.item === 'Scepter')?.base).toBeUndefined()
    expect(page.actions).toContain(
      'Buy a plain Scepter from Akara after the Den of Evil and equip it.',
    )
  })

  it('shows the Akara respec reminder at level 30', () => {
    const page = resolveBuildLevel(build, 30)
    expect(page.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
    expect(page.notes.some((note) => note.level === 30)).toBe(true)
    expect(page.respec).toBeDefined()
  })

  it('shows gear milestones at their levels', () => {
    const level13 = resolveBuildLevel(build, 13)
    expect(level13.gear.map((item) => item.item)).toEqual(['Steel', 'Nadir'])
    const level25 = resolveBuildLevel(build, 25)
    expect(level25.gear.map((item) => item.item)).toEqual(["Ancient's Pledge"])
    const level75 = resolveBuildLevel(build, 75)
    expect(level75.gear.map((item) => item.item)).toEqual(['Grief', 'Fortitude'])
    expect(level75.notes.some((note) => note.level === 75)).toBe(true)
    expect(level75.farms.some((farm) => farm.id === 'late-hell-andariel')).toBe(true)
  })
})


describe('resolveBuildLevel phases and actions', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance lists', () => {
    const phases = resolveBuildPhases(build)
    expect(phases.length).toBeGreaterThan(0)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    for (let index = 0; index < phases.length; index += 1) {
      const phase = phases[index]
      expect(phase.fromLevel).toBeLessThanOrEqual(phase.toLevel)
      if (index > 0) expect(phase.fromLevel).toBe(phases[index - 1].toLevel + 1)
      expect(phase.title.trim(), `phase ${phase.id} title`).not.toBe('')
      expect(phase.play.length, `phase ${phase.id} play`).toBeGreaterThan(0)
      expect(phase.wear.length, `phase ${phase.id} wear`).toBeGreaterThan(0)
      expect(phase.lookFor.length, `phase ${phase.id} lookFor`).toBeGreaterThan(0)
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        expect(line.trim(), `phase ${phase.id} line`).not.toBe('')
      }
    }

    for (let level = 1; level <= build.lastLevel; level += 1) {
      const page = resolveBuildLevel(build, level)
      const expected = phases.find(
        (phase) => level >= phase.fromLevel && level <= phase.toLevel,
      )
      expect(expected, `phase for level ${level}`).toBeDefined()
      expect(page.phase.id).toBe(expected?.id)
      expect(page.phase.title).toBe(expected?.title)
      expect(page.phase.fromLevel).toBeLessThanOrEqual(level)
      expect(page.phase.toLevel).toBeGreaterThanOrEqual(level)
    }

    expect(resolveBuildLevel(build, 1).phase.title).toBe('Start in Act 1')
    expect(resolveBuildLevel(build, 10).phase.title).toBe('Holy Fire carries')
    expect(resolveBuildLevel(build, 30).phase.title).toBe('Fanaticism switch in Nightmare')
    expect(resolveBuildLevel(build, 75).phase.title).toBe('Endgame transition')
  })

  it('builds non-empty, meaningful actions at key levels', () => {
    for (const page of pages) {
      expect(page.actions.length, `level ${page.level} actions`).toBeGreaterThan(0)
      for (const action of page.actions) {
        expect(action.trim(), `level ${page.level} action`).not.toBe('')
        expect(action, `level ${page.level} placeholder`).not.toMatch(/check the item tooltip/i)
      }
    }

    const level1 = resolveBuildLevel(build, 1)
    expect(level1.actions.some((action) => /create the paladin/i.test(action))).toBe(true)

    const level3 = resolveBuildLevel(build, 3)
    expect(level3.actions).toContain(
      'Buy a plain Scepter from Akara after the Den of Evil and equip it.',
    )

    const level10 = resolveBuildLevel(build, 10)
    expect(level10.actions).toContain('Put 1 skill point into Holy Fire.')
    expect(level10.actions).toContain('Put all 5 stat points into Vitality.')

    const level13 = resolveBuildLevel(build, 13)
    expect(level13.actions).toContain(
      'Make Steel in a 2-socket Scimitar (Tir + El) and equip it.',
    )

    const level30 = resolveBuildLevel(build, 30)
    expect(
      level30.actions.some(
        (action) => /respec/i.test(action) && action.includes('33 skill points'),
      ),
    ).toBe(true)
    expect(level30.actions).toContain(
      'Use the free respec to reallocate 150 stat points: 92 points into Vitality and 58 into Dexterity.',
    )
    expect(level30.statPoints.respecTotal).toBe(150)

    const level13Optional = resolveBuildLevel(build, 13)
    expect(level13Optional.actions).toContain(
      'Optional: Make Nadir in a 2-socket helm (Nef + Tir) and equip it.',
    )

    const level38 = resolveBuildLevel(build, 38)
    expect(level38.actions).toContain(
      'Optional: Make Smoke in a 2-socket body armor (Nef + Lum) and equip it.',
    )

    const level43 = resolveBuildLevel(build, 43)
    expect(level43.actions).toContain(
      'Make Treachery in a 3-socket body armor (Shael + Thul + Lem) and equip it.',
    )
    expect(level43.actions.every((action) => !action.startsWith('Optional:'))).toBe(true)

    const level44 = resolveBuildLevel(build, 44)
    expect(level44.actions).toContain(
      'Make Spirit in a 4-socket Paladin shield with the highest resistances (Tal + Thul + Ort + Amn) and equip it.',
    )

    const level47 = resolveBuildLevel(build, 47)
    expect(level47.actions).toContain(
      'Optional: Make Duress in a 3-socket body armor (Shael + Um + Thul) and equip it.',
    )

    const level55 = resolveBuildLevel(build, 55)
    expect(level55.actions).toContain(
      'Get Rhyme or Spirit in a Paladin shield and equip it.',
    )
    expect(level55.actions).toContain('Get Oath or a better weapon.')

    const level75 = resolveBuildLevel(build, 75)
    expect(level75.actions).toContain('Put 1 skill point into Holy Shield.')
    expect(level75.actions).toContain('Put 3 points into Vitality and 2 into Dexterity.')
    expect(level75.actions).toContain('Make Grief in a Phase Blade and equip it.')
    expect(level75.actions).toContain('Make Fortitude in a body armor and equip it.')
    expect(level75.actions.every((action) => !action.startsWith('Optional:'))).toBe(true)
  })
})

describe('resolveBuildLevel gear guide', () => {
  it('exposes resolved gear priorities, scepters and scepter sources on every level page', () => {
    expect(build.gearPriorities.length).toBeGreaterThan(0)
    expect(build.scepters.length).toBeGreaterThan(0)
    expect(build.scepterSources.length).toBeGreaterThan(0)

    const priorityNames = build.gearPriorities.map((item) => item.name)
    for (const page of pages) {
      expect(page.gearPriorities.map((item) => item.name), `level ${page.level}`).toEqual(
        priorityNames,
      )
      for (const priority of page.gearPriorities) {
        expect(priority.why.trim(), `level ${page.level} ${priority.name} why`).not.toBe('')
        expect(priority.sources.length, `level ${page.level} ${priority.name} sources`).toBeGreaterThan(0)
        for (const ref of priority.sources) {
          const source = sourceById.get(ref.sourceId)
          expect(source, `level ${page.level} ${priority.name} source ${ref.sourceId}`).toBeDefined()
          if (!source) continue
          expect(ref.label).toBe(source.label)
          expect(ref.url).toMatch(/^https?:\/\//)
        }
      }
      expect(page.scepters, `level ${page.level} scepters`).toEqual(build.scepters)
      expect(page.scepterSources.length, `level ${page.level} scepterSources`).toBe(
        build.scepterSources.length,
      )
      for (const ref of page.scepterSources) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `level ${page.level} scepter source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label).toBe(source.label)
        expect(ref.url).toMatch(/^https?:\/\//)
      }

      const pageKeys = new Set(page.sources.map(refKey))
      for (const ref of [
        ...page.gearPriorities.flatMap((item) => item.sources),
        ...page.scepterSources,
      ]) {
        expect(pageKeys.has(refKey(ref)), `level ${page.level} page source ${refKey(ref)}`).toBe(true)
      }
    }
  })
})

describe('resolveBuildLevel invalid levels', () => {
  it('throws RangeError for out-of-range and non-integer levels', () => {
    const invalid: number[] = [0, -1, 76, 100, 1.5, 2.5, NaN, Infinity, -Infinity]
    for (const level of invalid) {
      expect(
        () => resolveBuildLevel(build, level),
        `level ${String(level)} throws RangeError`,
      ).toThrow(RangeError)
    }
  })
})
