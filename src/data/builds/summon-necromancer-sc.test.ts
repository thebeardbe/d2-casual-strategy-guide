import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  buildsForVersion,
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

function requireSummonNecromancer(): CharacterBuild {
  const build = findBuildById('summon-necromancer-sc')
  if (!build) throw new Error('Missing summon-necromancer-sc build')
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

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function groupSkillSteps(
  steps: CharacterBuild['skillPlan']['preRespec'],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireSummonNecromancer()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('summon-necromancer-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('summon-necromancer-sc')
    expect(build.name).toBe('Summon Necromancer')
    expect(build.classId).toBe('necromancer')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Summon Necromancer/)
    expect(build.summary).toMatch(/levels as a summoner from level 1/i)
    expect(build.summary).toMatch(/respecs at level 75/i)

    expect(findBuildById('SUMMON-NECROMANCER-SC')?.id).toBe('summon-necromancer-sc')
    expect(buildsForVersion('d2r').map((entry) => entry.id)).toContain('summon-necromancer-sc')
    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain('summon-necromancer-sc')
    expect(buildsForVersion('lod').map((entry) => entry.id)).not.toContain('summon-necromancer-sc')
    expect(buildsForVersion('pd2').map((entry) => entry.id)).not.toContain(
      'summon-necromancer-sc',
    )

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
    expect(build.overview.why).toMatch(/army of skeletons/i)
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
    const overviewText = build.overview.goodToKnow.join(' ')
    expect(overviewText).toMatch(/78 points/)
    expect(overviewText).toMatch(/8 Nightmare and Hell quest points/)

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

describe('summon-necromancer-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 29],
      [30, 37],
      [38, 49],
      [50, 62],
      [63, 69],
      [70, 75],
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
        expect(line, `create command in ${context}`).not.toMatch(/create (?:your|the) necromancer/i)
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy)\b/i,
        )
        expect(line, `numbered allocation in ${context}`).not.toMatch(
          /\b(?:all\s+5|1|one|\d+)\s+(?:skill\s+|stat\s+)?points?\s+into\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
        expect(line, `historical wording in ${context}`).not.toMatch(
          /\b(?:was|were|previously|used to)\b/i,
        )
        expect(line, `quest log in ${context}`).not.toMatch(/quest log/i)
        expect(line, `tooltip in ${context}`).not.toMatch(/check the item tooltip/i)
      }
      for (const [name, refs] of [
        ['play', phase.play],
        ['wear', phase.wear],
        ['lookFor', phase.lookFor],
      ] as const) {
        expect(name, `${phase.id} ${name} present`).toBeDefined()
        expect(refs.length).toBeGreaterThan(0)
      }
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('summon-necromancer-sc')
      expect(page.buildName).toBe('Summon Necromancer')
      expect(page.classId).toBe('necromancer')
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
    expect(level1.phase.id).toBe('start-act1')
    expect(level1.phase.title).toBe('Start in Act 1 Normal')
    expect(level1.actions).toEqual([
      'Create the Necromancer on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '+Raise Skeleton wand',
      '+Raise Skeleton head',
    ])
    expect(level1.nextGear.map((item) => item.level)).toEqual([2, 3])
    expect(level1.notes.map((note) => note.title)).toEqual([])

    const level2 = pages[1]
    expect(level2.notes.map((note) => note.title)).toEqual(['Elite packs'])

    const level75 = pages[74]
    expect(level75.phase.id).toBe('hell-act2-and-act3')
    expect(level75.phase.title).toBe('Hell Acts 2 and 3 and the final tree')
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.respec).toBeDefined()

    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 1.5)).toThrow(RangeError)
  })
})

