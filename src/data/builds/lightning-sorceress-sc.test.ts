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
}

function requireLightningSorceress(): CharacterBuild {
  const build = findBuildById('lightning-sorceress-sc')
  if (!build) throw new Error('Missing lightning-sorceress-sc build')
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

function groupSkillSteps(steps: Array<{ skill: string; count?: number }>): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireLightningSorceress()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('lightning-sorceress-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('lightning-sorceress-sc')
    expect(build.name).toBe('Lightning Sorceress')
    expect(build.classId).toBe('sorceress')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Charged Bolt and Nova/)
    expect(build.summary).toMatch(/respecs at 26 into Lightning/)
    expect(build.summary).toMatch(/Strength only unlocks gear/)

    expect(build.sources.length).toBeGreaterThan(0)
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
      if (source.kind === 'video') expect(source.author, `${source.id} author`).toBe('MrLlamaSC')
    }

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
    expect(build.playstyleTags).toEqual(
      expect.arrayContaining(['Lightning caster', 'Teleport mobility', 'Static Field']),
    )
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Crack of the Heavens and Infinity/)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
    }
    expect(build.overview.goodToKnow.join('\n')).toMatch(
      /The level pages end at 75 with 78 skill points/,
    )
    expect(build.overview.goodToKnow.join('\n')).toMatch(
      /Nightmare and Hell quest points and Nightmare and Hell Lam Esen points belong on the Endgame page/,
    )
    expect(build.overview.goodToKnow.join('\n')).toMatch(/117% FCR breakpoint/)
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

  it('looks up the build case-insensitively and misses unknown ids', () => {
    expect(findBuildById('LIGHTNING-SORCERESS-SC')?.id).toBe('lightning-sorceress-sc')
    expect(findBuildById('lightning-sorceress-hc')).toBeUndefined()
  })
})

describe('lightning-sorceress-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 26],
      [27, 35],
      [36, 50],
      [51, 62],
      [63, 70],
      [71, 75],
    ])
    expect(new Set(phases.map((phase) => phase.id)).size, 'unique phase ids').toBe(phases.length)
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
          /create (?:your|the) sorceress/i,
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
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('lightning-sorceress-sc')
      expect(page.buildName).toBe('Lightning Sorceress')
      expect(page.classId).toBe('sorceress')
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
          expect(source.kind, `level ${page.level} timestamped source`).toBe('video')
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
        expect(item.level, `level ${page.level} current gear ${item.item}`).toBeLessThanOrEqual(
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
        expect(item.level, `level ${page.level} next gear ${item.item}`).toBeGreaterThan(page.level)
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
    expect(level1.currentGear.map((item) => item.item)).toEqual(['Short Staff of Charged Bolt'])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      'Ring or Amulet of the Apprentice',
      'Wand of the Apprentice',
    ])
    expect(level1.actions).toContain(
      'Create the Sorceress on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })

  it('rejects levels outside 1 to 75', () => {
    for (const level of [0, 76, -1, 1.5, Number.NaN]) {
      expect(() => resolveBuildLevel(build, level), `level ${level}`).toThrow(RangeError)
    }
  })
})

