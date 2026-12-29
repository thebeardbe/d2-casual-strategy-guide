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

function requireMageNecromancer(): CharacterBuild {
  const build = findBuildById('mage-summon-necromancer-sc')
  if (!build) throw new Error('Missing mage-summon-necromancer-sc build')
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

const build = requireMageNecromancer()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('mage-summon-necromancer-sc metadata and overview', () => {
  it('has the expected build identity, both D2R versions and unique sourced references', () => {
    expect(build.id).toBe('mage-summon-necromancer-sc')
    expect(build.name).toBe('Mage Summon Necromancer')
    expect(build.classId).toBe('necromancer')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/no respec/)
    expect(build.summary).toMatch(/Raise Skeletal Mage/)
    expect(build.summary).toMatch(/Skeleton Mastery/)
    expect(build.summary).toMatch(/Lower Resist/)

    for (const version of ['d2r', 'd2r-rotw'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} includes the build`,
      ).toContain('mage-summon-necromancer-sc')
    }
    for (const version of ['lod', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the build`,
      ).not.toContain('mage-summon-necromancer-sc')
    }

    const sourceIds = build.sources.map((source) => source.id)
    expect(new Set(sourceIds).size, 'unique source ids').toBe(sourceIds.length)
    for (const id of [
      'ml-normal',
      'ml-nm',
      'ml-hell',
      'mr-summoner',
      'mr-leveling',
      'mr-breakpoints',
      'd2data',
      'd2runes-hustle-a',
      'd2runes-hustle-w',
      'purediablo-lam',
    ]) {
      expect(sourceIds, `source ${id}`).toContain(id)
    }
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
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]*(?:[- ][A-Za-z]+)*$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[_/]/)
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

describe('mage-summon-necromancer-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases.map((phase) => phase.id)).toEqual([
      'act1-den',
      'clay-golem-countess',
      'mages-stealth',
      'act2-cube',
      'act3-act4-normal',
      'end-normal-nm-act1',
      'nm-holy-freeze',
      'nm-curse-chain',
      'hell-act1-2',
      'hell-act3-5',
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
        expect(line, `tooltip placeholder in ${context}`).not.toMatch(/check the item tooltip/i)
        expect(line, `quest log placeholder in ${context}`).not.toMatch(/quest log/i)
      }
    }
  })

  it('keeps the phase guidance aligned with the skill unlocks it describes', () => {
    const masteryPhase = phases.find((phase) => phase.id === 'nm-holy-freeze')
    const cursePhase = phases.find((phase) => phase.id === 'nm-curse-chain')
    if (!masteryPhase || !cursePhase) throw new Error('Missing mage necromancer phases')

    if (masteryPhase.play.some((line) => /Skeleton Mastery reaches 20 in this stretch/i.test(line))) {
      expect(
        pages[masteryPhase.toLevel - 1].skillTotals['Skeleton Mastery'],
        `Skeleton Mastery at level ${masteryPhase.toLevel}`,
      ).toBe(20)
    }
    const allSteps = [...build.skillPlan.preRespec, ...build.skillPlan.postRespec]
    const firstLevelOf = (skill: string) =>
      Math.min(...allSteps.filter((step) => step.skill === skill).map((step) => step.level))
    const asTheyComeOnline = cursePhase.play.some((line) => /as they come online/i.test(line))
    if (asTheyComeOnline && cursePhase.play.some((line) => /Fire Golem/i.test(line))) {
      expect(
        firstLevelOf('Fire Golem'),
        'Fire Golem comes online within the curse chain phase',
      ).toBeLessThanOrEqual(cursePhase.toLevel)
    }
    if (
      asTheyComeOnline &&
      cursePhase.play.some((line) => /Lower Resist becomes your damage curse/i.test(line))
    ) {
      expect(
        firstLevelOf('Lower Resist'),
        'Lower Resist comes online within the curse chain phase',
      ).toBeLessThanOrEqual(cursePhase.toLevel)
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('mage-summon-necromancer-sc')
      expect(page.buildName).toBe('Mage Summon Necromancer')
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
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '+skills wand',
      '+skills necromancer head',
    ])
    expect(level1.actions).toEqual([
      'Create the Necromancer on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })

  it('gives the expected action cues at key levels and rejects out-of-range levels', () => {
    const level2 = pages[1]
    expect(level2.actions).toContain('Put 1 skill point into Skeleton Mastery.')
    expect(level2.actions).not.toContain('Put 1 skill point into Raise Skeleton.')
    expect(level2.actions).toContain('Put all 5 stat points into Vitality.')

    const level12 = pages[11]
    expect(level12.actions).toContain('Put 1 skill point into Raise Skeletal Mage.')

    const level25 = pages[24]
    expect(level25.actions).toContain('Put 1 skill point into Summon Resist.')
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
    expect(level25.actions).toContain(
      'Make Spirit in a 4-socket Crystal Sword or Broad Sword when the runes and base are ready.',
    )

    const level30 = pages[29]
    expect(level30.actions).toContain('Put 1 skill point into Iron Golem.')
    expect(level30.actions).toContain('Put both Izual quest points into Raise Skeletal Mage.')

    const level52 = pages[51]
    expect(level52.actions).toContain('Put 1 skill point into Lower Resist.')

    const level66 = pages[65]
    expect(level66.actions).toContain('Put 1 skill point into Dim Vision.')

    const level75 = pages[74]
    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 342 points into Vitality and 33 into Strength.',
    )
    expect(level75.actions).toContain(
      "Carry Bone Break, Flame Rift, Hellfire Torch, Annihilus and Gheed's Fortune as you find them.",
    )

    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, -1)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 2.5)).toThrow(RangeError)
  })
})

