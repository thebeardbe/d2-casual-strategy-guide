import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  findBuildById,
  resolveBuildLevel,
  resolveBuildPhases,
} from './index'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireBowazon(): CharacterBuild {
  const build = findBuildById('bowazon-sc')
  if (!build) throw new Error('Missing bowazon-sc build')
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

function groupSkillSteps(
  steps: CharacterBuild['skillPlan']['postRespec'],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireBowazon()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('bowazon-sc metadata and overview', () => {
  it('has the expected build identity, version list, sources and humanised tags', () => {
    expect(build.id).toBe('bowazon-sc')
    expect(build.name).toBe('Physical Bowazon')
    expect(build.classId).toBe('amazon')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Physical Bowazon/i)
    expect(build.summary).toMatch(/level 37 respec/i)
    expect(build.summary).toMatch(/Strafe and Guided Arrow/i)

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
    expect(build.sources.some((source) => source.id === 'mrllama-bowazon-guide')).toBe(true)
    expect(build.sources.some((source) => source.id === 'maxroll-strafe-amazon')).toBe(true)
    expect(build.sources.some((source) => source.id === 'maxroll-multiple-shot-amazon')).toBe(true)
    expect(build.sources.some((source) => source.id === 'maxroll-amazon-leveling')).toBe(true)

    expect(build.playstyleTags).toEqual([
      'Physical bow damage',
      'Ranged',
      'Strafe',
      'Guided Arrow',
      'Attack rating hungry',
      'Glass cannon',
      'Runeword friendly',
      'Solo friendly',
    ])
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy with sourced strengths and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/ranged D2R character/i)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)

    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, `em-dash in overview line ${line}`).not.toContain('\u2014')
    }
    const overviewText = [
      build.overview.why,
      ...build.overview.strengths,
      ...build.overview.goodToKnow,
    ].join('\n')
    expect(overviewText).toMatch(/level 1/i)
    expect(overviewText).toMatch(/no shield and no block plan/i)
    expect(overviewText).toMatch(/75% weapon damage/i)
    expect(overviewText).toMatch(/24 arrows/i)
    expect(overviewText).toMatch(/Atma's Scarab/i)
    expect(overviewText).toMatch(/level 37 respec is optional/i)

    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }
    const overviewSourceIds = new Set(build.overview.sources.map((ref) => ref.sourceId))
    for (const id of [
      'mrllama-bowazon-guide',
      'mrllama-bowazon-nightmare-1',
      'mrllama-bowazon-rotw-hc-hell',
      'maxroll-strafe-amazon',
      'maxroll-multiple-shot-amazon',
      'maxroll-amazon-leveling',
    ]) {
      expect(overviewSourceIds.has(id), `overview cites ${id}`).toBe(true)
    }

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
      expect(line, `em-dash in howToUse line: ${line}`).not.toContain('\u2014')
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('bowazon-sc phases and level pages', () => {
  it('covers levels 1 to 75 with 10 contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.id, phase.fromLevel, phase.toLevel])).toEqual([
      ['start-act1', 1, 5],
      ['multiple-shot-countess', 6, 11],
      ['avoid-and-stealth', 12, 17],
      ['guided-arrow-acts-2-4', 18, 24],
      ['finish-normal-nightmare', 25, 30],
      ['nightmare-runes-respec', 31, 37],
      ['insight-nightmare-act2-3', 38, 45],
      ['nightmare-act4-5', 46, 56],
      ['hell-act1-2', 57, 66],
      ['hell-act3-5', 67, 75],
    ])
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
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(/create (?:your|the) amazon/i)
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
          /\b(?:previously|used to be|was updated|older guide|no longer)\b/i,
        )
      }
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('bowazon-sc')
      expect(page.buildName).toBe('Physical Bowazon')
      expect(page.classId).toBe('amazon')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
      expect(page.overview.why).toBe(build.overview.why)
      expect(page.howToUse).toEqual(build.howToUse)
      expect(page.statRequirementReminder).toEqual(build.statPlan.requirementReminder)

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
      const pageKeys = page.sources.map(refKey)
      expect(new Set(pageKeys).size, `level ${page.level} unique page sources`).toBe(pageKeys.length)
      for (const ref of collectRefs(page)) {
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
        expect(item.level, `level ${page.level} gear milestone ${item.item}`).toBe(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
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
      if (page.level === 1) {
        expect(page.currentGear).toEqual([])
      } else {
        expect(page.currentGear.length, `level ${page.level} current gear`).toBeGreaterThan(0)
      }
    }

    const level1 = pages[0]
    expect(level1.gear).toEqual([])
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      "Hunter's Bow or any bow",
      "3-socket Gemmed Hunter's Bow",
    ])
    expect(level1.actions).toEqual([
      'Create the Amazon on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })

  it('rejects levels outside 1 to 75', () => {
    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 1.5)).toThrow(RangeError)
  })
})

