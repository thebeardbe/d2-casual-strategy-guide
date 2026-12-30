import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveBuildPhases,
} from './index'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireBladeAssassin(): CharacterBuild {
  const build = findBuildById('blade-assassin-sc')
  if (!build) throw new Error('Missing blade-assassin-sc build')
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
  const levelUpPoints = (level - 1) * 5
  return level >= 25 ? levelUpPoints + 5 : levelUpPoints
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireBladeAssassin()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('blade-assassin-sc metadata and overview', () => {
  it('has the expected build identity, versions and unique sourced metadata', () => {
    expect(build.id).toBe('blade-assassin-sc')
    expect(build.name).toBe('Blade Assassin')
    expect(build.classId).toBe('assassin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary).toMatch(/Softcore Blade Assassin/)
    expect(build.summary).toMatch(/Blade Sentinel from level 6/)
    expect(build.summary).toMatch(/Blade Fury from 18/)
    expect(build.summary).toMatch(/Death Sentry/)
    expect(build.summary).toMatch(/Fade, Cloak of Shadows and Mind Blast/)
    expect(build.summary).toMatch(/no block target/)
    expect(build.summary).toMatch(/Vitality/)

    expect(build.sources).toHaveLength(10)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    const urls = build.sources.map((source) => source.url)
    expect(new Set(urls).size, 'unique source urls').toBe(urls.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    expect(build.sources.filter((source) => source.kind === 'video')).toHaveLength(7)
    expect(build.sources.filter((source) => source.kind === 'article')).toHaveLength(3)
    expect(urls).toContain('https://maxroll.gg/d2/guides/blade-assassin')
    expect(urls).toContain('https://maxroll.gg/d2/guides/assassin-leveling')
    expect(urls).toContain('https://www.youtube.com/watch?v=jSIbEFXDscI')
    expect(urls).toContain('https://www.youtube.com/watch?v=Soua9sCyCbI')
    expect(urls).toContain('https://www.youtube.com/watch?v=GQSWVOmBR8U')
    expect(urls).toContain('https://www.youtube.com/watch?v=SEwVWcdgBUE')
    expect(urls).toContain('https://github.com/blizzhackers/d2data')

    const maxroll = sourceById.get('maxroll-blade-assassin')
    expect(maxroll?.kind).toBe('article')
    expect(maxroll?.author).toBe('MacroBioBoi')
    expect(maxroll?.updated).toBe('2026-11-13')

    expect(build.playstyleTags).toEqual([
      'Blade skills',
      'Physical damage',
      'Melee and ranged',
      'Death Sentry',
      'Crowd control',
      'Softcore friendly',
      'Gear friendly',
      'Solo friendly',
    ])
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why).toMatch(/physical Assassin that throws blades from range/)
    expect(build.overview.why).toMatch(/Blade Sentinel from level 6 and Blade Fury from 18/)
    expect(build.overview.why).toMatch(/Death Sentry corpse explosions/)
    expect(build.overview.strengths).toHaveLength(6)
    expect(build.overview.goodToKnow).toHaveLength(7)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, 'em-dash in overview line').not.toContain('\u2014')
    }
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }

    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/No respec is required/)
    expect(goodToKnow).toMatch(
      /Blade Fury applies crushing blow, open wounds and leech while Blade Sentinel does not/,
    )
    expect(goodToKnow).toMatch(/Attack rating is the real bottleneck/)
    expect(goodToKnow).toMatch(/Blade Shield uses weapon durability/)
    expect(goodToKnow).toMatch(/no block target/)
    expect(goodToKnow).toMatch(/fixed 5 frames per attack with a wind-up/)
    expect(goodToKnow).toMatch(/Cap cold, fire and lightning resistance at 75%/)

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line, 'em-dash in howToUse').not.toContain('\u2014')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('blade-assassin-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and clean guidance', () => {
    expect(phases.map((phase) => [phase.id, phase.fromLevel, phase.toLevel])).toEqual([
      ['start-act1', 1, 5],
      ['blade-sentinel-and-countess', 6, 11],
      ['sentinel-lines-and-act2', 12, 19],
      ['act3-to-act4-normal', 20, 26],
      ['end-of-normal-and-cows', 27, 38],
      ['nightmare-act1', 39, 45],
      ['nightmare-acts2-to4', 46, 55],
      ['nightmare-act5-and-hell-start', 56, 63],
      ['hell-acts1-to3', 64, 70],
      ['hell-acts4-to5', 71, 75],
    ])
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(new Set(phases.map((phase) => phase.id)).size, 'unique phase ids').toBe(phases.length)
    for (let index = 0; index < phases.length; index += 1) {
      const phase = phases[index]
      expect(phase.fromLevel).toBeLessThanOrEqual(phase.toLevel)
      if (index > 0) expect(phase.fromLevel).toBe(phases[index - 1].toLevel + 1)
      expect(phase.title.trim(), `phase ${phase.id} title`).not.toBe('')
      expect(phase.play.length, `${phase.id} play`).toBeGreaterThan(0)
      expect(phase.wear.length, `${phase.id} wear`).toBeGreaterThan(0)
      expect(phase.lookFor.length, `${phase.id} lookFor`).toBeGreaterThan(0)
      expect(phase.sources.length, `${phase.id} sources`).toBeGreaterThan(0)
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy)\b/i,
        )
        expect(line, `numbered point allocation in ${context}`).not.toMatch(
          /\b(?:1|one|\d+|all\s+5)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
        expect(line, `historical wording in ${context}`).not.toMatch(
          /\b(?:was|were|previously|used to|formerly|old guide|in the past|was changed|has changed|outdated|legacy)\b/i,
        )
      }
    }
    const phaseText = phases
      .flatMap((phase) => [...phase.play, ...phase.wear, ...phase.lookFor])
      .join('\n')
    expect(phaseText).toMatch(/Blade Sentinel/)
    expect(phaseText).toMatch(/Blade Fury/)
    expect(phaseText).toMatch(/Countess/)
    expect(phaseText).toMatch(/Ormus/)
    expect(phaseText).toMatch(/Lower Kurast/)
    expect(phaseText).toMatch(/players 8/)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('blade-assassin-sc')
      expect(page.buildName).toBe('Blade Assassin')
      expect(page.classId).toBe('assassin')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
      expect(page.howToUse).toEqual(build.howToUse)

      const expectedPhase = phases.find(
        (phase) => page.level >= phase.fromLevel && page.level <= phase.toLevel,
      )
      expect(expectedPhase, `phase for level ${page.level}`).toBeDefined()
      expect(page.phase.id).toBe(expectedPhase?.id)
      expect(page.phase.title).toBe(expectedPhase?.title)

      expect(page.actions.length, `level ${page.level} actions`).toBeGreaterThan(0)
      for (const action of page.actions) {
        expect(action.trim(), `level ${page.level} action`).not.toBe('')
        expect(action, `level ${page.level} placeholder`).not.toMatch(/check the item tooltip/i)
        expect(action, `level ${page.level} em-dash`).not.toContain('\u2014')
      }

      expect(page.sources.length, `level ${page.level} sources`).toBeGreaterThan(0)
      const refs = collectRefs(page)
      for (const ref of refs) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `level ${page.level} source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label).toBe(source.label)
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
        if (ref.at !== undefined) {
          expect(source.kind).toBe('video')
          expect(ref.url.endsWith(`&t=${ref.at}s`), `level ${page.level} ${ref.url}`).toBe(true)
        }
      }

      for (const item of page.gear) {
        const context = `level ${page.level} ${item.item}`
        expect(item.level, `${context} level`).toBe(page.level)
        expect(item.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(item.statCheck?.trim(), `${context} statCheck`).not.toBe('')
        expect(item.sources.length, `${context} sources`).toBeGreaterThan(0)
      }

      for (const item of page.currentGear) {
        const context = `level ${page.level} current gear ${item.item}`
        expect(item.level, `${context} level`).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `${context} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      }
      const currentSlots = page.currentGear.map((item) => item.slot)
      expect(new Set(currentSlots).size, `level ${page.level} unique current slots`).toBe(
        currentSlots.length,
      )

      for (const item of page.nextGear) {
        const context = `level ${page.level} next gear ${item.item}`
        expect(item.level, `${context} level`).toBeGreaterThan(page.level)
        expect(item.sources.length, `${context} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      }
      const nextLevels = page.nextGear.map((item) => item.level)
      expect(nextLevels, `level ${page.level} next gear order`).toEqual(
        [...nextLevels].sort((a, b) => a - b),
      )
      expect(page.nextGear.length, `level ${page.level} next gear count`).toBeLessThanOrEqual(2)
    }

    const level1 = pages[0]
    expect(level1.phase.title).toBe('Start in Act 1 Normal')
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      'Starting one-handed weapon',
      '3-row belt',
    ])
    expect(level1.actions).toEqual([
      'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level25 = pages[24]
    expect(level25.phase.title).toBe('Acts 3 and 4 Normal')
    expect(level25.quests.map((quest) => quest.id)).toContain('early-lam-esen')
    expect(level25.gear.map((item) => item.item)).toContain('Strength')

    const level75 = pages[74]
    expect(level75.phase.title).toBe('Hell Acts 4 and 5')
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('blade-assassin-sc skill accounting and Blade Fury prerequisites', () => {
  it('opens with Claw Mastery at 2, saves points for 6 and spends the Normal quest points into Blade Sentinel', () => {
    const level1 = pages[0]
    expect(level1.skillSteps).toEqual([])
    expect(level1.skillTotals).toEqual({})
    expect(level1.skillTotal).toBe(0)
    expect(level1.skillPoints).toEqual({
      levelUp: 0,
      quest: 0,
      newTotal: 0,
      questTotal: 0,
      totalAvailable: 0,
      questBreakdown: [],
    })

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Claw Mastery'])
    expect(level2.skillTotals).toEqual({ 'Claw Mastery': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Claw Mastery.')
    for (const level of [3, 4, 5]) {
      expect(pages[level - 1].skillTotals, `level ${level}`).toEqual({ 'Claw Mastery': 1 })
    }

    const level6 = pages[5]
    expect(
      level6.skillSteps.map((step) => ({ skill: step.skill, count: step.count ?? 1 })),
    ).toEqual([
      { skill: 'Burst of Speed', count: 1 },
      { skill: 'Blade Sentinel', count: 3 },
    ])
    expect(level6.skillTotals).toEqual({
      'Claw Mastery': 1,
      'Burst of Speed': 1,
      'Blade Sentinel': 3,
    })
    expect(level6.actions).toContain('Put 1 skill point into Burst of Speed.')
    expect(level6.actions).toContain('Put 3 skill points into Blade Sentinel.')
    expect(level6.skillTotal).toBe(5)

    const den = pages[8]
    const denStep = den.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Blade Sentinel')
    expect(den.skillTotals['Blade Sentinel']).toBe(7)
    expect(den.actions).toContain('Put the Den of Evil quest point into Blade Sentinel.')
    expect(den.actions.some((action) => /^Complete Den of Evil/.test(action))).toBe(false)

    const radament = pages[12]
    const radamentStep = radament.skillSteps.find((step) => step.quest === 'radament')
    expect(radamentStep?.skill).toBe('Blade Sentinel')
    expect(radament.skillTotals['Blade Sentinel']).toBe(12)
    expect(radament.actions).toContain('Put the Radament quest point into Blade Sentinel.')
    expect(radament.actions.some((action) => /^Complete Radament/.test(action))).toBe(false)

    const izual = pages[18]
    const izualStep = izual.skillSteps.find((step) => step.quest === 'izual')
    expect(izualStep?.skill).toBe('Blade Sentinel')
    expect(izualStep?.count).toBe(2)
    expect(izual.skillTotals['Blade Sentinel']).toBe(20)
    expect(izual.actions).toContain('Put both Izual quest points into Blade Sentinel.')
    expect(izual.actions.some((action) => /^Complete Izual/.test(action))).toBe(false)
    expect(izual.skillPoints.questTotal).toBe(4)
    expect(izual.skillTotal).toBe(22)
  })

  it('takes Fire Blast and Wake of Fire before Blade Fury and respects every blade prerequisite', () => {
    const level20 = pages[19]
    expect(level20.skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(level20.skillTotals['Fire Blast']).toBe(1)
    expect(level20.skillTotals['Wake of Fire']).toBeUndefined()
    expect(level20.skillTotals['Blade Fury']).toBeUndefined()
    expect(level20.actions).toContain('Put 1 skill point into Fire Blast.')

    const level21 = pages[20]
    expect(level21.skillSteps.map((step) => step.skill)).toEqual(['Wake of Fire'])
    expect(level21.skillTotals['Fire Blast']).toBe(1)
    expect(level21.skillTotals['Wake of Fire']).toBe(1)
    expect(level21.skillTotals['Blade Fury']).toBeUndefined()
    expect(level21.actions).toContain('Put 1 skill point into Wake of Fire.')
    expect(level21.skillTotal).toBe(24)

    const level22 = pages[21]
    expect(level22.skillSteps.map((step) => step.skill)).toEqual(['Blade Fury'])
    expect(level22.skillTotals).toMatchObject({
      'Claw Mastery': 1,
      'Burst of Speed': 1,
      'Blade Sentinel': 20,
      'Fire Blast': 1,
      'Wake of Fire': 1,
      'Blade Fury': 1,
    })
    expect(level22.actions).toContain('Put 1 skill point into Blade Fury.')
    const bladeFuryStep = level22.skillSteps[0]
    expect(bladeFuryStep.note).toMatch(/Blade Fury unlocks at 18/)
    expect(bladeFuryStep.sources.length).toBeGreaterThan(0)
    for (const ref of bladeFuryStep.sources) {
      expect(sourceById.has(ref.sourceId), `blade fury source ${ref.sourceId}`).toBe(true)
    }

    const preRespecSteps = build.skillPlan.preRespec
    expect(
      preRespecSteps.filter((step) => step.skill === 'Blade Fury').every((step) => step.level >= 22),
    ).toBe(true)
    expect(
      preRespecSteps.filter((step) => step.skill === 'Blade Shield').every((step) => step.level >= 42),
    ).toBe(true)
    expect(
      preRespecSteps.filter((step) => step.skill === 'Death Sentry').every((step) => step.level >= 65),
    ).toBe(true)

    const level42 = pages[41]
    expect(level42.skillSteps.map((step) => step.skill)).toEqual(['Blade Shield'])
    expect(level42.skillTotals['Blade Fury']).toBe(20)
    expect(level42.skillTotals['Blade Shield']).toBe(1)

    const level65 = pages[64]
    expect(level65.skillSteps.map((step) => step.skill)).toEqual(['Death Sentry'])
    expect(level65.skillTotals).toMatchObject({
      'Fire Blast': 1,
      'Shock Web': 1,
      'Charged Bolt Sentry': 1,
      'Lightning Sentry': 1,
      'Death Sentry': 1,
    })
  })

  it('maxes Blade Sentinel, Blade Fury and Blade Shield in order and completes 77 points at 74', () => {
    expect(pages[18].skillTotals['Blade Sentinel']).toBe(20)

    for (let level = 22; level <= 41; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Blade Fury'])
      expect(page.skillTotals['Blade Fury'], `level ${level} Blade Fury`).toBe(level - 21)
    }
    expect(pages[40].skillTotals['Blade Fury']).toBe(20)
    expect(pages[40].skillTotal).toBe(44)

    for (let level = 42; level <= 61; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Blade Shield'])
      expect(page.skillTotals['Blade Shield'], `level ${level} Blade Shield`).toBe(level - 41)
    }
    expect(pages[60].skillTotals['Blade Shield']).toBe(20)
    expect(pages[60].skillTotal).toBe(64)

    expect(pages[61].skillSteps.map((step) => step.skill)).toEqual(['Shock Web'])
    expect(pages[62].skillSteps.map((step) => step.skill)).toEqual(['Charged Bolt Sentry'])
    expect(pages[63].skillSteps.map((step) => step.skill)).toEqual(['Lightning Sentry'])

    for (let level = 65; level <= 70; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Death Sentry'])
      expect(page.skillTotals['Death Sentry'], `level ${level} Death Sentry`).toBe(level - 64)
    }
    expect(pages[69].skillTotals['Death Sentry']).toBe(6)
    expect(pages[70].skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(pages[70].skillTotals['Fire Blast']).toBe(2)
    expect(pages[71].skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(pages[71].skillTotals['Fire Blast']).toBe(3)
    expect(pages[72].skillSteps.map((step) => step.skill)).toEqual(['Psychic Hammer'])
    expect(pages[73].skillSteps.map((step) => step.skill)).toEqual(['Cloak of Shadows'])
    expect(pages[73].skillTotal).toBe(77)
    expect(pages[73].skillTotals).toEqual({
      'Claw Mastery': 1,
      'Burst of Speed': 1,
      'Blade Sentinel': 20,
      'Fire Blast': 3,
      'Wake of Fire': 1,
      'Blade Fury': 20,
      'Shock Web': 1,
      'Charged Bolt Sentry': 1,
      'Lightning Sentry': 1,
      'Blade Shield': 20,
      'Death Sentry': 6,
      'Psychic Hammer': 1,
      'Cloak of Shadows': 1,
    })
    expect(pages[73].skillTotals['Fade']).toBeUndefined()
  })

  it('handles the optional level 75 respec with exactly 78 points and all prerequisites', () => {
    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      'Claw Mastery': 1,
      'Burst of Speed': 1,
      'Blade Sentinel': 20,
      'Blade Fury': 20,
      'Blade Shield': 20,
      'Fire Blast': 3,
      'Wake of Fire': 1,
      'Shock Web': 1,
      'Charged Bolt Sentry': 1,
      'Lightning Sentry': 1,
      'Death Sentry': 6,
      'Psychic Hammer': 1,
      'Cloak of Shadows': 1,
      Fade: 1,
    }
    expect(build.skillPlan.respecLevel).toBe(75)
    expect(build.skillPlan.preRespec.some((step) => step.level === 75)).toBe(false)
    expect(level75.skillSteps).toHaveLength(14)
    expect(level75.skillSteps.every((step) => step.level === 75)).toBe(true)
    expect(level75.skillSteps.every((step) => step.derived === true)).toBe(true)
    expect(groupSkillSteps(level75.skillSteps)).toEqual(expectedTotals)
    expect(level75.skillTotals).toEqual(expectedTotals)
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
      respec: true,
      respecTotal: 78,
    })
    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toBe(build.skillPlan.respecNote)
    expect(level75.respec?.note).toMatch(/No respec is needed to level with blades/)
    expect(level75.respec?.note).toMatch(/78 points are 74 level-up points plus the 4 Normal quest points/)
    expect(level75.respec?.note).toMatch(
      /extra Burst of Speed, Weapon Block or Dexterity points/,
    )
    expect(level75.respec?.note).toMatch(/fire-trap leveling guide/)
    expect(level75.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level75.respec?.sources ?? []) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level75.actions[0], `respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level75.actions.some((action) => /^Complete Akara respec/.test(action))).toBe(false)
    expect(level75.quests.some((quest) => quest.id === 'late-akara-respec')).toBe(true)
    expect(level75.skillTotals['Fade']).toBe(1)
    expect(level75.skillTotals['Claw Mastery']).toBe(1)
    expect(level75.skillTotals['Burst of Speed']).toBe(1)
    expect(level75.skillTotals['Blade Fury']).toBe(20)
    expect(level75.skillTotals['Blade Sentinel']).toBe(20)
    expect(level75.skillTotals['Blade Shield']).toBe(20)
  })

  it('never exceeds 20 points and spends every available skill point from level 6 onward', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
      }
      if (page.level >= 2 && page.level <= 5) {
        expect(page.skillTotal, `level ${page.level} saved points`).toBe(1)
        expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(
          page.level - 1,
        )
      } else {
        expect(page.skillTotal, `level ${page.level} spent`).toBe(
          page.level - 1 + page.skillPoints.questTotal,
        )
        expect(page.skillTotal, `level ${page.level} available`).toBe(
          page.skillPoints.totalAvailable,
        )
      }
      expect(page.skillPoints.newTotal, `level ${page.level} new points`).toBe(
        page.skillPoints.levelUp + page.skillPoints.quest,
      )
    }
  })

  it('deduplicates quest actions at quest levels', () => {
    for (const page of pages) {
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
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }
  })
})