describe('summon-necromancer-sc skill accounting', () => {
  it('follows the summon-from-1 pre-respec plan and lands on 77 points at level 74', () => {
    const prePlan = build.skillPlan.preRespec
    expect(build.skillPlan.respecLevel).toBe(75)
    expect(prePlan.every((step) => step.level <= 74)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(77)
    expect(groupSkillSteps(prePlan)).toEqual({
      'Skeleton Mastery': 20,
      'Raise Skeleton': 19,
      'Clay Golem': 1,
      'Amplify Damage': 3,
      'Golem Mastery': 1,
      'Summon Resist': 1,
      'Blood Golem': 1,
      'Iron Golem': 1,
      'Raise Skeletal Mage': 1,
      Revive: 3,
      Teeth: 1,
      'Corpse Explosion': 20,
      Weaken: 1,
      Terror: 1,
      Decrepify: 1,
      'Iron Maiden': 1,
      'Dim Vision': 1,
    })
    for (let level = 2; level <= 74; level += 1) {
      expect(
        prePlan.some((step) => step.level === level),
        `pre-respec plan covers level ${level}`,
      ).toBe(true)
    }

    const level1 = pages[0]
    expect(level1.skillSteps).toEqual([])
    expect(level1.skillTotals).toEqual({})
    expect(level1.skillTotal).toBe(0)
    expect(level1.skillPoints).toMatchObject({
      levelUp: 0,
      quest: 0,
      newTotal: 0,
      questTotal: 0,
      totalAvailable: 0,
    })

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Skeleton Mastery'])
    expect(level2.skillTotals).toEqual({ 'Skeleton Mastery': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Skeleton Mastery.')

    const level5 = pages[4]
    expect(level5.skillTotals['Raise Skeleton']).toBe(4)
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Raise Skeleton')
    expect(level5.actions).toContain('Put the Den of Evil quest point into Raise Skeleton.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(level5.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 1,
      newTotal: 2,
      questTotal: 1,
      totalAvailable: 5,
    })

    const level20 = pages[19]
    expect(level20.skillTotals['Raise Skeleton']).toBe(17)
    const radamentStep = level20.skillSteps.find((step) => step.quest === 'radament')
    expect(radamentStep?.skill).toBe('Raise Skeleton')
    expect(level20.actions).toContain('Put the Radament quest point into Raise Skeleton.')
    expect(level20.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level22 = pages[21]
    expect(level22.skillTotals['Raise Skeleton']).toBe(19)
    expect(level22.skillSteps[0].note).toContain('counting the free starting skill')

    const level27 = pages[26]
    const izualSteps = level27.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => step.skill)).toEqual(['Skeleton Mastery'])
    expect(izualSteps[0].count).toBe(2)
    expect(level27.skillTotals['Skeleton Mastery']).toBe(7)
    expect(level27.actions).toContain('Put both Izual quest points into Skeleton Mastery.')
    expect(level27.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level27.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level27.skillPoints.questTotal).toBe(4)

    expect(pages[30].skillTotals.Revive).toBe(1)
    expect(pages[44].skillTotals.Teeth).toBe(1)
    expect(pages[45].skillTotals['Corpse Explosion']).toBe(1)
    expect(pages[64].skillTotals['Corpse Explosion']).toBe(20)
    expect(pages[65].skillTotals.Revive).toBe(2)
    expect(pages[66].skillTotals.Revive).toBe(3)
    expect(pages[69].skillTotals.Decrepify).toBe(1)
    expect(pages[70].skillTotals['Iron Maiden']).toBe(1)
    expect(pages[71].skillTotals['Amplify Damage']).toBe(2)
    expect(pages[72].skillTotals['Amplify Damage']).toBe(3)
    expect(pages[73].skillTotals['Dim Vision']).toBe(1)

    const level74 = pages[73]
    expect(level74.skillTotal).toBe(77)
    expect(level74.skillPoints.totalAvailable).toBe(77)
    expect(level74.skillTotals['Raise Skeleton']).toBe(19)
    expect(level74.skillTotals.Revive).toBe(3)
    expect(level74.skillTotals['Amplify Damage']).toBe(3)
  })

  it('respecs at level 75 into the final 78-point tree with all prerequisites', () => {
    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      'Raise Skeleton': 20,
      'Skeleton Mastery': 20,
      'Corpse Explosion': 20,
      Teeth: 1,
      'Amplify Damage': 1,
      'Clay Golem': 1,
      'Golem Mastery': 1,
      'Summon Resist': 1,
      'Blood Golem': 1,
      'Iron Golem': 1,
      'Raise Skeletal Mage': 1,
      Revive: 1,
      Weaken: 1,
      Terror: 1,
      Decrepify: 1,
      'Iron Maiden': 1,
      'Life Tap': 1,
      'Lower Resist': 1,
      'Dim Vision': 1,
      'Bone Armor': 1,
      'Bone Spear': 1,
    }
    expect(groupSkillSteps(build.skillPlan.postRespec)).toEqual(expectedTotals)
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
    expect(level75.skillPoints.totalAvailable).toBe(
      level75.level - 1 + level75.skillPoints.questTotal,
    )
    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toContain('78 points')
    expect(level75.respec?.note).toContain('74 level-up points')
    expect(level75.respec?.note).toContain('4 Normal quest points')
    expect(level75.respec?.note).toContain('8 Nightmare and Hell quest skill points')
    for (const prerequisite of [
      'Teeth',
      'Clay Golem',
      'Golem Mastery',
      'Summon Resist',
      'Blood Golem',
      'Iron Golem',
      'Raise Skeletal Mage',
      'Revive',
      'Weaken',
      'Terror',
      'Decrepify',
      'Iron Maiden',
      'Life Tap',
      'Lower Resist',
      'Dim Vision',
      'Bone Armor',
      'Bone Spear',
    ]) {
      expect(level75.respec?.note, `respec note lists ${prerequisite}`).toContain(prerequisite)
    }
    expect(level75.respec?.sources.length).toBeGreaterThan(0)

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(
        level75.actions[0],
        `level 75 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    const prerequisites: Record<string, string[]> = {
      'Skeleton Mastery': ['Raise Skeleton'],
      'Raise Skeletal Mage': ['Raise Skeleton'],
      'Corpse Explosion': ['Teeth'],
      'Bone Spear': ['Corpse Explosion'],
      Weaken: ['Amplify Damage'],
      Terror: ['Weaken'],
      Decrepify: ['Terror'],
      'Iron Maiden': ['Amplify Damage'],
      'Life Tap': ['Iron Maiden'],
      'Lower Resist': ['Life Tap', 'Decrepify'],
      'Blood Golem': ['Clay Golem'],
      'Iron Golem': ['Blood Golem'],
      'Golem Mastery': ['Clay Golem'],
      'Summon Resist': ['Golem Mastery'],
      Revive: ['Raise Skeletal Mage', 'Iron Golem'],
    }
    for (const [skill, needs] of Object.entries(prerequisites)) {
      expect(expectedTotals[skill], `allocated ${skill}`).toBeGreaterThanOrEqual(1)
      for (const prerequisite of needs) {
        expect(
          expectedTotals[prerequisite],
          `level 75 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
    for (const skill of Object.keys(groupSkillSteps(build.skillPlan.preRespec))) {
      expect(
        level75.skillTotals[skill],
        `pre-respec skill ${skill} present in respec tree`,
      ).toBeGreaterThan(0)
    }
    expect(level75.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
  })

  it('never exceeds 20 points in any skill and reconciles skill totals across levels 1 to 75', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total equals skillTotals`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
      expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(
        page.level - 1 + page.skillPoints.questTotal,
      )
      expect(page.skillPoints.newTotal, `level ${page.level} new total`).toBe(
        page.skillPoints.levelUp + page.skillPoints.quest,
      )
    }
  })

  it('deduplicates quest actions at quest levels and keeps one completion per quest', () => {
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

describe('summon-necromancer-sc stats', () => {
  const necromancerBase = { strength: 15, dexterity: 25, vitality: 15, energy: 25 }

  it('uses Necromancer base stats and gives 5 stat points per level, 10 at level 25', () => {
    expect(CLASS_BASE_STATS.necromancer).toEqual(necromancerBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(necromancerBase)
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
    expect(allocationTotal(pages[0].statTotals)).toBe(0)
    expect(allocationTotal(pages[0].characterStats)).toBe(80)
  })

  it('matches the level 25 Lam Esen points, Strength milestones and level 75 respec totals', () => {
    const level1 = pages[0]
    expect(level1.statTotals).toEqual({ strength: 0, dexterity: 0, vitality: 0, energy: 0 })
    expect(level1.characterStats).toEqual(necromancerBase)

    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 10,
      energy: 0,
    })
    expect(level25.statPoints.total).toBe(10)
    expect(level25.statTotals).toEqual({
      strength: 10,
      dexterity: 0,
      vitality: 115,
      energy: 0,
    })
    expect(level25.characterStats).toEqual({
      strength: 25,
      dexterity: 25,
      vitality: 130,
      energy: 25,
    })
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
    expect(level25.statRuleNote).toMatch(/Level 25:/)
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome/)
    expect(level25.statRuleNote).toMatch(/5 stat points/)

    const level30 = pages[29]
    expect(level30.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 118,
      energy: 0,
    })
    expect(level30.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 133,
      energy: 25,
    })
    expect(level30.actions).toContain('Put 4 points into Strength and 1 into Vitality.')

    const level52 = pages[51]
    expect(level52.statPoints.allocation).toEqual({
      strength: 1,
      dexterity: 0,
      vitality: 4,
      energy: 0,
    })
    expect(level52.statTotals).toEqual({
      strength: 43,
      dexterity: 0,
      vitality: 217,
      energy: 0,
    })
    expect(level52.characterStats).toEqual({
      strength: 58,
      dexterity: 25,
      vitality: 232,
      energy: 25,
    })
    expect(level52.actions).toContain('Put 4 points into Vitality and 1 into Strength.')

    const level74 = pages[73]
    expect(level74.statTotals).toEqual({
      strength: 43,
      dexterity: 0,
      vitality: 327,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)
    expect(level74.characterStats).toEqual({
      strength: 58,
      dexterity: 25,
      vitality: 342,
      energy: 25,
    })

    const level75 = pages[74]
    expect(level75.statPoints.respec).toBe(true)
    expect(level75.statPoints.respecTotal).toBe(375)
    expect(level75.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level75.statTotals).toEqual({
      strength: 141,
      dexterity: 0,
      vitality: 234,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 156,
      dexterity: 25,
      vitality: 249,
      energy: 25,
    })
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 234 points into Vitality and 141 into Strength.',
    )
    expect(level75.statRuleNote).toMatch(/375 stat points/)
    expect(level75.statRuleNote).toMatch(/141 Strength for 156 total/)
    expect(level75.statRuleNote).toMatch(/234 Vitality for 249 total/)
  })

  it('defines stat rules, descriptions, sources, respec plan and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 141,
      dexterity: 0,
      vitality: 234,
      energy: 0,
    })
    expect(plan.respecNote).toMatch(/375 stat points/)
    expect(plan.respecNote).toMatch(/370 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/141 Strength for 156 total/)
    expect(plan.respecNote).toMatch(/234 Vitality for 249 total/)
    expect(plan.respecNote).toMatch(/43 points into Strength \(58 total\)/)
    expect(plan.respecNote).toMatch(/98 into Vitality for 332 Vitality points \(347 total\)/)
    expect(plan.respecNote).toMatch(/no block target/)
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(allocationTotal(rule.allocation), `${rule.id} allocation total`).toBe(5)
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
    expect(plan.late.some((rule) => 75 >= rule.fromLevel && 75 <= rule.toLevel)).toBe(true)
    expect(plan.early.filter((rule) => rule.fromLevel === 25 && rule.toLevel === 25)).toHaveLength(
      2,
    )

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(/Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy\./)
    expect(reminder).toMatch(/Level 6-7 reaches 25 Strength for a belt/)
    expect(reminder).toMatch(/levels 26-30 reach 47 Strength for a Kite Shield/)
    expect(reminder).toMatch(/levels 50-52 reach 58 Strength for Homunculus/)
    expect(reminder).toMatch(/level 75 respec reaches 156 Strength for a Spirit Monarch/)
    expect(reminder).toMatch(/Preserved Head 12 Strength and level 3/)
    expect(reminder).toMatch(/Zombie Head 14 and level 6/)
    expect(reminder).toMatch(/Unraveller Head 18 and level 12/)
    expect(reminder).toMatch(/Demon Head 25 and level 18/)
    expect(reminder).toMatch(/Heirophant Trophy 58 Strength and level 40 \(Homunculus\)/)
    expect(reminder).toMatch(/Cantor Trophy 50 Strength and level 36/)
    expect(reminder).toMatch(/Succubus Skull 95 Strength and level 60 \(Boneflame\)/)
    expect(reminder).toMatch(/Bloodlord Skull 106 Strength and level 65 \(Darkforge Spawn\)/)
    expect(reminder).toMatch(
      /Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity, Phase Blade 25 Strength and 136 Dexterity at level 54\./,
    )
    expect(reminder).toMatch(
      /Large Shield 34 Strength, Kite Shield 47 Strength, Gothic Shield 60 Strength/,
    )
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Quilted 12 Strength, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36/)
    expect(reminder).toMatch(/Mage Plate 55 and level 25/)
    expect(reminder).toMatch(/Dusk Shroud 77 and level 49, Archon Plate 103 and level 63/)
    expect(reminder).toMatch(/Cap 0 Strength, Skull Cap 15, War Hat 20 and level 22/)
    expect(reminder).toMatch(/Shako 50 and level 43/)
    expect(reminder).toMatch(/Light Gauntlets 45 \(Magefist\)/)
    expect(reminder).toMatch(/Heavy Bracers 58 and level 25 \(Trang-Oul's Claws\)/)
    expect(reminder).toMatch(/Demonhide Sash 20 and level 24/)
    expect(reminder).toMatch(/Spiderweb Sash 50 and level 46/)
    expect(reminder).toMatch(/Scarabshell Boots 91 and level 49/)
    expect(reminder).toMatch(/Boneweave Boots 118 and level 54/)
    expect(reminder).toMatch(/Scythe 41 Strength and 41 Dexterity/)
    expect(reminder).toMatch(/Thresher 152 Strength and 118 Dexterity and level 53/)
    expect(reminder).toMatch(/Giant Thresher 188 Strength and 140 Dexterity and level 66/)
    expect(reminder).toMatch(/Energy gets no points after the respec/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\); put them into Vitality\./,
    )
    expect(reminder).not.toMatch(/no source mentions it|no Necromancer source mentions it/i)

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
    expect(why.Strength).toMatch(/Strength only unlocks gear/)
    expect(why.Strength).toMatch(/never raises skeleton, mercenary or Corpse Explosion damage/)
    expect(why.Strength).toMatch(/25 for a belt/)
    expect(why.Strength).toMatch(/43 to 48 for a Spirit sword/)
    expect(why.Strength).toMatch(/47 for a Kite Shield/)
    expect(why.Strength).toMatch(/58 for Homunculus/)
    expect(why.Strength).toMatch(/156 for a Spirit Monarch/)
    expect(why.Dexterity).toMatch(/base 25 covers every wand, necromancer head and Crystal or Broad Sword/)
    expect(why.Dexterity).toMatch(/no block target/)
    expect(why.Dexterity).toMatch(/Long Sword \(39\)/)
    expect(why.Dexterity).toMatch(/Phase Blade \(136\)/)
    expect(why.Vitality).toMatch(/2 life per point/)
    expect(why.Vitality).toMatch(/main defense/)
    expect(why.Vitality).toMatch(/every spare point here/)
    expect(why.Energy).toMatch(/not needed/)
    expect(why.Energy).toMatch(/Spirit, Lore/)
    expect(why.Energy).toMatch(/Insight/)
    expect(why.Energy).toMatch(/no points into Energy/)

    const firstPage = pages[0]
    for (let level = 1; level <= build.lastLevel; level += 1) {
      const page = pages[level - 1]
      expect(page.statRationale, `level ${level} rationale`).toEqual(firstPage.statRationale)
      const pageKeys = new Set(page.sources.map(refKey))
      for (const entry of page.statRationale) {
        for (const ref of entry.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${level} page source for ${entry.stat} ${refKey(ref)}`,
          ).toBe(true)
        }
      }
    }
  })
})

