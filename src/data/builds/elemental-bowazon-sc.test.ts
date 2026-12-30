import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  buildsForVersion,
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

function requireElementalBowazon(): CharacterBuild {
  const build = findBuildById('elemental-bowazon-sc')
  if (!build) throw new Error('Missing elemental-bowazon-sc build')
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

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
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

function groupSkillSteps(
  steps: CharacterBuild['skillPlan']['postRespec'],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireElementalBowazon()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('elemental-bowazon-sc metadata and overview', () => {
  it('has the expected build identity, versions, sources and humanised tags', () => {
    expect(build.id).toBe('elemental-bowazon-sc')
    expect(build.name).toBe('Elemental Bowazon')
    expect(build.classId).toBe('amazon')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Elemental Bowazon/i)
    expect(build.summary).toMatch(/respec at level 49/i)
    expect(build.summary).toMatch(/Freezing Arrow and Immolation Arrow/i)

    for (const version of ['d2r', 'd2r-rotw'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} includes the build`,
      ).toContain('elemental-bowazon-sc')
    }
    for (const version of ['lod', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the build`,
      ).not.toContain('elemental-bowazon-sc')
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
      if (source.kind === 'video') {
        expect(source.url, `${source.id} video url`).toContain('youtube.com')
      }
    }
    for (const sourceId of [
      'mrllama-elemental-bowazon-guide',
      'mrllama-frostmaiden-guide',
      'mrllama-elemental-bowazon-normal',
      'mrllama-elemental-bowazon-nightmare',
      'mrllama-elemental-bowazon-hell',
      'mrllama-elemental-bowazon-rotw-hc-normal',
      'mrllama-elemental-bowazon-rotw-hc-nightmare',
      'mrllama-elemental-bowazon-rotw-hc-hell',
      'maxroll-freezing-arrow-amazon',
      'maxroll-exploding-arrow-amazon',
      'maxroll-amazon-leveling',
      'd2data',
    ]) {
      expect(ids, `source ${sourceId}`).toContain(sourceId)
    }

    expect(build.playstyleTags).toEqual([
      'Cold and fire bow damage',
      'Ranged',
      'Freezing Arrow',
      'Immolation Arrow',
      'Bow skills',
      'Attack speed',
      'Pierce',
      'Mana hungry',
      'Glass cannon',
      'Cheap runewords',
      'Solo friendly',
    ])
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy with sourced strengths and shared howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/ranged Amazon/i)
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
    expect(overviewText).toMatch(/level 49 respec/i)
    expect(overviewText).toMatch(/Stealth, Zephyr, Edge, Lore, Peace, Insight and Melody/)
    expect(overviewText).toMatch(/no shield/i)
    expect(overviewText).toMatch(/Freezing Arrow costs 36 plus 1 per level/i)
    expect(overviewText).toMatch(/Maxroll/i)
    expect(overviewText).toMatch(/10 to 25/i)

    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }
    const overviewSourceIds = new Set(build.overview.sources.map((ref) => ref.sourceId))
    for (const id of [
      'maxroll-freezing-arrow-amazon',
      'maxroll-exploding-arrow-amazon',
      'mrllama-elemental-bowazon-guide',
      'mrllama-elemental-bowazon-normal',
      'mrllama-elemental-bowazon-nightmare',
      'mrllama-elemental-bowazon-rotw-hc-nightmare',
      'mrllama-elemental-bowazon-hell',
      'mrllama-elemental-bowazon-rotw-hc-hell',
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

describe('elemental-bowazon-sc phases and level pages', () => {
  it('covers levels 1 to 75 with 10 contiguous phases and clean guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.id, phase.fromLevel, phase.toLevel])).toEqual([
      ['start-act1', 1, 5],
      ['exploding-arrow-prereqs', 6, 11],
      ['exploding-arrow-stealth', 12, 17],
      ['teleport-staff-merc', 18, 24],
      ['finish-normal-nightmare', 25, 30],
      ['nightmare-acts-1-2', 31, 37],
      ['nightmare-acts-3-4-respec', 38, 49],
      ['nightmare-act-5', 50, 56],
      ['hell-acts-1-2', 57, 66],
      ['hell-acts-3-5', 67, 75],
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

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and valid sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('elemental-bowazon-sc')
      expect(page.buildName).toBe('Elemental Bowazon')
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
        expect(action, `level ${page.level} placeholder`).not.toMatch(
          /check the item tooltip|quest log/i,
        )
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
    expect(level1.phase.title).toBe('Start in Act 1')
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      "Hunter's Bow or any bow",
      'Gemmed bow with rubies',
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

describe('elemental-bowazon-sc skill accounting', () => {
  it('follows the pre-respec fire plan with Normal quest points on levels 5, 20 and 30', () => {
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
      2: { 'Fire Arrow': 1 },
      5: { 'Fire Arrow': 5 },
      9: { 'Fire Arrow': 9 },
      10: { 'Fire Arrow': 9, 'Magic Arrow': 1 },
      11: { 'Fire Arrow': 9, 'Magic Arrow': 1, 'Multiple Shot': 1 },
      12: { 'Fire Arrow': 9, 'Magic Arrow': 1, 'Multiple Shot': 1, 'Exploding Arrow': 1 },
      20: { 'Fire Arrow': 9, 'Magic Arrow': 1, 'Multiple Shot': 1, 'Exploding Arrow': 10 },
      26: { 'Fire Arrow': 9, 'Magic Arrow': 1, 'Multiple Shot': 1, 'Exploding Arrow': 16 },
      27: {
        'Fire Arrow': 9,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 16,
        'Critical Strike': 1,
      },
      28: {
        'Fire Arrow': 9,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 16,
        'Critical Strike': 1,
        Penetrate: 1,
      },
      29: {
        'Fire Arrow': 9,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 17,
        'Critical Strike': 1,
        Penetrate: 1,
      },
      30: {
        'Fire Arrow': 9,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 19,
        'Critical Strike': 1,
        Penetrate: 1,
        Pierce: 1,
      },
      31: {
        'Fire Arrow': 9,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 20,
        'Critical Strike': 1,
        Penetrate: 1,
        Pierce: 1,
      },
      42: {
        'Fire Arrow': 20,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 20,
        'Critical Strike': 1,
        Penetrate: 1,
        Pierce: 1,
      },
      43: {
        'Fire Arrow': 20,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 20,
        'Critical Strike': 1,
        Penetrate: 1,
        Pierce: 1,
        'Immolation Arrow': 1,
      },
      48: {
        'Fire Arrow': 20,
        'Magic Arrow': 1,
        'Multiple Shot': 1,
        'Exploding Arrow': 20,
        'Critical Strike': 1,
        Penetrate: 1,
        Pierce: 6,
        'Immolation Arrow': 1,
      },
    }
    for (const [level, totals] of Object.entries(expectedTotalsByLevel)) {
      const page = pages[Number(level) - 1]
      expect(page.skillTotals, `level ${level} skill totals`).toEqual(totals)
    }

    const level2 = pages[1]
    expect(level2.actions).toContain('Put 1 skill point into Fire Arrow.')
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Fire Arrow'])

    const level5 = pages[4]
    const den = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(den).toMatchObject({ skill: 'Fire Arrow', level: 5 })
    expect(level5.actions).toContain('Put the Den of Evil quest point into Fire Arrow.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.skillPoints.questTotal).toBe(1)
    expect(level5.quests.some((quest) => quest.id === 'quest-den-of-evil')).toBe(true)

    const level20 = pages[19]
    const radament = level20.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Exploding Arrow')
    expect(level20.actions).toContain('Put the Radament quest point into Exploding Arrow.')
    expect(level20.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level20.skillPoints.questTotal).toBe(2)
    expect(level20.quests.some((quest) => quest.id === 'quest-radament')).toBe(true)

    const level30 = pages[29]
    const izual = level30.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Exploding Arrow')
    expect(izual?.count).toBe(2)
    expect(level30.actions).toContain('Put both Izual quest points into Exploding Arrow.')
    expect(level30.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level30.skillPoints.questTotal).toBe(4)
    expect(level30.skillPoints.totalAvailable).toBe(33)
    expect(level30.quests.some((quest) => quest.id === 'quest-izual')).toBe(true)

    const questSteps = build.skillPlan.preRespec.filter((step) => step.quest)
    expect(
      questSteps.map((step) => ({
        level: step.level,
        skill: step.skill,
        quest: step.quest,
        count: step.count ?? 1,
      })),
    ).toEqual([
      { level: 5, skill: 'Fire Arrow', quest: 'den-of-evil', count: 1 },
      { level: 20, skill: 'Exploding Arrow', quest: 'radament', count: 1 },
      { level: 30, skill: 'Exploding Arrow', quest: 'izual', count: 2 },
    ])
  })

  it('handles the level 49 respec with 52 legal skill points and all prerequisites', () => {
    const level49 = pages[48]
    const expectedTotals: Record<string, number> = {
      'Magic Arrow': 1,
      'Fire Arrow': 1,
      'Multiple Shot': 1,
      'Exploding Arrow': 1,
      'Cold Arrow': 1,
      'Ice Arrow': 1,
      'Freezing Arrow': 16,
      'Immolation Arrow': 20,
      'Critical Strike': 1,
      Penetrate: 1,
      Dodge: 1,
      Avoid: 1,
      Evade: 1,
      'Inner Sight': 1,
      'Slow Missiles': 1,
      Decoy: 1,
      Valkyrie: 1,
      Pierce: 1,
    }
    expect(groupSkillSteps(level49.skillSteps)).toEqual(expectedTotals)
    expect(level49.skillTotals).toEqual(expectedTotals)
    expect(level49.skillTotal).toBe(52)
    expect(level49.skillPoints).toMatchObject({
      questTotal: 4,
      totalAvailable: 52,
      respec: true,
      respecTotal: 52,
    })
    expect(level49.skillPoints.totalAvailable).toBe(
      level49.level - 1 + level49.skillPoints.questTotal,
    )
    expect(level49.respec).toBeDefined()
    expect(level49.respec?.level).toBe(49)
    expect(level49.respec?.totalPoints).toBe(52)
    expect(level49.respec?.note).toContain('52 points')
    expect(level49.respec?.note).toContain('48 level-up points')
    expect(level49.respec?.note).toContain('4 Normal quest points')
    expect(level49.respec?.note).toMatch(/keeps one point in each prerequisite/)
    expect(level49.respec?.note).toMatch(/adds Exploding Arrow for Immolation Arrow/)
    expect(level49.respec?.note).toMatch(/Freezing Arrow 16 and Immolation Arrow 20/)
    expect(level49.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level49.respec?.sources ?? []) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    expect(level49.actions).toContain(
      'Use the free Akara respec to reallocate 52 skill points: Magic Arrow 1, Fire Arrow 1, Multiple Shot 1, Exploding Arrow 1, Cold Arrow 1, Ice Arrow 1, Freezing Arrow 16, Immolation Arrow 20, Critical Strike 1, Penetrate 1, Dodge 1, Avoid 1, Evade 1, Inner Sight 1, Slow Missiles 1, Decoy 1, Valkyrie 1, Pierce 1.',
    )

    const prerequisites: Record<string, string[]> = {
      'Multiple Shot': ['Magic Arrow'],
      'Exploding Arrow': ['Fire Arrow', 'Magic Arrow', 'Multiple Shot'],
      'Immolation Arrow': ['Exploding Arrow'],
      'Ice Arrow': ['Cold Arrow'],
      'Freezing Arrow': ['Cold Arrow', 'Ice Arrow'],
      Penetrate: ['Critical Strike'],
      Pierce: ['Critical Strike', 'Penetrate'],
      Avoid: ['Dodge'],
      Evade: ['Avoid'],
      'Slow Missiles': ['Inner Sight'],
      Decoy: ['Slow Missiles'],
      Valkyrie: ['Decoy', 'Evade'],
    }
    for (const [skill, requirements] of Object.entries(prerequisites)) {
      expect(expectedTotals[skill], `allocated ${skill}`).toBeGreaterThan(0)
      for (const prerequisite of requirements) {
        expect(
          expectedTotals[prerequisite],
          `level 49 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThan(0)
      }
    }
    expect(level49.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level49.quests.some((quest) => quest.id === 'quest-akara-respec')).toBe(true)
  })

  it('follows the post-respec progression through level 75 and totals 78 on-page points', () => {
    for (let level = 50; level <= 64; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Cold Arrow'])
      expect(page.skillTotals['Cold Arrow'], `level ${level} Cold Arrow`).toBe(level - 48)
    }
    expect(pages[48].skillTotals['Cold Arrow']).toBe(1)
    expect(pages[63].skillTotals['Cold Arrow']).toBe(16)

    for (let level = 65; level <= 69; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Pierce'])
      expect(page.skillTotals.Pierce, `level ${level} Pierce`).toBe(level - 63)
    }
    expect(pages[64].skillTotals.Pierce).toBe(2)
    expect(pages[68].skillTotals.Pierce).toBe(6)

    for (let level = 70; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Exploding Arrow',
      ])
      expect(page.skillTotals['Exploding Arrow'], `level ${level} Exploding Arrow`).toBe(
        level - 68,
      )
    }
    expect(pages[69].skillTotals['Exploding Arrow']).toBe(2)
    expect(pages[74].skillTotals['Exploding Arrow']).toBe(7)

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'Magic Arrow': 1,
      'Fire Arrow': 1,
      'Multiple Shot': 1,
      'Exploding Arrow': 7,
      'Cold Arrow': 16,
      'Ice Arrow': 1,
      'Freezing Arrow': 16,
      'Immolation Arrow': 20,
      'Critical Strike': 1,
      Penetrate: 1,
      Dodge: 1,
      Avoid: 1,
      Evade: 1,
      'Inner Sight': 1,
      'Slow Missiles': 1,
      Decoy: 1,
      Valkyrie: 1,
      Pierce: 6,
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
    expect(level75.actions).toContain('Put 1 skill point into Exploding Arrow.')

    const level75Prerequisites: Record<string, string[]> = {
      'Multiple Shot': ['Magic Arrow'],
      'Exploding Arrow': ['Fire Arrow', 'Magic Arrow', 'Multiple Shot'],
      'Immolation Arrow': ['Exploding Arrow'],
      'Ice Arrow': ['Cold Arrow'],
      'Freezing Arrow': ['Cold Arrow', 'Ice Arrow'],
      Penetrate: ['Critical Strike'],
      Pierce: ['Critical Strike', 'Penetrate'],
      Avoid: ['Dodge'],
      Evade: ['Avoid'],
      'Slow Missiles': ['Inner Sight'],
      Decoy: ['Slow Missiles'],
      Valkyrie: ['Decoy', 'Evade'],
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
    expect(pages[19].skillPoints.questTotal).toBe(2)
    expect(pages[29].skillPoints.questTotal).toBe(4)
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

describe('elemental-bowazon-sc stats', () => {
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
      if (page.level === 1 || page.level === 49) continue
      if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 10,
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
      strength: 10,
      dexterity: 10,
      vitality: 95,
      energy: 10,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 30,
      dexterity: 35,
      vitality: 115,
      energy: 25,
    })
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
  })

  it('keeps the level 49 respec to the 5-point level allowance', () => {
    const level49 = pages[48]
    expect(level49.statPoints).toMatchObject({ respec: true, respecTotal: 245 })
    expect(level49.statPoints.total, 'level 49 per-level stat allowance').toBe(5)
    expect(
      allocationTotal(level49.statPoints.allocation),
      'level 49 per-level stat allocation',
    ).toBe(5)
  })

  it('matches the level 49 respec allocation and the level 75 production totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(49)
    expect(plan.respecAllocation).toEqual({
      strength: 25,
      dexterity: 20,
      vitality: 190,
      energy: 10,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(245)
    expect(plan.respecNote).toMatch(/245 stat points/)
    expect(plan.respecNote).toMatch(/240 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/25 Strength for 45 total/)
    expect(plan.respecNote).toMatch(/20 Dexterity for 45 total/)
    expect(plan.respecNote).toMatch(/10 Energy for 25 total/)
    expect(plan.respecNote).toMatch(/190 Vitality for 210 total/)
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    const level49 = pages[48]
    expect(level49.statTotals).toEqual(plan.respecAllocation)
    expect(allocationTotal(level49.statTotals)).toBe(245)
    expect(level49.characterStats).toEqual({
      strength: 45,
      dexterity: 45,
      vitality: 210,
      energy: 25,
    })
    expect(level49.statRuleNote).toBe(plan.respecNote)
    expect(level49.actions).toContain(
      'Use the free respec to reallocate 245 stat points: 190 points into Vitality and 25 into Strength and 20 into Dexterity and 10 into Energy.',
    )

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 40,
      dexterity: 35,
      vitality: 290,
      energy: 10,
    })
    expect(allocationTotal(level75.statTotals), 'level 75 allocated total').toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 60,
      dexterity: 60,
      vitality: 310,
      energy: 25,
    })
    expect(level75.statPoints.respec).toBeUndefined()
    expect(level75.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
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

    for (let level = 2; level <= 48; level += 1) {
      const matches = plan.early.filter(
        (rule) => level >= rule.fromLevel && level <= rule.toLevel,
      )
      expect(matches.length, `early rules cover level ${level}`).toBeGreaterThan(0)
      const total = matches.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)
      expect(total, `early allocation at level ${level}`).toBe(level === 25 ? 10 : 5)
    }
    for (let level = 49; level <= 75; level += 1) {
      const rule = plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
      expect(rule, `late rule covers level ${level}`).toBeDefined()
    }
    const respecRule = plan.late.find((entry) => entry.id === 'respec-49')
    expect(respecRule).toBeDefined()
    expect(respecRule?.fromLevel).toBe(49)
    expect(respecRule?.toLevel).toBe(49)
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
    expect(strengthWhy).toMatch(/no elemental damage/i)
    expect(strengthWhy).toMatch(/25 for a 3-row belt/)
    expect(strengthWhy).toMatch(/30 for Breast Plate/)
    expect(strengthWhy).toMatch(/60 for Plated Belts/)
    expect(strengthWhy).toMatch(/87 only for a Matriarchal Bow/)

    const dexterityWhy = whyByStat.get('Dexterity') ?? ''
    expect(dexterityWhy).toMatch(/28 for Hunter's Bow/)
    expect(dexterityWhy).toMatch(/45 for Stag Bow/)
    expect(dexterityWhy).toMatch(/60 for Reflex Bow/)
    expect(dexterityWhy).toMatch(/explosions ignore attack rating/i)
    expect(dexterityWhy).toMatch(/enables piercing/i)

    const vitalityWhy = whyByStat.get('Vitality') ?? ''
    expect(vitalityWhy).toMatch(/3 life per point/i)
    expect(vitalityWhy).toMatch(/glass cannon/i)
    expect(vitalityWhy).toMatch(/no shield/i)

    const energyWhy = whyByStat.get('Energy') ?? ''
    expect(energyWhy).toMatch(/1\.5 mana per point/i)
    expect(energyWhy).toMatch(/Freezing Arrow costs 36 plus 1 per level/)
    expect(energyWhy).toMatch(/10 to 25 points/)
    expect(energyWhy).toMatch(/100\+ Energy/)
    expect(energyWhy).toMatch(/costs Vitality/i)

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
        expect(item.why, `level ${page.level} ${item.stat} why`).toBe(whyByStat.get(item.stat))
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
      /at level 75 the character sheet reads 60 Strength, 60 Dexterity, 310 Vitality and 25 Energy/,
    )
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/,
    )
    expect(reminder).toMatch(/counted in Vitality at level 25/)
    expect(reminder).toMatch(/no shield and no block plan/)
    expect(reminder).toMatch(/BlockFactor 25/)

    const bowLine = plan.requirementReminder.find((line) => /Bow caps that drive Dexterity/.test(line))
    expect(bowLine).toBeDefined()
    for (const token of [
      "Hunter's Bow 28",
      'Composite Bow 35',
      'Stag Bow 45',
      'Reflex Bow 60',
      'Matriarchal Bow 187',
      'Grand Matron Bow 152',
    ]) {
      expect(bowLine, `bow cap ${token}`).toContain(token)
    }

    const strengthLine = plan.requirementReminder.find((line) =>
      /Strength caps that drive gear/.test(line),
    )
    expect(strengthLine).toBeDefined()
    for (const token of [
      'Belt 25',
      'Breast Plate 30',
      'Stag Bow 30',
      'Mage Plate 55',
      'Plated Belt 60',
      'Matriarchal Bow 87',
      'Grand Matron Bow 108',
      'Hydra Bow 134',
    ]) {
      expect(strengthLine, `strength cap ${token}`).toContain(token)
    }

    const armorLine = plan.requirementReminder.find((line) => /Body armor bases/.test(line))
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
      'Diadem 0 Strength and level 64',
      'Rockstopper Sallet 43 Strength',
      'Demonhide Gloves 20 Strength and level 21',
      'Bramble Mitts 50 Strength and level 42',
    ]) {
      expect(helmGloveLine, `helm/glove base ${token}`).toContain(token)
    }

    const beltBootLine = plan.requirementReminder.find((line) =>
      /Belt and boot bases/.test(line),
    )
    expect(beltBootLine).toBeDefined()
    for (const token of [
      'Belt 25 Strength',
      'Sharkskin Belt 20 Strength and level 25',
      'Vampirefang Belt 50 Strength and level 51',
      'Plated Belt 60 Strength',
      'Battle Boots 95 Strength and level 25',
      'Mirrored Boots 163 Strength and level 60',
    ]) {
      expect(beltBootLine, `belt/boot base ${token}`).toContain(token)
    }

    expect(reminder).toMatch(/Level 49 respec gives 45 Strength, 45 Dexterity, 25 Energy and 210 Vitality/)
    expect(reminder).toMatch(/Maxroll's 124 Energy/)
    expect(reminder).toMatch(/Vitality drops from 310 to 196 at 75/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\)/,
    )
    expect(reminder).toMatch(/put them into Vitality/)
  })
})

describe('elemental-bowazon-sc quests and wording', () => {
  it('includes the required quest reminders with sourced rewards, levels and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedLevels: Record<string, number> = {
      'quest-den-of-evil': 5,
      'quest-charsi-imbue': 19,
      'quest-radament': 20,
      'quest-lam-esen': 25,
      'quest-larzuk-socket': 27,
      'quest-izual': 30,
      'quest-anya': 30,
      'quest-akara-respec': 49,
    }
    expect(quests.map((quest) => quest.id)).toEqual(Object.keys(expectedLevels))
    for (const [id, level] of Object.entries(expectedLevels)) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.level, `${id} level`).toBe(level)
      expect(quest?.name.trim(), `${id} name`).not.toBe('')
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.action, `${id} quest-log placeholder`).not.toMatch(/quest log/i)
      expect(quest?.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.reward, `${id} em-dash`).not.toContain('\u2014')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[level - 1].quests.some((entry) => entry.id === id),
        `level ${level} includes ${id}`,
      ).toBe(true)
    }

    const den = byId.get('quest-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(den?.reward).toMatch(/Akara's free respec/i)

    const charsi = byId.get('quest-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/gloves, a helm or boots/i)

    const radament = byId.get('quest-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament/i)
    expect(radament?.action).toMatch(/Sewers/)
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)

    const lamEsen = byId.get('quest-lam-esen')
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(lamEsen?.action).toMatch(/Talk to Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple/)
    expect(lamEsen?.action).toMatch(/Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/5 points into Vitality/)
    expect(lamEsen?.note).toMatch(/game quest reward/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/life potion|potion/i)

    const larzuk = byId.get('quest-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/3-socket Breast Plate for Peace/)
    expect(larzuk?.action).toMatch(/5-socket bow base/)

    const izual = byId.get('quest-izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Izual/i)
    expect(izual?.action).toMatch(/Plains of Despair/)

    const anya = byId.get('quest-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(anya?.action).toMatch(/Frozen River/)

    const akara = byId.get('quest-akara-respec')
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(akara?.action).toMatch(/level 49/)
    expect(akara?.action).toMatch(/Freezing Arrow and Immolation Arrow/)
    expect(akara?.note).toMatch(/around level 49 to 50/)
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
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })

  it('includes the endgame howToUse and resolves endgame source references cleanly', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgamePage)) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame ref ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`)).toBe(true)
      }
    }
  })
})
