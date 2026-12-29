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

function requireFuryDruid(): CharacterBuild {
  const build = findBuildById('fury-druid-sc')
  if (!build) throw new Error('Missing fury-druid-sc build')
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

function expectedStatTotal(level: number): number {
  return (level - 1) * 5 + (level >= 25 ? 5 : 0)
}

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireFuryDruid()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('fury-druid-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('fury-druid-sc')
    expect(build.name).toBe('Fury Druid')
    expect(build.classId).toBe('druid')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/Fury/)
    expect(build.summary).toMatch(/no mandatory respec/i)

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
    expect(build.playstyleTags).toContain('Two handed weapons')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('notes the unavailable RotW Nightmare video and does not cite it on level pages', () => {
    const unavailable = build.sources.find(
      (source) => source.id === 'mrllama-fury-rotw-nightmare',
    )
    expect(unavailable, 'unavailable source entry').toBeDefined()
    expect(unavailable?.url).toBe('https://www.youtube.com/watch?v=aIHhK6Llw1Q')
    expect(unavailable?.label).toMatch(/unavailable/i)
    expect(
      build.overview.goodToKnow.some(
        (line) => /aIHhK6Llw1Q/.test(line) && /unavailable/i.test(line),
      ),
      'overview goodToKnow notes the unavailable video',
    ).toBe(true)
    expect(
      endgamePage.endgame.notes.some(
        (note) =>
          /aIHhK6Llw1Q/.test(note.text) &&
          /unavailable/i.test(note.text) &&
          /6f_d9Yogsk0/.test(note.text) &&
          /no chapters/i.test(note.text),
      ),
      'endgame notes cover the unavailable video and missing chapters',
    ).toBe(true)
    expect(
      collectRefs(pages).some((ref) => ref.sourceId === 'mrllama-fury-rotw-nightmare'),
      'level pages do not cite the unavailable video',
    ).toBe(false)
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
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

  it('handles unknown build ids and invalid level boundaries', () => {
    expect(findBuildById('not-a-build')).toBeUndefined()
    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 2.5)).toThrow(RangeError)
  })
})

