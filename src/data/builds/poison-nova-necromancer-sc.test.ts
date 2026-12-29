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

function requirePoisonNova(): CharacterBuild {
  const build = findBuildById('poison-nova-necromancer-sc')
  if (!build) throw new Error('Missing poison-nova-necromancer-sc build')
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
  steps: CharacterBuild['skillPlan']['postRespec'],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requirePoisonNova()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('poison-nova-necromancer-sc metadata and overview', () => {
  it('has the expected build identity, versions and metadata', () => {
    expect(build.id).toBe('poison-nova-necromancer-sc')
    expect(build.name).toBe('Poison Nova Necromancer')
    expect(build.classId).toBe('necromancer')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Poison Nova Necromancer/)
    expect(build.summary).toMatch(/levels poison from level 1/i)
    expect(build.summary).toMatch(/respecs at level 31/)
    expect(build.summary).toMatch(/Corpse Explosion/)

    expect(findBuildById('POISON-NOVA-NECROMANCER-SC')?.id).toBe(
      'poison-nova-necromancer-sc',
    )
    expect(buildsForVersion('d2r').map((entry) => entry.id)).toContain(
      'poison-nova-necromancer-sc',
    )
    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain(
      'poison-nova-necromancer-sc',
    )
    expect(buildsForVersion('lod').map((entry) => entry.id)).not.toContain(
      'poison-nova-necromancer-sc',
    )
    expect(buildsForVersion('pd2').map((entry) => entry.id)).not.toContain(
      'poison-nova-necromancer-sc',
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
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
      if (source.kind === 'article') expect(source.id).not.toBe('')
    }
    for (const id of [
      'ml-guide',
      'ml-normal',
      'ml-nm',
      'ml-hell',
      'mr-poison',
      'mr-leveling',
      'mr-breakpoints',
      'd2data',
      'repo-data',
      'purediablo-lam',
      'icy-guide',
    ]) {
      expect(sourceById.has(id), `source ${id}`).toBe(true)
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
    expect(build.overview.why).toMatch(/Poison Nova and Corpse Explosion/)
    expect(build.overview.why).toMatch(/Lower Resist/)
    expect(build.overview.why).toMatch(/respec at 31/)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
    }
    const overviewText = [
      ...build.overview.strengths,
      ...build.overview.goodToKnow,
    ].join(' ')
    expect(overviewText).toMatch(/respec at level 31/)
    expect(overviewText).toMatch(/Poison Nova does not stack/)
    expect(overviewText).toMatch(/78 skill points and 375 stat points/)
    expect(overviewText).toMatch(/Nightmare and Hell quest points and Lam Esen points/)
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

describe('poison-nova-necromancer-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 30],
      [31, 37],
      [38, 49],
      [50, 59],
      [60, 67],
      [68, 75],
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
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) necromancer/i,
        )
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
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('poison-nova-necromancer-sc')
      expect(page.buildName).toBe('Poison Nova Necromancer')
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
        expect(action, `level ${page.level} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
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
          expect(ref.url.endsWith(`&t=${ref.at}s`), `level ${page.level} ${ref.url}`).toBe(
            true,
          )
        }
      }

      for (const item of page.gear) {
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe(
          '',
        )
      }
      for (const item of page.currentGear) {
        expect(
          item.level,
          `level ${page.level} current gear ${item.item}`,
        ).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe(
          '',
        )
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
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe(
          '',
        )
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
      'Fast dagger',
      '2-socket gray body armor',
    ])
    expect(level1.nextGear.map((item) => item.level)).toEqual([2, 6])
    expect(level1.notes.map((note) => note.title)).toEqual(['Starting skill'])
    expect(level1.quests).toEqual([])

    const level75 = pages[74]
    expect(level75.phase.id).toBe('hell-act4-and-act5')
    expect(level75.phase.title).toBe('Hell Act 4 and Act 5')
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.gear.map((item) => item.item)).toEqual(['Sunder and unique charms'])
    expect(level75.respec).toBeUndefined()

    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 1.5)).toThrow(RangeError)
  })
})

describe('poison-nova-necromancer-sc skill accounting', () => {
  const expectedRespecTotals: Record<string, number> = {
    Teeth: 1,
    'Corpse Explosion': 1,
    'Poison Dagger': 1,
    'Poison Explosion': 1,
    'Poison Nova': 15,
    'Amplify Damage': 1,
    'Iron Maiden': 1,
    'Life Tap': 1,
    Weaken: 1,
    Terror: 1,
    Decrepify: 1,
    'Lower Resist': 1,
    'Clay Golem': 1,
    'Blood Golem': 1,
    'Iron Golem': 1,
    'Golem Mastery': 1,
    'Summon Resist': 1,
    'Bone Armor': 1,
    'Raise Skeleton': 1,
    'Skeleton Mastery': 1,
  }

  const expectedLevel75Totals: Record<string, number> = {
    Teeth: 1,
    'Corpse Explosion': 1,
    'Poison Dagger': 19,
    'Poison Explosion': 20,
    'Poison Nova': 20,
    'Amplify Damage': 1,
    'Iron Maiden': 1,
    'Life Tap': 1,
    Weaken: 1,
    Terror: 1,
    Decrepify: 1,
    'Lower Resist': 1,
    'Clay Golem': 1,
    'Blood Golem': 1,
    'Iron Golem': 1,
    'Golem Mastery': 1,
    'Summon Resist': 1,
    'Bone Armor': 1,
    'Raise Skeleton': 1,
    'Skeleton Mastery': 1,
    'Raise Skeletal Mage': 1,
    Revive: 1,
  }

  it('follows the poison pre-respec plan with saved points and the 4 Normal quest points', () => {
    const prePlan = build.skillPlan.preRespec
    expect(build.skillPlan.respecLevel).toBe(31)
    expect(prePlan.every((step) => step.level <= 30)).toBe(true)
    expect(prePlan.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(33)
    expect(groupSkillSteps(prePlan)).toEqual({
      Teeth: 1,
      'Poison Dagger': 14,
      'Clay Golem': 1,
      'Iron Maiden': 1,
      'Corpse Explosion': 1,
      'Poison Explosion': 14,
      'Poison Nova': 1,
    })
    expect(
      prePlan
        .filter((step) => step.quest)
        .reduce((sum, step) => sum + (step.count ?? 1), 0),
    ).toBe(4)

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
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Teeth'])
    expect(level2.skillTotals).toEqual({ Teeth: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Teeth.')

    for (const level of [3, 4, 5]) {
      const page = pages[level - 1]
      expect(page.skillSteps, `level ${level} saved points`).toEqual([])
      expect(page.skillPoints.newTotal, `level ${level} newTotal`).toBe(1)
      expect(page.actions).toContain('Put all 5 stat points into Vitality.')
    }

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Poison Dagger'])
    expect(level6.skillSteps[0].count).toBe(4)
    expect(level6.skillTotals).toEqual({ Teeth: 1, 'Poison Dagger': 4 })
    expect(level6.actions).toContain('Put 4 skill points into Poison Dagger.')

    const level11 = pages[10]
    const denStep = level11.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Poison Dagger')
    expect(level11.skillTotals['Poison Dagger']).toBe(10)
    expect(level11.actions).toContain('Put the Den of Evil quest point into Poison Dagger.')
    expect(level11.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(pages[4].quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)
    expect(level11.skillPoints.questTotal).toBe(1)

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual(['Clay Golem'])
    expect(level12.actions).toContain('Put 1 skill point into Clay Golem.')

    const level13 = pages[12]
    expect(level13.skillSteps.map((step) => step.skill)).toEqual(['Iron Maiden'])
    expect(level13.actions).toContain('Put 1 skill point into Iron Maiden.')

    const level17 = pages[16]
    expect(level17.skillSteps.map((step) => step.skill)).toEqual([
      'Corpse Explosion',
      'Poison Dagger',
    ])
    const radament = level17.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Poison Dagger')
    expect(level17.skillTotals['Poison Dagger']).toBe(14)
    expect(level17.actions).toContain('Put the Radament quest point into Poison Dagger.')
    expect(level17.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(pages[13].quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level18 = pages[17]
    expect(level18.skillSteps.map((step) => step.skill)).toEqual(['Poison Explosion'])

    const level26 = pages[25]
    const izual = level26.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Poison Explosion')
    expect(izual?.count).toBe(2)
    expect(level26.skillTotals['Poison Explosion']).toBe(11)
    expect(level26.actions).toContain('Put both Izual quest points into Poison Explosion.')
    expect(level26.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level26.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level26.skillPoints.questTotal).toBe(4)

    const level30 = pages[29]
    expect(level30.skillSteps.map((step) => step.skill)).toEqual(['Poison Nova'])
    expect(level30.skillTotals).toEqual({
      Teeth: 1,
      'Poison Dagger': 14,
      'Clay Golem': 1,
      'Iron Maiden': 1,
      'Corpse Explosion': 1,
      'Poison Explosion': 14,
      'Poison Nova': 1,
    })
    expect(level30.skillTotal).toBe(33)
    expect(level30.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 33,
    })
  })

  it('handles the level 31 respec with exactly 34 allocated skill points and all prerequisites', () => {
    const level31 = pages[30]
    expect(groupSkillSteps(level31.skillSteps)).toEqual(expectedRespecTotals)
    expect(level31.skillTotals).toEqual(expectedRespecTotals)
    expect(level31.skillTotal).toBe(34)
    expect(level31.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 34,
      respec: true,
      respecTotal: 34,
    })
    expect(level31.skillPoints.totalAvailable).toBe(30 + 4)
    expect(level31.respec).toBeDefined()
    expect(level31.respec?.level).toBe(31)
    expect(level31.respec?.totalPoints).toBe(34)
    expect(level31.respec?.note).toContain('34 points')
    expect(level31.respec?.note).toContain('30 level-up points')
    expect(level31.respec?.note).toContain('4 Normal quest points')
    expect(level31.respec?.note).toContain('15 points into Poison Nova')
    expect(level31.respec?.note).toContain('seven-point curse chain')
    expect(level31.respec?.note).toContain('1 of the game')
    expect(level31.respec?.sources.length).toBeGreaterThan(0)
    expect(level31.respec?.sources.length).toBe(build.skillPlan.respecSources.length)

    for (const skill of [
      'Teeth',
      'Corpse Explosion',
      'Poison Dagger',
      'Poison Explosion',
      'Poison Nova',
    ]) {
      expect(level31.skillTotals[skill], `poison tree ${skill}`).toBeGreaterThanOrEqual(1)
    }
    for (const skill of [
      'Amplify Damage',
      'Iron Maiden',
      'Life Tap',
      'Weaken',
      'Terror',
      'Decrepify',
      'Lower Resist',
    ]) {
      expect(level31.skillTotals[skill], `curse chain ${skill}`).toBe(1)
    }
    for (const skill of [
      'Clay Golem',
      'Blood Golem',
      'Iron Golem',
      'Golem Mastery',
      'Summon Resist',
      'Bone Armor',
      'Raise Skeleton',
      'Skeleton Mastery',
    ]) {
      expect(level31.skillTotals[skill], `utility ${skill}`).toBe(1)
    }
    expect(level31.skillTotals['Raise Skeletal Mage']).toBeUndefined()
    expect(level31.skillTotals.Revive).toBeUndefined()

    expect(
      level31.actions.some((action) =>
        /^Use the free Akara respec to reallocate 34 skill points:/.test(action),
      ),
    ).toBe(true)
    for (const [skill, count] of Object.entries(expectedRespecTotals)) {
      expect(
        level31.actions[0],
        `level 31 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    expect(
      level31.actions.some((action) => /^Complete Akara respec\b/.test(action)),
    ).toBe(false)
    expect(level31.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order to level 75 with 78 points spent', () => {
    for (let level = 32; level <= 36; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Poison Nova',
      ])
      expect(page.skillTotals['Poison Nova'], `level ${level} Poison Nova`).toBe(level - 16)
    }
    expect(pages[35].skillTotals['Poison Nova']).toBe(20)

    expect(pages[36].skillSteps.map((step) => step.skill)).toEqual(['Raise Skeletal Mage'])
    expect(pages[36].skillTotals['Raise Skeletal Mage']).toBe(1)
    expect(pages[37].skillSteps.map((step) => step.skill)).toEqual(['Revive'])
    expect(pages[37].skillTotals.Revive).toBe(1)

    for (let level = 39; level <= 57; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Poison Explosion',
      ])
      expect(page.skillTotals['Poison Explosion'], `level ${level} Poison Explosion`).toBe(
        level - 37,
      )
    }
    expect(pages[56].skillTotals['Poison Explosion']).toBe(20)

    for (let level = 58; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Poison Dagger',
      ])
      expect(page.skillTotals['Poison Dagger'], `level ${level} Poison Dagger`).toBe(level - 56)
    }

    const level75 = pages[74]
    expect(level75.skillSteps.map((step) => step.skill)).toEqual(['Poison Dagger'])
    expect(level75.skillTotals).toEqual(expectedLevel75Totals)
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.actions).toContain('Put 1 skill point into Poison Dagger.')
  })

  it('never exceeds 20 points in any skill across levels 1 to 75', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
    }
  })

  it('deduplicates quest actions at quest levels and keeps one completion action per quest', () => {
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
    const level13 = pages[12]
    expect(level13.actions.some((action) => action.startsWith('Complete Charsi imbue'))).toBe(true)
    const level25 = pages[24]
    expect(
      level25.actions.some((action) => action.startsWith("Complete Lam Esen's Tome")),
    ).toBe(true)
    const level29 = pages[28]
    expect(
      level29.actions.some((action) => action.startsWith('Complete Larzuk socket reward')),
    ).toBe(true)
    const level30 = pages[29]
    expect(level30.actions.some((action) => action.startsWith('Complete Anya'))).toBe(true)
  })

  it('documents the 8 Nightmare and Hell quest skill points and 10 Lam Esen points on the Endgame page', () => {
    const endgame = endgamePage.endgame
    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Poison Nova')
    expect(endgame.skillPlan.currentAt75).toContain('20 Poison Explosion')
    expect(endgame.skillPlan.currentAt75).toContain('19 Poison Dagger')
    expect(endgame.skillPlan.currentAt75).toContain('1 Corpse Explosion')
    expect(endgame.skillPlan.finalTarget).toMatch(/98 points/)
    expect(endgame.skillPlan.finalTarget).toMatch(/level 87/)
    const remaining = endgame.skillPlan.remaining
    expect(remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(remaining).toMatch(/4 in Nightmare and 4 in Hell/)
    expect(remaining).toMatch(/86 points/)
    expect(remaining).toMatch(/7 extra points in Corpse Explosion for 8 total/)
    expect(remaining).toMatch(/10 more stat points/)
    expect(remaining).toMatch(/5 per difficulty/)
    expect(remaining).toMatch(/put in Vitality/)
  })
})

