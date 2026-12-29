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

function requireTrapsinSc(): CharacterBuild {
  const build = findBuildById('trapsin-sc')
  if (!build) throw new Error('Missing trapsin-sc build')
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

const build = requireTrapsinSc()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('trapsin-sc metadata and overview', () => {
  it('has the expected build identity, softcore mode, version list and metadata', () => {
    expect(build.id).toBe('trapsin-sc')
    expect(build.name).toBe('Trap Assassin')
    expect(build.classId).toBe('assassin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)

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

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    expect(build.playstyleTags).toContain('Softcore friendly')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Lightning Sentry|lightning traps/i)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
      expect(line, 'em-dash in overview goodToKnow').not.toContain('\u2014')
    }
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })

  it('is a distinct softcore build rather than the hardcore Trap Assassin', () => {
    const hardcore = findBuildById('trapsin-hc')
    expect(hardcore, 'trapsin-hc exists').toBeDefined()
    if (!hardcore) return
    expect(hardcore.id).toBe('trapsin-hc')
    expect(hardcore.mode).toBe('hardcore')
    expect(hardcore.name).toBe(build.name)
    expect(hardcore.classId).toBe(build.classId)
    expect(build.id).not.toBe(hardcore.id)
    expect(build.summary).not.toBe(hardcore.summary)
    expect(hardcore.summary).toMatch(/Hardcore/)
    expect(build.playstyleTags).not.toContain('Hardcore friendly')
    expect(hardcore.playstyleTags).toContain('Hardcore friendly')
    expect(pages[0].mode).toBe('softcore')
    expect(pages[0].summary).toMatch(/Softcore/)

    const softcoreRespec = pages[37].skillTotals
    const hardcoreRespec = resolveBuildLevel(hardcore, 38).skillTotals
    expect(softcoreRespec['Claw Mastery']).toBe(1)
    expect(softcoreRespec['Psychic Hammer']).toBe(1)
    expect(softcoreRespec['Charged Bolt Sentry']).toBe(8)
    expect(hardcoreRespec['Claw Mastery']).toBe(1)
    expect(hardcoreRespec['Psychic Hammer']).toBe(1)
    expect(hardcoreRespec['Charged Bolt Sentry']).toBe(8)
    const softcoreLevel40 = pages[39]
    const hardcoreLevel40 = resolveBuildLevel(hardcore, 40)
    expect(softcoreLevel40.skillTotals['Charged Bolt Sentry']).toBe(10)
    expect(softcoreLevel40.skillTotals['Lightning Sentry']).toBe(15)
    expect(hardcoreLevel40.skillTotals['Charged Bolt Sentry']).toBe(8)
    expect(hardcoreLevel40.skillTotals['Lightning Sentry']).toBe(17)
    expect(pages[37].statPoints.respecTotal).toBe(190)
    expect(resolveBuildLevel(hardcore, 38).statPoints.respecTotal).toBe(190)
    expect(resolveBuildLevel(hardcore, 38).statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 162,
      energy: 0,
    })
    expect(resolveBuildLevel(hardcore, 38).characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 182,
      energy: 25,
    })

    const softcoreLevel75 = pages[74]
    const hardcoreLevel75 = resolveBuildLevel(hardcore, 75)
    expect(allocationTotal(softcoreLevel75.statTotals)).toBe(375)
    expect(allocationTotal(hardcoreLevel75.statTotals)).toBe(375)
    expect(hardcoreLevel75.statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 347,
      energy: 0,
    })
    expect(hardcoreLevel75.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 367,
      energy: 25,
    })
  })
})

