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

function requireSummonDruid(): CharacterBuild {
  const build = findBuildById('summon-druid-sc')
  if (!build) throw new Error('Missing summon-druid-sc build')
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

const build = requireSummonDruid()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('summon-druid-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('summon-druid-sc')
    expect(build.name).toBe('Summon Druid')
    expect(build.classId).toBe('druid')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Summon Druid/)
    expect(build.summary).toMatch(/respecs at 26/)
    expect(build.summary).toMatch(/Ravens.*Wolves.*Grizzly/)

    expect(findBuildById('SUMMON-DRUID-SC')?.id).toBe('summon-druid-sc')
    expect(buildsForVersion('d2r').map((entry) => entry.id)).toContain('summon-druid-sc')
    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain('summon-druid-sc')
    expect(buildsForVersion('lod').map((entry) => entry.id)).not.toContain('summon-druid-sc')
    expect(buildsForVersion('pd2').map((entry) => entry.id)).not.toContain('summon-druid-sc')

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
    for (const id of [
      'ml-guide',
      'ml-normal',
      'ml-nightmare',
      'ml-hell',
      'mr-summon',
      'mr-leveling',
      'mr-breakpoints',
      'd2data',
      'rune-levels',
      'purediablo-lam',
    ]) {
      expect(sourceById.has(id), `source ${id}`).toBe(true)
    }

    expect(build.playstyleTags).toContain('Summons')
    expect(build.playstyleTags).toContain('Pet army')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/pet army/i)
    expect(build.overview.why).toMatch(/respec at 26/i)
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
    expect(overviewText).toMatch(/78 skill points and 375 stat points/)
    expect(overviewText).toMatch(/Nightmare and Hell quest points/)
    expect(overviewText).toMatch(/soft points count for Summoning tree synergies/)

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