describe('fury-druid-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 11],
      [12, 17],
      [18, 25],
      [26, 31],
      [32, 39],
      [40, 47],
      [48, 55],
      [56, 63],
      [64, 70],
      [71, 75],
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
    const rabiesPhase = phases.find((phase) => phase.id === 'rabies-act2-act3-shopping')
    expect(rabiesPhase, 'Rabies and teleport shopping phase').toBeDefined()
    expect(rabiesPhase?.play).toContain(
      'Rabies is the Fury prerequisite at 30 and adds poison damage on packs.',
    )
  })

  it('resolves levels 1 to 75 sequentially with actions, phase, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('fury-druid-sc')
      expect(page.buildName).toBe('Fury Druid')
      expect(page.classId).toBe('druid')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
      expect(page.statRequirementReminder).toEqual(build.statPlan.requirementReminder)
      expect(page.statRationale.map((item) => item.stat)).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])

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
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      for (const item of page.currentGear) {
        expect(item.level, `level ${page.level} current ${item.item}`).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `level ${page.level} current ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} current ${item.item} statCheck`).not.toBe('')
      }
      const currentSlots = page.currentGear.map((item) => item.slot)
      expect(new Set(currentSlots).size, `level ${page.level} unique current slots`).toBe(
        currentSlots.length,
      )
      for (const item of page.nextGear) {
        expect(item.level, `level ${page.level} next ${item.item}`).toBeGreaterThan(page.level)
        expect(item.sources.length, `level ${page.level} next ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} next ${item.item} statCheck`).not.toBe('')
      }
      const nextLevels = page.nextGear.map((item) => item.level)
      expect(nextLevels, `level ${page.level} next gear order`).toEqual(
        [...nextLevels].sort((a, b) => a - b),
      )
      expect(page.nextGear.length, `level ${page.level} next gear count`).toBeLessThanOrEqual(2)
    }

    const level1 = pages[0]
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Large Axe', 'Steel'])
    expect(level1.actions).toEqual([
      'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])
    expect(level1.phase.title).toBe('Normal Act 1 with two-handers')

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('fury-druid-sc skill accounting', () => {
  it('follows the pre-respec melee plan and totals 77 points at level 74', () => {
    expect(build.skillPlan.respecLevel).toBe(75)
    const prePlan = build.skillPlan.preRespec
    expect(prePlan.every((step) => step.level < 75)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(77)
    expect(groupSkillSteps(prePlan)).toEqual({
      Werewolf: 20,
      Lycanthropy: 20,
      Fury: 20,
      'Feral Rage': 14,
      Rabies: 1,
      'Oak Sage': 1,
      'Heart of Wolverine': 1,
    })
    for (const step of prePlan) {
      expect(step.sources.length, `level ${step.level} ${step.skill} sources`).toBeGreaterThan(0)
      expect(['combat', 'offensive', 'defensive'], `${step.skill} tree`).toContain(step.tree)
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Werewolf'])
    expect(level2.skillTotals).toEqual({ Werewolf: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Werewolf.')

    const level3 = pages[2]
    expect(level3.skillTotals).toEqual({ Werewolf: 3 })
    const denStep = level3.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Werewolf')
    expect(level3.actions).toContain('Put the Den of Evil quest point into Werewolf.')
    expect(level3.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level3.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(level3.skillPoints.questTotal).toBe(1)

    expect(pages[6].skillTotals.Lycanthropy).toBe(1)
    expect(pages[11].skillTotals['Feral Rage']).toBe(1)

    const level18 = pages[17]
    expect(level18.skillTotals.Rabies).toBe(1)
    expect(level18.actions).toContain('Put 1 skill point into Rabies.')
    const rabiesStep = level18.skillSteps.find((step) => step.skill === 'Rabies')
    expect(rabiesStep?.derived).toBe(true)
    expect(rabiesStep?.note).toMatch(/prerequisite for Fury/i)

    const level19 = pages[18]
    const radament = level19.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Feral Rage')
    expect(level19.skillTotals).toMatchObject({ 'Oak Sage': 1, 'Feral Rage': 2 })
    expect(level19.actions).toContain('Put the Radament quest point into Feral Rage.')
    expect(level19.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level19.quests.some((quest) => quest.id === 'early-radament')).toBe(true)
    expect(level19.skillPoints.questTotal).toBe(2)

    expect(pages[19].skillTotals['Heart of Wolverine']).toBe(1)
    expect(pages[26].skillTotals.Werewolf).toBe(20)

    const level27 = pages[26]
    const izual = level27.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Lycanthropy')
    expect(izual?.count).toBe(2)
    expect(level27.actions).toContain('Put both Izual quest points into Lycanthropy.')
    expect(level27.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level27.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level27.skillPoints.questTotal).toBe(4)
    expect(level27.skillTotals.Lycanthropy).toBe(5)

    expect(pages[29].skillTotals.Fury).toBe(1)
    expect(pages[48].skillTotals.Fury).toBe(20)
    expect(pages[61].skillTotals.Lycanthropy).toBe(20)
    expect(pages[73].skillTotals['Feral Rage']).toBe(14)
    expect(pages[73].skillTotal).toBe(77)
    expect(pages[73].skillPoints.totalAvailable).toBe(77)
  })

  it('uses the optional level 75 respec allocation with 78 points and hidden prerequisites', () => {
    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      Werewolf: 20,
      Lycanthropy: 20,
      Fury: 20,
      'Feral Rage': 15,
      Rabies: 1,
      'Oak Sage': 1,
      'Heart of Wolverine': 1,
    }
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
    expect(level75.respec?.sources.length).toBeGreaterThan(0)

    const note = level75.respec?.note ?? ''
    expect(note).toMatch(/No respec is needed on the default path/i)
    expect(note).toMatch(/78 points/)
    expect(note).toMatch(/Rabies is the prerequisite for Fury/i)
    expect(note).toMatch(/Raven 1, Summon Spirit Wolf 1, Summon Dire Wolf 1, Summon Grizzly 1, Werebear 1, Maul 1 and Heart of Wolverine \+2/)
    expect(note).toMatch(/full Summon Grizzly chain costs 5 points/i)
    expect(note).toMatch(/optional Hell switch to Oak Sage/i)

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level75.actions[0], `level 75 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 240 points into Vitality and 110 into Strength and 25 into Dexterity.',
    )
    expect(level75.actions).toContain('Equip The Reaper\'s Toll in a Thresher.')
    expect(level75.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level75.skillTotals.Rabies).toBeGreaterThanOrEqual(1)
    expect(level75.skillTotals['Oak Sage']).toBe(1)
    expect(level75.skillTotals['Heart of Wolverine']).toBeGreaterThanOrEqual(1)
  })

  it('follows the post-respec maxing order and keeps every skill at or below 20', () => {
    const level75 = pages[74]
    expect(level75.skillSteps.map((step) => step.skill)).toEqual([
      'Werewolf',
      'Lycanthropy',
      'Fury',
      'Feral Rage',
      'Rabies',
      'Oak Sage',
      'Heart of Wolverine',
    ])
    expect(level75.skillSteps.map((step) => step.count ?? 1)).toEqual([20, 20, 20, 15, 1, 1, 1])

    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
      expect(page.skillTotal, `level ${page.level} available points`).toBe(
        page.level - 1 + page.skillPoints.questTotal,
      )
      expect(page.skillPoints.totalAvailable, `level ${page.level} totalAvailable`).toBe(
        page.level - 1 + page.skillPoints.questTotal,
      )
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
  })
})

describe('fury-druid-sc stats', () => {
  const druidBase = { strength: 15, dexterity: 20, vitality: 25, energy: 20 }

  it('uses Druid base stats and gives 5 stat points per level plus 10 at level 25', () => {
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
        expectedStatTotal(page.level),
      )
      expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
        page.statPoints.total,
      )
      if (page.level === 1) {
        expect(allocationTotal(page.statPoints.allocation)).toBe(0)
      } else if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 Lam Esen points').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 10,
          energy: 0,
        })
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level}`).toBe(5)
      }
    }
  })

  it('matches the Lam Esen level 25 and level 75 character stat totals', () => {
    const level25 = pages[24]
    expect(level25.statTotals).toEqual({ strength: 45, dexterity: 5, vitality: 75, energy: 0 })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 60,
      dexterity: 25,
      vitality: 100,
      energy: 20,
    })
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(level25.statRuleNote).toMatch(/95 total before the Tome/)

    const level39 = pages[38]
    expect(level39.characterStats).toEqual({
      strength: 95,
      dexterity: 35,
      vitality: 125,
      energy: 20,
    })

    const level53 = pages[52]
    expect(level53.characterStats).toEqual({
      strength: 125,
      dexterity: 45,
      vitality: 155,
      energy: 20,
    })

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({ strength: 110, dexterity: 25, vitality: 240, energy: 0 })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.statPoints).toMatchObject({
      respec: true,
      respecTotal: 375,
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
    })
    expect(level75.characterStats).toEqual({
      strength: 125,
      dexterity: 45,
      vitality: 265,
      energy: 20,
    })
  })

  it('defines the optional level 75 stat respec and contiguous stat rules', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 110,
      dexterity: 25,
      vitality: 240,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(/No respec is needed on the default path/i)
    expect(plan.respecNote).toMatch(/375 points/)
    expect(plan.respecNote).toMatch(/370 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/110 Strength for 125 total/)
    expect(plan.respecNote).toMatch(/25 Dexterity for 45 total/)
    expect(plan.respecNote).toMatch(/240 Vitality for 265 total/)
    expect(plan.respecNote).toMatch(/0 Energy/)
    expect(plan.respecNote).toMatch(/10 more Endgame points for Vitality/)
    expect(plan.respecNote).toMatch(/200 to 300 stat points into Strength/)

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    const level25Rules = plan.early.filter(
      (rule) => 25 >= rule.fromLevel && 25 <= rule.toLevel,
    )
    expect(level25Rules.map((rule) => rule.id)).toEqual([
      'early-vitality-6',
      'early-lam-esen-vitality',
    ])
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
    expect(plan.late.find((rule) => rule.id === 'late-vitality')).toMatchObject({
      fromLevel: 75,
      toLevel: 75,
    })
  })

  it('defines four non-derived stat rationales and requirement reminders with gear numbers', () => {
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
      expect(entry.derived, `${entry.stat} derived`).not.toBe(true)
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const why = Object.fromEntries(rationale.map((entry) => [entry.stat, entry.why]))
    expect(why.Strength).toMatch(/unlocks gear/i)
    expect(why.Strength).toMatch(/125/)
    expect(why.Strength).toMatch(/200 to 300 Strength/)
    expect(why.Dexterity).toMatch(/45/)
    expect(why.Dexterity).toMatch(/136/)
    expect(why.Vitality).toMatch(/2 life per point/i)
    expect(why.Energy).toMatch(/Base 20 is enough/i)

    const reminderLines = build.statPlan.requirementReminder
    expect(reminderLines.length).toBeGreaterThan(1)
    for (const line of reminderLines) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
    }
    const reminder = reminderLines.join('\n')
    expect(reminder).toMatch(/Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy/)
    expect(reminder).toMatch(/35 Large Axe/)
    expect(reminder).toMatch(/50 Goblin Toe/)
    expect(reminder).toMatch(/65 Jalal's Mane/)
    expect(reminder).toMatch(/69 Maul/)
    expect(reminder).toMatch(/92 Headstriker or Bearded Axe/)
    expect(reminder).toMatch(/99 Steeldriver/)
    expect(reminder).toMatch(/115 Guillaume's Face/)
    expect(reminder).toMatch(/125 Gore Rider/)
    expect(reminder).toMatch(/156 Stormshield/)
    expect(reminder).toMatch(/189 Colossus Blade/)
    expect(reminder).toMatch(/196 Feral Axe/)
    expect(reminder).toMatch(/43 Battle Sword/)
    expect(reminder).toMatch(/103 Cryptic Axe/)
    expect(reminder).toMatch(/118 Thresher/)
    expect(reminder).toMatch(/136 Phase Blade/)
    expect(reminder).toMatch(/Bearded Axe 92 Strength and level 25/)
    expect(reminder).toMatch(/Thresher 152 \/ 118/)
    expect(reminder).toMatch(/Archon Staff 34 Strength and level 66/)
    expect(reminder).toMatch(/Totemic Mask 65/)
    expect(reminder).toMatch(/The level 75 plan has 375 points: 110 Strength, 25 Dexterity, 240 Vitality and 0 Energy for 125 \/ 45 \/ 265 \/ 20 with base stats/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/counted from level 25/)
    expect(reminder).toMatch(/10 Endgame points for Vitality/)
    expect(reminder).toMatch(/game quest reward/i)
    expect(reminder).toMatch(/200 to 300 stat points into Strength/)
    expect(reminder).not.toMatch(/no source mentions it|source gap|quest log/i)
  })
})

