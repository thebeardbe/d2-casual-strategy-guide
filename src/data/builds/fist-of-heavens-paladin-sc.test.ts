import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveBuildPhases,
} from './index'
import type { CharacterBuild, StatAllocation } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
  derived?: boolean
  note?: string
}

function requireFohPaladin(): CharacterBuild {
  const build = findBuildById('fist-of-heavens-paladin-sc')
  if (!build) throw new Error('Missing fist-of-heavens-paladin-sc build')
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

function allocationTotal(allocation: StatAllocation): number {
  return allocation.strength + allocation.dexterity + allocation.vitality + allocation.energy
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

function expectedStatTotal(level: number): number {
  return (level - 1) * 5 + (level >= 25 ? 5 : 0)
}

const build = requireFohPaladin()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

// Verified against d2data skills.json and the dossier prerequisite chains.
const SKILL_REQUIRED_LEVEL: Record<string, number> = {
  Might: 1,
  Sacrifice: 1,
  Smite: 1,
  Prayer: 1,
  'Holy Fire': 6,
  'Holy Bolt': 6,
  Thorns: 6,
  Defiance: 6,
  Zeal: 12,
  Charge: 12,
  Cleansing: 12,
  Vengeance: 18,
  'Blessed Hammer': 18,
  'Holy Freeze': 18,
  Vigor: 18,
  Conversion: 24,
  'Holy Shield': 24,
  'Holy Shock': 24,
  Sanctuary: 24,
  Fanaticism: 30,
  Conviction: 30,
  Salvation: 30,
  'Fist of the Heavens': 30,
  'Blessed Aim': 1,
  Concentration: 18,
}

const SKILL_PREREQS: Record<string, string[]> = {
  Might: [],
  Sacrifice: [],
  Smite: [],
  Prayer: [],
  'Holy Fire': ['Might'],
  'Holy Bolt': [],
  Thorns: [],
  Defiance: [],
  Zeal: ['Sacrifice'],
  Charge: ['Smite'],
  Cleansing: ['Prayer'],
  Vengeance: ['Zeal'],
  'Blessed Hammer': ['Holy Bolt'],
  'Holy Freeze': ['Holy Fire'],
  Vigor: ['Cleansing', 'Defiance'],
  Conversion: ['Vengeance'],
  'Holy Shield': ['Charge', 'Blessed Hammer'],
  'Holy Shock': ['Holy Freeze'],
  Sanctuary: ['Thorns', 'Holy Freeze'],
  Fanaticism: ['Concentration'],
  Conviction: ['Sanctuary'],
  Salvation: [],
  'Fist of the Heavens': ['Blessed Hammer', 'Conversion'],
  'Blessed Aim': ['Might'],
  Concentration: ['Blessed Aim'],
}

function assertPrereqsPresent(totals: Record<string, number>, context: string): void {
  for (const [skill, points] of Object.entries(totals)) {
    expect(points, `${context} ${skill} points`).toBeGreaterThan(0)
    const prereqs = SKILL_PREREQS[skill]
    expect(prereqs, `${context} known prerequisites for ${skill}`).toBeDefined()
    for (const prereq of prereqs ?? []) {
      expect(totals[prereq], `${context} ${skill} needs ${prereq}`).toBeGreaterThanOrEqual(1)
    }
  }
}

describe('fist-of-heavens-paladin-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('fist-of-heavens-paladin-sc')
    expect(build.name).toBe('Fist of Heavens Paladin')
    expect(build.classId).toBe('paladin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Fist of the Heavens/)
    expect(build.summary).toMatch(/Holy Bolt/)

    expect(build.sources).toHaveLength(18)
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
    expect(build.sources.filter((source) => source.kind === 'video')).toHaveLength(6)
    expect(build.sources.filter((source) => source.kind === 'article')).toHaveLength(12)

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    expect(build.playstyleTags).toContain('Caster')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Fist of the Heavens/i)
    expect(build.overview.why).toMatch(/Holy Bolt/i)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
    }
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }
    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/respec at 50/)
    expect(goodToKnow).toMatch(/Fist of the Heavens costs 25 mana/)
    expect(goodToKnow).toMatch(/skill level 25 including \+skills/)
    expect(goodToKnow).toMatch(/75% Faster Cast Rate and 48% FHR/)
    expect(goodToKnow).toMatch(/Lam Esen's Tome gives 5 stat points/)
    expect(goodToKnow).toMatch(/Nightmare and Hell quest skill points/)

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('fist-of-heavens-paladin-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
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
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) paladin/i,
        )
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
          /\b(?:was|were|previously|used to)\b/i,
        )
      }
    }
    const respecPhase = phases.find((phase) => phase.fromLevel === 46)
    expect(respecPhase?.toLevel).toBe(55)
    expect(respecPhase?.title).toBe('Nightmare Act 3 and 4 respec window')
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('fist-of-heavens-paladin-sc')
      expect(page.buildName).toBe('Fist of Heavens Paladin')
      expect(page.classId).toBe('paladin')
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
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.requirement.trim(), `level ${page.level} ${item.item} requirement`).not.toBe('')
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
    }

    const level1 = pages[0]
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      'Scepter',
      'Magic Scepter with staffmods',
    ])
    expect(level1.actions).toEqual([
      'Create the Paladin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])
    expect(level1.skillSteps).toEqual([])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.quests.some((quest) => quest.id === 'late-anya-hell')).toBe(true)
  })
})