describe('blade-assassin-sc Blade Fury, Blade Sentinel and Death Sentry mechanics notes', () => {
  const noteByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))

  it('documents blade damage fractions, one-handed weapons and the two Blade Sentinel modifier rules', () => {
    const damage = noteByTitle.get('Blade skills use weapon damage')
    expect(damage, 'blade damage note').toBeDefined()
    expect(damage?.text).toMatch(/75% of weapon damage/)
    expect(damage?.text).toMatch(/10% synergy damage per level/)
    expect(damage?.text).toMatch(/3\/8 damage penalty/)
    expect(damage?.text).toMatch(/stay one-handed/)

    const patterns = noteByTitle.get('Blade Sentinel patterns')
    expect(patterns?.text).toMatch(/once per second/)
    expect(patterns?.text).toMatch(/five sentinels hit five times per second/)

    const modifiers = noteByTitle.get('Blade Sentinel modifiers')
    expect(modifiers?.text).toMatch(/min and max damage/)
    expect(modifiers?.text).toMatch(/Crushing blow, open wounds, leech and chance to cast do not work on it/)

    const fury = noteByTitle.get('Blade Fury is your single target')
    expect(fury?.text).toMatch(
      /Blade Fury unlocks at 18 once Blade Sentinel, Fire Blast and Wake of Fire have a point/,
    )
    expect(fury?.text).toMatch(
      /crushing blow, open wounds, leech, knockback, slows target, freeze, prevent monster heal, chance to cast on kill and mana or life after kill/,
    )

    for (const title of [
      'Blade skills use weapon damage',
      'Blade Sentinel patterns',
      'Blade Sentinel modifiers',
      'Blade Fury is your single target',
    ]) {
      const note = noteByTitle.get(title)
      expect(note?.sources.length, `${title} sources`).toBeGreaterThan(0)
      expect(note?.text, `${title} em-dash`).not.toContain('\u2014')
      for (const ref of note?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${title} source ${ref.sourceId}`).toBe(true)
      }
    }
  })

  it('documents the 5-frame Blade Fury wind-up, Death Sentry mechanics and the Blade Shield durability warning', () => {
    const frames = noteByTitle.get('Blade Fury frames and wind-up')
    expect(frames?.text).toMatch(/fixed 5 frames per attack with a short wind-up even when frozen/)
    expect(frames?.text).toMatch(/attack speed only speeds up Blade Sentinel and setup/)

    const sentry = noteByTitle.get('Death Sentry is the AOE')
    expect(sentry?.text).toMatch(/40 to 80% of monster base life split fire and physical/)
    expect(sentry?.text).toMatch(/cannot be blocked and does not scale with player count/)
    expect(sentry?.text).toMatch(/31 frames/)
    expect(sentry?.text).toMatch(/one extra shot per 3 Fire Blast points, up to 11 shots/)

    const shield = noteByTitle.get('Blade Shield durability warning')
    expect(shield?.text).toMatch(/only blade skill that uses weapon durability/)
    expect(shield?.text).toMatch(/never cast it with an ethereal weapon/)
    expect(shield?.text).toMatch(/ethereal Plague Scissors Suwayyah/)

    const level75 = noteByTitle.get('Level 75 and the Endgame page')
    expect(level75?.text).toMatch(/78 skill points and 375 stat points/)
    expect(level75?.text).toMatch(/5 Normal Lam Esen points/)
    expect(level75?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(level75?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)

    for (const note of build.milestones.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
  })
})

describe('blade-assassin-sc stats and rationale', () => {
  const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }

  it('uses Assassin base stats and gives 5 stat points per level plus 10 at level 25', () => {
    expect(CLASS_BASE_STATS.assassin).toEqual(assassinBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(assassinBase)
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
        expect(allocationTotal(page.statPoints.allocation), 'level 25 Lam Esen points').toBe(10)
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }

    expect(pages[1].statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(pages[3].statPoints.allocation).toEqual({
      strength: 5,
      dexterity: 0,
      vitality: 0,
      energy: 0,
    })
    expect(pages[24].statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 10,
      energy: 0,
    })
    expect(pages[24].statTotals).toEqual({
      strength: 45,
      dexterity: 20,
      vitality: 60,
      energy: 0,
    })
    expect(pages[24].characterStats).toEqual({
      strength: 65,
      dexterity: 40,
      vitality: 80,
      energy: 25,
    })
  })

  it('meets the Dexterity 59 target at level 38 and the 102 Strength target at level 60', () => {
    const level17 = pages[16]
    expect(level17.characterStats).toMatchObject({ strength: 45, dexterity: 35 })

    const level38 = pages[37]
    expect(level38.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 4,
      vitality: 1,
      energy: 0,
    })
    expect(level38.statTotals).toEqual({
      strength: 45,
      dexterity: 39,
      vitality: 106,
      energy: 0,
    })
    expect(level38.characterStats).toEqual({
      strength: 65,
      dexterity: 59,
      vitality: 126,
      energy: 25,
    })
    expect(level38.statRuleNote).toMatch(
      /Level 38: put four points into Dexterity and one into Vitality for 59 total Dexterity/,
    )
    expect(level38.statRuleNote).toMatch(/Quhab 57\/57/)

    const level60 = pages[59]
    expect(level60.statPoints.allocation).toEqual({
      strength: 2,
      dexterity: 0,
      vitality: 3,
      energy: 0,
    })
    expect(level60.characterStats).toMatchObject({ strength: 102, dexterity: 59 })
  })

  it('reaches 375 stat points at level 75 with the optional respec totals and rationale note', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 82,
      dexterity: 39,
      vitality: 254,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(/optional level 75 respec gives 375 stat points/)
    expect(plan.respecNote).toMatch(/370 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/82 into Strength for 102 total/)
    expect(plan.respecNote).toMatch(/39 into Dexterity for 59 total/)
    expect(plan.respecNote).toMatch(/0 into Energy/)
    expect(plan.respecNote).toMatch(/254 into Vitality for 274 total before gear/)
    expect(plan.respecNote).toMatch(
      /10 Nightmare and Hell Lam Esen points add 10 more Vitality later/,
    )
    expect(plan.respecNote).toMatch(/Monarch at 156 Strength/)
    expect(plan.respecNote).toMatch(/Scissors Suwayyah at 118\/118/)
    expect(plan.respecNote).toMatch(/Phase Blade at 136 Dexterity/)
    expect(plan.respecNote).toMatch(/Fanged Knife at 86 Dexterity/)
    expect(plan.respecNote).toMatch(/Softcore has no block target|Strength and Dexterity only unlock gear/)

    const level74 = pages[73]
    expect(level74.statTotals).toEqual({
      strength: 82,
      dexterity: 39,
      vitality: 249,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)
    expect(level74.characterStats).toEqual({
      strength: 102,
      dexterity: 59,
      vitality: 269,
      energy: 25,
    })
    expect(level74.statRuleNote).toMatch(/at level 74 you have 370 points/)

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 82,
      dexterity: 39,
      vitality: 254,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 375,
    })
    expect(level75.characterStats).toEqual({
      strength: 102,
      dexterity: 59,
      vitality: 274,
      energy: 25,
    })
    expect(level75.statRuleNote).toBe(plan.respecNote)
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 254 points into Vitality and 82 into Strength and 39 into Dexterity.',
    )
    expect(level75.statPoints.respecTotal).toBe(375)
  })

  it('covers every level 2 to 75 with stat rules and includes the level 25 Lam Esen rule', () => {
    const plan = build.statPlan
    expect(plan.early.length).toBeGreaterThan(0)
    expect(plan.late.length).toBeGreaterThan(0)
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 74; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 75; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    const lamEsen = plan.early.find((rule) => rule.id === 'early-lam-esen-vitality')
    expect(lamEsen, 'Lam Esen rule').toBeDefined()
    expect(lamEsen?.fromLevel).toBe(25)
    expect(lamEsen?.toLevel).toBe(25)
    expect(lamEsen?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(lamEsen?.description).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)\. Put them into Vitality/,
    )
    expect(lamEsen?.description).toMatch(/carry into the level 75 respec/)

    const level25 = pages[24]
    expect(level25.statRuleNote).toMatch(/Levels 25-29: put all five points into Vitality/)
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)

    const level2 = pages[1]
    expect(level2.statRuleNote).toMatch(/Levels 2-3: put all five points into Vitality/)
    const level4 = pages[3]
    expect(level4.statRuleNote).toMatch(
      /Level 4: put all five points into Strength for 25 total Strength to wear a 3-row belt/,
    )
    const level17 = pages[16]
    expect(level17.statRuleNote).toMatch(
      /Level 17: put all five points into Dexterity for 35 total Dexterity, completing the Flail 41 Strength and 35 Dexterity requirement/,
    )
  })

  it('defines four non-derived stat rationales with softcore facts and valid sources', () => {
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
      for (const ref of item.sources) {
        expect(sourceById.has(ref.sourceId), `${item.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byStat = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    expect(byStat.get('Strength')).toMatch(/Strength mostly unlocks gear/)
    expect(byStat.get('Strength')).toMatch(/0\.75% enhanced damage per point of Strength/)
    expect(byStat.get('Strength')).toMatch(/82 points for 102 total Strength/)
    expect(byStat.get('Strength')).toMatch(/25.*70.*95.*85/s)
    expect(byStat.get('Strength')).toMatch(/Monarch at 156/)
    expect(byStat.get('Strength')).toMatch(/Scissors Suwayyah at 118\/118/)

    expect(byStat.get('Dexterity')).toMatch(/ToHitFactor of 15/)
    expect(byStat.get('Dexterity')).toMatch(/0\.75% enhanced damage per point on claws/)
    expect(byStat.get('Dexterity')).toMatch(/no softcore block target/)
    expect(byStat.get('Dexterity')).toMatch(/39 points for 59 total Dexterity/)
    expect(byStat.get('Dexterity')).toMatch(/Quhab 57\/57/)
    expect(byStat.get('Dexterity')).toMatch(/Long Sword at 39/)
    expect(byStat.get('Dexterity')).toMatch(/Flail at 35/)

    expect(byStat.get('Vitality')).toMatch(/3 life per point/)
    expect(byStat.get('Vitality')).toMatch(/default dump for every spare point/)
    expect(byStat.get('Vitality')).toMatch(/254 points to Vitality/)
    expect(byStat.get('Vitality')).toMatch(/5 Normal Lam Esen points/)
    expect(byStat.get('Vitality')).toMatch(/274 total Vitality before gear/)
    expect(byStat.get('Vitality')).toMatch(/284 after the Nightmare and Hell Lam Esen points/)

    expect(byStat.get('Energy')).toMatch(/Base 25 Energy is enough/)
    expect(byStat.get('Energy')).toMatch(/cost 7 to 8 mana early/)
    expect(byStat.get('Energy')).toMatch(/Insight on the mercenary/)
    expect(byStat.get('Energy')).toMatch(/No source puts points into Energy, so the plan allocates 0/)

    const firstPage = pages[0]
    for (let level = 1; level <= build.lastLevel; level += 1) {
      const page = pages[level - 1]
      expect(page.statRationale.map((item) => item.stat), `level ${level}`).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])
      const pageKeys = new Set(page.sources.map(refKey))
      for (const [index, item] of page.statRationale.entries()) {
        const original = plan.statRationale[index]
        expect(item.why).toBe(original.why)
        expect(item.derived).toBeUndefined()
        expect(item.sources).toHaveLength(original.sources.length)
        for (const ref of item.sources) {
          expect(ref.label.trim()).not.toBe('')
          expect(ref.url).toMatch(/^https?:\/\//)
          expect(pageKeys.has(refKey(ref)), `level ${level} ${item.stat} ${refKey(ref)}`).toBe(true)
        }
      }
      if (level === 1) {
        expect(page.statRationale).toEqual(firstPage.statRationale)
      }
    }
  })

  it('defines requirement reminders with the expected gear numbers and no internal wording', () => {
    const plan = build.statPlan
    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(/Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy/)
    expect(reminder).toMatch(/level 75 plan totals 375 points, including the 5 Normal Lam Esen points/)
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\) at level 25/,
    )
    expect(reminder).toMatch(
      /Nightmare and Hell add 10 more stat points \(5 per difficulty\) on the Endgame page, put them into Vitality/,
    )
    expect(reminder).toMatch(/Katar 20\/20/)
    expect(reminder).toMatch(/Quhab 57\/57 level 21/)
    expect(reminder).toMatch(/Greater Talons 79\/79 level 37/)
    expect(reminder).toMatch(/Suwayyah 99\/99 level 44/)
    expect(reminder).toMatch(/Scissors Suwayyah 118\/118 level 64/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Long Sword 55\/39/)
    expect(reminder).toMatch(/Phase Blade 25 Strength and 136 Dexterity at level 54/)
    expect(reminder).toMatch(/Twin Axe 85 Strength at level 25/)
    expect(reminder).toMatch(/Naga 121 Strength at level 25/)
    expect(reminder).toMatch(/Kite Shield 47/)
    expect(reminder).toMatch(/Bone Shield 25/)
    expect(reminder).toMatch(/Monarch 156\/level 54/)
    expect(reminder).toMatch(/Battle Boots 95 at level 25/)
    expect(reminder).toMatch(/War Boots 125 at level 25/)
    expect(reminder).toMatch(/Bill 95 Strength at level 25/)
    expect(reminder).toMatch(/Thresher 152\/118 at level 53/)
    expect(reminder).toMatch(/The plan meets 25 Strength at level 4, 50 total at level 18 for Kite Shield 47/)
    expect(reminder).toMatch(/Dexterity meets 35 total at level 17 for the Flail, 50 total at level 31 and 59 total at level 38/)
    expect(reminder).toMatch(/Energy gets no points/)
    expect(reminder).not.toMatch(/check the item tooltip/i)
    expect(reminder).not.toMatch(/curated runeword list/i)
    expect(reminder).not.toMatch(/no source mentions it/i)

    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })

  it('uses direct wording with no placeholders, internal meta wording or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `check quest log in ${context}`).not.toMatch(/check the quest log/i)
      expect(text, `quest-log placeholder in ${context}`).not.toMatch(/quest log/i)
      expect(text, `curated runeword wording in ${context}`).not.toMatch(/curated runeword list/i)
      expect(text, `internal mode wording in ${context}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
      )
      expect(text, `separate build entry wording in ${context}`).not.toMatch(
        /separate build entry/i,
      )
      expect(text, `at the desk wording in ${context}`).not.toMatch(/at the desk/i)
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(/check the item tooltip/i)
      expect(text, `no source wording in ${context}`).not.toMatch(/no source mentions it/i)
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })
})
