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

function requireHammerdin(): CharacterBuild {
  const build = findBuildById('hammerdin-paladin-sc')
  if (!build) throw new Error('Missing hammerdin-paladin-sc build')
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

const build = requireHammerdin()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('hammerdin-paladin-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('hammerdin-paladin-sc')
    expect(build.name).toBe('Hammerdin Paladin')
    expect(build.classId).toBe('paladin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Blessed Hammer/i)
    expect(build.summary).toMatch(/Concentration/)

    expect(build.sources).toHaveLength(7)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    expect(build.sources.filter((source) => source.kind === 'video')).toHaveLength(3)
    expect(build.sources.filter((source) => source.kind === 'article')).toHaveLength(4)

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
    expect(build.overview.why).toMatch(/Blessed Hammer/i)
    expect(build.overview.why).toMatch(/respec at 19/i)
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

describe('hammerdin-paladin-sc phases and level pages', () => {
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
    const respecPhase = phases.find((phase) => phase.fromLevel === 18)
    expect(respecPhase?.toLevel).toBe(19)
    expect(respecPhase?.title).toMatch(/Respec to hammers/i)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('hammerdin-paladin-sc')
      expect(page.buildName).toBe('Hammerdin Paladin')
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Scepter', 'Blood Crescent (Scimitar)'])
    expect(level1.actions).toEqual([
      'Create the Paladin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.quests).toEqual([])
  })
})

describe('hammerdin-paladin-sc skill accounting', () => {
  it('follows the pre-respec Holy Fire plan through level 18', () => {
    expect(build.skillPlan.respecLevel).toBe(19)

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Might'])
    expect(level2.skillTotals).toEqual({ Might: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Might.')

    const level4 = pages[3]
    const denStep = level4.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Resist Fire')
    expect(level4.skillTotals).toEqual({ Might: 1, Sacrifice: 1, 'Resist Fire': 2 })
    expect(level4.actions).toContain('Put the Den of Evil quest point into Resist Fire.')
    expect(level4.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level4.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Holy Fire'])
    expect(level6.actions).toContain('Put 1 skill point into Holy Fire.')

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual(['Charge', 'Zeal'])
    expect(level12.actions).toContain('Put 1 skill point into Charge.')
    expect(level12.actions).toContain('Put 1 skill point into Zeal.')

    const level15 = pages[14]
    const radament = level15.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Resist Fire')
    expect(level15.actions).toContain('Put the Radament quest point into Resist Fire.')
    expect(level15.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level15.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level18 = pages[17]
    expect(level18.skillTotals).toEqual({
      Might: 1,
      Sacrifice: 1,
      'Resist Fire': 4,
      'Holy Fire': 10,
      Smite: 1,
      Charge: 1,
      Zeal: 1,
    })
    expect(level18.skillTotal).toBe(19)
    expect(level18.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 19,
    })
    expect(level18.respec).toBeUndefined()
  })

  it('handles the level 19 respec with exactly 20 legal skill points', () => {
    const level19 = pages[18]
    const expectedTotals: Record<string, number> = {
      Might: 1,
      'Blessed Aim': 8,
      'Holy Bolt': 1,
      'Blessed Hammer': 2,
      Smite: 1,
      Charge: 1,
      Concentration: 1,
      Prayer: 1,
      Defiance: 1,
      Cleansing: 1,
      Vigor: 2,
    }
    expect(groupSkillSteps(level19.skillSteps)).toEqual(expectedTotals)
    expect(level19.skillTotals).toEqual(expectedTotals)
    expect(level19.skillTotal).toBe(20)
    expect(allocationTotal(level19.statTotals)).toBe(95)
    expect(level19.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 20,
      respec: true,
      respecTotal: 20,
    })
    expect(level19.respec).toBeDefined()
    expect(level19.respec?.level).toBe(19)
    expect(level19.respec?.totalPoints).toBe(20)
    expect(level19.respec?.note).toContain('20 points')
    expect(level19.respec?.note).toContain('18 level-up points')
    expect(level19.respec?.note).toContain('Normal Den of Evil and Radament')
    expect(level19.respec?.note).toMatch(/Holy Bolt, Might, Prayer, Defiance, Cleansing and Smite/)
    expect(level19.respec?.note).toContain('Normal Izual adds two more points at level 25')
    expect(level19.respec?.sources.length).toBeGreaterThan(0)

    expect(level19.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 20 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(
        level19.actions[0],
        `level 19 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    expect(level19.actions).toContain(
      'Use the free respec to reallocate 95 stat points: 77 points into Vitality and 18 into Strength.',
    )
    expect(level19.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level19.quests.some((quest) => quest.id === 'early-akara-respec')).toBe(true)
    expect(level19.quests.some((quest) => quest.id === 'early-lam-esen')).toBe(true)

    // Prerequisite chain present at the respec.
    for (const skill of [
      'Holy Bolt',
      'Might',
      'Smite',
      'Charge',
      'Blessed Aim',
      'Concentration',
      'Prayer',
      'Cleansing',
      'Defiance',
      'Vigor',
    ]) {
      expect(level19.skillTotals[skill], `respec prerequisite ${skill}`).toBeGreaterThanOrEqual(1)
    }
  })

  it('maxes Blessed Hammer by 37 and adds the Izual points at 25', () => {
    for (let level = 20; level <= 37; level += 1) {
      const page = pages[level - 1]
      const levelUpSteps = page.skillSteps.filter((step) => !step.quest)
      expect(levelUpSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Blessed Hammer',
      ])
      expect(page.skillTotals['Blessed Hammer'], `level ${level} Blessed Hammer`).toBe(
        level - 17,
      )
    }
    expect(pages[36].skillTotals['Blessed Hammer']).toBe(20)
    expect(pages[36].skillTotals).toEqual({
      Might: 1,
      'Blessed Aim': 9,
      'Holy Bolt': 1,
      'Blessed Hammer': 20,
      Smite: 1,
      Charge: 1,
      Concentration: 1,
      Prayer: 1,
      Defiance: 1,
      Cleansing: 1,
      Vigor: 3,
    })
    expect(pages[36].skillTotal).toBe(40)

    const level25 = pages[24]
    const izualSteps = level25.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => step.skill)).toEqual(['Vigor', 'Blessed Aim'])
    expect(level25.skillTotals).toMatchObject({
      'Blessed Hammer': 8,
      Vigor: 3,
      'Blessed Aim': 9,
    })
    expect(level25.skillTotal).toBe(28)
    expect(level25.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 2,
      newTotal: 3,
      questTotal: 4,
      totalAvailable: 28,
    })
    expect(level25.actions).toContain('Put the Izual quest point into Vigor.')
    expect(level25.actions).toContain('Put the Izual quest point into Blessed Aim.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
  })

  it('alternates Vigor and Concentration from 38 to 70 then finishes at 75 with 78 points', () => {
    const level38 = pages[37]
    expect(level38.skillSteps.map((step) => step.skill)).toEqual(['Vigor'])
    expect(level38.skillTotals.Vigor).toBe(4)
    expect(level38.skillTotal).toBe(41)
    expect(level38.respec).toBeUndefined()

    for (let level = 39; level <= 70; level += 1) {
      const page = pages[level - 1]
      const expectedSkill = level % 2 === 0 ? 'Vigor' : 'Concentration'
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        expectedSkill,
      ])
    }
    expect(pages[69].skillTotals.Vigor).toBe(20)
    expect(pages[69].skillTotals.Concentration).toBe(17)

    for (let level = 71; level <= 73; level += 1) {
      expect(pages[level - 1].skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Concentration',
      ])
    }
    expect(pages[72].skillTotals.Concentration).toBe(20)

    for (let level = 74; level <= 75; level += 1) {
      expect(pages[level - 1].skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Blessed Aim',
      ])
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Might: 1,
      'Blessed Aim': 11,
      'Holy Bolt': 1,
      'Blessed Hammer': 20,
      Smite: 1,
      Charge: 1,
      Concentration: 20,
      Prayer: 1,
      Defiance: 1,
      Cleansing: 1,
      Vigor: 20,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.actions).toContain('Put 1 skill point into Blessed Aim.')
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(level75.notes.some((note) => note.title === 'Level 75: move to the Endgame page')).toBe(
      true,
    )
  })

  it('keeps totalAvailable aligned with level-up and quest points at every level', () => {
    for (const page of pages) {
      expect(
        page.skillPoints.totalAvailable,
        `level ${page.level} totalAvailable`,
      ).toBe(page.level - 1 + page.skillPoints.questTotal)
      expect(page.skillTotal, `level ${page.level} spent against available`).toBeLessThanOrEqual(
        page.skillPoints.totalAvailable,
      )
      if (page.level !== 11) {
        expect(page.skillTotal, `level ${page.level} spent against available`).toBe(
          page.skillPoints.totalAvailable,
        )
      }
    }
    expect(pages[10].skillPoints.totalAvailable).toBe(11)
    expect(pages[10].skillTotal).toBe(10)
    expect(pages[10].skillSteps).toEqual([])
    expect(pages[0].skillPoints.totalAvailable).toBe(0)
    expect(pages[17].skillPoints.questTotal).toBe(2)
    expect(pages[18].skillPoints.questTotal).toBe(2)
    expect(pages[24].skillPoints.questTotal).toBe(4)
    expect(pages[24].skillPoints.totalAvailable).toBe(24 + 4)
    expect(pages[74].skillPoints.questTotal).toBe(4)
    expect(pages[74].skillPoints.totalAvailable).toBe(74 + 4)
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
        const respecQuestFiltered =
          Boolean(page.respec) &&
          (/akara[-_\s]?respec/i.test(quest.id) || /akara\s+respec/i.test(quest.name))
        expect(hasCompleteAction, `level ${page.level} ${quest.name} completion action`).toBe(
          !linkedSkillStep && !respecQuestFiltered,
        )
      }
    }
  })
})

describe('hammerdin-paladin-sc stats', () => {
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
        (page.level - 1) * 5 + (page.level >= 19 ? 5 : 0),
      )
      expect(page.statPoints.total, `level ${page.level} statPoints total`).toBe(
        allocationTotal(page.statPoints.allocation),
      )
      if (page.level === 1) {
        expect(allocationTotal(page.statPoints.allocation)).toBe(0)
      } else if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(5)
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }
  })

  it('matches the level 19 respec, level 25 Lam Esen points and level 75 totals', () => {
    const level19 = pages[18]
    expect(level19.statTotals).toEqual({
      strength: 18,
      dexterity: 0,
      vitality: 77,
      energy: 0,
    })
    expect(level19.statPoints.respec).toBe(true)
    expect(level19.statPoints.respecTotal).toBe(95)
    expect(level19.characterStats).toEqual({
      strength: 43,
      dexterity: 20,
      vitality: 102,
      energy: 15,
    })
    expect(level19.actions).toContain(
      'Use the free respec to reallocate 95 stat points: 77 points into Vitality and 18 into Strength.',
    )

    const level24 = pages[23]
    expect(level24.characterStats).toEqual({
      strength: 43,
      dexterity: 20,
      vitality: 127,
      energy: 15,
    })

    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 43,
      dexterity: 20,
      vitality: 132,
      energy: 15,
    })
    expect(level25.actions).toContain('Put all 5 stat points into Vitality.')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 18,
      dexterity: 0,
      vitality: 357,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 43,
      dexterity: 20,
      vitality: 382,
      energy: 15,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
  })

  it('defines the stat rules, descriptions, sources, respec and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(19)
    expect(plan.respecAllocation).toEqual({
      strength: 18,
      dexterity: 0,
      vitality: 77,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(95)
    expect(plan.respecNote).toMatch(/95 points/)
    expect(plan.respecNote).toMatch(/90 level-up points from levels 2-19 plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/18 into Strength/)
    expect(plan.respecNote).toMatch(/77 into Vitality/)
    expect(plan.respecNote).not.toMatch(/Lam Esen's Tome adds 5 more stat points at level 25/)
    expect(plan.late.some((rule) => rule.id === 'late-lam-esen')).toBe(false)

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
    for (let level = 2; level <= 18; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 19; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    const earlyScimitar = plan.early.find((rule) => rule.id === 'early-scimitar-dexterity')
    expect(earlyScimitar?.allocation).toEqual({
      strength: 0,
      dexterity: 1,
      vitality: 4,
      energy: 0,
    })
    const earlyEnergy = plan.early.find((rule) => rule.id === 'early-energy')
    expect(earlyEnergy?.toLevel).toBe(13)
    expect(earlyEnergy?.allocation.energy).toBe(5)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy/,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)\. They are counted at the level 19 respec and put into Vitality/)
    expect(reminder).toMatch(/the 10 Nightmare and Hell Lam Esen points \(5 per difficulty\) belong on the Endgame page and go into Vitality/)
    expect(reminder).toMatch(/Scimitar and Steel Scimitar at 21 Dexterity/)
    expect(reminder).toMatch(/Strength 43 meets a Crystal Sword Spirit base/)
    expect(reminder).toMatch(/Broad Sword needs 48 Strength/)
    expect(reminder).toMatch(/Long Sword needs 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Sacred Targe 86/)
    expect(reminder).toMatch(/Gilded Shield 89/)
    expect(reminder).toMatch(/Endgame Strength targets: 86 for Spirit Sacred Targe, 89 for Herald of Zakarum and 156 only if you use a Monarch/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Bone Knife 38 Strength and 75 Dexterity/)
    expect(reminder).toMatch(/Caduceus 97 Strength and 70 Dexterity/)
    expect(reminder).toMatch(/Phase Blade 25 Strength and 136 Dexterity/)
    expect(reminder).toMatch(/75% Chance to Block with a shield equipped and Holy Shield active/)
    expect(reminder).toMatch(/endgame respec to move points from Vitality into Dexterity/)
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
    expect(why.Strength).toMatch(/Only unlocks gear base requirements/i)
    expect(why.Strength).toMatch(/43 for a Crystal Sword Spirit/)
    expect(why.Strength).toMatch(/86 for Sacred Targe/)
    expect(why.Strength).toMatch(/89 for Herald of Zakarum/)
    expect(why.Dexterity).toMatch(/75% Chance to Block with Holy Shield active/i)
    expect(why.Dexterity).toMatch(/does not scale hammer damage/i)
    expect(why.Dexterity).toMatch(/Pre-respec leveling keeps base 20 plus the Scimitar point/i)
    expect(why.Dexterity).toMatch(/moves points from Vitality into Dexterity until block reads 75%/)
    expect(why.Vitality).toMatch(/3 life per point/i)
    expect(why.Vitality).toMatch(/357 allocated Vitality for 382 Vitality/)
    expect(why.Energy).toMatch(/10 points at levels 12 and 13/)
    expect(why.Energy).toMatch(/refunds them at the level 19 respec/)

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

describe('hammerdin-paladin-sc milestones, quests and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-lam-esen',
      'early-akara-respec',
      'early-izual',
      'early-larzuk-socket',
      'early-anya',
      'mid-charsi-imbue',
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
    expect(den?.level).toBe(4)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(19)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/i)

    const akara = byId.get('early-akara-respec')
    expect(akara?.level).toBe(19)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/level 19 before Mephisto/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(25)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(25)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal Sword/i)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(25)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)

    const charsi = byId.get('mid-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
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
    expect(ormus?.what).toMatch(/level 24/)

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
    }
    const cows = build.milestones.farms.find((farm) => farm.id === 'early-normal-cows')
    expect(cows).toMatchObject({ fromLevel: 24, toLevel: 26, difficulty: 'normal', act: 5 })
    expect(cows?.why).toMatch(/Larzuk guarantees 4 sockets/i)

    expect(build.milestones.notes.length).toBeGreaterThan(0)
    for (const note of build.milestones.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const notesByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    expect(notesByTitle.get('Respec before Mephisto')?.level).toBe(19)
    expect(notesByTitle.get('Scimitar Dexterity point')?.text).toMatch(/20 base Dexterity to 21/)
    expect(notesByTitle.get('Save the level 11 skill point')?.level).toBe(11)
    expect(notesByTitle.get('Spirit sword sockets')?.text).toMatch(/Cow-level/)
    expect(notesByTitle.get('Blessed Hammer reaches the cap')?.level).toBe(37)
    expect(notesByTitle.get('Spirit shield base')?.text).toMatch(/Sacred Targe/)
    expect(notesByTitle.get('Level 75: move to the Endgame page')?.level).toBe(75)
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
})