describe('fury-druid-sc quests, notes and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-charsi-imbue',
      'early-lam-esen',
      'early-larzuk',
      'early-anya',
      'mid-hell-forge',
      'mid-akara-respec',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Werewolf/)
    expect(`${den?.reward} ${den?.action}`).toMatch(/respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/Feral Rage/)

    const izual = byId.get('early-izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/Lycanthropy/)

    const larzuk = byId.get('early-larzuk')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Partizan/)
    expect(`${larzuk?.action}`).toMatch(/Insight/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/pelt/i)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(30)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.action}`).toMatch(/level 30/)

    const forge = byId.get('mid-hell-forge')
    expect(`${forge?.reward} ${forge?.action}`).toMatch(/Um/)
    expect(`${forge?.action}`).toMatch(/Crescent Moon/)
    expect(`${forge?.action}`).toMatch(/Treachery/)
    expect(`${forge?.action}`).toMatch(/Hustle/)
    expect(`${forge?.action}`).toMatch(/Smoke/)
    expect(`${forge?.action}`).toMatch(/Obedience/)

    const akara = byId.get('mid-akara-respec')
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/No respec is needed on the default path/i)
    expect(`${akara?.action}`).toMatch(/Oak Sage/)

    expect(quests.some((quest) => /lam esen/i.test(quest.name) && quest.id !== 'early-lam-esen')).toBe(false)
  })

  it('covers Milestones notes for the level 75 budget and endgame split', () => {
    const notes = build.milestones.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.title.trim(), `level ${note.level} note title`).not.toBe('')
      expect(note.text.trim(), `level ${note.level} ${note.title} text`).not.toBe('')
      expect(note.sources.length, `level ${note.level} ${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const endgameNote = notes.find((note) => /Level 75 and the Endgame page/i.test(note.title))
    expect(endgameNote, 'level 75 endgame note').toBeDefined()
    expect(endgameNote?.level).toBe(75)
    expect(endgameNote?.text).toMatch(/78 skill points and 375 stat points/)
    expect(endgameNote?.text).toMatch(/5 Normal Lam Esen points/)
    expect(endgameNote?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(endgameNote?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `check quest log in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log/i,
      )
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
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
        /no source mentions it|source gap/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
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