describe('bowazon-sc skill accounting', () => {
  it('follows the pre-respec plan with the four Normal quest points on levels 5, 14 and 20', () => {
    expect(pages[0].skillSteps).toEqual([])
    expect(pages[0].skillTotal).toBe(0)
    expect(pages[0].skillTotals).toEqual({})
    expect(pages[0].skillPoints).toEqual({
      levelUp: 0,
      quest: 0,
      newTotal: 0,
      questTotal: 0,
      totalAvailable: 0,
      questBreakdown: [],
    })

    const expectedTotalsByLevel: Record<number, Record<string, number>> = {
      2: { 'Critical Strike': 1 },
      5: { 'Critical Strike': 3, 'Magic Arrow': 1, 'Inner Sight': 1 },
      6: { 'Critical Strike': 3, 'Magic Arrow': 1, 'Inner Sight': 1, 'Multiple Shot': 1 },
      11: {
        'Critical Strike': 3,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 5,
        Dodge: 1,
      },
      14: {
        'Critical Strike': 3,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
      },
      17: {
        'Critical Strike': 4,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
        'Cold Arrow': 1,
        'Slow Missiles': 1,
      },
      20: {
        'Critical Strike': 4,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
        'Cold Arrow': 1,
        'Slow Missiles': 1,
        'Guided Arrow': 3,
        Penetrate: 2,
      },
      24: {
        'Critical Strike': 4,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
        'Cold Arrow': 1,
        'Slow Missiles': 1,
        'Guided Arrow': 6,
        Penetrate: 2,
        Evade: 1,
      },
      30: {
        'Critical Strike': 4,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
        'Cold Arrow': 1,
        'Slow Missiles': 1,
        'Guided Arrow': 11,
        Penetrate: 2,
        Evade: 1,
        Pierce: 1,
      },
      36: {
        'Critical Strike': 4,
        'Magic Arrow': 1,
        'Inner Sight': 1,
        'Multiple Shot': 8,
        Dodge: 1,
        Avoid: 1,
        'Cold Arrow': 1,
        'Slow Missiles': 1,
        'Guided Arrow': 15,
        Penetrate: 4,
        Evade: 1,
        Pierce: 1,
      },
    }
    for (const [level, totals] of Object.entries(expectedTotalsByLevel)) {
      const page = pages[Number(level) - 1]
      expect(page.skillTotals, `level ${level} skill totals`).toEqual(totals)
    }

    const level2 = pages[1]
    expect(level2.actions).toContain('Put 1 skill point into Critical Strike.')

    const level5 = pages[4]
    const den = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(den).toMatchObject({ skill: 'Inner Sight' })
    expect(level5.actions).toContain('Put the Den of Evil quest point into Inner Sight.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(level5.skillPoints.questTotal).toBe(1)

    const level14 = pages[13]
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Multiple Shot')
    expect(level14.actions).toContain('Put the Radament quest point into Multiple Shot.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)
    expect(level14.skillPoints.questTotal).toBe(2)

    const level20 = pages[19]
    const izual = level20.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Penetrate')
    expect(izual?.count).toBe(2)
    expect(level20.actions).toContain('Put both Izual quest points into Penetrate.')
    expect(level20.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level20.skillPoints.questTotal).toBe(4)
    expect(level20.skillPoints.totalAvailable).toBe(23)

    const questSteps = build.skillPlan.preRespec.filter((step) => step.quest)
    expect(
      questSteps.map((step) => ({
        level: step.level,
        skill: step.skill,
        quest: step.quest,
        count: step.count ?? 1,
      })),
    ).toEqual([
      { level: 5, skill: 'Inner Sight', quest: 'den-of-evil', count: 1 },
      { level: 14, skill: 'Multiple Shot', quest: 'radament', count: 1 },
      { level: 20, skill: 'Penetrate', quest: 'izual', count: 2 },
    ])
  })

  it('handles the level 37 respec with 40 legal skill points and prerequisites', () => {
    const level37 = pages[36]
    const expectedTotals: Record<string, number> = {
      'Magic Arrow': 1,
      'Cold Arrow': 1,
      'Multiple Shot': 7,
      'Guided Arrow': 20,
      'Critical Strike': 2,
      Penetrate: 8,
      Pierce: 1,
    }
    expect(groupSkillSteps(level37.skillSteps)).toEqual(expectedTotals)
    expect(level37.skillTotals).toEqual(expectedTotals)
    expect(level37.skillTotal).toBe(40)
    expect(level37.skillPoints).toMatchObject({
      questTotal: 4,
      totalAvailable: 40,
      respec: true,
      respecTotal: 40,
    })
    expect(level37.skillPoints.totalAvailable).toBe(
      level37.level - 1 + level37.skillPoints.questTotal,
    )
    expect(level37.respec).toBeDefined()
    expect(level37.respec?.level).toBe(37)
    expect(level37.respec?.totalPoints).toBe(40)
    expect(level37.respec?.note).toMatch(/optional/i)
    expect(level37.respec?.note).toContain('40 points')
    expect(level37.respec?.note).toContain('36 level-up points')
    expect(level37.respec?.note).toContain('4 Normal quest points')
    expect(level37.respec?.note).toMatch(/Magic Arrow and Cold Arrow/)
    expect(level37.respec?.note).toMatch(/Multiple Shot to 7/)
    expect(level37.respec?.note).toMatch(/Guided Arrow at 20/)
    expect(level37.respec?.note).toMatch(/Critical Strike/)
    expect(level37.respec?.note).toMatch(/Penetrate/)
    expect(level37.respec?.note).toMatch(/Pierce/)
    expect(level37.respec?.note).toMatch(/prereq chains/)
    expect(level37.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level37.respec?.sources ?? []) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    expect(level37.actions).toContain(
      'Use the free Akara respec to reallocate 40 skill points: Magic Arrow 1, Cold Arrow 1, Multiple Shot 7, Guided Arrow 20, Critical Strike 2, Penetrate 8, Pierce 1.',
    )

    const prerequisites: Record<string, string[]> = {
      'Multiple Shot': ['Magic Arrow'],
      'Guided Arrow': ['Cold Arrow', 'Multiple Shot'],
      Penetrate: ['Critical Strike'],
      Pierce: ['Penetrate'],
    }
    for (const [skill, requirements] of Object.entries(prerequisites)) {
      expect(expectedTotals[skill], `allocated ${skill}`).toBeGreaterThan(0)
      for (const prerequisite of requirements) {
        expect(
          expectedTotals[prerequisite],
          `level 37 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThan(0)
      }
    }
    expect(level37.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level37.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec progression through level 75 and totals 78 on-page points', () => {
    for (let level = 38; level <= 49; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Penetrate'])
      expect(page.skillTotals.Penetrate, `level ${level} Penetrate`).toBe(level - 29)
    }
    expect(pages[48].skillTotals.Penetrate).toBe(20)

    expect(pages[49].skillSteps.map((step) => step.skill)).toEqual(['Multiple Shot'])
    expect(pages[49].skillTotals['Multiple Shot']).toBe(8)
    expect(pages[50].skillSteps.map((step) => step.skill)).toEqual(['Dodge'])
    expect(pages[50].skillTotals.Dodge).toBe(1)
    expect(pages[51].skillSteps.map((step) => step.skill)).toEqual(['Avoid'])
    expect(pages[51].skillTotals.Avoid).toBe(1)
    expect(pages[52].skillSteps.map((step) => step.skill)).toEqual(['Evade'])
    expect(pages[52].skillTotals.Evade).toBe(1)
    expect(pages[53].skillSteps.map((step) => step.skill)).toEqual(['Inner Sight'])
    expect(pages[53].skillTotals['Inner Sight']).toBe(1)

    for (let level = 55; level <= 68; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Strafe'])
      expect(page.skillTotals.Strafe, `level ${level} Strafe`).toBe(level - 54)
    }
    expect(pages[67].skillTotals.Strafe).toBe(14)

    for (let level = 69; level <= 73; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Pierce'])
      expect(page.skillTotals.Pierce, `level ${level} Pierce`).toBe(level - 67)
      expect(page.skillSteps[0].note, `level ${level} Pierce note`).toBe(
        "Pierce sits at 6 on the level page; with Peace's +2 that is slvl 8 for 67%. The seventh point (Nightmare/Hell quest) reaches slvl 9 and 69%.",
      )
    }
    expect(pages[72].skillTotals.Pierce).toBe(6)

    expect(pages[73].skillSteps.map((step) => step.skill)).toEqual(['Critical Strike'])
    expect(pages[73].skillTotals['Critical Strike']).toBe(3)
    expect(pages[74].skillSteps.map((step) => step.skill)).toEqual(['Critical Strike'])
    expect(pages[74].skillTotals['Critical Strike']).toBe(4)

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'Magic Arrow': 1,
      'Cold Arrow': 1,
      'Multiple Shot': 8,
      'Guided Arrow': 20,
      'Critical Strike': 4,
      Penetrate: 20,
      Pierce: 6,
      Dodge: 1,
      Avoid: 1,
      Evade: 1,
      'Inner Sight': 1,
      Strafe: 14,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toEqual({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
      questBreakdown: [
        { quest: 'den-of-evil', count: 1 },
        { quest: 'radament', count: 1 },
        { quest: 'izual', count: 2 },
      ],
    })
    expect(level75.actions).toContain('Put 1 skill point into Critical Strike.')

    const level75Prerequisites: Record<string, string[]> = {
      'Multiple Shot': ['Magic Arrow'],
      'Guided Arrow': ['Cold Arrow', 'Multiple Shot'],
      Penetrate: ['Critical Strike'],
      Pierce: ['Penetrate'],
      Avoid: ['Dodge'],
      Evade: ['Avoid'],
      Strafe: ['Guided Arrow'],
    }
    for (const [skill, requirements] of Object.entries(level75Prerequisites)) {
      expect(level75.skillTotals[skill], `level 75 allocates ${skill}`).toBeGreaterThan(0)
      for (const prerequisite of requirements) {
        expect(
          level75.skillTotals[prerequisite],
          `level 75 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThan(0)
      }
    }
  })

  it('never exceeds 20 points in any skill and matches available points at every level', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      const expectedTotal = page.level - 1 + page.skillPoints.questTotal
      expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(expectedTotal)
      expect(page.skillTotal, `level ${page.level} spent`).toBe(expectedTotal)
      expect(page.skillPoints.newTotal, `level ${page.level} new total`).toBe(
        page.skillPoints.levelUp + page.skillPoints.quest,
      )
    }
    expect(pages[0].skillPoints.questTotal).toBe(0)
    expect(pages[4].skillPoints.questTotal).toBe(1)
    expect(pages[13].skillPoints.questTotal).toBe(2)
    expect(pages[19].skillPoints.questTotal).toBe(4)
    expect(pages[74].skillPoints.questTotal).toBe(4)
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
        const respecQuestFiltered =
          Boolean(page.respec) &&
          (/akara[-_\s]?respec/i.test(quest.id) || /akara\s+respec/i.test(quest.name))
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }

    expect(pages[18].actions.some((action) => /^Complete Charsi imbue/.test(action))).toBe(true)
    expect(pages[24].actions.some((action) => /^Complete Lam Esen's Tome/.test(action))).toBe(true)
    expect(pages[26].actions.some((action) => /^Complete Larzuk socket reward/.test(action))).toBe(
      true,
    )
    expect(pages[29].actions.some((action) => /^Complete Anya \(Act 5\)/.test(action))).toBe(true)
  })
})

describe('bowazon-sc stats', () => {
  const amazonBase = { strength: 20, dexterity: 25, vitality: 20, energy: 15 }

  it('uses Amazon base stats and resolves character stats as base plus spent points', () => {
    expect(CLASS_BASE_STATS.amazon).toEqual(amazonBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(amazonBase)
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
    }
    expect(allocationTotal(pages[74].statTotals), 'level 75 allocated total').toBe(375)
  })

  it('gives every non-respec level 2-75 5 stat points, with 10 at level 25 from Normal Lam Esen', () => {
    for (const page of pages) {
      if (page.level === 1 || page.level === 37) continue
      if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 1,
          dexterity: 2,
          vitality: 7,
          energy: 0,
        })
      } else {
        expect(
          allocationTotal(page.statPoints.allocation),
          `level ${page.level} allocation`,
        ).toBe(5)
      }
    }
    const level25 = pages[24]
    expect(level25.statTotals).toEqual({
      strength: 21,
      dexterity: 39,
      vitality: 65,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 41,
      dexterity: 64,
      vitality: 85,
      energy: 15,
    })
    expect(level25.actions).toContain(
      'Put 7 points into Vitality and 2 into Dexterity and 1 into Strength.',
    )
  })

  it('keeps the level 37 respec to the 5-point level allowance', () => {
    const level37 = pages[36]
    expect(level37.statPoints).toMatchObject({ respec: true, respecTotal: 185 })
    expect(level37.statPoints.total, 'level 37 per-level stat allowance').toBe(5)
    expect(
      allocationTotal(level37.statPoints.allocation),
      'level 37 per-level stat allocation',
    ).toBe(5)
  })

  it('matches the level 37 respec allocation and the level 75 production totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(37)
    expect(plan.respecAllocation).toEqual({
      strength: 40,
      dexterity: 65,
      vitality: 70,
      energy: 10,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(185)
    expect(plan.respecNote).toMatch(/185 stat points/)
    expect(plan.respecNote).toMatch(/180 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/40 Strength for 60 total/)
    expect(plan.respecNote).toMatch(/65 Dexterity for 90 total/)
    expect(plan.respecNote).toMatch(/10 Energy for 25 total/)
    expect(plan.respecNote).toMatch(/70 Vitality for 90 total/)
    expect(plan.respecNote).toMatch(/Sigon's 60 Strength/)
    expect(plan.respecNote).toMatch(/90 Dexterity bow step/)
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    const level37 = pages[36]
    expect(level37.statTotals).toEqual(plan.respecAllocation)
    expect(allocationTotal(level37.statTotals)).toBe(185)
    expect(level37.characterStats).toEqual({
      strength: 60,
      dexterity: 90,
      vitality: 90,
      energy: 25,
    })
    expect(level37.statRuleNote).toBe(plan.respecNote)
    expect(level37.actions).toContain(
      'Use the free respec to reallocate 185 stat points: 70 points into Vitality and 65 into Dexterity and 40 into Strength and 10 into Energy.',
    )

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 74,
      dexterity: 107,
      vitality: 174,
      energy: 20,
    })
    expect(allocationTotal(level75.statTotals), 'level 75 allocated total').toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 94,
      dexterity: 132,
      vitality: 194,
      energy: 35,
    })
    expect(level75.statPoints.respec).toBeUndefined()
    expect(level75.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 1,
      vitality: 4,
      energy: 0,
    })
    expect(level75.actions).toContain('Put 4 points into Vitality and 1 into Dexterity.')
  })

  it('defines sourced stat rules covering levels 2 to 75 with respec handling', () => {
    const plan = build.statPlan
    expect(plan.early.length).toBeGreaterThan(0)
    expect(plan.late.length).toBeGreaterThan(0)
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.id.trim(), 'rule id').not.toBe('')
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    for (let level = 2; level <= 36; level += 1) {
      const matches = plan.early.filter(
        (rule) => level >= rule.fromLevel && level <= rule.toLevel,
      )
      expect(matches.length, `early rules cover level ${level}`).toBeGreaterThan(0)
      const total = matches.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)
      expect(total, `early allocation at level ${level}`).toBe(level === 25 ? 10 : 5)
    }
    for (let level = 37; level <= 75; level += 1) {
      const rule = plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
      expect(rule, `late rule covers level ${level}`).toBeDefined()
    }
    const respecRule = plan.late.find((entry) => entry.id === 'respec-37')
    expect(respecRule).toBeDefined()
    expect(respecRule?.fromLevel).toBe(37)
    expect(respecRule?.toLevel).toBe(37)
  })

  it('defines four non-derived rationale entries in order with gear numbers and sources', () => {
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
      expect(item.derived, `${item.stat} derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      for (const ref of item.sources) {
        expect(sourceById.has(ref.sourceId), `${item.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const whyByStat = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    const strengthWhy = whyByStat.get('Strength') ?? ''
    expect(strengthWhy).toMatch(/only unlocks gear/i)
    expect(strengthWhy).toMatch(/58 for Double Bow/)
    expect(strengthWhy).toMatch(/76 for Blade Bow/)
    expect(strengthWhy).toMatch(/89 for Diamond Bow/)
    expect(strengthWhy).toMatch(/97 for Crusader Bow/)

    const dexterityWhy = whyByStat.get('Dexterity') ?? ''
    expect(dexterityWhy).toMatch(/raises bow damage and attack rating/i)
    expect(dexterityWhy).toMatch(/28 for Hunter's Bow/)
    expect(dexterityWhy).toMatch(/62 for Razor Bow/)
    expect(dexterityWhy).toMatch(/73 for Double Bow/)
    expect(dexterityWhy).toMatch(/119 for Blade Bow/)
    expect(dexterityWhy).toMatch(/132 for Diamond Bow/)

    const vitalityWhy = whyByStat.get('Vitality') ?? ''
    expect(vitalityWhy).toMatch(/3 life per point/i)
    expect(vitalityWhy).toMatch(/glass cannon/i)
    expect(vitalityWhy).toMatch(/no shield/i)

    const energyWhy = whyByStat.get('Energy') ?? ''
    expect(energyWhy).toMatch(/1\.5 mana per point/i)
    expect(energyWhy).toMatch(/4 plus 1 per level/)
    expect(energyWhy).toMatch(/Guided Arrow starts at 32 mana/)
    expect(energyWhy).toMatch(/10 to 20 points/)
    expect(energyWhy).toMatch(/Insight/)

    for (const page of pages) {
      expect(page.statRationale, `level ${page.level} rationale`).toHaveLength(4)
      expect(page.statRationale.map((item) => item.stat), `level ${page.level} stats`).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])
      const pageKeys = new Set(page.sources.map(refKey))
      for (const item of page.statRationale) {
        expect(item.why, `level ${page.level} ${item.stat} why`).toBe(
          whyByStat.get(item.stat),
        )
        for (const ref of item.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${page.level} rationale source ${refKey(ref)}`,
          ).toBe(true)
        }
      }
    }
  })

  it('defines requirement reminders with gear caps and no internal meta wording', () => {
    const plan = build.statPlan
    expect(plan.requirementReminder.length).toBeGreaterThan(0)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, `em-dash in requirement reminder: ${line}`).not.toContain('\u2014')
      expect(line, `internal wording in requirement reminder: ${line}`).not.toMatch(
        /no source mentions it|dossier|quest log|check the item tooltip|placeholder|TODO/i,
      )
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy\./,
    )
    expect(reminder).toMatch(
      /at level 75 the character sheet reads 94 Strength, 132 Dexterity, 35 Energy and 194 Vitality/,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/)
    expect(reminder).toMatch(/counted in Vitality at level 25/)
    expect(reminder).toMatch(/no shield and no block plan/)
    expect(reminder).toMatch(/BlockFactor 25/)

    const bowLine = plan.requirementReminder.find((line) => /Bow caps that drive Dexterity/.test(line))
    expect(bowLine).toBeDefined()
    for (const token of [
      "Hunter's Bow 28",
      'Composite Bow 35',
      'Razor Bow 62',
      'Double Bow 73',
      'Blade Bow 119',
      'Crusader Bow 121',
      'Diamond Bow 132',
      'Windforce Hydra Bow 167',
    ]) {
      expect(bowLine, `bow cap ${token}`).toContain(token)
    }

    const strengthLine = plan.requirementReminder.find((line) =>
      /Strength caps that drive gear/.test(line),
    )
    expect(strengthLine).toBeDefined()
    for (const token of [
      'Double Bow 58',
      'Blade Bow 76',
      'Diamond Bow 89',
      'Crusader Bow 97',
      'Grand Matron Bow 108',
      'Hydra Bow 134',
      "Sigon's pair 60",
    ]) {
      expect(strengthLine, `strength cap ${token}`).toContain(token)
    }

    const armorLine = plan.requirementReminder.find((line) =>
      /Body armor bases/.test(line),
    )
    expect(armorLine).toBeDefined()
    for (const token of [
      '2-socket Studded Leather 27 Strength',
      '3-socket Breast Plate 30 Strength',
      'Mage Plate 55 Strength and level 25',
      'Dusk Shroud 77 Strength and level 49',
    ]) {
      expect(armorLine, `armor base ${token}`).toContain(token)
    }

    const helmGloveLine = plan.requirementReminder.find((line) =>
      /Helm and glove bases/.test(line),
    )
    expect(helmGloveLine).toBeDefined()
    for (const token of [
      'Cap 0 Strength',
      'Shako 50 Strength and level 43',
      'Diadem 0 Strength and level 64',
      'Winged Helm 115 Strength',
      'Bramble Mitts 50 Strength and level 42',
    ]) {
      expect(helmGloveLine, `helm/glove base ${token}`).toContain(token)
    }

    const beltBootLine = plan.requirementReminder.find((line) =>
      /Belt and boot bases/.test(line),
    )
    expect(beltBootLine).toBeDefined()
    for (const token of [
      'Sash 0 Strength',
      'Sharkskin Belt 20 Strength and level 25',
      'Vampirefang Belt 50 Strength and level 51',
      'Heavy Boots 18 Strength',
      'Battle Boots 95 Strength and level 25',
      'War Boots 125 Strength and level 25',
    ]) {
      expect(beltBootLine, `belt/boot base ${token}`).toContain(token)
    }

    expect(reminder).toMatch(
      /Level 37 respec gives 60 Strength, 90 Dexterity, 25 Energy and 90 Vitality/,
    )
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\)/,
    )
    expect(reminder).toMatch(/put them into Vitality/)
  })
})

describe('bowazon-sc quests and milestones', () => {
  it('includes the required quest reminders with sourced rewards, levels and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedLevels: Record<string, number> = {
      'early-den-of-evil': 5,
      'early-radament': 14,
      'early-charsi-imbue': 19,
      'early-izual': 20,
      'early-lam-esen': 25,
      'early-larzuk-socket': 27,
      'early-anya': 30,
      'mid-akara-respec': 37,
    }
    for (const [id, level] of Object.entries(expectedLevels)) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.level, `${id} level`).toBe(level)
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.action, `${id} quest-log placeholder`).not.toMatch(/quest log/i)
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[level - 1].quests.some((entry) => entry.id === id),
        `level ${level} includes ${id}`,
      ).toBe(true)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(den?.reward).toMatch(/Akara's free respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament/i)
    expect(radament?.action).toMatch(/Sewers/)
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)

    const izual = byId.get('early-izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Izual/i)
    expect(izual?.action).toMatch(/Plains of Despair/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/Diadem/)
    expect(charsi?.action).toMatch(/helm|boots/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(lamEsen?.action).toMatch(/Talk to Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/5 stat points/)
    expect(lamEsen?.action).toMatch(/Vitality/)
    expect(lamEsen?.note).toMatch(/game quest reward/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/life potion|potion/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/bow or helm/)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(anya?.action).toMatch(/Frozen River/)

    const akara = byId.get('mid-akara-respec')
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(akara?.action).toMatch(/Sigon's/)
    expect(akara?.action).toMatch(/optional/i)
  })
})