describe('fist-of-heavens-paladin-sc skill accounting', () => {
  it('follows the pre-respec Holy Bolt plan through level 49', () => {
    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Sacrifice'])
    expect(level2.skillTotals).toEqual({ Sacrifice: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Sacrifice.')

    const level3 = pages[2]
    expect(level3.skillSteps.map((step) => step.skill)).toEqual(['Might'])
    expect(level3.actions).toContain('Put 1 skill point into Might.')

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Holy Bolt', 'Holy Bolt'])
    expect(level6.skillTotals).toEqual({ Sacrifice: 1, Might: 1, 'Holy Bolt': 2 })
    expect(level6.actions).toContain('Put 1 skill point into Holy Bolt.')
    expect(level6.actions).toContain('Put the Den of Evil quest point into Holy Bolt.')
    expect(level6.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level6.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual([
      'Smite',
      'Charge',
      'Zeal',
    ])
    expect(level12.skillTotals['Holy Bolt']).toBe(7)
    expect(level12.skillTotal).toBe(12)
    expect(level12.actions).toContain('Put 1 skill point into Smite.')
    expect(level12.actions).toContain('Put 1 skill point into Charge.')
    expect(level12.actions).toContain('Put 1 skill point into Zeal.')

    const level20 = pages[19]
    const radament = level20.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Holy Bolt')
    expect(level20.skillTotals['Holy Bolt']).toBe(14)
    expect(level20.actions).toContain('Put the Radament quest point into Holy Bolt.')
    expect(level20.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level25 = pages[24]
    expect(level25.skillSteps.map((step) => step.skill)).toEqual(['Holy Shield'])
    expect(level25.skillTotals['Holy Bolt']).toBe(18)
    expect(level25.skillTotal).toBe(26)
    expect(level25.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 26,
    })
    expect(level25.actions).toContain(
      'Complete Lam Esen\'s Tome in Act 3: Turn in Lam Esen\'s Tome in Act 3 Normal for 5 stat points and put them into Vitality.',
    )

    const level27 = pages[26]
    expect(level27.skillTotals['Holy Bolt']).toBe(20)

    const level30 = pages[29]
    expect(level30.skillSteps.map((step) => step.skill)).toEqual([
      'Holy Fire',
      'Thorns',
      'Holy Freeze',
      'Salvation',
    ])
    expect(level30.skillTotals['Holy Fire']).toBe(1)
    expect(level30.skillTotals.Thorns).toBe(1)
    expect(level30.skillTotals['Holy Freeze']).toBe(1)
    expect(level30.skillTotals.Salvation).toBe(1)
    expect(level30.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 2,
      newTotal: 3,
      questTotal: 4,
      totalAvailable: 33,
    })
    expect(level30.actions).toContain('Put the Izual quest point into Thorns.')
    expect(level30.actions).toContain('Put the Izual quest point into Holy Freeze.')
    expect(level30.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level30.quests.some((quest) => quest.id === 'early-izual')).toBe(true)

    const level32 = pages[31]
    expect(level32.skillTotals.Conviction).toBe(1)
    expect(level32.skillTotals.Sanctuary).toBe(1)

    for (let level = 33; level <= 49; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Fist of the Heavens',
      ])
      expect(page.skillTotals['Fist of the Heavens'], `level ${level} FoH`).toBe(level - 32)
    }
    const level49 = pages[48]
    expect(level49.skillTotals['Fist of the Heavens']).toBe(17)
    expect(level49.skillTotal).toBe(52)
    expect(level49.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 52,
    })
    expect(level49.respec).toBeUndefined()
  })

  it('handles the level 50 respec with 53 legal skill points and every prerequisite', () => {
    const level50 = pages[49]
    const expectedTotals: Record<string, number> = {
      Sacrifice: 1,
      Zeal: 1,
      Smite: 1,
      Charge: 1,
      Vengeance: 1,
      Conversion: 1,
      'Holy Bolt': 20,
      'Blessed Hammer': 1,
      'Fist of the Heavens': 19,
      Might: 1,
      'Holy Fire': 1,
      Thorns: 1,
      'Holy Freeze': 1,
      Sanctuary: 1,
      Conviction: 1,
      'Holy Shield': 1,
    }
    expect(groupSkillSteps(level50.skillSteps)).toEqual(expectedTotals)
    expect(level50.skillTotals).toEqual(expectedTotals)
    expect(level50.skillTotal).toBe(53)
    expect(level50.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 53,
      respec: true,
      respecTotal: 53,
    })
    expect(level50.respec).toBeDefined()
    expect(level50.respec?.level).toBe(50)
    expect(level50.respec?.totalPoints).toBe(53)
    expect(level50.respec?.note).toContain('53 points')
    expect(level50.respec?.note).toContain('49 level-up points')
    expect(level50.respec?.note).toContain('four Normal quest points')
    expect(level50.respec?.note).toContain('twelve prerequisite one-pointers')
    expect(level50.respec?.note).toContain('Holy Bolt is maxed')
    expect(level50.respec?.note).toContain('Fist of the Heavens starts at 19')
    expect(level50.respec?.note).toContain('Conviction and Holy Shield start at one point each')
    expect(level50.respec?.sources.length).toBeGreaterThan(0)

    expect(level50.actions[0]).toBe(
      'Use the free Akara respec to reallocate 53 skill points: Sacrifice 1, Zeal 1, Smite 1, Charge 1, Vengeance 1, Conversion 1, Holy Bolt 20, Blessed Hammer 1, Fist of the Heavens 19, Might 1, Holy Fire 1, Thorns 1, Holy Freeze 1, Sanctuary 1, Conviction 1, Holy Shield 1.',
    )
    expect(level50.actions).toContain(
      'Use the free respec to reallocate 250 stat points: 223 points into Vitality and 22 into Strength and 5 into Dexterity.',
    )
    expect(level50.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level50.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)

    assertPrereqsPresent(level50.skillTotals, 'level 50 respec')
  })

  it('follows the post-respec maxing order through level 75 and lands on 78 points', () => {
    const level51 = pages[50]
    expect(level51.skillSteps.map((step) => step.skill)).toEqual(['Fist of the Heavens'])
    expect(level51.skillTotals['Fist of the Heavens']).toBe(20)

    for (let level = 52; level <= 67; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Conviction',
      ])
      expect(page.skillTotals.Conviction, `level ${level} Conviction`).toBe(level - 50)
    }
    const level67 = pages[66]
    expect(level67.skillTotals.Conviction).toBe(17)
    expect(level67.skillTotal).toBe(70)

    const expectedLate: Array<[number, string]> = [
      [68, 'Salvation'],
      [69, 'Prayer'],
      [70, 'Cleansing'],
      [71, 'Defiance'],
      [72, 'Vigor'],
      [73, 'Blessed Aim'],
      [74, 'Concentration'],
      [75, 'Fanaticism'],
    ]
    for (const [level, skill] of expectedLate) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([skill])
      expect(page.skillTotals[skill], `level ${level} ${skill}`).toBe(1)
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Sacrifice: 1,
      Zeal: 1,
      Smite: 1,
      Charge: 1,
      Vengeance: 1,
      Conversion: 1,
      'Holy Bolt': 20,
      'Blessed Hammer': 1,
      'Fist of the Heavens': 20,
      Might: 1,
      'Holy Fire': 1,
      Thorns: 1,
      'Holy Freeze': 1,
      Sanctuary: 1,
      Conviction: 17,
      'Holy Shield': 1,
      Salvation: 1,
      Prayer: 1,
      Cleansing: 1,
      Defiance: 1,
      Vigor: 1,
      'Blessed Aim': 1,
      Concentration: 1,
      Fanaticism: 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.actions).toContain('Put 1 skill point into Fanaticism.')
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(
      level75.notes.some((note) => note.title === 'Level 75: move to the Endgame page'),
    ).toBe(true)
    assertPrereqsPresent(level75.skillTotals, 'level 75')
  })

  it('verifies every prerequisite chain and level gate at every level', () => {
    for (const page of pages) {
      for (const step of page.skillSteps) {
        const requiredLevel = SKILL_REQUIRED_LEVEL[step.skill]
        expect(
          requiredLevel,
          `level ${page.level} known required level for ${step.skill}`,
        ).toBeDefined()
        expect(
          page.level,
          `level ${page.level} ${step.skill} unlocks at ${requiredLevel}`,
        ).toBeGreaterThanOrEqual(requiredLevel ?? 1)
      }
      assertPrereqsPresent(page.skillTotals, `level ${page.level}`)
    }

    // Fist of the Heavens chain is complete when FoH first unlocks at 33.
    const level33 = pages[32]
    expect(level33.skillTotals['Fist of the Heavens']).toBe(1)
    for (const skill of [
      'Sacrifice',
      'Zeal',
      'Vengeance',
      'Conversion',
      'Holy Bolt',
      'Blessed Hammer',
    ]) {
      expect(level33.skillTotals[skill], `level 33 FoH prerequisite ${skill}`).toBeGreaterThanOrEqual(
        1,
      )
    }

    // Conviction chain is complete at 32.
    const level32 = pages[31]
    for (const skill of [
      'Might',
      'Holy Fire',
      'Thorns',
      'Holy Freeze',
      'Sanctuary',
      'Conviction',
    ]) {
      expect(
        level32.skillTotals[skill],
        `level 32 Conviction prerequisite ${skill}`,
      ).toBeGreaterThanOrEqual(1)
    }

    // Holy Shield chain is complete at 25.
    const level25 = pages[24]
    for (const skill of ['Smite', 'Charge', 'Blessed Hammer', 'Holy Shield']) {
      expect(level25.skillTotals[skill], `level 25 Holy Shield chain ${skill}`).toBeGreaterThanOrEqual(
        1,
      )
    }

    // Vigor chain finishes at 72 and Fanaticism chain at 75.
    const level72 = pages[71]
    for (const skill of ['Prayer', 'Cleansing', 'Defiance', 'Vigor']) {
      expect(level72.skillTotals[skill], `level 72 Vigor chain ${skill}`).toBeGreaterThanOrEqual(1)
    }
    const level75 = pages[74]
    for (const skill of ['Might', 'Blessed Aim', 'Concentration', 'Fanaticism']) {
      expect(level75.skillTotals[skill], `level 75 Fanaticism chain ${skill}`).toBeGreaterThanOrEqual(
        1,
      )
    }

    // Holy Shock is legal after 75 because Holy Freeze is already owned.
    expect(level75.skillTotals['Holy Freeze']).toBe(1)
  })

  it('keeps totalAvailable aligned with level-up and quest points, caps skills at 20 and dedupes quest actions', () => {
    for (const page of pages) {
      expect(
        page.skillPoints.totalAvailable,
        `level ${page.level} totalAvailable`,
      ).toBe(page.level - 1 + page.skillPoints.questTotal)
      expect(page.skillTotal, `level ${page.level} spent against available`).toBeLessThanOrEqual(
        page.skillPoints.totalAvailable,
      )
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )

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
    expect(pages[0].skillPoints.totalAvailable).toBe(0)
    expect(pages[11].skillPoints.questTotal).toBe(1)
    expect(pages[29].skillPoints.questTotal).toBe(4)
    expect(pages[49].skillPoints.totalAvailable).toBe(53)
    expect(pages[74].skillPoints.totalAvailable).toBe(78)
  })
})

