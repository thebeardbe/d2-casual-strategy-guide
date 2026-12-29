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

function requireFireDruid(): CharacterBuild {
  const build = findBuildById('fire-druid-sc')
  if (!build) throw new Error('Missing fire-druid-sc build')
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

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireFireDruid()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('fire-druid-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('fire-druid-sc')
    expect(build.name).toBe('Fire Druid')
    expect(build.classId).toBe('druid')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Firestorm/i)
    expect(build.summary).toMatch(/Fissure/i)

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
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/fire caster/i)
    expect(build.overview.why).toMatch(/no respec/i)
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

describe('fire-druid-sc phases and level pages', () => {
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
        expect(line, `create command in ${context}`).not.toMatch(/create (?:your|the) druid/i)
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
    const nightmareAct5 = phases.find((phase) => phase.id === 'nightmare-act-5-gear')
    expect(nightmareAct5, 'Nightmare Act 5 phase').toBeDefined()
    expect(nightmareAct5?.play.join(' ')).toMatch(/Volcano climbs toward 20/)
    expect(nightmareAct5?.play.join(' ')).not.toMatch(/Armageddon/)
    const hellActs3and4 = phases.find((phase) => phase.id === 'hell-act-3-4')
    expect(hellActs3and4, 'Hell Acts 3 and 4 phase').toBeDefined()
    expect(hellActs3and4?.play.join(' ')).toMatch(/Oak Sage is online; Grizzly joins at 69 as a tank\./)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('fire-druid-sc')
      expect(page.buildName).toBe('Fire Druid')
      expect(page.classId).toBe('druid')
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
        expect(item.level, `level ${page.level} current ${item.item}`).toBeLessThanOrEqual(page.level)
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Bloodfist', 'Tarnhelm'])
    expect(level1.actions).toEqual([
      'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('fire-druid-sc skill accounting', () => {
  it('follows the pre-respec fire plan through level 37', () => {
    const prePlan = build.skillPlan.preRespec
    expect(build.skillPlan.respecLevel).toBe(38)
    expect(prePlan.every((step) => step.level <= 37)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(40)
    expect(groupSkillSteps(prePlan)).toEqual({
      Firestorm: 20,
      Fissure: 19,
      'Molten Boulder': 1,
    })

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Firestorm'])
    expect(level2.skillTotals).toEqual({ Firestorm: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Firestorm.')

    const level6 = pages[5]
    const denStep = level6.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Firestorm')
    expect(level6.skillTotals.Firestorm).toBe(6)
    expect(level6.actions).toContain('Put the Den of Evil quest point into Firestorm.')
    expect(level6.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level6.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level7 = pages[6]
    expect(level7.skillSteps.map((step) => step.skill)).toEqual(['Molten Boulder'])
    expect(level7.skillTotals).toEqual({ Firestorm: 6, 'Molten Boulder': 1 })

    const level16 = pages[15]
    const radament = level16.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Firestorm')
    expect(level16.skillTotals.Firestorm).toBe(12)
    expect(level16.skillTotals.Fissure).toBe(4)
    expect(level16.skillPoints.questTotal).toBe(2)
    expect(level16.actions).toContain('Put the Radament quest point into Firestorm.')
    expect(level16.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level16.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level22 = pages[21]
    const izual = level22.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Firestorm')
    expect(izual?.count).toBe(2)
    expect(level22.skillTotals).toEqual({ Firestorm: 14, Fissure: 10, 'Molten Boulder': 1 })
    expect(level22.skillPoints.questTotal).toBe(4)
    expect(level22.skillPoints.totalAvailable).toBe(25)
    expect(level22.actions).toContain('Put both Izual quest points into Firestorm.')
    expect(level22.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level22.quests.some((quest) => quest.id === 'early-izual')).toBe(true)

    const level37 = pages[36]
    expect(level37.skillTotals).toEqual({
      Firestorm: 20,
      Fissure: 19,
      'Molten Boulder': 1,
    })
    expect(level37.skillTotal).toBe(40)
    expect(level37.skillPoints.totalAvailable).toBe(40)
  })

  it('uses the optional level 38 respec split of 41 points with prerequisites', () => {
    const level38 = pages[37]
    const expectedTotals: Record<string, number> = {
      Firestorm: 20,
      'Molten Boulder': 1,
      Fissure: 19,
      Volcano: 1,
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
    expect(level38.respec?.note).toContain('41 available points')
    expect(level38.respec?.note).toContain('37 level-up plus Den of Evil, Radament and Izual')
    expect(level38.respec?.note).toContain(
      '20 Firestorm, 19 Fissure, 1 Molten Boulder and 1 Volcano',
    )
    expect(level38.respec?.note).toContain("Maxroll's leveling guide respecs to wind")
    expect(level38.respec?.sources.length).toBeGreaterThan(0)

    expect(level38.actions[0]).toBe(
      'Use the free Akara respec to reallocate 41 skill points: Firestorm 20, Molten Boulder 1, Fissure 19, Volcano 1.',
    )
    expect(level38.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level38.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)

    // Fissure requires Molten Boulder; Volcano requires Fissure; Armageddon requires Volcano.
    expect(level38.skillTotals['Molten Boulder']).toBeGreaterThanOrEqual(1)
    expect(level38.skillTotals.Fissure).toBeGreaterThanOrEqual(1)
    expect(level38.skillTotals.Volcano).toBeGreaterThanOrEqual(1)
  })

  it('follows the post-respec fire order through level 75 and totals 78 points', () => {
    const level39 = pages[38]
    expect(level39.skillSteps.map((step) => step.skill)).toEqual(['Fissure'])
    expect(level39.skillTotals.Fissure).toBe(20)

    for (let level = 40; level <= 58; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Volcano'])
      expect(page.skillTotals.Volcano, `level ${level} Volcano`).toBe(level - 38)
    }
    expect(pages[57].skillTotals.Volcano).toBe(20)

    for (let level = 59; level <= 64; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Armageddon'])
      expect(page.skillTotals.Armageddon, `level ${level} Armageddon`).toBe(level - 58)
    }
    expect(pages[63].skillTotals.Armageddon).toBe(6)

    const summonOrder: Array<[number, string]> = [
      [65, 'Raven'],
      [66, 'Oak Sage'],
      [67, 'Spirit Wolf'],
      [68, 'Dire Wolf'],
      [69, 'Grizzly'],
    ]
    for (const [level, skill] of summonOrder) {
      expect(pages[level - 1].skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        skill,
      ])
      expect(pages[level - 1].skillTotals[skill], `level ${level} ${skill}`).toBe(1)
    }

    for (let level = 70; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Armageddon'])
      expect(page.skillTotals.Armageddon, `level ${level} Armageddon`).toBe(level - 63)
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Firestorm: 20,
      'Molten Boulder': 1,
      Fissure: 20,
      Volcano: 20,
      Armageddon: 12,
      Raven: 1,
      'Oak Sage': 1,
      'Spirit Wolf': 1,
      'Dire Wolf': 1,
      Grizzly: 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.skillTotals).not.toHaveProperty('respec')
  })

  it('never exceeds 20 points in any skill and deduplicates quest actions', () => {
    for (const page of pages) {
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
        const respecQuestFiltered = Boolean(page.respec) && quest.id === 'mid-akara-respec'
        expect(hasCompleteAction, `level ${page.level} ${quest.name} completion action`).toBe(
          !linkedSkillStep && !respecQuestFiltered,
        )
      }
    }
  })
})

describe('fire-druid-sc stats', () => {
  const druidBase = { strength: 15, dexterity: 20, vitality: 25, energy: 20 }

  it('uses Druid base stats and gives 5 stat points per level, 10 at level 25', () => {
    expect(CLASS_BASE_STATS.druid).toEqual(druidBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(druidBase)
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

  it('matches the level 25 Lam Esen points, level 38 respec and level 75 totals', () => {
    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 3,
      dexterity: 0,
      vitality: 7,
      energy: 0,
    })
    expect(level25.characterStats).toEqual({
      strength: 43,
      dexterity: 20,
      vitality: 122,
      energy: 20,
    })
    expect(level25.actions).toContain('Put 7 points into Vitality and 3 into Strength.')

    const level26 = pages[25]
    expect(level26.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 122,
      energy: 20,
    })

    const s38 = pages[37]
    expect(s38.statTotals).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 157,
      energy: 0,
    })
    expect(allocationTotal(s38.statTotals)).toBe(190)
    expect(s38.statPoints.respec).toBe(true)
    expect(s38.statPoints.respecTotal).toBe(190)
    expect(s38.actions).toContain(
      'Use the free respec to reallocate 190 stat points: 157 points into Vitality and 33 into Strength.',
    )
    expect(s38.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 182,
      energy: 20,
    })
    expect(s38.statRuleNote).toMatch(/The level 38 respec is optional for pure fire/)
    expect(s38.statRuleNote).toMatch(/190 stat points/)
    expect(s38.statRuleNote).toMatch(/33 into Strength for 48 total/)
    expect(s38.statRuleNote).toMatch(/157 into Vitality for 182 total/)

    expect(pages[57].characterStats.strength).toBe(48)
    expect(pages[59].characterStats.strength).toBe(55)
    expect(pages[65].characterStats.strength).toBe(60)

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 45,
      dexterity: 0,
      vitality: 330,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 60,
      dexterity: 20,
      vitality: 355,
      energy: 20,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
  })

  it('defines the stat rules, descriptions, sources and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(38)
    expect(plan.respecAllocation).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 157,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(190)
    expect(plan.respecNote).toMatch(/190 stat points/)
    expect(plan.respecNote).toMatch(/33 into Strength for 48 total/)
    expect(plan.respecNote).toMatch(/157 into Vitality for 182 total/)

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 37; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 38; level <= 75; level += 1) {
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
      /Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy/,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/Nightmare and Hell Lam Esen's Tome give 5 more each/)
    expect(reminder).toMatch(/10 endgame points into Vitality/)
    expect(reminder).toMatch(/43 Strength at level 25 for a Crystal Sword Spirit base/)
    expect(reminder).toMatch(/48 at level 26 for a Broad Sword Spirit base and Kite Shield/)
    expect(reminder).toMatch(/55 at level 60 for a Mage Plate/)
    expect(reminder).toMatch(/60 at level 66 for Hell shop gear/)
    expect(reminder).toMatch(/45 for Magefist and Goldwrap/)
    expect(reminder).toMatch(/47 for a Kite Shield/)
    expect(reminder).toMatch(/50 for Shako and Arachnid Mesh/)
    expect(reminder).toMatch(/53 for Moser's Blessed Circle/)
    expect(reminder).toMatch(/58 for Lidless Wall or Trang-Oul's Claws/)
    expect(reminder).toMatch(/65 for Jalal's Mane/)
    expect(reminder).toMatch(/91 for Sandstorm Trek/)
    expect(reminder).toMatch(/95 for War Traveler or Aldur's Advance/)
    expect(reminder).toMatch(/106 for Verdungo's Hearty Cord/)
    expect(reminder).toMatch(/110 for Thundergod's Vigor/)
    expect(reminder).toMatch(/113 for Ravenlore/)
    expect(reminder).toMatch(/156 for Spirit, Phoenix or Stormshield Monarch/)
    expect(reminder).toMatch(/35 for Flail \(Heart of the Oak and Call to Arms\)/)
    expect(reminder).toMatch(/39 for Long Sword/)
    expect(reminder).toMatch(/136 for Phase Blade/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength/)
    expect(reminder).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Enigma requires level 65/)
    expect(reminder).toMatch(/HotO level 55/)
    expect(reminder).toMatch(/Shako 50 Strength and level 62/)
    expect(reminder).toMatch(/Mara's Kaleidoscope level 67/)
    expect(reminder).toMatch(/Flame Rift level 75/)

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
    expect(why.Strength).toMatch(/Only unlocks gear/i)
    expect(why.Strength).toMatch(/43 to 48 for a Spirit sword/)
    expect(why.Strength).toMatch(/47 for an Ancients' Pledge Kite Shield/)
    expect(why.Strength).toMatch(/55 for a Mage Plate/)
    expect(why.Strength).toMatch(/60 for Hell shop gear/)
    expect(why.Strength).toMatch(/156 only for a Monarch/)
    expect(why.Dexterity).toMatch(/Gear only on Softcore/i)
    expect(why.Dexterity).toMatch(/Base 20 covers a Crystal Sword, Broad Sword, Kite Shield and Monarch/)
    expect(why.Dexterity).toMatch(/0 allocated points/)
    expect(why.Dexterity).toMatch(/35 Dexterity/)
    expect(why.Dexterity).toMatch(/no block plan/i)
    expect(why.Vitality).toMatch(/Everything else goes here/i)
    expect(why.Vitality).toMatch(/2 life per point/)
    expect(why.Vitality).toMatch(/Oak Sage multiplies your maximum life/)
    expect(why.Energy).toMatch(/No points needed/i)
    expect(why.Energy).toMatch(/Tir runes in Leaf or Spirit/)
    expect(why.Energy).toMatch(/Insight mercenary adds Meditation/)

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

describe('fire-druid-sc quests, notes and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-larzuk',
      'early-lam-esen',
      'early-charsi-imbue',
      'mid-anya',
      'mid-akara-respec',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(6)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)

    const izual = byId.get('early-izual')
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const larzuk = byId.get('early-larzuk')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal Sword/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/i)
    expect(`${lamEsen?.note}`).toMatch(/Act 3 Normal gives 5 stat points/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/pelt/i)

    const anya = byId.get('mid-anya')
    expect(anya?.level).toBe(30)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(38)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/No respec is needed/i)
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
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