describe('mage-summon-necromancer-sc skill accounting', () => {
  const preRespecTotals = {
    'Skeleton Mastery': 20,
    'Clay Golem': 1,
    'Raise Skeletal Mage': 20,
    'Golem Mastery': 1,
    'Summon Resist': 4,
    'Blood Golem': 1,
    'Iron Golem': 1,
    Revive: 6,
    'Amplify Damage': 1,
    Weaken: 1,
    Terror: 1,
    'Iron Maiden': 1,
    'Life Tap': 1,
    Decrepify: 1,
    'Fire Golem': 1,
    'Lower Resist': 15,
    'Dim Vision': 1,
  }
  const finalTotals = {
    'Skeleton Mastery': 20,
    'Raise Skeletal Mage': 20,
    'Lower Resist': 15,
    Revive: 7,
    'Summon Resist': 4,
    'Clay Golem': 1,
    'Golem Mastery': 1,
    'Blood Golem': 1,
    'Iron Golem': 1,
    'Fire Golem': 1,
    'Amplify Damage': 1,
    Weaken: 1,
    Terror: 1,
    'Iron Maiden': 1,
    'Life Tap': 1,
    Decrepify: 1,
    'Dim Vision': 1,
  }

  it('follows the no-respec pre-plan through level 74 and lands on 77 spendable points', () => {
    const prePlan = build.skillPlan.preRespec
    expect(build.skillPlan.respecLevel).toBe(75)
    expect(prePlan.every((step) => step.level <= 74)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(77)
    expect(groupSkillSteps(prePlan)).toEqual(preRespecTotals)
    expect(prePlan.some((step) => step.skill === 'Raise Skeleton')).toBe(false)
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
    expect(level2.skillSteps[0].note).toContain('free starting Raise Skeleton')
    expect(level2.skillTotals).toEqual({ 'Skeleton Mastery': 1 })

    const level5 = pages[4]
    expect(level5.skillTotals['Skeleton Mastery']).toBe(5)
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Skeleton Mastery')
    expect(denStep?.count).toBeUndefined()
    expect(level5.actions).toContain('Put the Den of Evil quest point into Skeleton Mastery.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level20 = pages[19]
    expect(level20.skillTotals['Raise Skeletal Mage']).toBe(10)
    const radamentStep = level20.skillSteps.find((step) => step.quest === 'radament')
    expect(radamentStep?.skill).toBe('Raise Skeletal Mage')
    expect(level20.actions).toContain('Put the Radament quest point into Raise Skeletal Mage.')
    expect(level20.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-charsi-imbue')).toBe(true)

    const level30 = pages[29]
    const izual = level30.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Raise Skeletal Mage')
    expect(izual?.count).toBe(2)
    expect(level30.skillTotals['Raise Skeletal Mage']).toBe(18)
    expect(level30.actions).toContain('Put both Izual quest points into Raise Skeletal Mage.')
    expect(level30.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level30.quests.some((quest) => quest.id === 'early-larzuk-socket')).toBe(true)

    expect(pages[31].skillTotals['Raise Skeletal Mage']).toBe(20)
    expect(pages[43].skillTotals['Skeleton Mastery']).toBe(20)
    expect(pages[65].skillTotals['Lower Resist']).toBe(14)
    expect(pages[65].skillTotals['Dim Vision']).toBe(1)

    const level74 = pages[73]
    expect(level74.skillTotals).toEqual(preRespecTotals)
    expect(level74.skillTotal).toBe(77)
    expect(level74.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 77,
    })
  })

  it('levels at 75 into the same 78-point tree with no respec needed', () => {
    expect(groupSkillSteps(build.skillPlan.postRespec)).toEqual(finalTotals)
    const level75 = pages[74]
    expect(level75.skillTotals).toEqual(finalTotals)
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
    expect(level75.skillPoints.totalAvailable).toBe(level75.level - 1 + level75.skillPoints.questTotal)
    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toContain('No respec is needed on the default path')
    expect(level75.respec?.note).toContain('78 points')
    expect(level75.respec?.note).toContain('78 spendable on-page points')
    expect(level75.respec?.note).toContain('74 level-up points')
    expect(level75.respec?.note).toContain('4 Normal quest points')
    expect(level75.respec?.note).toContain(
      'the free starting Raise Skeleton adds 1 rank for 79 total ranks and 79 allocated including the free start',
    )
    expect(level75.respec?.note).toContain(
      'the free starting Raise Skeleton still gives Raise Skeleton 1',
    )
    expect(level75.respec?.note).toContain('8 Nightmare and Hell quest points')
    expect(level75.respec?.note).toContain('5 into Lower Resist to reach 20')
    expect(level75.respec?.note).toContain('3 into Revive to reach 10')
    expect(level75.respec?.note).toContain('Dim Vision')
    expect(level75.respec?.sources.length).toBeGreaterThan(0)

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(finalTotals)) {
      expect(level75.actions[0], `level 75 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(Object.keys(level75.skillTotals).sort()).toEqual(Object.keys(preRespecTotals).sort())
    for (const skill of Object.keys(preRespecTotals)) {
      expect(level75.skillTotals[skill], `pre-respec skill ${skill} kept at 75`).toBeGreaterThan(0)
    }
    expect(level75.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
  })

  it('pays the Raise Skeletal Mage, Skeleton Mastery and Lower Resist prerequisites before unlocking them', () => {
    const prePlan = build.skillPlan.preRespec
    const totalsAt = (level: number) => {
      const totals: Record<string, number> = {}
      for (const step of prePlan.filter((entry) => entry.level <= level)) {
        totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
      }
      return totals
    }
    const firstLevelOf = (skill: string) =>
      Math.min(...prePlan.filter((step) => step.skill === skill).map((step) => step.level))

    expect(prePlan.some((step) => step.skill === 'Raise Skeleton')).toBe(false)
    expect(firstLevelOf('Skeleton Mastery')).toBe(2)
    expect(firstLevelOf('Raise Skeletal Mage')).toBe(12)
    expect(firstLevelOf('Dim Vision')).toBe(66)

    const beforeMastery = totalsAt(2)
    expect(beforeMastery['Skeleton Mastery']).toBeGreaterThanOrEqual(1)
    expect(pages[1].skillSteps[0].note).toContain('free starting Raise Skeleton')
    const beforeMage = totalsAt(11)
    expect(beforeMage['Skeleton Mastery']).toBeGreaterThanOrEqual(1)
    expect(build.skillPlan.respecNote).toContain(
      'the free starting Raise Skeleton still gives Raise Skeleton 1',
    )

    expect(firstLevelOf('Lower Resist')).toBe(52)
    const beforeLowerResist = totalsAt(51)
    for (const prerequisite of [
      'Amplify Damage',
      'Weaken',
      'Terror',
      'Iron Maiden',
      'Life Tap',
      'Decrepify',
    ]) {
      expect(
        beforeLowerResist[prerequisite],
        `Lower Resist prerequisite ${prerequisite} before level 52`,
      ).toBeGreaterThanOrEqual(1)
    }

    for (const prerequisite of [
      'Skeleton Mastery',
      'Amplify Damage',
      'Weaken',
      'Terror',
      'Iron Maiden',
      'Life Tap',
      'Decrepify',
    ]) {
      expect(
        pages[74].skillTotals[prerequisite],
        `level 75 tree keeps ${prerequisite}`,
      ).toBeGreaterThanOrEqual(1)
    }
    expect(pages[74].skillTotals['Raise Skeleton']).toBeUndefined()
    expect(pages[74].skillTotals['Raise Skeletal Mage']).toBe(20)
    expect(pages[74].skillTotals['Skeleton Mastery']).toBe(20)
    expect(pages[74].skillTotals['Lower Resist']).toBe(15)
    expect(pages[74].skillTotals['Dim Vision']).toBe(1)
    expect(pages[74].skillTotal + 1).toBe(79)
  })

  it('keeps one skill tree label per skill across the leveling and level 75 trees', () => {
    const treesByName = new Map<string, Set<string>>()
    for (const step of [...build.skillPlan.preRespec, ...build.skillPlan.postRespec]) {
      const trees = treesByName.get(step.skill) ?? new Set<string>()
      trees.add(step.tree)
      treesByName.set(step.skill, trees)
    }
    for (const [skill, trees] of treesByName) {
      expect([...trees], `${skill} tree labels`).toHaveLength(1)
    }
    expect([...(treesByName.get('Summon Resist') ?? [])]).toEqual(['defensive'])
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

describe('mage-summon-necromancer-sc stats', () => {
  const necromancerBase = { strength: 15, dexterity: 25, vitality: 15, energy: 25 }

  it('uses Necromancer base stats and gives 5 stat points per level plus 5 Lam Esen points at level 25', () => {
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
        expectedStatTotal(page.level),
      )
      expect(page.statPoints.total, `level ${page.level} statPoints total`).toBe(
        allocationTotal(page.statPoints.allocation),
      )
      if (page.level === 1) {
        expect(allocationTotal(page.statPoints.allocation)).toBe(0)
        expect(page.statTotals).toEqual({ strength: 0, dexterity: 0, vitality: 0, energy: 0 })
      } else if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 Lam Esen points').toBe(10)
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

    expect(pages[24].statTotals).toEqual({
      strength: 10,
      dexterity: 0,
      vitality: 115,
      energy: 0,
    })
    expect(pages[24].characterStats).toEqual({
      strength: 25,
      dexterity: 25,
      vitality: 130,
      energy: 25,
    })
    expect(pages[24].actions).toContain('Put 10 stat points into Vitality.')
    expect(pages[24].quests.some((quest) => quest.id === 'early-lam-esen')).toBe(true)
  })

  it('reaches 375 stat points and 48/25/357/25 character stats at level 75', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 342,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(/No respec is needed on the default path/)
    expect(plan.respecNote).toMatch(/375 points/)
    expect(plan.respecNote).toMatch(/370 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/33 Strength for 48 total/)
    expect(plan.respecNote).toMatch(/0 Dexterity for base 25/)
    expect(plan.respecNote).toMatch(/342 Vitality for 357 total/)
    expect(plan.respecNote).toMatch(/0 Energy for base 25/)
    expect(plan.respecNote).toMatch(/43 points into Strength and 332 into Vitality/)
    expect(plan.respecNote).toMatch(/141 into Strength and 234 into Vitality/)

    const level74 = pages[73]
    expect(level74.statTotals).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 337,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)
    expect(level74.characterStats).toEqual({
      strength: 48,
      dexterity: 25,
      vitality: 352,
      energy: 25,
    })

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
      dexterity: 25,
      vitality: 357,
      energy: 25,
    })
    expect(level75.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 375,
    })
    expect(level75.statRuleNote).toContain('No respec is needed on the default path')
  })

  it('defines stat rules, rationale, sources and the requirement reminder', () => {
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
      expect(item.derived, `${item.stat} derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      for (const ref of item.sources) {
        expect(sourceById.has(ref.sourceId), `${item.stat} source ${ref.sourceId}`).toBe(true)
      }
    }

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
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
    expect(
      plan.late.some((rule) => 75 >= rule.fromLevel && 75 <= rule.toLevel),
      'late rule covers level 75',
    ).toBe(true)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, `em-dash in reminder: ${line}`).not.toContain('\u2014')
      expect(line, `internal meta wording in reminder: ${line}`).not.toMatch(
        /mode\s*['"]|separate build entry|curated runeword|quest log|tooltip|\(derived\)/i,
      )
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy/,
    )
    expect(reminder).toMatch(/Strength gear ladder: 12 Preserved Head, 25 Belt or Bone Helm/)
    expect(reminder).toMatch(/48 Broad Sword, 50 Bramble Mitts/)
    expect(reminder).toMatch(/58 Homunculus, 77 Dusk Shroud, 95 Boneflame/)
    expect(reminder).toMatch(/156 Monarch/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\)/,
    )
    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })
})