describe('lightning-sorceress-sc skill accounting', () => {
  it('levels through Charged Bolt and Nova to the level 26 respec with 29 points', () => {
    const plan = build.skillPlan
    expect(plan.respecLevel).toBe(26)
    expect(plan.preRespec.every((step) => step.level <= 26)).toBe(true)
    expect(groupSkillSteps(plan.preRespec)).toEqual({
      'Charged Bolt': 5,
      'Static Field': 5,
      'Frost Nova': 1,
      Telekinesis: 1,
      'Frozen Armor': 1,
      Teleport: 1,
      Nova: 15,
    })
    expect(plan.preRespec.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(29)

    for (let level = 1; level <= 26; level += 1) {
      const page = pages[level - 1]
      expect(page.skillTotal, `level ${level} pre-respec total`).toBe(
        level - 1 + page.skillPoints.questTotal,
      )
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Charged Bolt'])
    expect(level2.skillTotals).toEqual({ 'Charged Bolt': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Charged Bolt.')

    const level3 = pages[2]
    const denStep = level3.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Charged Bolt')
    expect(level3.actions).toContain('Put the Den of Evil quest point into Charged Bolt.')
    expect(level3.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level3.skillPoints.quest).toBe(1)
    expect(level3.skillTotal).toBe(3)

    const level6 = pages[5]
    expect(level6.skillTotals).toEqual({ 'Charged Bolt': 5, 'Frost Nova': 1 })
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Frost Nova'])

    const level7 = pages[6]
    expect(level7.skillSteps.map((step) => step.skill)).toEqual(['Static Field'])
    expect(level7.skillTotals['Static Field']).toBe(1)

    const level18 = pages[17]
    const radament = level18.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Teleport')
    expect(level18.actions).toContain('Put the Radament quest point into Teleport.')
    expect(level18.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level18.quests.some((quest) => quest.id === 'radament')).toBe(true)
    expect(level18.skillPoints.questTotal).toBe(2)
    expect(level18.skillTotal).toBe(17 + 2)

    const level25 = pages[24]
    const izual = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Static Field')
    expect(izual?.count).toBe(2)
    expect(level25.actions).toContain('Put both Izual quest points into Static Field.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'izual')).toBe(true)
    expect(level25.quests.some((quest) => quest.id === 'lam-esen')).toBe(true)
    expect(level25.actions.some((action) => /^Complete Lam Esen's Tome\b/.test(action))).toBe(true)
    expect(level25.skillPoints.questTotal).toBe(4)
    expect(level25.skillTotal).toBe(24 + 4)

    const level26 = pages[25]
    const expectedTotals: Record<string, number> = {
      Telekinesis: 1,
      Teleport: 1,
      'Static Field': 1,
      'Frozen Armor': 1,
      Warmth: 1,
      Nova: 1,
      'Charged Bolt': 3,
      Lightning: 20,
    }
    expect(groupSkillSteps(level26.skillSteps)).toEqual(expectedTotals)
    expect(level26.skillTotals).toEqual(expectedTotals)
    expect(level26.skillTotal).toBe(29)
    expect(level26.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 29,
      respec: true,
      respecTotal: 29,
    })
    expect(level26.skillPoints.respecTotal).toBe(
      level26.level - 1 + level26.skillPoints.questTotal,
    )

    expect(level26.respec).toBeDefined()
    expect(level26.respec?.level).toBe(26)
    expect(level26.respec?.totalPoints).toBe(29)
    expect(level26.respec?.note).toContain('29 points')
    expect(level26.respec?.note).toContain('25 level-up points')
    expect(level26.respec?.note).toContain('four Normal quest points')
    expect(level26.respec?.note).toContain('Charged Bolt 3 and Lightning 20')
    expect(level26.respec?.note).toContain('Thunder Storm prerequisite')
    expect(level26.respec?.sources.length).toBeGreaterThan(0)

    expect(
      level26.actions.some((action) =>
        /^Use the free Akara respec to reallocate 29 skill points:/.test(action),
      ),
    ).toBe(true)
    expect(
      level26.actions.some((action) => /^Complete Akara respec\b/.test(action)),
      'the respec action replaces the Akara respec quest completion action',
    ).toBe(false)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level26.actions[0], `level 26 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }

    const required: Record<string, { level: number; needs: string[] }> = {
      'Charged Bolt': { level: 1, needs: [] },
      Lightning: { level: 12, needs: ['Charged Bolt'] },
      'Static Field': { level: 6, needs: [] },
      Nova: { level: 12, needs: ['Static Field'] },
      Telekinesis: { level: 6, needs: [] },
      Teleport: { level: 18, needs: ['Telekinesis'] },
      'Frozen Armor': { level: 1, needs: [] },
      Warmth: { level: 1, needs: [] },
    }
    for (const [skill, entry] of Object.entries(required)) {
      expect(level26.skillTotals[skill], `level 26 ${skill} points`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${skill} required level fits at 26`).toBeLessThanOrEqual(26)
      for (const prerequisite of entry.needs) {
        expect(
          level26.skillTotals[prerequisite],
          `level 26 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('follows the post-respec progression to exactly 78 on-page points at level 75', () => {
    for (let level = 27; level <= 29; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Charged Bolt',
      ])
      expect(page.skillTotals['Charged Bolt'], `level ${level} Charged Bolt`).toBe(
        level - 23,
      )
    }

    const level30 = pages[29]
    expect(level30.skillSteps.map((step) => step.skill)).toEqual(['Lightning Mastery'])
    expect(level30.skillTotals['Charged Bolt']).toBe(6)
    expect(level30.skillTotals['Lightning Mastery']).toBe(1)

    for (let level = 31; level <= 49; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Lightning Mastery',
      ])
      expect(page.skillTotals['Lightning Mastery'], `level ${level} Lightning Mastery`).toBe(
        level - 29,
      )
    }
    expect(pages[48].skillTotals['Lightning Mastery']).toBe(20)

    const level50 = pages[49]
    expect(level50.skillSteps.map((step) => step.skill)).toEqual(['Chain Lightning'])
    expect(level50.skillTotals['Chain Lightning']).toBe(1)

    const level51 = pages[50]
    expect(level51.skillSteps.map((step) => step.skill)).toEqual(['Thunder Storm'])
    expect(level51.skillTotals['Thunder Storm']).toBe(1)
    expect(level51.skillTotals['Nova']).toBeGreaterThanOrEqual(1)
    expect(level51.skillTotals['Chain Lightning']).toBeGreaterThanOrEqual(1)

    for (let level = 52; level <= 70; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Chain Lightning',
      ])
      expect(page.skillTotals['Chain Lightning'], `level ${level} Chain Lightning`).toBe(
        level - 50,
      )
    }
    expect(pages[69].skillTotals['Chain Lightning']).toBe(20)

    for (let level = 71; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Charged Bolt',
      ])
      expect(page.skillTotals['Charged Bolt'], `level ${level} Charged Bolt`).toBe(
        level - 64,
      )
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Lightning: 20,
      'Lightning Mastery': 20,
      'Chain Lightning': 20,
      'Charged Bolt': 11,
      Telekinesis: 1,
      Teleport: 1,
      'Static Field': 1,
      'Frozen Armor': 1,
      Warmth: 1,
      Nova: 1,
      'Thunder Storm': 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.skillPoints.totalAvailable).toBe(74 + 4)
    for (let level = 27; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillTotal, `level ${level} post-respec total`).toBe(29 + (level - 26))
      expect(page.skillPoints.quest, `level ${level} has no page quest points`).toBe(0)
    }
    expect(
      build.skillPlan.postRespec
        .filter((step) => step.level > 26)
        .reduce((sum, step) => sum + (step.count ?? 1), 0),
    ).toBe(49)
  })

  it('never exceeds 20 points in any skill across levels 1 to 75', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total equals skillTotals`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
    }
  })

  it('deduplicates quest actions at quest levels while keeping non-skill quest reminders', () => {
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

describe('lightning-sorceress-sc stats', () => {
  const sorceressBase = { strength: 10, dexterity: 25, vitality: 10, energy: 35 }

  it('uses Sorceress base stats and gives 5 stat points per level, 10 at level 25', () => {
    expect(CLASS_BASE_STATS.sorceress).toEqual(sorceressBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(sorceressBase)
      expect(page.characterStats, `level ${page.level} character stats`).toEqual({
        strength: page.baseStats.strength + page.statTotals.strength,
        dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
        vitality: page.baseStats.vitality + page.statTotals.vitality,
        energy: page.baseStats.energy + page.statTotals.energy,
      })
      expect(allocationTotal(page.statTotals), `level ${page.level} statTotals total`).toBe(
        (page.level - 1) * 5 + (page.level >= 25 ? 5 : 0),
      )
      expect(page.statPoints.total, `level ${page.level} statPoints total`).toBe(
        allocationTotal(page.statPoints.allocation),
      )
      if (page.level === 1) {
        expect(allocationTotal(page.statPoints.allocation)).toBe(0)
      } else if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }
  })

  it('matches the level 25 Lam Esen points, level 26 respec and level 75 totals', () => {
    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 10,
      energy: 0,
    })
    expect(level25.statTotals).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 88,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 98,
      energy: 35,
    })
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')

    const level26 = pages[25]
    expect(level26.statTotals).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 93,
      energy: 0,
    })
    expect(allocationTotal(level26.statTotals)).toBe(130)
    expect(level26.statPoints).toMatchObject({
      respec: true,
      respecTotal: 130,
    })
    expect(level26.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 103,
      energy: 35,
    })
    expect(level26.actions).toContain(
      'Use the free respec to reallocate 130 stat points: 93 points into Vitality and 37 into Strength.',
    )

    expect(pages[51].statTotals.vitality, 'level 52 Vitality').toBe(223)
    expect(pages[51].characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 233,
      energy: 35,
    })

    const level73 = pages[72]
    expect(level73.characterStats.strength).toBe(152)
    expect(level73.characterStats.vitality).toBe(233)

    const level74 = pages[73]
    expect(level74.statPoints.allocation).toEqual({
      strength: 4,
      dexterity: 0,
      vitality: 1,
      energy: 0,
    })
    expect(level74.characterStats).toEqual({
      strength: 156,
      dexterity: 25,
      vitality: 234,
      energy: 35,
    })
    expect(level74.actions).toContain('Put 4 points into Strength and 1 into Vitality.')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 146,
      dexterity: 0,
      vitality: 229,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 156,
      dexterity: 25,
      vitality: 239,
      energy: 35,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')

    const plan = build.statPlan
    expect(plan.respecLevel).toBe(26)
    expect(plan.respecAllocation).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 93,
      energy: 0,
    })
    expect(plan.respecNote).toMatch(/130 stat points/)
    expect(plan.respecNote).toMatch(/125 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/37 into Strength for 47 total/)
    expect(plan.respecNote).toMatch(/93 points into Vitality/)
    expect(plan.respecNote).toMatch(/Kite Shield and Crystal Sword/)
    expect(plan.respecNote).toMatch(/Dexterity stays at base 25/)
  })

  it('defines stat rules, descriptions, sources and the requirement reminder', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 26; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 26; level <= 75; level += 1) {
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
      /Sorceress base stats: 10 Strength, 25 Dexterity, 10 Vitality and 35 Energy/,
    )
    expect(reminder).toMatch(/Planned points are added on top of those base stats/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more on the Endgame page/)
    expect(reminder).toMatch(/25 total at level 13 for a 3-row belt/)
    expect(reminder).toMatch(/47 total at level 21 for a Kite Shield and Crystal Sword/)
    expect(reminder).toMatch(/156 total at level 74 for a Spirit Monarch/)
    expect(reminder).toMatch(
      /Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/,
    )
    expect(reminder).toMatch(/Large Shield 34 Strength, Kite Shield 47, Grim Shield 58/)
    expect(reminder).toMatch(/Round Shield 53 and level 25/)
    expect(reminder).toMatch(/Monarch 156 and level 54/)
    expect(reminder).toMatch(/Aegis 219 and level 59, Ward 185 and level 63/)
    expect(reminder).toMatch(/Dusk Shroud 77 and level 49/)
    expect(reminder).toMatch(/Archon Plate 103 and level 63/)
    expect(reminder).toMatch(/Harlequin Crest 50 Str \/ level 62/)
    expect(reminder).toMatch(/Mara's Kaleidoscope level 67/)
    expect(reminder).toMatch(/Sandstorm Trek 91 Str \/ level 64/)
    expect(reminder).toMatch(/Griffon's Eye level 76/)
    expect(reminder).toMatch(/Ormus' Robes 77 Str \/ level 75/)
    expect(reminder).toMatch(/Crack of the Heavens level 75/)
    expect(reminder).toMatch(/Arachnid Mesh 50 Str \/ level 80/)
    expect(reminder).toMatch(/Andariel's Visage 102 Str \/ level 83/)
    expect(reminder).toMatch(/Thundergod's Vigor 110 Str \/ level 47/)
    expect(reminder).toMatch(/Stormshield 156 Str \/ level 73/)
    expect(reminder).not.toMatch(/Coven/)
    expect(reminder).not.toMatch(/Gheed's Wager/)
    expect(reminder).toMatch(
      /Stealth 17, Ancient's Pledge 21, Spirit 25, Lore 27, Insight 27, Bulwark 35, Smoke 37/,
    )
    expect(reminder).toMatch(/Heart of the Oak 55, Call to Arms 57, Fortitude 59/)
    expect(reminder).toMatch(/Infinity 63, Obsession 69, Crescent Moon 47/)
    expect(reminder).toMatch(/Sanctuary 49/)
    expect(reminder).toMatch(/Energy gets no points/)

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
    expect(why.Strength).toMatch(/Strength only unlocks gear and never raises Lightning or Chain Lightning damage/i)
    expect(why.Strength).toMatch(/25 for a 3-row belt/)
    expect(why.Strength).toMatch(/47 for a Kite Shield and Crystal Sword/)
    expect(why.Strength).toMatch(/156 for a Spirit Monarch/)
    expect(why.Dexterity).toMatch(/Softcore spends 0 points and keeps base 25/i)
    expect(why.Dexterity).toMatch(/Long Sword at 39, a Flail at 35 or Wizardspike at 75/)
    expect(why.Vitality).toMatch(/Vitality gives 2 life per point/i)
    expect(why.Vitality).toMatch(/229 points plus the base 10 reaches 239 Vitality at level 75/)
    expect(why.Energy).toMatch(/Energy gives 2 mana per point/i)
    expect(why.Energy).toMatch(/base 35 plus Spirit, Lore, Warmth and the mercenary Insight is enough/)
    expect(why.Energy).toMatch(/5 to 15 Energy while leveling and carries 15 into Hell/)

    for (const page of pages) {
      expect(page.statRationale.map((entry) => entry.stat), `level ${page.level} rationale`).toEqual(
        ['Strength', 'Dexterity', 'Vitality', 'Energy'],
      )
      for (const entry of page.statRationale) {
        expect(entry.sources.length, `level ${page.level} ${entry.stat} sources`).toBeGreaterThan(0)
      }
    }
  })
})

describe('lightning-sorceress-sc quests, notes and wording', () => {
  it('includes the quest reminders with the expected rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'den-of-evil',
      'radament',
      'izual',
      'lam-esen',
      'ancients-pledge-runes',
      'larzuk-socket',
      'anya-res',
      'charsi-imbue',
      'nihlathak-skip',
      'akara-respec-normal',
      'nm-hell-skill-quests',
      'nightmare-hellforge',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }
    expect(new Set(quests.map((quest) => quest.id)).size, 'unique quest ids').toBe(quests.length)

    const den = byId.get('den-of-evil')
    expect(den?.reward).toBe('+1 skill point.')
    expect(den?.action).toMatch(/Den of Evil/i)
    expect(den?.action).toMatch(/Hell a lightning sorceress can clear it/i)
    expect(den?.level).toBe(3)

    const radament = byId.get('radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament/i)
    expect(radament?.level).toBe(18)

    const izual = byId.get('izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Izual/i)
    expect(izual?.level).toBe(25)

    const lamEsen = byId.get('lam-esen')
    expect(lamEsen?.reward).toBe('+5 stat points, put into Vitality.')
    expect(lamEsen?.action).toMatch(/Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/5 stat points/)
    expect(lamEsen?.action).toMatch(/put them into Vitality/)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/Jade Figurine|Sewers|Meshif/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/20 life potion|life potion/i)
    expect(lamEsen?.level).toBe(25)

    const anya = byId.get('anya-res')
    expect(anya?.reward).toBe('+10% to all resistances.')
    expect(anya?.action).toMatch(/Frozen River/)
    expect(anya?.action).toMatch(/Malah/)
    expect(anya?.level).toBe(25)

    const larzuk = byId.get('larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/Crystal Sword, Broad Sword or Long Sword/i)
    expect(larzuk?.action).toMatch(/6/)
    expect(larzuk?.level).toBe(25)

    const ancients = byId.get('ancients-pledge-runes')
    expect(ancients?.reward).toMatch(/Ral, Ort and Tal runes/)
    expect(ancients?.action).toMatch(/Ancient's Pledge/)
    expect(ancients?.action).toMatch(/Kite Shield \(47 Strength\)/)
    expect(ancients?.level).toBe(21)

    const charsi = byId.get('charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/belt, boots or a circlet/i)
    expect(charsi?.level).toBe(40)

    const nihlathak = byId.get('nihlathak-skip')
    expect(`${nihlathak?.reward} ${nihlathak?.action}`).toMatch(/personalization/i)
    expect(nihlathak?.action).toMatch(/Skip it/)
    expect(nihlathak?.level).toBe(29)

    const normalRespec = byId.get('akara-respec-normal')
    expect(normalRespec?.level).toBe(26)
    expect(`${normalRespec?.reward} ${normalRespec?.action}`).toMatch(/respec/i)
    expect(normalRespec?.action).toMatch(/Telekinesis 1, Teleport 1, Static Field 1/)
    expect(normalRespec?.action).toMatch(/Charged Bolt 3 and Lightning 20/)

    const nmHell = byId.get('nm-hell-skill-quests')
    expect(nmHell?.reward).toMatch(/8 skill points, 4 per difficulty/)
    expect(nmHell?.action).toMatch(/Hell Den of Evil/)
    expect(nmHell?.action).toMatch(/8 points for the Endgame page/)

    const hellforge = byId.get('nightmare-hellforge')
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/Um/)
    expect(hellforge?.level).toBe(55)
  })

  it('fills shop windows, farm stops and level notes with valid ranges and sources', () => {
    const { shops, farms, notes } = build.milestones
    expect(shops.length).toBeGreaterThan(0)
    expect(new Set(shops.map((shop) => shop.id)).size).toBe(shops.length)
    for (const shop of shops) {
      expect(shop.fromLevel).toBeGreaterThanOrEqual(1)
      expect(shop.fromLevel).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.toLevel).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(['normal', 'nightmare', 'hell']).toContain(shop.difficulty)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    expect(farms.length).toBeGreaterThan(0)
    expect(new Set(farms.map((farm) => farm.id)).size).toBe(farms.length)
    for (const farm of farms) {
      expect(farm.fromLevel).toBeGreaterThanOrEqual(1)
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.toLevel).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(['normal', 'nightmare', 'hell']).toContain(farm.difficulty)
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.level).toBeGreaterThanOrEqual(1)
      expect(note.level).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), `note ${note.title}`).not.toBe('')
      expect(note.text.trim(), `note ${note.title} text`).not.toBe('')
      expect(note.sources.length, `note ${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `note ${note.title} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `check quest log in ${context}`).not.toMatch(/check the quest log/i)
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
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(/check the item tooltip/i)
      expect(text, `unpinned base placeholder in ${context}`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(text, `dossier wording in ${context}`).not.toMatch(/dossier/i)
      expect(text, `source-gap wording in ${context}`).not.toMatch(
        /no source mentions it|no Sorceress source mentions it/i,
      )
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })

  it('exposes the shared endgame howToUse without questPointScope', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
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
      if (ref.at !== undefined) expect(source.kind).toBe('video')
    }
  })
})

describe('lightning-sorceress-sc endgame plan', () => {
  it('completes the skill plan, stat targets, mercenary, breakpoints, farming and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/117% FCR breakpoint/)
    expect(endgame.summary).toMatch(/Crack of the Heavens and Infinity/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toBe(
      'At level 75: 20 Lightning, 20 Lightning Mastery, 20 Chain Lightning, 11 Charged Bolt, 1 each in Telekinesis, Teleport, Static Field, Frozen Armor, Warmth, Nova and Thunder Storm, for 78 points spent.',
    )
    expect(endgame.skillPlan.finalTarget).toBe(
      'With the 8 Nightmare and Hell quest points at level 75: 20 Lightning, 20 Lightning Mastery, 20 Chain Lightning, 19 Charged Bolt, 1 each in Telekinesis, Teleport, Static Field, Frozen Armor, Warmth, Nova and Thunder Storm, for 86 points spent.',
    )
    expect(endgame.skillPlan.remaining).toContain(
      '8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty)',
    )
    expect(endgame.skillPlan.remaining).toContain(
      "10 Nightmare and Hell Lam Esen's Tome stat points (5 per difficulty)",
    )
    expect(endgame.skillPlan.remaining).toMatch(/go into Vitality/)
    expect(endgame.skillPlan.remaining).toMatch(/Charged Bolt 20 comes at 76/)
    expect(endgame.skillPlan.remaining).toMatch(/Nova 1 to 20 over levels 77 to 95/)
    expect(endgame.skillPlan.remaining).toMatch(/Warmth past level 95/)
    expect(endgame.skillPlan.differenceNote).toMatch(/No endgame respec is needed/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Maxroll order/)
    expect(endgame.skillPlan.differenceNote).toMatch(/1 of the 3 Akara respecs/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const statTargets = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(statTargets.get('Strength')?.target).toMatch(/156 for a Spirit Monarch/)
    expect(statTargets.get('Strength')?.target).toMatch(/174 for Crown of Ages/)
    expect(statTargets.get('Strength')?.target).toMatch(/192 for Veil of Steel/)
    expect(statTargets.get('Strength')?.target).not.toMatch(/Coven/)
    expect(statTargets.get('Strength')?.target).not.toMatch(/Gheed's Wager/)
    expect(statTargets.get('Strength')?.note).toMatch(/spends 146 points for 156 total/)
    expect(statTargets.get('Dexterity')?.target).toBe(
      'Base 25 with 0 points spent; 35 for a Flail, 39 for a Long Sword, 51 for a Blade, 75 for Wizardspike and 136 for a Phase Blade if you choose those bases.',
    )
    expect(statTargets.get('Dexterity')?.note).toMatch(/Softcore has no block target/)
    expect(statTargets.get('Vitality')?.target).toBe('239 total with 229 points spent at level 75.')
    expect(statTargets.get('Vitality')?.note).toMatch(
      /146 Strength, 0 Dexterity, 229 Vitality and 0 Energy/,
    )
    expect(statTargets.get('Energy')?.target).toBe('Base 35 with 0 points spent.')
    expect(statTargets.get('Energy')?.note).toMatch(/5 to 15 Energy while leveling/)

    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary from Greiz/)
    expect(endgame.mercenary.choice).toMatch(/Might aura/)
    expect(endgame.mercenary.choice).toMatch(/Holy Freeze/)
    expect(endgame.mercenary.note).toMatch(/Might adds physical damage/)
    expect(endgame.mercenary.note).toMatch(/revive cost caps at 50,000 gold/)
    expect(endgame.mercenary.differenceNote).toMatch(/Infinity, Fortitude and Andariel's Visage/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)

    expect(endgame.breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
    }
    const breakpointsByName = new Map(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpointsByName.get('Faster Cast Rate (FCR) early')?.target).toBe('37%.')
    expect(breakpointsByName.get('Faster Cast Rate (FCR) mid')?.target).toBe('63%.')
    expect(breakpointsByName.get('Faster Cast Rate (Lightning ladder, mid)')?.target).toBe(
      '23%, 52% and 78%.',
    )
    expect(breakpointsByName.get('Faster Cast Rate (FCR) endgame')?.target).toBe(
      '117%; 194% is the next step.',
    )
    expect(
      breakpointsByName.get('Faster Cast Rate (Teleport, Static Field and Charged Bolt)')
        ?.target,
    ).toBe('105%.')
    expect(breakpointsByName.get('Faster Hit Recovery (FHR)')?.target).toBe(
      '86%; 142% is the next step.',
    )
    expect(breakpointsByName.get('Block')?.target).toBe('No Softcore target.')
    const breakpointText = endgame.breakpoints
      .map((breakpoint) => `${breakpoint.name} ${breakpoint.target} ${breakpoint.note}`)
      .join('\n')
    expect(breakpointText).toMatch(/117% Lightning one/)
    expect(breakpointText).toMatch(/Spirit sword adds 55% FHR/)
    expect(breakpointText).toMatch(/Stormshield/)

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    expect(new Set(endgame.farmingSpots.map((farm) => farm.id)).size).toBe(
      endgame.farmingSpots.length,
    )
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), 'farm name').not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
      expect(farm.fromLevel).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.act).toBeGreaterThanOrEqual(1)
      expect(farm.act).toBeLessThanOrEqual(5)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starterNames = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'The Countess',
      'Arcane Sanctuary',
      'The Summoner',
      'Ruined Temple',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ]) {
      expect(starterNames, `starter farm ${name}`).toContain(name)
    }
    const nonStarterNames = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'The Pit',
      'Andariel',
      'Mephisto',
      'Chaos Sanctuary',
      'Diablo',
      'Worldstone Keep, Throne of Destruction and Baal',
      'Nihlathak',
      'Thresh Socket and Drifter Cavern',
    ]) {
      expect(nonStarterNames, `non-starter farm ${name}`).toContain(name)
    }
    const uberKeys = endgame.farmingSpots.find((farm) => farm.id === 'endgame-uber-keys')
    expect(uberKeys?.target).toMatch(/Key of Terror, Key of Hate and Key of Destruction/)
    expect(uberKeys?.note).toMatch(/Countess is in Act 1/)
    const terrorZones = endgame.farmingSpots.find((farm) => farm.id === 'endgame-terror-zones')
    expect(terrorZones?.target).toMatch(/Crack of the Heavens/)
    expect(terrorZones?.why).toMatch(/Sunder charms drop in Terror Zones/)

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Softcore priorities',
      'Hardcore differences',
      'Leveling source conflict',
      'Skill max order',
      'Mastery and synergy values',
      'Energy preference',
      'Mercenary aura',
      'Crescent Moon versus Spirit',
      'Hell Den of Evil',
      'Entry levels',
      'Thunder Storm and Arcane Sanctuary',
      'Crack of the Heavens and Terror Zones',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const notesText = endgame.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(notesText).toMatch(/Lightning Mastery is \+50% at level 1 plus 12% per level/)
    expect(notesText).toMatch(/Hardcore swaps to Stormshield/)
    expect(notesText).toMatch(/respeced at 18/)
    expect(notesText).toMatch(/Crescent Moon is better damage than Spirit/)
    expect(notesText).toMatch(/Thunder Storm as a one-point skill/)
  })
})