describe('fist-of-heavens-paladin-sc stats', () => {
  const paladinBase = { strength: 25, dexterity: 20, vitality: 25, energy: 15 }

  it('uses Paladin base stats, 5 stat points per level and 10 at level 25', () => {
    expect(CLASS_BASE_STATS.paladin).toEqual(paladinBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(paladinBase)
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
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 10,
          energy: 0,
        })
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }
  })

  it('matches the level 49 totals, the level 50 respec and level 75 character stats', () => {
    const level49 = pages[48]
    expect(level49.statTotals).toEqual({
      strength: 22,
      dexterity: 0,
      vitality: 218,
      energy: 5,
    })
    expect(allocationTotal(level49.statTotals)).toBe(245)
    expect(level49.characterStats).toEqual({
      strength: 47,
      dexterity: 20,
      vitality: 243,
      energy: 20,
    })

    const level50 = pages[49]
    expect(level50.statTotals).toEqual({
      strength: 22,
      dexterity: 5,
      vitality: 223,
      energy: 0,
    })
    expect(allocationTotal(level50.statTotals)).toBe(250)
    expect(level50.statPoints.respec).toBe(true)
    expect(level50.statPoints.respecTotal).toBe(250)
    expect(level50.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 248,
      energy: 15,
    })

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 22,
      dexterity: 95,
      vitality: 258,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 47,
      dexterity: 115,
      vitality: 283,
      energy: 15,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
  })

  it('defines the stat rules, descriptions, sources, respec and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(50)
    expect(plan.respecAllocation).toEqual({
      strength: 22,
      dexterity: 5,
      vitality: 223,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(250)
    expect(plan.respecNote).toMatch(/250 points/)
    expect(plan.respecNote).toMatch(/245 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/22 into Strength/)
    expect(plan.respecNote).toMatch(/47 total/)
    expect(plan.respecNote).toMatch(/5 into Dexterity/)
    expect(plan.respecNote).toMatch(/223 into Vitality/)
    expect(plan.respecNote).toMatch(/refund the 5 Energy points to base 15/)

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
    const lamEsenRule = plan.early.find((rule) => rule.id === 'early-lam-esen-vitality')
    expect(lamEsenRule).toBeDefined()
    expect(lamEsenRule).toMatchObject({ fromLevel: 25, toLevel: 25 })
    expect(lamEsenRule?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(lamEsenRule?.description).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    const earlyEnergy = plan.early.find((rule) => rule.id === 'early-energy-twelve')
    expect(earlyEnergy?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 0,
      energy: 5,
    })
    for (let level = 2; level <= 49; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 50; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy/,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more on the Endgame page/)
    expect(reminder).toMatch(/5 per difficulty/)
    expect(reminder).toMatch(/43 Strength for a Crystal Sword/)
    expect(reminder).toMatch(/47 Strength for most gear/)
    expect(reminder).toMatch(/Broad Sword needs 48/)
    expect(reminder).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Endgame Strength targets: 86 for Spirit Sacred Targe/)
    expect(reminder).toMatch(/89 for Herald of Zakarum/)
    expect(reminder).toMatch(/103 for Hand of Blessed Light or Archon Plate Enigma/)
    expect(reminder).toMatch(/125 for Mighty Scepter/)
    expect(reminder).toMatch(/156 Strength Monarch/)
    expect(reminder).toMatch(/Targe 16 Str \/ level 3/)
    expect(reminder).toMatch(/Sacred Targe 86 \/ 47/)
    expect(reminder).toMatch(/Vortex Shield 148 \/ 66/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Bone Knife 38 Strength and 75 Dexterity/)
    expect(reminder).toMatch(/Caduceus 97 Strength and 70 Dexterity/)
    expect(reminder).toMatch(/Mighty Scepter 125 Strength and 65 Dexterity/)
    expect(reminder).toMatch(/75% Chance to Block with a shield equipped and Holy Shield active/)
    expect(reminder).toMatch(/Dusk Shroud 77/)
    expect(reminder).toMatch(/Archon Plate 103/)
    expect(reminder).toMatch(/Energy returns to base 15 at the level 50 respec/)
    expect(reminder).toMatch(/Spirit at 89-112 mana/)
    expect(reminder).toMatch(/Insight Meditation aura/)
    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })

  it('defines four non-derived stat rationale entries in order with valid sources', () => {
    const rationale = build.statPlan.statRationale
    expect(rationale).toHaveLength(4)
    expect(rationale.map((entry) => entry.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const entry of rationale) {
      expect(entry.why.trim(), `${entry.stat} why`).not.toBe('')
      expect(entry.why, `${entry.stat} em-dash`).not.toContain('\u2014')
      expect(entry.derived, `${entry.stat} derived`).not.toBe(true)
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const why = Object.fromEntries(rationale.map((entry) => [entry.stat, entry.why]))
    expect(why.Strength).toMatch(/only unlocks gear base requirements/i)
    expect(why.Strength).toMatch(/22 points into Strength for 47 total/)
    expect(why.Strength).toMatch(/86 for Sacred Targe/)
    expect(why.Strength).toMatch(/89 for Herald of Zakarum/)
    expect(why.Strength).toMatch(/103 for Divine Scepter or Archon Plate/)
    expect(why.Strength).toMatch(/125 for Mighty Scepter/)
    expect(why.Dexterity).toMatch(/75% Chance to Block with Holy Shield on/i)
    expect(why.Dexterity).toMatch(/never scales your damage/i)
    expect(why.Dexterity).toMatch(/95 points into Dexterity for 115 total/)
    expect(why.Dexterity).toMatch(/35 for Flail/)
    expect(why.Dexterity).toMatch(/65 for Mighty Scepter/)
    expect(why.Dexterity).toMatch(/70 for Caduceus/)
    expect(why.Dexterity).toMatch(/75 for Bone Knife/)
    expect(why.Vitality).toMatch(/3 life per point plus 2 life per level/i)
    expect(why.Vitality).toMatch(/258 points into Vitality for 283 total/)
    expect(why.Vitality).toMatch(/including the 5 Normal Lam Esen points/)
    expect(why.Vitality).toMatch(/10 Nightmare and Hell Lam Esen points also go here/)
    expect(why.Energy).toMatch(/5 points into Energy at level 12/)
    expect(why.Energy).toMatch(/refunds them at the level 50 respec/)
    expect(why.Energy).toMatch(/Energy returns to base 15/)
    expect(why.Energy).toMatch(/Spirit at 89-112 mana/)

    const firstPage = pages[0]
    for (const page of pages) {
      expect(page.statRationale, `level ${page.level} rationale`).toEqual(firstPage.statRationale)
      expect(
        page.statRationale.map((entry) => entry.stat),
        `level ${page.level} rationale order`,
      ).toEqual(['Strength', 'Dexterity', 'Vitality', 'Energy'])
      for (const entry of page.statRationale) {
        expect(entry.sources.length, `level ${page.level} ${entry.stat} sources`).toBeGreaterThan(0)
        expect(entry.derived, `level ${page.level} ${entry.stat} derived`).not.toBe(true)
      }
    }
  })
})