describe('trapsin-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and clean guidance', () => {
    expect(phases.length).toBeGreaterThan(0)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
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
          /\b(?:used to|previously|formerly|old guide|in the past|was changed|has changed|outdated|legacy)\b/i,
        )
      }
    }
    expect(phases.find((phase) => phase.fromLevel <= 38 && phase.toLevel >= 38)?.id).toBe(
      'nightmare-act1-to-3',
    )
    expect(phases.find((phase) => phase.fromLevel <= 39 && phase.toLevel >= 39)?.id).toBe(
      'lightning-switch-act4',
    )
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('trapsin-sc')
      expect(page.buildName).toBe('Trap Assassin')
      expect(page.classId).toBe('assassin')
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
        expect(action, `level ${page.level} placeholder`).not.toMatch(/check the item tooltip/i)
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

      for (const item of page.currentGear) {
        expect(
          item.level,
          `level ${page.level} current gear ${item.item}`,
        ).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const currentSlots = page.currentGear.map((item) => item.slot)
      expect(new Set(currentSlots).size, `level ${page.level} unique current slots`).toBe(
        currentSlots.length,
      )

      for (const item of page.nextGear) {
        expect(
          item.level,
          `level ${page.level} next gear ${item.item}`,
        ).toBeGreaterThan(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const nextLevels = page.nextGear.map((item) => item.level)
      expect(nextLevels, `level ${page.level} next gear order`).toEqual(
        [...nextLevels].sort((a, b) => a - b),
      )
      expect(page.nextGear.length, `level ${page.level} next gear count`).toBeLessThanOrEqual(2)
    }

    const level1 = pages[0]
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Dagger', '3-row belt'])
    expect(level1.phase.title).toBe('Start in Act 1 Normal')
    expect(level1.actions).toContain(
      'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )

    const level75 = pages[74]
    expect(level75.phase.title).toBe('Hell Acts 4 and 5')
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('trapsin-sc skill accounting', () => {
  it('follows the fire leveling plan before the level 38 respec', () => {
    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(level2.skillTotals).toEqual({ 'Fire Blast': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Fire Blast.')

    const level5 = pages[4]
    const clawMastery = level5.skillSteps.find((step) => step.skill === 'Claw Mastery')
    expect(clawMastery).toMatchObject({ quest: 'den-of-evil', level: 5 })
    expect(level5.skillTotals['Claw Mastery']).toBe(1)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Claw Mastery.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    expect(pages[10].skillTotals['Burst of Speed']).toBe(5)

    const level14 = pages[13]
    expect(level14.skillTotals['Wake of Fire']).toBe(3)
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Fire Blast')
    expect(level14.actions).toContain('Put the Radament quest point into Fire Blast.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level25 = pages[24]
    expect(level25.skillTotals['Wake of Fire']).toBe(14)
    const izual = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Fire Blast')
    expect(izual?.count).toBe(2)
    expect(level25.actions).toContain('Put 1 skill point into Wake of Fire.')
    expect(level25.actions).toContain('Put both Izual quest points into Fire Blast.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level25.skillPoints.questTotal).toBe(4)
    expect(level25.skillTotal).toBe(28)

    const level31 = pages[30]
    expect(level31.skillTotals['Wake of Fire']).toBe(20)

    const level37 = pages[36]
    expect(level37.skillTotals).toEqual({
      'Fire Blast': 14,
      'Claw Mastery': 1,
      'Burst of Speed': 5,
      'Wake of Fire': 20,
    })
    expect(level37.skillTotal).toBe(40)

    const preRespecTotal = build.skillPlan.preRespec.reduce(
      (sum, step) => sum + (step.count ?? 1),
      0,
    )
    expect(preRespecTotal).toBe(41)
    expect(build.skillPlan.preRespec.some((step) => step.level === 38 && step.skill === 'Fire Blast')).toBe(
      true,
    )
  })

  it('handles the legal level 38 respec with 41 points including all four prerequisites and Charged Bolt Sentry 8', () => {
    const level38 = pages[37]
    const expectedTotals: Record<string, number> = {
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
      'Burst of Speed': 3,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Fire Blast': 1,
      'Shock Web': 1,
      'Charged Bolt Sentry': 8,
      'Lightning Sentry': 15,
      'Death Sentry': 9,
    }
    expect(groupSkillSteps(level38.skillSteps)).toEqual(expectedTotals)
    expect(level38.skillTotals).toEqual(expectedTotals)
    expect(level38.skillTotal).toBe(41)
    expect(level38.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 41,
      respec: true,
      respecTotal: 41,
    })
    expect(level38.respec).toBeDefined()
    expect(level38.respec?.level).toBe(38)
    expect(level38.respec?.totalPoints).toBe(41)
    expect(level38.respec?.totalPoints).toBe(level38.level - 1 + level38.skillPoints.questTotal)
    expect(level38.respec?.note).toContain('41 points')
    expect(level38.respec?.note).toContain('37 level-up points')
    expect(level38.respec?.note).toContain('four Normal quest points')
    expect(level38.respec?.note).toContain(
      'one-point Claw Mastery, Psychic Hammer, Fire Blast and Shock Web prerequisites',
    )
    expect(level38.respec?.note).toContain('Charged Bolt Sentry starts at 8')
    expect(level38.respec?.note).toContain('levels 39 and 40')
    expect(level38.respec?.note).toContain('43-point printed list')
    expect(level38.respec?.sources.length).toBeGreaterThan(0)
    expect(level38.respec?.sources[0].label.trim()).not.toBe('')
    expect(
      level38.actions.some((action) =>
        /^Use the free Akara respec to reallocate 41 skill points:/.test(action),
      ),
    ).toBe(true)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(
        level38.actions[0],
        `level 38 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    expect(level38.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level38.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75', () => {
    for (const level of [39, 40]) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Charged Bolt Sentry',
      ])
      expect(page.skillTotals['Charged Bolt Sentry'], `level ${level} CBS`).toBe(level - 30)
    }
    expect(pages[39].skillTotals['Charged Bolt Sentry']).toBe(10)

    for (let level = 41; level <= 45; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Lightning Sentry',
      ])
      expect(page.skillTotals['Lightning Sentry'], `level ${level} LS`).toBe(level - 25)
    }
    expect(pages[44].skillTotals['Lightning Sentry']).toBe(20)

    for (let level = 46; level <= 55; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Charged Bolt Sentry',
      ])
      expect(page.skillTotals['Charged Bolt Sentry'], `level ${level} CBS`).toBe(level - 35)
    }
    expect(pages[54].skillTotals['Charged Bolt Sentry']).toBe(20)

    for (let level = 56; level <= 74; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Shock Web'])
      expect(page.skillTotals['Shock Web'], `level ${level} SW`).toBe(level - 54)
    }
    expect(pages[73].skillTotals['Shock Web']).toBe(20)

    const level75 = pages[74]
    expect(level75.skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(level75.skillTotals).toEqual({
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
      'Burst of Speed': 3,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Fire Blast': 2,
      'Shock Web': 20,
      'Charged Bolt Sentry': 20,
      'Lightning Sentry': 20,
      'Death Sentry': 9,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })

    for (const page of pages) {
      const expectedTotal = page.level - 1 + page.skillPoints.questTotal
      expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(expectedTotal)
      expect(page.skillTotal, `level ${page.level} spent`).toBe(expectedTotal)
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
    }
  })

  it('deduplicates quest actions at quest levels and keeps one action per quest', () => {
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
        const respecQuestFiltered = Boolean(page.respec) && quest.id === 'mid-akara-respec'
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }

    const level25 = pages[24]
    expect(level25.quests.map((quest) => quest.id)).toEqual(['early-izual', 'early-lam-esen'])
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.actions.some((action) => /^Complete Lam Esen's Tome\b/.test(action))).toBe(true)

    const level26 = pages[25]
    expect(level26.actions.some((action) => /^Complete Larzuk socket reward\b/.test(action))).toBe(
      true,
    )
    const level31 = pages[30]
    expect(level31.actions.some((action) => /^Complete Anya\b/.test(action))).toBe(true)
    const level66 = pages[65]
    expect(level66.actions.some((action) => /^Complete Charsi imbue\b/.test(action))).toBe(true)
  })
})

describe('trapsin-sc stats', () => {
  const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }

  it('uses Assassin base stats and gives 5 stat points per level except 10 at level 25', () => {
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
    expect(pages[24].statPoints.allocation).toEqual({
      strength: 3,
      dexterity: 0,
      vitality: 7,
      energy: 0,
    })
    expect(allocationTotal(pages[74].statTotals), 'level 75 total').toBe(375)
  })

  it('matches the level 38 respec and level 75 character stats', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(38)
    expect(plan.respecAllocation).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 162,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(190)
    expect(plan.respecNote).toMatch(/190 stat points/)
    expect(plan.respecNote).toMatch(/185 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/28 into Strength for 48 total/)
    expect(plan.respecNote).toMatch(/47 Strength Kite Shield/)
    expect(plan.respecNote).toMatch(/Softcore has no block target/)
    expect(plan.respecNote).toMatch(/Maxroll Hardcore instead adds Dexterity for 75% block with Stormshield \(156 Strength, level 73\)/)

    const lateRule = plan.late.find((rule) => rule.id === 'late-vitality')
    expect(lateRule, 'late vitality rule').toBeDefined()
    expect(lateRule?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(lateRule?.description).toMatch(/Levels 39-75:/)
    expect(lateRule?.description).toMatch(
      /At level 75 you have 375 points with 28 Strength, 0 Dexterity and 347 Vitality before gear/,
    )
    expect(lateRule?.description).not.toMatch(/48 Strength, 20 Dexterity and 347 Vitality/)
    const statRuleText = [
      plan.respecNote,
      ...plan.early.map((rule) => rule.description),
      ...plan.late.map((rule) => rule.description),
    ].join('\n')
    expect(statRuleText).not.toMatch(/48 Strength, 20 Dexterity and 347 Vitality/)

    const level25 = pages[24]
    expect(level25.statRuleNote).toMatch(/Level 25:/)
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome/)

    const level38 = pages[37]
    expect(level38.statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 162,
      energy: 0,
    })
    expect(allocationTotal(level38.statTotals)).toBe(190)
    expect(level38.statPoints.respec).toBe(true)
    expect(level38.statPoints.respecTotal).toBe(190)
    expect(level38.statRuleNote).toBe(plan.respecNote)
    expect(level38.actions).toContain(
      'Use the free respec to reallocate 190 stat points: 162 points into Vitality and 28 into Strength.',
    )
    expect(level38.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 182,
      energy: 25,
    })

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 347,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 367,
      energy: 25,
    })
  })

  it('defines the four non-derived stat rationales with softcore-specific facts and valid sources', () => {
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
    expect(byStat.get('Strength')).toMatch(/Gear requirements only/)
    expect(byStat.get('Strength')).toMatch(/Strength never increases trap or Fire Blast damage/)
    expect(byStat.get('Strength')).toMatch(/25 for a 3-row belt/)
    expect(byStat.get('Strength')).toMatch(/43 for a Crystal Sword/)
    expect(byStat.get('Strength')).toMatch(/48 for a Broad Sword/)
    expect(byStat.get('Strength')).toMatch(/47 for a Kite Shield/)
    expect(byStat.get('Strength')).toMatch(/79 for Greater Talons/)
    expect(byStat.get('Strength')).toMatch(/156 for a Monarch/)
    expect(byStat.get('Dexterity')).toMatch(/Gear and block only, never trap damage/)
    expect(byStat.get('Dexterity')).toMatch(/Base 20 covers the Spirit sword and Kite Shield path/)
    expect(byStat.get('Dexterity')).toMatch(/Long Sword needs 39/)
    expect(byStat.get('Dexterity')).toMatch(/Phase Blade 136/)
    expect(byStat.get('Dexterity')).toMatch(/79\/79 Greater Talons/)
    expect(byStat.get('Dexterity')).toMatch(/Softcore has no block target/)
    expect(byStat.get('Vitality')).toMatch(/3 life per point/)
    expect(byStat.get('Vitality')).toMatch(/Mind Blast and Cloak of Shadows/)
    expect(byStat.get('Vitality')).toMatch(/SC Nightmare respec kept 47 base Strength/)
    expect(byStat.get('Energy')).toMatch(/Base 25 Energy is enough/)
    expect(byStat.get('Energy')).toMatch(/Maxroll puts 10 points into Energy at levels 2-3/)
    expect(byStat.get('Energy')).toMatch(/trap kills do not give mana per kill/)
    expect(byStat.get('Energy')).toMatch(/no Energy after the respec/)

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
        expect(page.statRationale.map((item) => item.why)).toEqual(firstPage.statRationale.map((item) => item.why))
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
    expect(reminder).toMatch(/Level 11 reaches 25 Strength for a 3-row belt/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength/)
    expect(reminder).toMatch(/Kite Shield 47/)
    expect(reminder).toMatch(/Greater Talons 79\/79 level 37/)
    expect(reminder).toMatch(/Greater Claws 76\/76 level 33/)
    expect(reminder).toMatch(/Quhab 57\/57 level 21/)
    expect(reminder).toMatch(/Suwayyah 99\/99 level 44/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Long Sword Spirit needs 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/39 Dexterity costs 19 points over the base 20/)
    expect(reminder).toMatch(/55 Strength costs 7 more than the 48 Strength Broad Sword baseline/)
    expect(reminder).toMatch(/lays traps slightly faster/i)
    expect(reminder).toMatch(/Softcore has no block target/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more on the Endgame page/)
    expect(reminder).toMatch(/put them into Vitality/i)
    expect(reminder).not.toMatch(/check the item tooltip/i)
    expect(reminder).not.toMatch(/curated runeword list/i)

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
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })
})