describe('summon-necromancer-sc endgame plan and wording', () => {
  it('fills the endgame skill plan, stat targets, mercenary, breakpoints, farms and notes', () => {
    expect(endgamePage.buildId).toBe('summon-necromancer-sc')
    expect(endgamePage.buildName).toBe('Summon Necromancer')
    expect(endgamePage.classId).toBe('necromancer')
    expect(endgamePage.mode).toBe('softcore')
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }

    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore Summon Necromancer/)
    expect(endgame.summary).toMatch(/respecs at 75/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Raise Skeleton')
    expect(endgame.skillPlan.currentAt75).toContain('20 Skeleton Mastery')
    expect(endgame.skillPlan.currentAt75).toContain('20 Corpse Explosion')
    expect(endgame.skillPlan.currentAt75).toContain('Teeth')
    expect(endgame.skillPlan.currentAt75).toContain('Amplify Damage')
    expect(endgame.skillPlan.currentAt75).toContain('Bone Spear')
    expect(endgame.skillPlan.finalTarget).toMatch(/Raise Skeleton, Skeleton Mastery, Corpse Explosion, Bone Prison and Bone Wall/)
    expect(endgame.skillPlan.finalTarget).toMatch(/118 points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Bone Wall ends at 12/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Starter variant maxes Amplify Damage fourth/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain('Den of Evil, Radament and Izual')
    expect(endgame.skillPlan.remaining).toMatch(/put 1 in Bone Wall and 7 in Bone Prison/)
    expect(endgame.skillPlan.remaining).toContain('86-point respec tree')
    expect(endgame.skillPlan.remaining).toMatch(/Nightmare and Hell Lam Esen's Tome adds 10 more stat points/)
    expect(endgame.skillPlan.remaining).toMatch(
      /levels 76-99 add 24 more skill points into Bone Prison to 20 then Bone Wall to 12/,
    )
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Standard maxes Bone Prison and Bone Wall after the core three, while Starter maxes Amplify Damage fourth/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/Bone Wall 1 and Bone Prison 7/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets).toHaveLength(4)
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
    const targets = Object.fromEntries(
      endgame.statTargets.map((target) => [target.stat, target]),
    )
    expect(targets.Strength.target).toBe(
      '156 total for a Spirit Monarch at level 75; 58 total for Homunculus (43 points into Strength, 98 more into Vitality).',
    )
    expect(targets.Strength.note).toMatch(/141 points into Strength for 156 total/)
    expect(targets.Dexterity.target).toBe(
      'Base 25; 0 points at level 75. 39 only for a Long Sword and 136 for a Phase Blade.',
    )
    expect(targets.Dexterity.note).toMatch(/no block target/)
    expect(targets.Dexterity.note).toMatch(/128 Dexterity/)
    expect(targets.Vitality.target).toBe(
      '234 points (249 total) with a Spirit Monarch at level 75; 332 points (347 total) with a necromancer head.',
    )
    expect(targets.Vitality.note).toMatch(/2 life per point/)
    expect(targets.Vitality.note).toMatch(
      /375 points at level 75 are 141 Strength, 0 Dexterity, 234 Vitality and 0 Energy/,
    )
    expect(targets.Vitality.note).toMatch(/10 Nightmare and Hell Lam Esen points/)
    expect(targets.Energy.target).toBe('Base 25; 0 points after the respec.')
    expect(targets.Energy.note).toMatch(/Spirit, Lore/)
    expect(targets.Energy.note).toMatch(/Insight/)

    expect(endgame.mercenary.choice).toBe(
      'Act 2 Nightmare Offensive mercenary with Might, hired from Greiz.',
    )
    expect(endgame.mercenary.note).toMatch(/Might boosts/)
    expect(endgame.mercenary.note).toMatch(/Insight/)
    expect(endgame.mercenary.differenceNote).toMatch(/Infinity/)
    expect(endgame.mercenary.differenceNote).toMatch(/Hustle/)
    expect(endgame.mercenary.differenceNote).toMatch(/Pride/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Skeleton count and revive caps',
    ])
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const fcr = endgame.breakpoints.find((breakpoint) =>
      /Faster Cast Rate/i.test(breakpoint.name),
    )
    expect(fcr?.target).toBe('75% for Starter; 125% for Standard endgame.')
    expect(fcr?.note).toContain('0, 9, 18, 30, 48, 75 and 125 FCR')
    expect(fcr?.note).toContain('15 to 9 frames')
    expect(fcr?.sources.some((ref) => ref.sourceId === 'mr-breakpoints')).toBe(true)
    const fhr = endgame.breakpoints.find((breakpoint) => /Faster Hit Recovery/i.test(breakpoint.name))
    expect(fhr?.target).toBe('At least 86% FHR.')
    expect(fhr?.note).toContain('0, 5, 10, 16, 26, 39, 56 and 86 FHR')
    expect(fhr?.note).toContain('not in-game verified')
    const fbr = endgame.breakpoints.find((breakpoint) => /Faster Block Rate/i.test(breakpoint.name))
    expect(fbr?.target).toBe('No Softcore target; early breakpoints optional.')
    expect(fbr?.note).toContain('0, 6, 13, 20 and 32 FBR')
    const skeletonCaps = endgame.breakpoints.find((breakpoint) =>
      /Skeleton count/i.test(breakpoint.name),
    )
    expect(skeletonCaps?.target).toContain('About one skeleton per 3 skill levels')
    expect(skeletonCaps?.target).toContain('9 at level 28 and 10 after Lore')
    expect(skeletonCaps?.note).toMatch(/caps are not listed/)

    expect(endgame.farmingSpots).toHaveLength(24)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBe(99)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starterFarms = endgame.farmingSpots
      .filter((farm) => farm.starter === true)
      .map((farm) => farm.name)
    expect(starterFarms).toEqual([
      'Mausoleum',
      'The Pit',
      'The Secret Cow Level',
      'Stony Tombs',
      'The Summoner',
      'Lower Kurast',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ])
    const farmByName = new Map(endgame.farmingSpots.map((farm) => [farm.name, farm]))
    for (const name of [
      'Mausoleum',
      'The Pit',
      'The Secret Cow Level',
      'The Countess',
      'Andariel',
      'Stony Tombs',
      'The Summoner',
      'Arcane Sanctuary',
      'Ancient Tunnels',
      'Lower Kurast',
      'Mephisto',
      'Travincal',
      'Arachnid Lair',
      'Temple Runs',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
      'Uber Tristram and mini Ubers',
    ]) {
      expect(farmByName.has(name), `farming spot ${name}`).toBe(true)
    }
    expect(farmByName.get('The Countess')?.starter).not.toBe(true)
    expect(farmByName.get('Andariel')?.starter).not.toBe(true)
    expect(farmByName.get('Chaos Sanctuary')?.starter).not.toBe(true)
    expect(farmByName.get('Uber Tristram and mini Ubers')?.starter).not.toBe(true)

    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Leveling route conflict',
      'Bone route alternative',
      'Stats and Energy conflict',
      'Mercenary weapon conflict',
      'Offhand gear path conflict',
      'Amplify Damage and Bone Wall conflict',
      'Iron Maiden and Decrepify timing',
      'Revive investment conflict',
      'Softcore and Hardcore differences',
      'Version differences',
    ])
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    expect(noteByTitle.get('Leveling route conflict')?.text).toMatch(/respecs at 27/)
    expect(noteByTitle.get('Leveling route conflict')?.text).toMatch(/Summoner from level 1/)
    expect(noteByTitle.get('Bone route alternative')?.text).toMatch(/Corpse Explosion 10, Bone Spear 9, Bone Prison 3/)
    expect(noteByTitle.get('Stats and Energy conflict')?.text).toMatch(/puts no points into Energy/)
    expect(noteByTitle.get('Softcore and Hardcore differences')?.text).toMatch(/Dexterity stays at base 25/)
    expect(noteByTitle.get('Version differences')?.text).toMatch(/Hustle/)
  })

  it('covers the Endgame remaining quest points and Lam Esen stat points facts', () => {
    const remaining = endgamePage.endgame.skillPlan.remaining
    expect(remaining).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(remaining).toMatch(/4 per difficulty/)
    expect(remaining).toMatch(/Nightmare and Hell Lam Esen's Tome adds 10 more stat points/)
    expect(remaining).toMatch(/Bone Prison to 20 then Bone Wall to 12/)
    const allEndgameText = collectStrings(endgamePage.endgame).join(' ')
    expect(allEndgameText).toMatch(/10 Nightmare and Hell Lam Esen stat points|10 Nightmare and Hell Lam Esen points/)
    expect(allEndgameText).toMatch(/10 more stat points/)
  })

  it('resolves all endgame source references to labels and valid urls', () => {
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgamePage)) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), ref.url).toBe(true)
      }
    }
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.endgame.summarySources,
      ...endgamePage.endgame.skillPlan.sources,
      ...endgamePage.endgame.statTargets.flatMap((item) => item.sources),
      ...endgamePage.endgame.breakpoints.flatMap((item) => item.sources),
      ...endgamePage.endgame.farmingSpots.flatMap((item) => item.sources),
      ...endgamePage.endgame.notes.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })

  it('keeps wording direct with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `check quest log in ${JSON.stringify(text)}`).not.toMatch(/check the quest log/i)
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
      expect(text, `no source mentions wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it|no Necromancer source mentions it/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })
})