describe('mage-summon-necromancer-sc endgame, sources and wording', () => {
  it('resolves the endgame page metadata and shared howToUse bullets', () => {
    expect(endgamePage.buildId).toBe('mage-summon-necromancer-sc')
    expect(endgamePage.buildName).toBe('Mage Summon Necromancer')
    expect(endgamePage.classId).toBe('necromancer')
    expect(endgamePage.mode).toBe('softcore')
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    expect(endgamePage.endgame.summary.trim()).not.toBe('')
  })

  it('resolves every source reference across phases, pages and endgame', () => {
    const refs = collectRefs({ phases, endgamePage })
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label, `${ref.sourceId} label`).toBe(source.label)
      expect(ref.label.trim(), `${ref.sourceId} label`).not.toBe('')
      expect(ref.url, `${ref.sourceId} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url), `${ref.sourceId} url parses`).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind, `${ref.sourceId} timestamped video`).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), `${ref.sourceId} url ${ref.url}`).toBe(true)
      }
    }
    const endgamePageKeys = new Set(
      endgamePage.sources.map(
        (ref) => `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`,
      ),
    )
    for (const ref of collectRefs(endgamePage)) {
      const key = `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
      expect(endgamePageKeys.has(key), `endgame page source ${key}`).toBe(true)
    }
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `check the quest log in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log/i,
      )
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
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
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })
})