describe('summon-druid-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 26],
      [27, 33],
      [34, 42],
      [43, 51],
      [52, 62],
      [63, 75],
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
        expect(line, `tooltip placeholder in ${context}`).not.toMatch(
          /check the item tooltip/i,
        )
      }
      const resolvedPhase = phases.find((entry) => entry.id === phase.id)
      for (const ref of collectRefs(resolvedPhase)) {
        expect(sourceById.has(ref.sourceId), `${phase.id} source ${ref.sourceId}`).toBe(true)
        expect(ref.label.trim(), `${phase.id} source label`).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
      }
    }
    const respecPhase = phases.find((phase) => phase.id === 'act4-izual-respec')
    expect(respecPhase).toBeDefined()
    expect(respecPhase?.title).toBe('Act 3, the respec and Mephisto')
    expect(respecPhase?.play.join(' ')).toMatch(/Akara's free respec before Mephisto/)
    expect(respecPhase?.play.join(' ')).toMatch(
      /Izual and its two skill points wait until level 28 in the next phase/,
    )
    const izualPhase = phases.find((phase) => phase.fromLevel === 27 && phase.toLevel === 33)
    expect(izualPhase?.id).toBe('act5-normal-first-spirit')
    expect(izualPhase?.play.join(' ')).toMatch(/Kill Izual in Act 4 at 28 for two skill points/)
    const hellPhase = phases.find((phase) => phase.id === 'hell-act4-to-5')
    expect(hellPhase?.title).toBe(
      'Hell Act 4-5, farming to 75 and the Spirit Monarch call',
    )
  })

  it('resolves levels 1 to 75 sequentially with actions, phase, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('summon-druid-sc')
      expect(page.buildName).toBe('Summon Druid')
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
    expect(level1.phase.title).toBe('Poison Creeper in the Blood Moor')
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      'Druid pelt with +skills',
      '2-socket gray body armor',
    ])
    expect(level1.actions).toEqual([
      'Create the Druid on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('summon-druid-sc skill accounting', () => {
  it('follows the pre-respec creeper plan through level 25 and totals 27 points', () => {
    expect(build.skillPlan.respecLevel).toBe(26)
    const prePlan = build.skillPlan.preRespec
    expect(prePlan.every((step) => step.level < 26)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(26)
    expect(groupSkillSteps(prePlan)).toEqual({
      'Poison Creeper': 20,
      Raven: 1,
      'Summon Spirit Wolf': 1,
      'Oak Sage': 1,
      'Summon Dire Wolf': 3,
    })
    for (const step of prePlan) {
      expect(step.sources.length, `level ${step.level} ${step.skill} sources`).toBeGreaterThan(0)
      expect(['combat', 'offensive', 'defensive'], `${step.skill} tree`).toContain(step.tree)
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Poison Creeper'])
    expect(level2.skillTotals).toEqual({ 'Poison Creeper': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Poison Creeper.')

    const level5 = pages[4]
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Poison Creeper')
    expect(level5.skillPoints.questTotal).toBe(1)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Poison Creeper.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Raven'])
    expect(level6.skillTotals).toEqual({ 'Poison Creeper': 5, Raven: 1 })
    expect(level6.skillSteps[0].note).toMatch(/Raven unlocks Summon Spirit Wolf at 6/)

    const level7 = pages[6]
    expect(level7.skillTotals).toMatchObject({ 'Summon Spirit Wolf': 1 })
    const level8 = pages[7]
    expect(level8.skillTotals).toMatchObject({ 'Oak Sage': 1 })

    const level18 = pages[17]
    expect(level18.skillSteps.map((step) => step.skill)).toEqual(['Summon Dire Wolf'])
    expect(level18.skillTotals['Summon Dire Wolf']).toBe(1)

    const level20 = pages[19]
    const radament = level20.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Summon Dire Wolf')
    expect(level20.actions).toContain('Put the Radament quest point into Summon Dire Wolf.')
    expect(level20.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-radament')).toBe(true)
    expect(level20.skillPoints.questTotal).toBe(2)

    const level25 = pages[24]
    expect(level25.skillTotals).toEqual({
      'Poison Creeper': 20,
      Raven: 1,
      'Summon Spirit Wolf': 1,
      'Oak Sage': 1,
      'Summon Dire Wolf': 3,
    })
    expect(level25.skillTotal).toBe(26)
    expect(level25.skillPoints.totalAvailable).toBe(26)
  })

  it('uses the level 26 respec into 27 summon-tree points', () => {
    const level26 = pages[25]
    const expectedTotals: Record<string, number> = {
      Raven: 5,
      'Oak Sage': 1,
      'Summon Spirit Wolf': 1,
      'Summon Dire Wolf': 20,
    }
    expect(groupSkillSteps(level26.skillSteps)).toEqual(expectedTotals)
    expect(level26.skillTotals).toEqual(expectedTotals)
    expect(level26.skillTotal).toBe(27)
    expect(level26.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 27,
      respec: true,
      respecTotal: 27,
    })
    expect(level26.respec).toBeDefined()
    expect(level26.respec?.level).toBe(26)
    expect(level26.respec?.totalPoints).toBe(27)
    expect(level26.respec?.sources.length).toBeGreaterThan(0)

    const note = level26.respec?.note ?? ''
    expect(note).toMatch(/27 points are 25 level-up points plus Den of Evil and Radament/)
    expect(note).toMatch(/Raven 5, Oak Sage 1, Summon Spirit Wolf 1 and Summon Dire Wolf 20/)
    expect(note).toMatch(/omits Maul, Poison Creeper and Werewolf prerequisites/)
    expect(note).toMatch(/adds Maul at 31 and Poison Creeper at 33/)
    expect(note).toMatch(/Endgame page adds Werewolf 1 before Lycanthropy/)
    expect(note).toMatch(/replaces the 20 Poison Creeper points/)

    expect(level26.actions[0]).toBe(
      'Use the free Akara respec to reallocate 27 skill points: Raven 5, Oak Sage 1, Summon Spirit Wolf 1, Summon Dire Wolf 20.',
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level26.actions[0], `level 26 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level26.actions).toContain(
      'Use the free respec to reallocate 130 stat points: 97 points into Vitality and 33 into Strength.',
    )
    expect(level26.actions).toContain(
      "Make Ancient's Pledge in a 3-socket Kite Shield (Ral + Ort + Tal) and equip it.",
    )
    expect(level26.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
  })

  it('follows the post-respec order, prerequisites and 78-point level 75 total', () => {
    const level29 = pages[28]
    expect(level29.skillSteps.map((step) => step.skill)).toEqual(['Werebear'])
    expect(level29.skillTotals.Werebear).toBe(1)

    const level30 = pages[29]
    expect(level30.skillSteps.map((step) => step.skill)).toEqual(['Summon Grizzly'])
    expect(level30.skillTotals['Summon Grizzly']).toBe(1)

    const level31 = pages[30]
    const maulStep = level31.skillSteps.find((step) => step.skill === 'Maul')
    expect(maulStep).toBeDefined()
    expect(maulStep?.derived).toBe(true)
    expect(maulStep?.note).toMatch(/prerequisite for Shock Wave/)
    expect(level31.skillTotals.Maul).toBe(1)

    const level32 = pages[31]
    expect(level32.skillSteps.map((step) => step.skill)).toEqual(['Shock Wave'])
    expect(level32.skillTotals['Shock Wave']).toBe(1)

    const level33 = pages[32]
    const creeperStep = level33.skillSteps.find((step) => step.skill === 'Poison Creeper')
    expect(creeperStep).toBeDefined()
    expect(creeperStep?.derived).toBe(true)
    expect(creeperStep?.note).toMatch(/prerequisite for Carrion Vine/)
    expect(level33.skillTotals['Poison Creeper']).toBe(1)

    const level34 = pages[33]
    expect(level34.skillSteps.map((step) => step.skill)).toEqual(['Carrion Vine'])
    expect(level34.skillTotals['Carrion Vine']).toBe(1)

    expect(pages[44].skillTotals.Raven).toBe(20)
    expect(pages[63].skillTotals['Summon Grizzly']).toBe(20)
    expect(pages[74].skillTotals['Summon Spirit Wolf']).toBe(12)

    const level75 = pages[74]
    expect(level75.skillSteps.map((step) => step.skill)).toEqual(['Summon Spirit Wolf'])
    expect(level75.skillTotals).toEqual({
      Raven: 20,
      'Oak Sage': 1,
      'Summon Spirit Wolf': 12,
      'Summon Dire Wolf': 20,
      'Summon Grizzly': 20,
      Werebear: 1,
      Maul: 1,
      'Shock Wave': 1,
      'Poison Creeper': 1,
      'Carrion Vine': 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.actions).toContain('Put 1 skill point into Summon Spirit Wolf.')
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')

    expect(pages[26].skillTotals.Raven).toBe(6)
    expect(pages[27].skillTotals.Raven).toBe(9)
    expect(pages[33].skillTotals.Raven).toBe(9)
    expect(pages[34].skillTotals.Raven).toBe(10)
    expect(pages[44].skillTotals.Raven).toBe(20)
    for (let level = 46; level <= 64; level += 1) {
      expect(pages[level - 1].skillTotals['Summon Grizzly'], `level ${level} Grizzly`).toBe(
        1 + (level - 45),
      )
    }
    for (let level = 65; level <= 74; level += 1) {
      expect(pages[level - 1].skillTotals['Summon Spirit Wolf'], `level ${level} Spirit Wolf`).toBe(
        1 + (level - 64),
      )
    }
  })

  it('never exceeds 20 points in any skill and keeps every action deduplicated', () => {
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
        const respecQuestFiltered = Boolean(page.respec) && quest.id === 'early-akara-respec'
        expect(hasCompleteAction, `level ${page.level} ${quest.name} completion action`).toBe(
          !linkedSkillStep && !respecQuestFiltered,
        )
      }
    }
  })
})

describe('summon-druid-sc stats', () => {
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

  it('matches level 25 Lam Esen points, the level 26 respec and level 75 totals', () => {
    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 5,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level25.statTotals).toEqual({
      strength: 30,
      dexterity: 0,
      vitality: 95,
      energy: 0,
    })
    expect(level25.characterStats).toEqual({
      strength: 45,
      dexterity: 20,
      vitality: 120,
      energy: 20,
    })
    expect(level25.actions).toContain('Put 5 points into Strength and 5 into Vitality.')

    const level26 = pages[25]
    expect(level26.statPoints.respec).toBe(true)
    expect(level26.statPoints.respecTotal).toBe(130)
    expect(allocationTotal(level26.statTotals)).toBe(130)
    expect(level26.statTotals).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 97,
      energy: 0,
    })
    expect(level26.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 122,
      energy: 20,
    })
    expect(level26.statRuleNote).toMatch(/130 stat points to reallocate/)
    expect(level26.statRuleNote).toMatch(/125 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(level26.statRuleNote).toMatch(/33 into Strength for 48 total/)
    expect(level26.statRuleNote).toMatch(/Dexterity stays at base 20/)
    expect(level26.statRuleNote).toMatch(/Energy stays at base 20/)
    expect(level26.statRuleNote).toMatch(/Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points/)

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 342,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 367,
      energy: 20,
    })
    expect(level75.statRuleNote).toMatch(/At level 75 you have 375 points/)
  })

  it('defines the respec stat plan, contiguous rules and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(26)
    expect(plan.respecAllocation).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 97,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(130)
    expect(plan.respecNote).toMatch(/130 stat points to reallocate/)
    expect(plan.respecNote).toMatch(/33 into Strength for 48 total/)
    expect(plan.respecNote).toMatch(/all remaining points into Vitality/)
    expect(plan.respecNote).toMatch(/Nightmare and Hell Lam Esen's Tome adds 10 more Endgame points/)

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 25; level += 1) {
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
    expect(reminder).toMatch(/Druid base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy/)
    expect(reminder).toMatch(/level 75 plan has 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy for 48 \/ 20 \/ 367 \/ 20/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Kite Shield/)
    expect(reminder).toMatch(/Monarch 156 Strength/)
    expect(reminder).toMatch(/Enigma adds 0.75 Strength per character level, about 56 at level 75/)
    expect(reminder).toMatch(/Jalal's Mane/)
    expect(reminder).toMatch(/Flail for Heart of the Oak, 39 Long Sword, 59 Berserker Axe, 75 Wizardspike, 118 Thresher/)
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
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const why = Object.fromEntries(rationale.map((entry) => [entry.stat, entry.why]))
    expect(why.Strength).toMatch(/Gear only/i)
    expect(why.Strength).toMatch(/33 points for 48 total Strength/)
    expect(why.Dexterity).toMatch(/Gear only in Softcore/i)
    expect(why.Dexterity).toMatch(/base 20/)
    expect(why.Vitality).toMatch(/342 points for 367 total Vitality/)
    expect(why.Vitality).toMatch(/Oak Sage multiplies that life pool by 5% per skill level/)
    expect(why.Energy).toMatch(/Base 20 is enough/i)
    expect(why.Energy).toMatch(/Insight mercenary/)
  })
})

describe('summon-druid-sc quests, notes and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-lam-esen',
      'early-akara-respec',
      'early-izual',
      'early-charsi-imbue',
      'early-larzuk',
      'early-anya',
      'mid-nightmare-hellforge',
      'late-larzuk-nightmare',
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

    expect(byId.get('early-den-of-evil')?.level).toBe(5)
    expect(`${byId.get('early-den-of-evil')?.reward}`).toMatch(/\+1 skill point/)
    expect(byId.get('early-radament')?.level).toBe(20)
    expect(`${byId.get('early-radament')?.reward}`).toBe('+1 skill point.')
    expect(byId.get('early-lam-esen')?.level).toBe(25)
    expect(`${byId.get('early-lam-esen')?.reward}`).toMatch(/\+5 stat points/)
    expect(`${byId.get('early-lam-esen')?.action}`).toMatch(/Vitality/)
    expect(byId.get('early-akara-respec')?.level).toBe(26)
    expect(`${byId.get('early-akara-respec')?.action}`).toMatch(/Poison Creeper into the summon tree/)
    expect(byId.get('early-izual')?.level).toBe(28)
    expect(`${byId.get('early-izual')?.reward}`).toMatch(/\+2 skill points/)
    expect(byId.get('early-larzuk')?.level).toBe(30)
    expect(`${byId.get('early-larzuk')?.action}`).toMatch(/Crystal Sword or Broad Sword/)
    expect(byId.get('mid-nightmare-hellforge')?.level).toBe(49)
    expect(`${byId.get('mid-nightmare-hellforge')?.reward}`).toMatch(/Mal opens Rain/)
    expect(byId.get('late-larzuk-nightmare')?.level).toBe(50)
    expect(`${byId.get('late-larzuk-nightmare')?.action}`).toMatch(/polearm/)
  })

  it('includes milestone notes for prerequisites and the level 75 stop point', () => {
    const notes = build.milestones.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      expect(note.title.trim(), `level ${note.level} note title`).not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const omitted = notes.find((note) => note.title === 'Maxroll omitted prerequisites')
    expect(omitted).toBeDefined()
    expect(omitted?.level).toBe(75)
    expect(omitted?.text).toMatch(/Maul for Shock Wave/)
    expect(omitted?.text).toMatch(/Poison Creeper for Carrion Vine/)
    expect(omitted?.text).toMatch(/Werewolf for Lycanthropy/)
    expect(omitted?.derived).toBe(true)

    const stopPoint = notes.find((note) => note.title === 'Level 75 is a stopping point, not a ceiling')
    expect(stopPoint?.text).toMatch(/Arachnid Mesh 80, Crown of Ages 82, Arkaine's Valor 85/)
    expect(stopPoint?.text).toMatch(/Heart of Wolverine and Lycanthropy tail/)

    const endgameSplit = notes.find((note) => note.title === 'Level 75 and the Endgame page')
    expect(endgameSplit?.text).toMatch(/78 skill points spent and 375 stat points/)
    expect(endgameSplit?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(endgameSplit?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `quest log in ${context}`).not.toMatch(/quest log/i)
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
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`)).toBe(true)
      }
    }
  })
})
