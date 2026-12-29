import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  buildsForVersion,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveBuildPhases,
} from './index'
import type { CharacterBuild, SkillStep, SourceRef } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireThrowBarbarian(): CharacterBuild {
  const build = findBuildById('throw-barbarian-sc')
  if (!build) throw new Error('Missing throw-barbarian-sc build')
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
  return (level - 1) * 5 + (level >= 25 ? 5 : 0)
}

function groupSteps(steps: SkillStep[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

function stepsTotal(steps: SkillStep[]): number {
  return steps.reduce((sum, step) => sum + (step.count ?? 1), 0)
}

const build = requireThrowBarbarian()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

function assertRawRefs(refs: SourceRef[], context: string): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (ref.at !== undefined) {
      expect(source?.kind, `${context} ${ref.sourceId} timestamped source`).toBe('video')
    }
  }
}

function assertResolvedRefs(refs: ResolvedRefLike[], context: string): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} ${ref.sourceId} label`).toBe(source.label)
    expect(ref.url, `${context} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} ${ref.sourceId} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} ${ref.sourceId} timestamped source`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} ${ref.url}`).toBe(true)
    }
  }
}

describe('throw-barbarian-sc metadata and overview', () => {
  it('has the expected build identity, versions and metadata', () => {
    expect(build.id).toBe('throw-barbarian-sc')
    expect(build.name).toBe('Throw Barbarian')
    expect(build.classId).toBe('barbarian')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Throw Barbarian/)
    expect(build.summary).toMatch(/Double Throw/)
    expect(build.summary).toMatch(/Lacerator, Warshrike, Razortail and Fortitude/)

    expect(findBuildById('THROW-BARBARIAN-SC')?.id).toBe('throw-barbarian-sc')
    for (const version of ['d2r', 'd2r-rotw'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} catalog contains the build`,
      ).toContain('throw-barbarian-sc')
    }
    for (const version of ['lod', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} catalog does not contain the build`,
      ).not.toContain('throw-barbarian-sc')
    }

    expect(build.sources.length).toBeGreaterThan(0)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    for (const expectedId of [
      'mrllama-throw-guide',
      'mrllama-throw-sc-normal',
      'mrllama-throw-sc-nightmare-1',
      'mrllama-throw-sc-hell-1',
      'mrllama-throw-rotw-hc-normal',
      'maxroll-double-throw-barbarian',
      'maxroll-barbarian-leveling',
      'maxroll-breakpoints-animations',
      'maxroll-attack-speed',
      'd2data',
    ]) {
      expect(ids, `source ${expectedId}`).toContain(expectedId)
    }

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
    for (const expectedTag of [
      'Ranged',
      'Physical damage',
      'Double Throw',
      'Weapon dependent',
      'Party buffs',
      'Gear dependent',
      'Solo friendly',
      'Boss killer',
    ]) {
      expect(build.playstyleTags, `playstyle tag ${expectedTag}`).toContain(expectedTag)
    }
  })

  it('ships overview copy, valid overview sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Double Throw/)
    expect(build.overview.why).toMatch(/Battle Orders/)
    expect(build.overview.why).toMatch(/Lacerator, Warshrike and Fortitude/)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
    }
    assertRawRefs(build.overview.sources, 'overview')

    const goodToKnow = build.overview.goodToKnow.join(' ')
    expect(goodToKnow).toMatch(/cannot take runewords/)
    expect(goodToKnow).toMatch(/75% Strength and 75% Dexterity/)
    expect(goodToKnow).toMatch(/1 cold damage can shatter corpses/)
    expect(goodToKnow).toMatch(/no shield/)
    expect(goodToKnow).toMatch(/no block target/)

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
      expect(line, `em-dash in howToUse line ${line}`).not.toContain('\u2014')
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('throw-barbarian-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete, non-prescriptive guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 30],
      [31, 40],
      [41, 48],
      [49, 58],
      [59, 70],
      [71, 75],
    ])
    expect(phases.map((phase) => phase.id)).toEqual([
      'start-act1',
      'mastery-and-countess',
      'double-throw-unlocks',
      'acts-2-and-3-normal',
      'acts-4-and-5-normal',
      'nightmare-act1',
      'nightmare-acts-2-to-4',
      'nightmare-acts-4-and-5',
      'hell-acts-1-to-5',
      'hell-farming-and-keys',
    ])

    for (let index = 0; index < phases.length; index += 1) {
      const phase = phases[index]
      expect(phase.fromLevel).toBeLessThanOrEqual(phase.toLevel)
      if (index > 0) expect(phase.fromLevel).toBe(phases[index - 1].toLevel + 1)
      expect(phase.title.trim(), `phase ${phase.id} title`).not.toBe('')
      expect(phase.play.length, `${phase.id} play`).toBeGreaterThan(0)
      expect(phase.wear.length, `${phase.id} wear`).toBeGreaterThan(0)
      expect(phase.lookFor.length, `${phase.id} lookFor`).toBeGreaterThan(0)
      expect(phase.sources.length, `${phase.id} sources`).toBeGreaterThan(0)
      assertResolvedRefs(phase.sources, `phase ${phase.id}`)
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) barbarian/i,
        )
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy)\b/i,
        )
        expect(line, `numbered point allocation in ${context}`).not.toMatch(
          /\b(?:all\s+5|1|one|\d+)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
        expect(line, `historical wording in ${context}`).not.toMatch(
          /\b(?:was|were|previously|used to)\b/i,
        )
        expect(line, `quest log in ${context}`).not.toMatch(/quest log/i)
        expect(line, `tooltip in ${context}`).not.toMatch(/check the item tooltip/i)
      }
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phase, sources and gear', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('throw-barbarian-sc')
      expect(page.buildName).toBe('Throw Barbarian')
      expect(page.classId).toBe('barbarian')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')

      const expectedPhase = phases.find(
        (phase) => page.level >= phase.fromLevel && page.level <= phase.toLevel,
      )
      expect(expectedPhase, `phase for level ${page.level}`).toBeDefined()
      expect(page.phase.id).toBe(expectedPhase?.id)
      expect(page.phase.title).toBe(expectedPhase?.title)

      expect(page.actions.length, `level ${page.level} actions`).toBeGreaterThan(0)
      for (const action of page.actions) {
        expect(action.trim(), `level ${page.level} action`).not.toBe('')
        expect(action, `level ${page.level} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
      }

      expect(page.sources.length, `level ${page.level} sources`).toBeGreaterThan(0)
      assertResolvedRefs(collectRefs(page), `level ${page.level}`)

      for (const item of page.gear) {
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      for (const item of page.currentGear) {
        expect(item.level, `level ${page.level} current ${item.item}`).toBeLessThanOrEqual(
          page.level,
        )
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const currentSlots = page.currentGear.map((item) => item.slot)
      expect(new Set(currentSlots).size, `level ${page.level} unique current slots`).toBe(
        currentSlots.length,
      )
      for (const item of page.nextGear) {
        expect(item.level, `level ${page.level} next ${item.item}`).toBeGreaterThan(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const nextLevels = page.nextGear.map((item) => item.level)
      expect(nextLevels, `level ${page.level} next gear order`).toEqual(
        [...nextLevels].sort((a, b) => a - b),
      )
      expect(page.nextGear.length, `level ${page.level} next gear count`).toBeLessThanOrEqual(2)
      expect(page.howToUse).toEqual(build.howToUse)
      expect(page.statRequirementReminder).toEqual(build.statPlan.requirementReminder)
    }

    const level1 = pages[0]
    expect(level1.phase.id).toBe('start-act1')
    expect(level1.phase.title).toBe('Start in Act 1')
    expect(level1.actions).toEqual([
      'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Javelin', 'Bloodfist'])
    expect(level1.nextGear.map((item) => item.level)).toEqual([2, 9])

    const level75 = pages[74]
    expect(level75.phase.id).toBe('hell-farming-and-keys')
    expect(level75.phase.title).toBe('Hell farming and keys')
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])

    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 1.5)).toThrow(RangeError)
  })
})

describe('throw-barbarian-sc skill accounting', () => {
  it('follows the pre-respec plan and places Normal quest points into Howl, Double Throw and Battle Orders', () => {
    expect(build.skillPlan.respecLevel).toBe(30)
    expect(build.skillPlan.preRespec.every((step) => step.level <= 29)).toBe(true)
    expect(stepsTotal(build.skillPlan.preRespec)).toBe(32)
    expect(groupSteps(build.skillPlan.preRespec)).toEqual({
      Bash: 1,
      Howl: 1,
      'Throwing Mastery': 20,
      'Double Swing': 1,
      Leap: 1,
      'Double Throw': 2,
      Shout: 1,
      'Increased Stamina': 1,
      'Iron Skin': 1,
      'Increased Speed': 1,
      'Battle Orders': 2,
    })

    const level1 = pages[0]
    expect(level1.skillSteps).toEqual([])
    expect(level1.skillTotals).toEqual({})
    expect(level1.skillTotal).toBe(0)
    expect(level1.skillPoints).toMatchObject({
      levelUp: 0,
      quest: 0,
      newTotal: 0,
      questTotal: 0,
      totalAvailable: 0,
    })

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Bash'])
    expect(level2.skillTotals).toEqual({ Bash: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Bash.')

    const level5 = pages[4]
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Howl')
    expect(level5.skillTotals).toEqual({ Bash: 1, Howl: 1 })
    expect(level5.actions).toContain('Put the Den of Evil quest point into Howl.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(level5.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 1,
      newTotal: 2,
      questTotal: 1,
      totalAvailable: 5,
    })

    const level6 = pages[5]
    expect(level6.skillTotals).toEqual({
      Bash: 1,
      Howl: 1,
      'Throwing Mastery': 2,
      'Double Swing': 1,
      Leap: 1,
    })
    expect(level6.actions).toContain('Put 2 skill points into Throwing Mastery.')
    expect(level6.actions).toContain('Put 1 skill point into Double Swing.')
    expect(level6.actions).toContain('Put 1 skill point into Leap.')

    const level12 = pages[11]
    expect(level12.skillTotals['Double Throw']).toBe(1)
    expect(level12.actions).toContain('Put 1 skill point into Double Throw.')

    const level17 = pages[16]
    expect(level17.skillTotals['Increased Stamina']).toBe(1)
    const level18 = pages[17]
    expect(level18.skillTotals['Iron Skin']).toBe(1)

    const level19 = pages[18]
    const radamentStep = level19.skillSteps.find((step) => step.quest === 'radament')
    expect(radamentStep?.skill).toBe('Double Throw')
    expect(level19.skillTotals['Throwing Mastery']).toBe(11)
    expect(level19.skillTotals['Double Throw']).toBe(2)
    expect(level19.actions).toContain('Put the Radament quest point into Double Throw.')
    expect(level19.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level19.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level24 = pages[23]
    const izualSteps = level24.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => step.skill)).toEqual(['Battle Orders'])
    expect(izualSteps[0].count).toBe(2)
    expect(level24.skillTotals['Increased Speed']).toBe(1)
    expect(level24.skillTotals['Battle Orders']).toBe(2)
    expect(level24.actions).toContain('Put both Izual quest points into Battle Orders.')
    expect(level24.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level24.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level24.skillPoints.questTotal).toBe(4)

    const level29 = pages[28]
    expect(level29.skillTotals['Throwing Mastery']).toBe(20)
    expect(level29.skillTotal).toBe(32)
    expect(level29.skillPoints.totalAvailable).toBe(28 + 4)
  })

  it('handles the level 30 respec with exactly 33 skill points and all prerequisites', () => {
    const level30 = pages[29]
    const expectedTotals: Record<string, number> = {
      Bash: 1,
      'Double Swing': 1,
      'Double Throw': 8,
      Howl: 1,
      Shout: 1,
      'Battle Orders': 3,
      'Battle Command': 1,
      'Iron Skin': 1,
      'Natural Resistance': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      Leap: 1,
      'Throwing Mastery': 12,
    }
    expect(groupSteps(build.skillPlan.postRespec.filter((step) => step.level === 30))).toEqual(
      expectedTotals,
    )
    expect(level30.skillTotals).toEqual(expectedTotals)
    expect(level30.skillTotal).toBe(33)
    expect(stepsTotal(build.skillPlan.postRespec.filter((step) => step.level === 30))).toBe(33)
    expect(level30.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 33,
      respec: true,
      respecTotal: 33,
    })
    expect(level30.skillPoints.totalAvailable).toBe(
      level30.level - 1 + level30.skillPoints.questTotal,
    )
    expect(level30.respec).toBeDefined()
    expect(level30.respec?.level).toBe(30)
    expect(level30.respec?.totalPoints).toBe(33)
    expect(level30.respec?.note).toContain('33 points')
    expect(level30.respec?.note).toContain('29 level-up points from levels 2 to 30')
    expect(level30.respec?.note).toContain('four Normal quest points')
    expect(level30.respec?.note).toContain('12 Throwing Mastery, 8 Double Throw, 3 Battle Orders')
    expect(level30.respec?.note).toContain('one point in Bash')
    expect(level30.respec?.note).toContain('two respecs stay banked for Nightmare and Hell')
    expect(level30.respec?.sources.length).toBeGreaterThan(0)

    expect(level30.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 33 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(
        level30.actions[0],
        `level 30 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    expect(level30.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level30.quests.some((quest) => quest.id === 'early-akara-respec')).toBe(true)

    const prerequisites: Record<string, string[]> = {
      'Double Swing': ['Bash'],
      'Double Throw': ['Bash', 'Double Swing'],
      Shout: ['Howl'],
      'Battle Orders': ['Howl', 'Shout'],
      'Battle Command': ['Battle Orders'],
      'Natural Resistance': ['Iron Skin'],
      'Increased Speed': ['Increased Stamina'],
    }
    for (const [skill, needs] of Object.entries(prerequisites)) {
      expect(expectedTotals[skill], `allocated ${skill}`).toBeGreaterThanOrEqual(1)
      for (const prerequisite of needs) {
        expect(
          expectedTotals[prerequisite],
          `level 30 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('follows the post-respec progression and lands on 78 points at level 75', () => {
    for (let level = 31; level <= 38; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Throwing Mastery',
      ])
      expect(page.skillTotals['Throwing Mastery'], `level ${level} TM`).toBe(level - 18)
    }
    expect(pages[37].skillTotals['Throwing Mastery']).toBe(20)

    for (let level = 39; level <= 50; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Double Throw',
      ])
      expect(page.skillTotals['Double Throw'], `level ${level} DT`).toBe(level - 30)
    }
    expect(pages[49].skillTotals['Double Throw']).toBe(20)

    for (let level = 51; level <= 68; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Double Swing',
      ])
      expect(page.skillTotals['Double Swing'], `level ${level} DS`).toBe(level - 49)
    }
    expect(pages[67].skillTotals['Double Swing']).toBe(19)

    for (let level = 69; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Battle Orders',
      ])
      expect(page.skillTotals['Battle Orders'], `level ${level} BO`).toBe(level - 65)
    }

    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      Bash: 1,
      'Double Swing': 19,
      'Double Throw': 20,
      Howl: 1,
      Shout: 1,
      'Battle Orders': 10,
      'Battle Command': 1,
      'Iron Skin': 1,
      'Natural Resistance': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      Leap: 1,
      'Throwing Mastery': 20,
    }
    expect(level75.skillTotals).toEqual(expectedTotals)
    expect(level75.skillTotal).toBe(78)
    expect(stepsTotal(build.skillPlan.postRespec)).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.skillPoints.totalAvailable).toBe(74 + 4)
    expect(level75.skillSteps.map((step) => step.skill)).toEqual(['Battle Orders'])
    expect(level75.actions).toContain('Put 1 skill point into Battle Orders.')
  })

  it('never exceeds 20 points in any skill and deduplicates quest actions at quest levels', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      const completed = page.actions.filter((action) => action.startsWith('Complete '))
      expect(new Set(completed).size, `level ${page.level} duplicate Complete actions`).toBe(
        completed.length,
      )
      for (const quest of page.quests) {
        const hasCompleteAction = page.actions.includes(
          `Complete ${quest.name} in Act ${quest.act}: ${quest.action}`,
        )
        const linkedSkillStep = page.skillSteps.some(
          (step) =>
            step.quest && (step.quest === quest.id || quest.id.endsWith(`-${step.quest}`)),
        )
        const respecQuestFiltered =
          Boolean(page.respec) &&
          (/akara[-_\s]?respec/i.test(quest.id) || /akara\s+respec/i.test(quest.name))
        expect(hasCompleteAction, `level ${page.level} ${quest.name} completion action`).toBe(
          !linkedSkillStep && !respecQuestFiltered,
        )
      }
    }
    expect(pages[29].actions).toContain(
      'Complete Anya rescue in Act 5: Rescue Anya in the Frozen River in Act 5 Normal and talk to her for +10% to all resistances before Nightmare.',
    )
  })
})

describe('throw-barbarian-sc stats', () => {
  const barbarianBase = { strength: 30, dexterity: 20, vitality: 25, energy: 10 }

  it('uses Barbarian base stats and gives 5 points per level plus the 5 Normal Lam Esen points at level 25', () => {
    expect(CLASS_BASE_STATS.barbarian).toEqual(barbarianBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(barbarianBase)
      expect(page.characterStats, `level ${page.level} character stats`).toEqual({
        strength: page.baseStats.strength + page.statTotals.strength,
        dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
        vitality: page.baseStats.vitality + page.statTotals.vitality,
        energy: page.baseStats.energy + page.statTotals.energy,
      })
      expect(allocationTotal(page.statTotals), `level ${page.level} statTotals total`).toBe(
        expectedStatTotal(page.level),
      )
      expect(page.statPoints.total, `level ${page.level} statPoints total`).toBe(
        allocationTotal(page.statPoints.allocation),
      )
      if (page.level === 1) {
        expect(allocationTotal(page.statPoints.allocation)).toBe(0)
      } else if (page.level === 25) {
        expect(page.statPoints.total, 'level 25 Lam Esen points').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 10,
          energy: 0,
        })
      } else {
        expect(page.statPoints.total, `level ${page.level} allocation`).toBe(5)
      }
    }
    expect(pages[24].statTotals).toEqual({
      strength: 30,
      dexterity: 45,
      vitality: 50,
      energy: 0,
    })
    expect(pages[24].characterStats).toEqual({
      strength: 60,
      dexterity: 65,
      vitality: 75,
      energy: 10,
    })
    expect(pages[24].actions).toContain('Put 10 stat points into Vitality.')
  })

  it('matches the level 30 respec and the level 75 character totals', () => {
    const level29 = pages[28]
    expect(level29.statTotals).toEqual({
      strength: 30,
      dexterity: 55,
      vitality: 60,
      energy: 0,
    })
    expect(allocationTotal(level29.statTotals)).toBe(145)

    const level30 = pages[29]
    expect(level30.statPoints.respec).toBe(true)
    expect(level30.statPoints.respecTotal).toBe(150)
    expect(level30.statTotals).toEqual(build.statPlan.respecAllocation)
    expect(level30.statTotals).toEqual({
      strength: 20,
      dexterity: 50,
      vitality: 80,
      energy: 0,
    })
    expect(allocationTotal(level30.statTotals)).toBe(150)
    expect(level30.characterStats).toEqual({
      strength: 50,
      dexterity: 70,
      vitality: 105,
      energy: 10,
    })
    expect(level30.actions).toContain(
      'Use the free respec to reallocate 150 stat points: 80 points into Vitality and 50 into Dexterity and 20 into Strength.',
    )
    expect(level30.statRuleNote).toMatch(/The level 30 respec reallocates 150 stat points/)
    expect(level30.statRuleNote).toMatch(/145 level-up points from levels 2 to 30/)
    expect(level30.statRuleNote).toMatch(/Lam Esen's Tome/)
    expect(level30.statRuleNote).toMatch(/50 total/)
    expect(level30.statRuleNote).toMatch(/70 total/)
    expect(level30.statRuleNote).toMatch(/105 total/)
    expect(level30.statRuleNote).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)

    expect(build.statPlan.respecLevel).toBe(30)
    expect(build.statPlan.respecAllocation).toEqual({
      strength: 20,
      dexterity: 50,
      vitality: 80,
      energy: 0,
    })
    expect(build.statPlan.respecNote).toMatch(/150 stat points/)
    expect(build.statPlan.respecNote).toMatch(/20 into Strength for 50 total/)
    expect(build.statPlan.respecNote).toMatch(/50 into Dexterity for 70 total/)
    expect(build.statPlan.respecNote).toMatch(/80 into Vitality for 105 total/)
    expect(build.statPlan.respecNote).toMatch(/Energy at base 10/)
    assertRawRefs(build.statPlan.respecSources, 'stat respec')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 95,
      dexterity: 180,
      vitality: 100,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 125,
      dexterity: 200,
      vitality: 125,
      energy: 10,
    })
    expect(level75.statRuleNote).toMatch(/Levels 71-75:/)
    expect(level75.statRuleNote).toMatch(/125 Strength, 200 Dexterity, 125 Vitality and 10 Energy/)
    expect(level75.statRuleNote).toMatch(/375 allocated points/)
  })

  it('defines stat rules covering levels 2 to 75 with sourced descriptions', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      assertRawRefs(rule.sources, `stat rule ${rule.id}`)
    }
    for (let level = 2; level <= 29; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 30; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    const level25Rules = plan.early.filter(
      (rule) => 25 >= rule.fromLevel && 25 <= rule.toLevel,
    )
    expect(level25Rules).toHaveLength(2)
    expect(level25Rules.every((rule) => rule.allocation.vitality === 5)).toBe(true)
    expect(level25Rules.some((rule) => rule.id === 'early-lam-esen-vitality')).toBe(true)
    expect(
      level25Rules.find((rule) => rule.id === 'early-lam-esen-vitality')?.description,
    ).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
  })

  it('explains why each stat matters, including Dexterity as a throw damage stat', () => {
    const plan = build.statPlan
    expect(plan.statRationale).toHaveLength(4)
    expect(plan.statRationale.map((item) => item.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const item of plan.statRationale) {
      expect(item.why.trim(), `${item.stat} why`).not.toBe('')
      expect(item.why, `${item.stat} em-dash`).not.toContain('\u2014')
      expect(item.derived, `${item.stat} derived flag`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      assertRawRefs(item.sources, `stat rationale ${item.stat}`)
    }

    const byStat = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    expect(byStat.get('Strength')).toMatch(
      /Strength scales throw damage at 75% per point, the same as Dexterity/,
    )
    expect(byStat.get('Strength')).toMatch(
      /every throwing axe, knife and javelin base has 75% Strength and 75% Dexterity damage scaling/,
    )
    expect(byStat.get('Strength')).toMatch(/Put only enough Strength into gear/)
    expect(byStat.get('Strength')).toMatch(/spare points go into Dexterity because it also adds attack rating/)
    expect(byStat.get('Strength')).not.toMatch(/Strength only unlocks gear/)
    expect(byStat.get('Strength')).toMatch(/60 for Sigon's Gage and Wrap/)
    expect(byStat.get('Strength')).toMatch(/96 for Lacerator's Winged Axe/)
    expect(byStat.get('Strength')).toMatch(/118 for Arreat's Face/)
    expect(byStat.get('Strength')).toMatch(/125 for Gore Rider/)
    expect(byStat.get('Strength')).toMatch(/156 only for a Spirit Monarch swap/)

    const dexterity = byStat.get('Dexterity') ?? ''
    expect(dexterity).toMatch(/Dexterity raises Double Throw damage/)
    expect(dexterity).toMatch(/75% Strength and 75% Dexterity damage scaling/)
    expect(dexterity).toMatch(/adds attack rating/)
    expect(dexterity).toMatch(/65 for Throwing Spear/)
    expect(dexterity).toMatch(/122 for Lacerator's Winged Axe/)
    expect(dexterity).toMatch(/142 for Warshrike's Winged Knife/)
    expect(dexterity).toMatch(/145 for a Winged Harpoon/)
    expect(dexterity).toMatch(/200 to 300 stat points into Dexterity/)
    expect(dexterity).toMatch(/reaches 200 total at level 75/)

    expect(byStat.get('Vitality')).toMatch(/4 life per point/)
    expect(byStat.get('Vitality')).toMatch(/Battle Orders multiplies that pool/)
    expect(byStat.get('Energy')).toMatch(/1 mana per point/)
    expect(byStat.get('Energy')).toMatch(/Double Throw costs 1 mana/)
    expect(byStat.get('Energy')).toMatch(/Insight's Meditation aura/)

    for (const page of [pages[0], pages[29], pages[74]]) {
      expect(page.statRationale.map((item) => item.stat), `level ${page.level}`).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])
      expect(page.statRationale[1].why, `level ${page.level} Dex why`).toBe(dexterity)
    }
  })

  it('keeps requirement reminders with expected gear numbers and no internal meta wording', () => {
    const plan = build.statPlan
    expect(plan.requirementReminder.length).toBeGreaterThan(5)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(/Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy/)
    expect(reminder).toMatch(/Planned points are added on top of those base stats/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/)
    expect(reminder).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(reminder).toMatch(/Belong on the Endgame page|belong on the Endgame page/)
    expect(reminder).toMatch(
      /Strength scales throw damage at 75% per point, the same as Dexterity/,
    )
    expect(reminder).toMatch(
      /every throwing axe, knife and javelin base has 75% Strength and 75% Dexterity scaling/,
    )
    expect(reminder).toMatch(/Dexterity also adds attack rating/)
    expect(reminder).toMatch(
      /put only enough points into Strength for gear and spare points into Dexterity/,
    )
    expect(reminder).not.toMatch(/Strength only unlocks gear/)
    expect(reminder).toMatch(/Vitality gives 4 life per point/)
    expect(reminder).toMatch(/Energy gives 1 mana per point/)
    expect(reminder).toMatch(
      /Level 30 respec totals with base stats and Normal Lam Esen: 50 Strength, 70 Dexterity, 105 Vitality and 10 Energy with 150 stat points spent/,
    )
    expect(reminder).toMatch(
      /Level 75 totals with 375 allocated points: 125 Strength, 200 Dexterity, 125 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(/200 to 300 stat points into Dexterity/)
    expect(reminder).toMatch(/Throwing Spear 65 Dex/)
    expect(reminder).toMatch(/Winged Axe 96 Str \/ 122 Dex level 60/)
    expect(reminder).toMatch(/Winged Knife 45 Str \/ 142 Dex level 57/)
    expect(reminder).toMatch(/Winged Harpoon 76 Str \/ 145 Dex level 65/)
    expect(reminder).toMatch(/Balrog Spear 127 Str \/ 95 Dex level 53/)
    expect(reminder).toMatch(/Arreat's Face Slayer Guard 118 Str level 42/)
    expect(reminder).toMatch(/Gore Rider War Boots 125 Str level 47/)
    expect(reminder).toMatch(/Spirit Monarch 156 Str level 54/)
    expect(reminder).toMatch(/Sigon's Gage Gauntlets 60 Str level 6/)
    expect(reminder).toMatch(/Laying of Hands Bramble Mitts 50 Str level 63/)
    expect(reminder).toMatch(/Verdungo's Hearty Cord Mithril Coil 106 Str level 63/)
    expect(reminder).toMatch(/Phase Blade 25 Str \/ 136 Dex level 54/)
    expect(reminder).toMatch(/This softcore plan carries two throwing weapons and no shield, so there is no block target/)
    expect(reminder).not.toMatch(/5 extra stat points in each difficulty|not counted in the level totals/i)
    expect(reminder).not.toMatch(/no source mentions it|dossier/i)
  })
})

describe('throw-barbarian-sc quests and level notes', () => {
  it('lists the expected quest reminders with rewards, actions and sources', () => {
    const quests = build.milestones.quests
    const ids = quests.map((quest) => quest.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-hellforge',
      'early-lam-esen',
      'early-larzuk',
      'early-akara-respec',
      'early-anya',
      'mid-charsi-imbue',
    ]) {
      expect(ids, `quest ${id}`).toContain(id)
    }
    for (const quest of quests) {
      expect(quest.id.trim(), 'quest id').not.toBe('')
      expect(quest.name.trim(), `${quest.id} name`).not.toBe('')
      expect(quest.action.trim(), `${quest.id} action`).not.toBe('')
      expect(quest.reward.trim(), `${quest.id} reward`).not.toBe('')
      expect(quest.act, `${quest.id} act`).toBeGreaterThanOrEqual(1)
      expect(quest.act, `${quest.id} act`).toBeLessThanOrEqual(5)
      expect(quest.level, `${quest.id} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${quest.id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.sources.length, `${quest.id} sources`).toBeGreaterThan(0)
      assertRawRefs(quest.sources, `quest ${quest.id}`)
      expect(`${quest.reward} ${quest.action}`, `${quest.id} em-dash`).not.toContain('\u2014')
    }
    const byId = new Map(quests.map((quest) => [quest.id, quest]))

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(19)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)
    expect(radament?.action).toMatch(/Radament/)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(24)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Izual/)

    const hellforge = byId.get('early-hellforge')
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/rune/i)
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/gem/i)
    expect(`${hellforge?.action}`).toMatch(/Blood gloves|Gem Shrine/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(lamEsen?.action).toMatch(/Lam Esen's Tome in Act 3 Normal/)
    expect(lamEsen?.action).toMatch(/Vitality/)
    expect(lamEsen?.note).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)

    const larzuk = byId.get('early-larzuk')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.note).toMatch(/Throwing weapons cannot be socketed/i)

    const akara = byId.get('early-akara-respec')
    expect(akara?.level).toBe(30)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(akara?.action).toMatch(/level 30/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(30)
    expect(anya?.reward).toMatch(/\+10% to all resistances/)
    expect(anya?.action).toMatch(/Frozen River in Act 5 Normal/)
    expect(anya?.action).toMatch(/\+10% to all resistances/)

    const charsi = byId.get('mid-charsi-imbue')
    expect(charsi?.level).toBe(35)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/throwing base/i)
  })

  it('lists sourced level notes and calls out the 78-point level page budget at level 75', () => {
    const notes = build.milestones.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `${note.title} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      assertRawRefs(note.sources, `note ${note.title}`)
    }
    const level75Note = notes.find((note) => note.level === 75)
    expect(level75Note?.title).toBe('Level 75 and the Endgame page')
    expect(level75Note?.text).toMatch(/78 skill points spent/)
    expect(level75Note?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(level75Note?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)

    const level1Note = notes.find((note) => note.level === 1)
    expect(level1Note?.title).toBe('Gear dependent from the start')
    expect(level1Note?.text).toMatch(/Double Throw unlocks at level 12/)
    expect(level1Note?.text).toMatch(/skip the respec/)
  })

  it('keeps all user-facing strings free of em-dashes, placeholders and internal meta wording', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log|quest log/i,
      )
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"]softcore['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
      )
      expect(text, `tooltip placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `unpinned base placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it|dossier/i,
      )
      expect(text, `placeholder wording in ${JSON.stringify(text)}`).not.toMatch(
        /\bplaceholder\b|\bTODO\b/i,
      )
      expect(text, `stale Lam Esen wording in ${JSON.stringify(text)}`).not.toMatch(
        /5 extra stat points in each difficulty|not counted in the level totals/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })
})