describe('fist-of-heavens-paladin-sc milestones, quests and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    expect(quests).toHaveLength(9)
    const ids = quests.map((quest) => quest.id)
    expect(new Set(ids).size, 'unique quest ids').toBe(ids.length)
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-lam-esen',
      'early-izual',
      'early-anya-normal',
      'early-charsi-imbue',
      'early-larzuk-socket',
      'mid-akara-respec',
      'late-anya-hell',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(6)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(20)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(30)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const anyaNormal = byId.get('early-anya-normal')
    expect(anyaNormal?.level).toBe(30)
    expect(`${anyaNormal?.reward} ${anyaNormal?.action}`).toMatch(/\+10%?.*all resistances/i)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(33)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(33)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal Sword/)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(50)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/level 50/)

    const anyaHell = byId.get('late-anya-hell')
    expect(anyaHell?.level).toBe(75)
    expect(`${anyaHell?.reward} ${anyaHell?.action}`).toMatch(/\+10%?.*all resistances/i)
  })

  it('covers shops, farm stops and level notes with valid sources', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    for (const shop of build.milestones.shops) {
      expect(shop.fromLevel, `${shop.id} fromLevel`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const ormus = build.milestones.shops.find((shop) => shop.id === 'early-ormus-teleport-staff')
    expect(ormus).toMatchObject({ npc: 'Ormus', fromLevel: 20, toLevel: 23 })
    expect(ormus?.what).toMatch(/required level 24/)

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
    }
    const nmCountess = build.milestones.farms.find((farm) => farm.id === 'nm-countess')
    expect(nmCountess).toMatchObject({ fromLevel: 34, toLevel: 45, difficulty: 'nightmare' })
    expect(nmCountess?.target).toMatch(/2 Tal, 2 Thul, 3 Ort, 2 Amn and 1 Sol/)

    expect(build.milestones.notes.length).toBeGreaterThan(0)
    for (const note of build.milestones.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const notesByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    expect(notesByTitle.get('Holy Bolt pierces now')?.level).toBe(6)
    expect(notesByTitle.get('Holy Bolt pierces now')?.text).toMatch(/Patch 2.4/)
    const bank4 = notesByTitle.get('Bank the level 4 point')
    expect(bank4?.level).toBe(4)
    expect(bank4?.text).toMatch(/banked toward the Smite, Charge and Zeal prerequisites at level 12/)
    const bank5 = notesByTitle.get('Bank the level 5 point')
    expect(bank5?.level).toBe(5)
    expect(bank5?.text).toMatch(/funds Smite, Charge and Zeal at level 12/)
    const bank28 = notesByTitle.get('Bank the level 28 point')
    expect(bank28?.level).toBe(28)
    expect(bank28?.text).toMatch(/pays for Holy Fire, Thorns, Holy Freeze and Salvation at 30/)
    const level12Note = notesByTitle.get('Three skill steps at level 12')
    expect(level12Note?.level).toBe(12)
    expect(level12Note?.text).toMatch(/banked level 4 and 5 points are spent here together/)
    expect(notesByTitle.get("Lam Esen's Tome stat points")?.level).toBe(25)
    expect(notesByTitle.get('Holy Bolt reaches 20')?.level).toBe(27)
    const level30Note = notesByTitle.get('Fist of the Heavens unlocks')
    expect(level30Note?.level).toBe(30)
    expect(level30Note?.text).toMatch(
      /four skill steps at 30 are the banked level 28 point, the level 30 point and the 2 Normal Izual quest points/,
    )
    expect(notesByTitle.get('Level 50 respec')?.level).toBe(50)
    expect(notesByTitle.get('Mana is the early wall')?.text).toMatch(/25 mana per cast/)
    expect(notesByTitle.get('Conviction only boosts lightning')?.text).toMatch(/-150% resistance cap/)
    expect(notesByTitle.get('Cap Conviction at level 25 total')?.level).toBe(67)
    expect(notesByTitle.get('Hell resistance penalty')?.text).toMatch(/-100 to all resistances/)
    expect(notesByTitle.get('Level 75: move to the Endgame page')?.text).toMatch(
      /8 Nightmare and Hell quest skill points/,
    )
    expect(notesByTitle.get('Level 75: move to the Endgame page')?.text).toMatch(
      /10 Nightmare and Hell Lam Esen stat points/,
    )
  })

  it('covers the endgame remaining points text for Nightmare and Hell quests', () => {
    const plan = endgamePage.endgame.skillPlan
    expect(plan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(plan.remaining).toContain('4 in Nightmare and 4 in Hell')
    expect(plan.remaining).toContain('Den of Evil, Radament and Izual')
    expect(plan.remaining).toContain('3 in Conviction')
    expect(plan.remaining).toContain('5 in Holy Shock')
    expect(plan.remaining).toContain('86-point tree')
    expect(plan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(plan.remaining).toContain('5 per difficulty')
    expect(plan.remaining).toMatch(/Vitality/)
  })

  it('keeps direct wording with no placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `quest log in ${context}`).not.toMatch(/check the quest log/i)
      expect(text, `quest-log placeholder in ${context}`).not.toMatch(/quest log/i)
      expect(text, `curated runeword wording in ${context}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${context}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
      )
      expect(text, `separate build entry wording in ${context}`).not.toMatch(
        /separate build entry/i,
      )
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `unpinned base placeholder in ${context}`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })

  it('exposes the shared endgame howToUse, identity and omits questPointScope', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.buildId).toBe('fist-of-heavens-paladin-sc')
    expect(endgamePage.buildName).toBe('Fist of Heavens Paladin')
    expect(endgamePage.classId).toBe('paladin')
    expect(endgamePage.mode).toBe('softcore')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of endgamePage.sources) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
    }
  })
})
