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
}

function requireJavazon(): CharacterBuild {
  const build = findBuildById('javazon-sc')
  if (!build) throw new Error('Missing javazon-sc build')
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireJavazon()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('javazon-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('javazon-sc')
    expect(build.name).toBe('Lightning Fury Javazon')
    expect(build.classId).toBe('amazon')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')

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

describe('javazon-sc phases and level pages', () => {
  it('covers levels 1 to 75 with 10 contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 25],
      [26, 30],
      [31, 38],
      [39, 48],
      [49, 58],
      [59, 68],
      [69, 75],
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
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(/create (?:your|the) amazon/i)
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy)\b/i,
        )
        const withoutQuestReward = line.replace(/\bfor 5 stat points\b/gi, 'for the quest reward')
        expect(withoutQuestReward, `numbered point allocation in ${context}`).not.toMatch(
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

  it('keeps Lam Esen guidance and phase 10 free of a 20 life potion claim', () => {
    const lamPhase = phases.find((phase) =>
      [...phase.play, ...phase.wear, ...phase.lookFor].some((line) => /Lam Esen/.test(line)),
    )
    expect(lamPhase?.id).toBe('acts2-to-5-normal')
    const lamText = [...(lamPhase?.play ?? []), ...(lamPhase?.wear ?? []), ...(lamPhase?.lookFor ?? [])].join(
      '\n',
    )
    expect(lamText).toMatch(/Alkor/)
    expect(lamText).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamText).toMatch(/5 stat points/)
    expect(lamText).not.toMatch(/20 (?:permanent )?life/i)
    expect(lamText).not.toMatch(/20 life potion|life potion/i)

    expect(phases[9].id).toBe('hell-progression-farms')
    const phase10Text = [
      ...phases[9].play,
      ...phases[9].wear,
      ...phases[9].lookFor,
    ].join('\n')
    expect(phase10Text).not.toMatch(/20 (?:permanent )?life/i)
    expect(phase10Text).not.toMatch(/20 life potion|life potion/i)
    expect(phase10Text).not.toMatch(/Lam Esen[^.]*(?:20|life|potion)/i)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('javazon-sc')
      expect(page.buildName).toBe('Lightning Fury Javazon')
      expect(page.classId).toBe('amazon')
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
      expect(page.howToUse).toEqual(build.howToUse)
      expect(page.statRequirementReminder).toEqual(build.statPlan.requirementReminder)
    }

    const level1 = pages[0]
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      'Plain javelins',
      'Javelin of Swiftness (shopped)',
    ])
    expect(level1.actions).toContain(
      'Create the Amazon on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('javazon-sc skill accounting', () => {
  it('follows the pre-respec plan with the four Normal quest points placed on levels 5, 14 and 20', () => {
    expect(pages[0].skillSteps).toEqual([])
    expect(pages[0].skillTotal).toBe(0)
    expect(pages[0].skillPoints).toEqual({
      levelUp: 0,
      quest: 0,
      newTotal: 0,
      questTotal: 0,
      totalAvailable: 0,
      questBreakdown: [],
    })

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Fire Arrow'])
    expect(level2.skillTotals).toEqual({ 'Fire Arrow': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Fire Arrow.')

    const level5 = pages[4]
    expect(level5.skillTotals).toEqual({ 'Fire Arrow': 4, 'Magic Arrow': 1 })
    const den = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(den).toMatchObject({ skill: 'Magic Arrow' })
    expect(level5.actions).toContain('Put the Den of Evil quest point into Magic Arrow.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    expect(pages[5].skillTotals['Poison Javelin']).toBe(1)
    expect(pages[9].skillTotals['Poison Javelin']).toBe(5)
    expect(pages[10].skillTotals['Multiple Shot']).toBe(1)
    expect(pages[11].skillTotals['Exploding Arrow']).toBe(1)

    const level14 = pages[13]
    expect(level14.skillTotals).toEqual({
      'Fire Arrow': 5,
      'Poison Javelin': 5,
      'Exploding Arrow': 3,
      'Magic Arrow': 1,
      'Multiple Shot': 1,
    })
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Fire Arrow')
    expect(level14.actions).toContain('Put the Radament quest point into Fire Arrow.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level20 = pages[19]
    expect(level20.skillTotals).toEqual({
      'Fire Arrow': 7,
      'Poison Javelin': 5,
      'Exploding Arrow': 9,
      'Magic Arrow': 1,
      'Multiple Shot': 1,
    })
    const izual = level20.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Fire Arrow')
    expect(izual?.count).toBe(2)
    expect(level20.actions).toContain('Put both Izual quest points into Fire Arrow.')
    expect(level20.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level20.skillPoints.questTotal).toBe(4)
    expect(level20.skillPoints.totalAvailable).toBe(23)

    const level37 = pages[36]
    expect(level37.skillTotals).toEqual({
      'Fire Arrow': 13,
      'Poison Javelin': 5,
      'Exploding Arrow': 20,
      'Magic Arrow': 1,
      'Multiple Shot': 1,
    })
    expect(level37.skillTotal).toBe(40)

    const questSteps = build.skillPlan.preRespec.filter((step) => step.quest)
    expect(
      questSteps.map((step) => ({
        level: step.level,
        skill: step.skill,
        quest: step.quest,
        count: step.count ?? 1,
      })),
    ).toEqual([
      { level: 5, skill: 'Magic Arrow', quest: 'den-of-evil', count: 1 },
      { level: 14, skill: 'Fire Arrow', quest: 'radament', count: 1 },
      { level: 20, skill: 'Fire Arrow', quest: 'izual', count: 2 },
    ])
  })

  it('handles the level 38 respec with 41 legal skill points including all prerequisites', () => {
    const level38 = pages[37]
    const expectedTotals: Record<string, number> = {
      'Lightning Fury': 9,
      'Charged Strike': 19,
      Pierce: 3,
      Dodge: 1,
      Avoid: 1,
      Evade: 1,
      Jab: 1,
      'Poison Javelin': 1,
      'Power Strike': 1,
      'Lightning Bolt': 1,
      'Plague Javelin': 1,
      'Critical Strike': 1,
      Penetrate: 1,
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
    expect(level38.skillPoints.totalAvailable).toBe(level38.level - 1 + level38.skillPoints.questTotal)
    expect(level38.respec).toBeDefined()
    expect(level38.respec?.level).toBe(38)
    expect(level38.respec?.totalPoints).toBe(41)
    expect(level38.respec?.note).toContain('41 points')
    expect(level38.respec?.note).toContain('37 level-up points')
    expect(level38.respec?.note).toMatch(/4 Normal quest points|four Normal quest points/)
    expect(level38.respec?.note).toContain('7 one-point prerequisites')
    expect(level38.respec?.note).toContain('Pierce starts at 3')
    expect(level38.respec?.sources.length).toBeGreaterThan(0)

    expect(
      level38.actions.some((action) =>
        /^Use the free Akara respec to reallocate 41 skill points:/.test(action),
      ),
    ).toBe(true)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level38.actions[0], `level 38 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    const prerequisites: Record<string, string[]> = {
      'Charged Strike': ['Power Strike', 'Lightning Bolt'],
      'Power Strike': ['Jab'],
      'Lightning Bolt': ['Poison Javelin'],
      'Lightning Fury': ['Plague Javelin'],
      'Plague Javelin': ['Lightning Bolt'],
      Pierce: ['Penetrate'],
      Penetrate: ['Critical Strike'],
      Avoid: ['Dodge'],
      Evade: ['Avoid'],
    }
    for (const [skill, requirements] of Object.entries(prerequisites)) {
      expect(expectedTotals[skill], `allocated ${skill}`).toBeGreaterThan(0)
      for (const prerequisite of requirements) {
        expect(
          expectedTotals[prerequisite],
          `level 38 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThan(0)
      }
    }
    expect(level38.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level38.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75 and totals 78 on-page skills', () => {
    for (let level = 39; level <= 49; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Lightning Fury',
      ])
      expect(page.skillTotals['Lightning Fury'], `level ${level} Lightning Fury`).toBe(
        level - 29,
      )
    }
    expect(pages[48].skillTotals['Lightning Fury']).toBe(20)

    const level50 = pages[49]
    expect(level50.skillSteps.map((step) => step.skill)).toEqual(['Charged Strike'])
    expect(level50.skillTotals['Charged Strike']).toBe(20)

    for (let level = 51; level <= 69; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Lightning Bolt',
      ])
      expect(page.skillTotals['Lightning Bolt'], `level ${level} Lightning Bolt`).toBe(
        level - 49,
      )
    }
    expect(pages[68].skillTotals['Lightning Bolt']).toBe(20)

    for (let level = 70; level <= 73; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Power Strike',
      ])
      expect(page.skillTotals['Power Strike'], `level ${level} Power Strike`).toBe(level - 68)
    }
    expect(pages[72].skillTotals['Power Strike']).toBe(5)

    for (let level = 74; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Pierce'])
      expect(page.skillTotals.Pierce, `level ${level} Pierce`).toBe(level - 70)
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'Lightning Fury': 20,
      'Charged Strike': 20,
      Pierce: 5,
      Dodge: 1,
      Avoid: 1,
      Evade: 1,
      Jab: 1,
      'Poison Javelin': 1,
      'Power Strike': 5,
      'Lightning Bolt': 20,
      'Plague Javelin': 1,
      'Critical Strike': 1,
      Penetrate: 1,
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
  })

  it('never exceeds 20 points in any skill and spends every available point across levels 1 to 75', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} spent`).toBe(
        page.skillPoints.totalAvailable,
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

describe('javazon-sc stats', () => {
  const amazonBase = { strength: 20, dexterity: 25, vitality: 20, energy: 15 }

  it('uses Amazon base stats and gives 5 stat points per level plus 5 Lam Esen points at level 25', () => {
    expect(CLASS_BASE_STATS.amazon).toEqual(amazonBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(amazonBase)
      expect(page.characterStats, `level ${page.level} character stats`).toEqual({
        strength: page.baseStats.strength + page.statTotals.strength,
        dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
        vitality: page.baseStats.vitality + page.statTotals.vitality,
        energy: page.baseStats.energy + page.statTotals.energy,
      })
      const expectedTotal = (page.level - 1) * 5 + (page.level >= 25 ? 5 : 0)
      expect(allocationTotal(page.statTotals), `level ${page.level} statTotals total`).toBe(
        expectedTotal,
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
    expect(allocationTotal(pages[74].statTotals), 'level 75 allocated total').toBe(375)
  })

  it('matches the level 38 respec and level 75 character stats from production', () => {
    const level38 = pages[37]
    expect(level38.statTotals).toEqual({
      strength: 27,
      dexterity: 22,
      vitality: 141,
      energy: 0,
    })
    expect(allocationTotal(level38.statTotals)).toBe(190)
    expect(level38.statPoints).toMatchObject({
      respec: true,
      respecTotal: 190,
    })
    expect(level38.characterStats).toEqual({
      strength: 47,
      dexterity: 47,
      vitality: 161,
      energy: 15,
    })
    const respecAction = level38.actions.find((action) =>
      /^Use the free respec to reallocate 190 stat points:/.test(action),
    )
    expect(respecAction, 'level 38 stat respec action').toBeDefined()
    expect(respecAction).toContain('141 points into Vitality')
    expect(respecAction).toContain('27 into Strength')
    expect(respecAction).toContain('22 into Dexterity')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 27,
      dexterity: 22,
      vitality: 326,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals), 'level 75 allocated total').toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 47,
      dexterity: 47,
      vitality: 346,
      energy: 15,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(level75.statPoints.respec).toBeUndefined()
  })

  it('defines stat rules, respec note, rationale and requirement reminders with gear numbers', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(38)
    expect(plan.respecAllocation).toEqual({
      strength: 27,
      dexterity: 22,
      vitality: 141,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(190)
    expect(plan.respecNote).toMatch(/190 stat points/)
    expect(plan.respecNote).toMatch(/185 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/27 Strength for 47 total/)
    expect(plan.respecNote).toMatch(/22 Dexterity for 47 total/)
    expect(plan.respecNote).toMatch(/141 Vitality for 161 total/)
    expect(plan.respecNote).toMatch(/Energy back to base 15/)
    expect(plan.respecNote).toMatch(/Kite Shield/)
    expect(plan.respecNote).toMatch(/Maiden Javelin/)
    expect(plan.respecNote).toMatch(/50% block/)
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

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
    for (let level = 2; level <= 37; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 39; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }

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
    expect(whyByStat.get('Strength')).toMatch(/no Attack Rating check/i)
    expect(whyByStat.get('Strength')).toMatch(/47 for a Kite Shield/)
    expect(whyByStat.get('Strength')).toMatch(/156 only if you use a Monarch/)
    expect(whyByStat.get('Dexterity')).toMatch(/Maiden Javelin needs 47/)
    expect(whyByStat.get('Dexterity')).toMatch(/Ceremonial Javelin 109/)
    expect(whyByStat.get('Dexterity')).toMatch(/Matriarchal Javelin 151/)
    expect(whyByStat.get('Vitality')).toMatch(/3 life per point/i)
    expect(whyByStat.get('Energy')).toMatch(/1\.5 mana per point/i)
    expect(whyByStat.get('Energy')).toMatch(/15 points in Energy at levels 14 to 16/)
    expect(whyByStat.get('Energy')).toMatch(/base 15 Energy/)

    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(/Amazon base stats: 20 Strength, 25 Dexterity, 20 Vitality and 15 Energy/)
    expect(reminder).toMatch(/Maiden Javelin 33 Strength \/ 47 Dexterity \/ level 17/)
    expect(reminder).toMatch(/Ceremonial Javelin 25 Strength \/ 109 Dexterity \/ level 26/)
    expect(reminder).toMatch(/Titan's Revenge level 42/)
    expect(reminder).toMatch(/Matriarchal Javelin 107 Strength \/ 151 Dexterity \/ level 48/)
    expect(reminder).toMatch(/Thunderstroke level 69/)
    expect(reminder).toMatch(/Bone Shield 25 Strength/)
    expect(reminder).toMatch(/Large Shield 34 Strength/)
    expect(reminder).toMatch(/Kite Shield 47 Strength/)
    expect(reminder).toMatch(/Round Shield 53 Strength and level 25/)
    expect(reminder).toMatch(/Grim Shield 58 Strength and level 25/)
    expect(reminder).toMatch(/Troll Nest 106 Strength and level 57/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Studded Leather 27 Strength/)
    expect(reminder).toMatch(/Breast Plate 30 Strength/)
    expect(reminder).toMatch(/Mage Plate 55 Strength and level 25/)
    expect(reminder).toMatch(/Dusk Shroud 77 Strength and level 49/)
    expect(reminder).toMatch(/Archon Plate 103 Strength and level 63/)
    expect(reminder).toMatch(/Cap 0 Strength/)
    expect(reminder).toMatch(/War Hat 20 Strength and level 22/)
    expect(reminder).toMatch(/Shako 50 Strength and level 43/)
    expect(reminder).toMatch(/Diadem 0 Strength and level 64/)
    expect(reminder).toMatch(/Belt 25 Strength/)
    expect(reminder).toMatch(/Heavy Belt 45 Strength/)
    expect(reminder).toMatch(/Sharkskin Belt 20 Strength and level 25/)
    expect(reminder).toMatch(/Razortail level 32/)
    expect(reminder).toMatch(/Mesh Belt 58 Strength and level 25/)
    expect(reminder).toMatch(/War Belt 110 Strength and level 25/)
    expect(reminder).toMatch(/Thundergod's Vigor level 47/)
    expect(reminder).toMatch(/Spiderweb Sash 50 Strength and level 46/)
    expect(reminder).toMatch(/Arachnid Mesh level 80/)
    expect(reminder).toMatch(/Heavy Boots 18 Strength/)
    expect(reminder).toMatch(/Chain Boots 30 Strength/)
    expect(reminder).toMatch(/Sharkskin Boots 47 Strength and level 25/)
    expect(reminder).toMatch(/Mesh Boots 65 Strength and level 25/)
    expect(reminder).toMatch(/Battle Boots 95 Strength and level 25/)
    expect(reminder).toMatch(/Heavy Gloves 0 Strength/)
    expect(reminder).toMatch(/Light Gauntlets 45 Strength/)
    expect(reminder).toMatch(/Magefist level 23/)
    expect(reminder).toMatch(/Bramble Mitts 50 Strength and level 42/)
    expect(reminder).toMatch(/Level 38 respec gives 47 Strength and 47 Dexterity/)
    expect(reminder).toMatch(/Titan's Revenge at level 42 needs 109 Dexterity/)
    expect(reminder).toMatch(/62 points moved from Vitality/)
    expect(reminder).toMatch(/Energy gets no points after the respec/)
    expect(reminder).toMatch(/Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\)/)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, `em-dash in requirement reminder: ${line}`).not.toContain('\u2014')
      expect(line, `internal wording in requirement reminder: ${line}`).not.toMatch(
        /no source mentions it|dossier|quest log|check the item tooltip/i,
      )
    }

    for (const page of pages) {
      expect(page.statRationale.map((item) => item.stat)).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])
      const pageKeys = new Set(page.sources.map(refKey))
      for (const ref of page.statRationale.flatMap((item) => item.sources)) {
        expect(pageKeys.has(refKey(ref)), `level ${page.level} rationale source`).toBe(true)
      }
    }
  })
})

describe('javazon-sc quests and wording', () => {
  it('includes the required quest reminders and rewards with direct wording', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(14)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(20)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(izual?.action).toMatch(/Izual/i)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(19)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/boots|javelin/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(lamEsen?.action).toMatch(/Talk to Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/return it to Alkor for 5 stat points/)
    expect(lamEsen?.action).toMatch(/put them into Vitality/)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/20 (?:permanent )?life/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/life potion|potion/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).not.toMatch(/Jade Figurine|Sewers/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(27)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/Kite or Large Shield/i)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(30)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(anya?.action).toMatch(/Anya/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(38)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(akara?.action).toMatch(/Lightning Fury and Charged Strike/i)

    expect(quests.some((quest) => /check the quest log/i.test(quest.action))).toBe(false)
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
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it|dossier/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })

  it('exposes shared endgame howToUse and omits questPointScope', () => {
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
    }
  })
})