describe('poison-nova-necromancer-sc stats', () => {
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

  it('matches the level 25, 28, 31 respec, 55 and 75 stat plans', () => {
    const level1 = pages[0]
    expect(level1.statTotals).toEqual({ strength: 0, dexterity: 0, vitality: 0, energy: 0 })
    expect(level1.characterStats).toEqual(necromancerBase)

    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 5,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level25.statPoints.total).toBe(10)
    expect(level25.statTotals).toEqual({
      strength: 20,
      dexterity: 0,
      vitality: 105,
      energy: 0,
    })
    expect(level25.characterStats).toEqual({
      strength: 35,
      dexterity: 25,
      vitality: 120,
      energy: 25,
    })
    expect(level25.actions).toContain('Put 5 points into Strength and 5 into Vitality.')
    expect(level25.statRuleNote).toMatch(/Levels 24-27:/)
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome/)
    expect(level25.statRuleNote).toMatch(/5 stat points/)

    const level28 = pages[27]
    expect(level28.statPoints.allocation).toEqual({
      strength: 2,
      dexterity: 0,
      vitality: 3,
      energy: 0,
    })
    expect(level28.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 108,
      energy: 0,
    })
    expect(level28.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 123,
      energy: 25,
    })
    expect(level28.actions).toContain('Put 3 points into Vitality and 2 into Strength.')

    const level31 = pages[30]
    expect(level31.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 123,
      energy: 0,
    })
    expect(allocationTotal(level31.statTotals)).toBe(155)
    expect(level31.statPoints.respec).toBe(true)
    expect(level31.statPoints.respecTotal).toBe(155)
    expect(level31.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 138,
      energy: 25,
    })
    expect(level31.actions).toContain(
      'Use the free respec to reallocate 155 stat points: 123 points into Vitality and 32 into Strength.',
    )
    expect(level31.statRuleNote).toMatch(/155 stat points/)
    expect(level31.statRuleNote).toMatch(/150 level-up points plus the 5 from Normal Lam Esen's Tome/)
    expect(level31.statRuleNote).toMatch(/32 into Strength for 47 total/)
    expect(level31.statRuleNote).toMatch(/123 into Vitality for 138 total/)

    const level55 = pages[54]
    expect(level55.statPoints.allocation).toEqual({
      strength: 1,
      dexterity: 0,
      vitality: 4,
      energy: 0,
    })
    expect(level55.statTotals).toEqual({
      strength: 43,
      dexterity: 0,
      vitality: 232,
      energy: 0,
    })
    expect(level55.characterStats).toEqual({
      strength: 58,
      dexterity: 25,
      vitality: 247,
      energy: 25,
    })
    expect(level55.actions).toContain('Put 4 points into Vitality and 1 into Strength.')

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
    expect(level75.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level75.statTotals).toEqual({
      strength: 43,
      dexterity: 0,
      vitality: 332,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 58,
      dexterity: 25,
      vitality: 347,
      energy: 25,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(level75.statRuleNote).toMatch(/Levels 56-75:/)
    expect(level75.statRuleNote).toMatch(/375 points spent: 43 Strength and 332 Vitality/)
    expect(level75.statRuleNote).toMatch(
      /58 Strength, 25 Dexterity, 347 Vitality and 25 Energy/,
    )
  })

  it('defines stat rules, descriptions, sources, respec plan and requirement reminders', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(31)
    expect(plan.respecAllocation).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 123,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(155)
    expect(plan.respecNote).toMatch(/155 stat points/)
    expect(plan.respecNote).toMatch(/150 level-up points plus the 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/32 into Strength for 47 total/)
    expect(plan.respecNote).toMatch(/base 25/)
    expect(plan.respecNote).toMatch(/123 into Vitality for 138 total/)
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
    for (let level = 2; level <= 30; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 31; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    expect(
      plan.early.filter((rule) => 25 >= rule.fromLevel && 25 <= rule.toLevel),
    ).toHaveLength(2)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy\./,
    )
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/,
    )
    expect(reminder).toMatch(/counted from level 25 and carried into the level 31 respec/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome give 5 more each, for 10 endgame points into Vitality/,
    )
    expect(reminder).toMatch(/Strength targets: 25 for a belt at level 13/)
    expect(reminder).toMatch(/47 for a Kite Shield and Crystal Sword at level 28/)
    expect(reminder).toMatch(/58 for Trang-Oul's Claws, Lidless Wall and Homunculus at level 55/)
    expect(reminder).toMatch(/156 only for a Spirit Monarch or Stormshield/)
    expect(reminder).toMatch(/Unearthed Wand \(Death's Web\) 25 Strength and level 64/)
    expect(reminder).toMatch(/Heirophant Trophy \(Homunculus\) 58 and level 40/)
    expect(reminder).toMatch(/Cantor Trophy \(Trang-Oul's Wing\) 50 and level 36/)
    expect(reminder).toMatch(/Bloodlord Skull \(Darkforce Spawn\) 106 and level 65/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Fanged Knife 42 Strength and 86 Dexterity at level 62/)
    expect(reminder).toMatch(/Large Shield 34 Strength, Kite Shield 47/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Mage Plate 55 and level 25, Dusk Shroud 77 and level 49/)
    expect(reminder).toMatch(/Archon Plate 103 and level 63/)
    expect(reminder).toMatch(/Shako 50 and level 43/)
    expect(reminder).toMatch(/Bone Visage 106 and level 63/)
    expect(reminder).toMatch(/Spired Helm 192 and level 59/)
    expect(reminder).toMatch(/Heavy Bracers 58 and level 25 \(Trang-Oul's Claws\)/)
    expect(reminder).toMatch(/Spiderweb Sash 50 and level 46/)
    expect(reminder).toMatch(/Scarabshell Boots 91 and level 49/)
    expect(reminder).toMatch(/Bill 95 Strength and level 25/)
    expect(reminder).toMatch(/Thresher 152 Strength and 118 Dexterity and level 53/)
    expect(reminder).toMatch(/Colossus Voulge 210 Strength and 55 Dexterity and level 48/)
    expect(reminder).toMatch(/Energy gets no points after the respec/)
    expect(reminder).not.toMatch(/no source mentions it|no Poison Nova source mentions it/i)
    expect(reminder).not.toMatch(/quest log|check the item tooltip|curated runeword list/i)

    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })

  it('defines four non-derived rationale entries in order with valid sources and expected facts', () => {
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
      expect(entry.derived, `${entry.stat} derived flag`).not.toBe(true)
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }

    const why = Object.fromEntries(rationale.map((entry) => [entry.stat, entry.why]))
    expect(why.Strength).toMatch(/Strength only unlocks gear/)
    expect(why.Strength).toMatch(/never raises poison damage or Corpse Explosion/)
    expect(why.Strength).toMatch(/47 for a Kite Shield and Crystal Sword/)
    expect(why.Strength).toMatch(/58 for Homunculus, Trang-Oul's Claws or Lidless Wall/)
    expect(why.Strength).toMatch(/156 only for a Spirit Monarch or Stormshield/)
    expect(why.Dexterity).toMatch(/unlocks gear only in Softcore/)
    expect(why.Dexterity).toMatch(/no block target/)
    expect(why.Dexterity).toMatch(/Base 25/)
    expect(why.Dexterity).toMatch(/add 39 only for a Long Sword/)
    expect(why.Vitality).toMatch(/2 life per point/)
    expect(why.Vitality).toMatch(/1\.5 life per level/)
    expect(why.Vitality).toMatch(
      /Strength and Dexterity do not scale Poison Nova or Corpse Explosion/,
    )
    expect(why.Energy).toMatch(/no points after the respec/)
    expect(why.Energy).toMatch(/Spirit, Lore and an Insight mercenary/)
    expect(why.Energy).toMatch(/2021 guide allows early Energy only if you respec it away/)

    const level1 = pages[0]
    for (const page of pages) {
      expect(page.statRationale.map((entry) => entry.stat), `level ${page.level}`).toEqual(
        rationale.map((entry) => entry.stat),
      )
      expect(page.statRationale.map((entry) => entry.why), `level ${page.level} why`).toEqual(
        rationale.map((entry) => entry.why),
      )
      const pageKeys = new Set(page.sources.map(refKey))
      for (const item of page.statRationale) {
        for (const ref of item.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${page.level} ${item.stat} source ${refKey(ref)}`,
          ).toBe(true)
        }
      }
    }
    expect(pages[30].statRationale.map((entry) => entry.why)).toEqual(
      level1.statRationale.map((entry) => entry.why),
    )
  })
})

describe('poison-nova-necromancer-sc milestones, quests and notes', () => {
  it('includes quest reminders with the expected rewards and sources', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedLevels: Record<string, number> = {
      'early-den-of-evil': 5,
      'early-charsi-imbue': 13,
      'early-radament': 14,
      'early-lam-esen': 25,
      'early-izual': 26,
      'early-larzuk-socket': 29,
      'early-anya': 30,
      'mid-akara-respec': 31,
    }
    for (const [id, level] of Object.entries(expectedLevels)) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.level, `${id} level`).toBe(level)
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[level - 1].quests.some((entry) => entry.id === id),
        `level ${level} page lists ${id}`,
      ).toBe(true)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(den?.action).toMatch(/Poison Dagger at level 11/)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)
    expect(`${radament?.action}`).toMatch(/Radament/i)
    expect(radament?.action).toMatch(/Poison Dagger at level 17/)

    const izual = byId.get('early-izual')
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)
    expect(izual?.action).toMatch(/Poison Explosion/)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(anya?.action).toMatch(/Frozen River/)

    const lam = byId.get('early-lam-esen')
    expect(`${lam?.reward} ${lam?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lam?.reward} ${lam?.action}`).toMatch(/Vitality/)
    expect(lam?.action).toMatch(/Ruined Temple/)
    expect(lam?.action).toMatch(/Alkor/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/circlet or diadem/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/sockets?/i)
    expect(larzuk?.action).toMatch(/Crystal Sword, Broad Sword or Long Sword/)

    const akara = byId.get('mid-akara-respec')
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(akara?.action).toMatch(/34-point poison tree with Lower Resist/)
  })

  it('covers the shop windows and farm stops with valid ranges, content and sources', () => {
    const shops = build.milestones.shops
    expect(shops.length).toBeGreaterThan(0)
    for (const shop of shops) {
      const context = `shop ${shop.id}`
      expect(shop.npc.trim(), `${context} npc`).not.toBe('')
      expect(shop.location.trim(), `${context} location`).not.toBe('')
      expect(shop.what.trim(), `${context} what`).not.toBe('')
      expect(shop.note?.trim(), `${context} note`).not.toBe('')
      expect(shop.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.fromLevel, `${context} level order`).toBeLessThanOrEqual(shop.toLevel)
      expect(['normal', 'nightmare', 'hell']).toContain(shop.difficulty)
      expect(shop.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
    }
    const ormus = shops.find((shop) => shop.id === 'shop-ormus-teleport-staff')
    expect(ormus?.npc).toBe('Ormus')
    expect(ormus?.what).toMatch(/Staff of Teleportation/)
    expect(ormus?.note).toMatch(/16,000 gold|65,000 gold/)
    expect(ormus?.derived).toBe(true)
    expect(shops.some((shop) => shop.id === 'shop-elzix-nightmare-resists')).toBe(true)

    const farms = build.milestones.farms
    expect(farms.length).toBeGreaterThan(0)
    for (const farm of farms) {
      const context = `farm ${farm.id}`
      expect(farm.name.trim(), `${context} name`).not.toBe('')
      expect(farm.target.trim(), `${context} target`).not.toBe('')
      expect(farm.why.trim(), `${context} why`).not.toBe('')
      expect(farm.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.fromLevel, `${context} level order`).toBeLessThanOrEqual(farm.toLevel)
      expect(['normal', 'nightmare', 'hell']).toContain(farm.difficulty)
      expect(farm.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
    }
    const pit = farms.find((farm) => farm.id === 'farm-pit')
    expect(pit?.starter).toBe(true)
    expect(pit?.difficulty).toBe('hell')
    expect(pit?.why).toMatch(/zero poison immunes/i)
    expect(farms.some((farm) => farm.id === 'farm-hell-cows' && farm.starter === true)).toBe(true)
    expect(farms.some((farm) => farm.id === 'farm-countess-normal')).toBe(true)
    expect(farms.some((farm) => farm.id === 'farm-worldstone')).toBe(true)
  })

  it('covers the level notes with one topic each and sourced text', () => {
    const notes = build.milestones.notes
    expect(notes.length).toBeGreaterThan(0)
    for (const note of notes) {
      const context = `note level ${note.level} ${note.title}`
      expect(note.level, `${context} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `${context} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), `${context} title`).not.toBe('')
      expect(note.text.trim(), `${context} text`).not.toBe('')
      expect(note.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(pages[note.level - 1].notes.some((entry) => entry.title === note.title)).toBe(true)
    }
    const byTitle = new Map(notes.map((note) => [note.title, note.text]))
    expect(byTitle.get('Starting skill')).toMatch(/Raise Skeleton/)
    expect(byTitle.get('Teeth does not shotgun')).toMatch(/One projectile hits one target/)
    expect(byTitle.get('Poison Dagger plan')).toMatch(/Strangling Gas Potions/)
    expect(byTitle.get('Iron Maiden and Clay Golem')).toMatch(/re-summon Clay Golem/)
    expect(byTitle.get('Why a respec at 31')).toMatch(/1 of the 3 respecs/)
    expect(byTitle.get('Every +1 skill is damage')).toMatch(/Corpse Explosion radius/)
    expect(byTitle.get('Corpse Explosion is the finisher')).toMatch(/70 to 120%/)
    expect(byTitle.get('Corpse Explosion is the finisher')).toMatch(/50\/50 fire and physical/)
    expect(byTitle.get('Lower Resist is a one-point wonder')).toMatch(/-31% then -37%/)
    expect(byTitle.get('Hell resistances')).toMatch(/entered Hell at 53/)
    expect(byTitle.get('Bramble vs Enigma')).toMatch(/25 to 50% poison skill damage/)
    expect(byTitle.get('The build is item dependent')).toMatch(/Death's Web/)
    const finalNote = byTitle.get('Level 75 and the Endgame page')
    expect(finalNote).toMatch(/78 skill points and 375 stat points/)
    expect(finalNote).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(finalNote).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({
      build,
      pages,
      endgame: endgamePage,
    })
    for (const text of new Set(strings)) {
      expect(text, `check quest log in ${JSON.stringify(text)}`).not.toMatch(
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

  it('exposes the shared endgame howToUse and omits questPointScope', () => {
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
