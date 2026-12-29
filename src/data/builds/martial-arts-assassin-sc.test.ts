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

function requireMartialArts(): CharacterBuild {
  const build = findBuildById('martial-arts-assassin-sc')
  if (!build) throw new Error('Missing martial-arts-assassin-sc build')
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

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireMartialArts()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('martial-arts-assassin-sc metadata and overview', () => {
  it('has the expected build identity, versions, sources and humanised tags', () => {
    expect(build.id).toBe('martial-arts-assassin-sc')
    expect(build.name).toBe('Martial Arts Assassin')
    expect(build.classId).toBe('assassin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Phoenix Strike/)
    expect(build.summary).toMatch(/Mosaic is disabled on Ladder/i)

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
    }

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    expect(build.playstyleTags).toContain('Martial Arts')
    expect(build.playstyleTags).toContain('Charge up combos')
    expect(build.playstyleTags).toContain('Softcore friendly')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Fists of Fire/)
    expect(build.overview.why).toMatch(/respec at the end of Act 1 Nightmare/i)
    expect(build.overview.why).toMatch(/Phoenix Strike/)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
      expect(line, 'em-dash in overview goodToKnow').not.toContain('\u2014')
    }
    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/level 41 respec uses 44 points/i)
    expect(goodToKnow).toMatch(/Mosaic is disabled on Ladder in Season 16/i)
    expect(goodToKnow).toMatch(/Cannot Be Frozen is mandatory/i)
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

describe('martial-arts-assassin-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 24],
      [25, 31],
      [32, 41],
      [42, 52],
      [53, 63],
      [64, 70],
      [71, 75],
    ])
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(new Set(phases.map((phase) => phase.id)).size, 'unique phase ids').toBe(phases.length)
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
          /create (?:your|the) assassin/i,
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
    const phaseText = phases
      .flatMap((phase) => [...phase.play, ...phase.wear, ...phase.lookFor])
      .join('\n')
    expect(phaseText).toMatch(/Mosaic is disabled on Ladder in Season 16/i)
    expect(phaseText).toMatch(/Lower Resist wand/i)
    expect(phaseText).toMatch(/Cannot Be Frozen/i)
    expect(phaseText).toMatch(/players 8/i)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('martial-arts-assassin-sc')
      expect(page.buildName).toBe('Martial Arts Assassin')
      expect(page.classId).toBe('assassin')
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
    expect(level1.currentGear.map((item) => item.item)).toEqual(['Starting Katar'])
    expect(level1.nextGear.map((item) => item.item)).toEqual(['3-row belt', 'Blade Talons'])
    expect(level1.actions).toContain(
      'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )
    expect(level1.actions).toContain('Equip the free starting Katar.')

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.gear.map((item) => item.item)).toContain('Crack of the Heavens')
  })
})

describe('martial-arts-assassin-sc skill accounting', () => {
  it('places the pre-respec Fists of Fire plan and Normal quest points', () => {
    const plan = build.skillPlan
    expect(plan.respecLevel).toBe(41)
    expect(plan.preRespec.every((step) => step.level <= 41)).toBe(true)
    expect(groupSkillSteps(plan.preRespec)).toEqual({
      'Claw Mastery': 1,
      'Dragon Talon': 2,
      'Tiger Strike': 1,
      'Fists of Fire': 20,
      'Burst of Speed': 3,
      'Dragon Claw': 1,
      'Weapon Block': 1,
      'Claws of Thunder': 1,
      'Blades of Ice': 1,
      'Cobra Strike': 1,
      'Dragon Tail': 1,
      'Phoenix Strike': 11,
    })
    expect(plan.preRespec.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(44)

    for (let level = 1; level <= 40; level += 1) {
      const page = pages[level - 1]
      expect(page.skillTotal, `level ${level} pre-respec total`).toBe(
        (level - 1) + page.skillPoints.questTotal,
      )
      expect(page.skillSteps.every((step) => step.level === level)).toBe(true)
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Claw Mastery'])
    expect(level2.skillTotals).toEqual({ 'Claw Mastery': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Claw Mastery.')

    const level6 = pages[5]
    expect(level6.skillTotals).toEqual({ 'Claw Mastery': 1, 'Dragon Talon': 2, 'Tiger Strike': 1, 'Fists of Fire': 1, 'Burst of Speed': 1 })
    const denStep = level6.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Burst of Speed')
    expect(level6.skillPoints.quest).toBe(1)
    expect(level6.actions).toContain('Put the Den of Evil quest point into Burst of Speed.')
    expect(level6.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level6.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level18 = pages[17]
    expect(level18.skillTotals['Claws of Thunder']).toBe(1)
    expect(level18.actions).toContain('Put 1 skill point into Claws of Thunder.')

    const level23 = pages[22]
    expect(level23.skillTotals['Fists of Fire']).toBe(14)
    const radament = level23.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Fists of Fire')
    expect(level23.skillPoints.quest).toBe(1)
    expect(level23.skillPoints.questTotal).toBe(2)
    expect(level23.actions).toContain('Put the Radament quest point into Fists of Fire.')
    expect(level23.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level23.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level24 = pages[23]
    expect(level24.skillTotals['Blades of Ice']).toBe(1)
    const level25 = pages[24]
    expect(level25.skillTotals['Cobra Strike']).toBe(1)
    expect(level25.quests.some((quest) => quest.id === 'early-lam-esen')).toBe(true)
    expect(
      level25.actions.some((action) => /^Complete Lam Esen's Tome in Act 3:/.test(action)),
    ).toBe(true)

    const level29 = pages[28]
    expect(level29.skillTotals['Fists of Fire']).toBe(19)
    expect(level29.skillTotals['Dragon Tail']).toBe(1)
    expect(level29.skillPoints).toMatchObject({ quest: 2, questTotal: 4, totalAvailable: 32 })
    expect(level29.skillTotal).toBe(32)
    const izualSteps = level29.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => `${step.skill} ${step.count ?? 1}`)).toEqual([
      'Dragon Tail 1',
      'Fists of Fire 1',
    ])
    expect(level29.actions).toContain('Put the Izual quest point into Dragon Tail.')
    expect(level29.actions).toContain('Put the Izual quest point into Fists of Fire.')
    expect(level29.actions.some((action) => /Put both Izual/.test(action))).toBe(false)
    expect(level29.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level29.quests.some((quest) => quest.id === 'early-izual')).toBe(true)

    const level30 = pages[29]
    expect(level30.skillTotals['Phoenix Strike']).toBe(1)
    expect(level30.actions).toContain('Put 1 skill point into Phoenix Strike.')
    const level31 = pages[30]
    expect(level31.skillTotals['Fists of Fire']).toBe(20)
    const level40 = pages[39]
    expect(level40.skillTotals['Phoenix Strike']).toBe(10)
    expect(level40.skillTotal).toBe(43)
  })

  it('respecs at level 41 with exactly 44 legal points and prerequisites', () => {
    const level41 = pages[40]
    const expectedTotals: Record<string, number> = {
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
      'Tiger Strike': 1,
      'Dragon Talon': 1,
      'Dragon Claw': 1,
      'Fists of Fire': 1,
      'Cobra Strike': 1,
      'Blades of Ice': 1,
      'Weapon Block': 1,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      Fade: 1,
      'Burst of Speed': 4,
      'Claws of Thunder': 8,
      'Phoenix Strike': 20,
    }
    expect(groupSkillSteps(level41.skillSteps)).toEqual(expectedTotals)
    expect(level41.skillTotals).toEqual(expectedTotals)
    expect(level41.skillTotal).toBe(44)
    expect(level41.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 44,
      respec: true,
      respecTotal: 44,
    })
    expect(level41.skillPoints.totalAvailable).toBe(40 + 4)
    expect(level41.skillPoints.respecTotal).toBe((41 - 1) + level41.skillPoints.questTotal)

    expect(level41.respec).toBeDefined()
    expect(level41.respec?.level).toBe(41)
    expect(level41.respec?.totalPoints).toBe(44)
    expect(level41.respec?.note).toContain('44 points')
    expect(level41.respec?.note).toContain('40 level-up points')
    expect(level41.respec?.note).toContain('four Normal quest points')
    expect(level41.respec?.note).toContain(
      'Phoenix Strike 20, Claws of Thunder 8, Burst of Speed 4',
    )
    expect(level41.respec?.note).toMatch(/prerequisite one-pointers are derived/i)
    expect(level41.respec?.note).toMatch(/Waiting until Act 4 Nightmare/i)
    expect(level41.respec?.sources.length).toBeGreaterThan(0)

    const respecAction = level41.actions[0]
    expect(respecAction).toMatch(/^Use the free Akara respec to reallocate 44 skill points:/)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(respecAction, `level 41 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level41.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level41.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)

    const required: Record<string, { level: number; needs: string[] }> = {
      'Claw Mastery': { level: 1, needs: [] },
      'Psychic Hammer': { level: 1, needs: [] },
      'Tiger Strike': { level: 1, needs: [] },
      'Dragon Talon': { level: 1, needs: [] },
      'Dragon Claw': { level: 6, needs: ['Dragon Talon'] },
      'Fists of Fire': { level: 6, needs: [] },
      'Cobra Strike': { level: 12, needs: ['Tiger Strike'] },
      'Blades of Ice': { level: 24, needs: ['Claws of Thunder'] },
      'Weapon Block': { level: 12, needs: ['Claw Mastery'] },
      'Cloak of Shadows': { level: 12, needs: ['Psychic Hammer'] },
      'Mind Blast': { level: 24, needs: ['Cloak of Shadows'] },
      Fade: { level: 18, needs: ['Burst of Speed'] },
      'Burst of Speed': { level: 6, needs: ['Claw Mastery'] },
      'Claws of Thunder': { level: 18, needs: ['Fists of Fire'] },
      'Phoenix Strike': { level: 30, needs: ['Cobra Strike', 'Blades of Ice'] },
    }
    for (const [skill, entry] of Object.entries(required)) {
      expect(level41.skillTotals[skill], `level 41 ${skill} points`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${skill} required level fits at 41`).toBeLessThanOrEqual(41)
      for (const prerequisite of entry.needs) {
        expect(
          level41.skillTotals[prerequisite],
          `level 41 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('follows the post-respec maxing order to 78 points at level 75', () => {
    for (let level = 42; level <= 53; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Claws of Thunder',
      ])
      expect(page.skillTotals['Claws of Thunder'], `level ${level} CoT`).toBe(level - 33)
    }
    expect(pages[52].skillTotals['Claws of Thunder']).toBe(20)

    for (let level = 54; level <= 72; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Blades of Ice',
      ])
      expect(page.skillTotals['Blades of Ice'], `level ${level} BoI`).toBe(level - 52)
    }
    expect(pages[71].skillTotals['Blades of Ice']).toBe(20)

    for (let level = 73; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Claw Mastery',
      ])
      expect(page.skillTotals['Claw Mastery'], `level ${level} CM`).toBe(level - 71)
    }

    const level75 = pages[74]
    const expectedFinal: Record<string, number> = {
      'Phoenix Strike': 20,
      'Claws of Thunder': 20,
      'Blades of Ice': 20,
      'Burst of Speed': 4,
      'Claw Mastery': 4,
      'Weapon Block': 1,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      Fade: 1,
      'Psychic Hammer': 1,
      'Tiger Strike': 1,
      'Cobra Strike': 1,
      'Dragon Talon': 1,
      'Dragon Claw': 1,
      'Fists of Fire': 1,
    }
    expect(level75.skillTotals).toEqual(expectedFinal)
    expect(level75.skillTotal).toBe(78)
    expect(groupSkillSteps(build.skillPlan.postRespec)).toEqual(expectedFinal)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.skillPoints.totalAvailable).toBe(74 + 4)

    for (let level = 42; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillPoints.quest, `level ${level} has no page quest points`).toBe(0)
      expect(page.skillPoints.questTotal, `level ${level} quest total`).toBe(4)
      expect(page.skillTotal, `level ${level} post-respec total`).toBe(44 + (level - 41))
    }
  })

  it('never exceeds 20 points in any skill and deduplicates quest actions', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total equals skillTotals`).toBe(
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
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }
  })
})

describe('martial-arts-assassin-sc stats and rationale', () => {
  const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }

  it('uses Assassin base stats, 5 points per level and the level 25 Lam Esen bonus', () => {
    expect(CLASS_BASE_STATS.assassin).toEqual(assassinBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(assassinBase)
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
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }

    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 3,
      vitality: 7,
      energy: 0,
    })
    expect(level25.statTotals).toEqual({ strength: 8, dexterity: 3, vitality: 114, energy: 0 })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 28,
      dexterity: 23,
      vitality: 134,
      energy: 25,
    })
    expect(level25.actions).toContain('Put 7 points into Vitality and 3 into Dexterity.')
    expect(level25.statRuleNote).toContain('three points into Dexterity and two into Vitality')
    expect(level25.statRuleNote).toContain("Lam Esen's Tome in Act 3 Normal gives 5 stat points")
  })

  it('matches the level 41 respec and level 75 totals of 205 and 375 points', () => {
    const level40 = pages[39]
    expect(level40.statTotals).toEqual({
      strength: 24,
      dexterity: 21,
      vitality: 155,
      energy: 0,
    })
    expect(allocationTotal(level40.statTotals)).toBe(200)

    const level41 = pages[40]
    expect(level41.statTotals).toEqual({
      strength: 30,
      dexterity: 30,
      vitality: 145,
      energy: 0,
    })
    expect(allocationTotal(level41.statTotals)).toBe(205)
    expect(level41.statPoints).toMatchObject({ respec: true, respecTotal: 205 })
    expect(level41.characterStats).toEqual({
      strength: 50,
      dexterity: 50,
      vitality: 165,
      energy: 25,
    })
    expect(level41.actions).toContain(
      'Use the free respec to reallocate 205 stat points: 145 points into Vitality and 30 into Strength and 30 into Dexterity.',
    )
    expect(level41.statRuleNote).toContain('The level 41 respec gives 205 stat points')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 30,
      dexterity: 30,
      vitality: 315,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 50,
      dexterity: 50,
      vitality: 335,
      energy: 25,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')

    const plan = build.statPlan
    expect(plan.respecLevel).toBe(41)
    expect(plan.respecAllocation).toEqual({
      strength: 30,
      dexterity: 30,
      vitality: 145,
      energy: 0,
    })
    expect(plan.respecNote).toContain('205 stat points')
    expect(plan.respecNote).toContain('200 level-up points plus 5 from Normal Lam Esen')
    expect(plan.respecNote).toContain('30 into Strength and 30 into Dexterity for 50/50 total')
    expect(plan.respecNote).toContain('145 into Vitality for 165 total')
    expect(plan.respecNote).toContain('Energy stays at base 25')
    expect(plan.respecNote).toContain('Blade Talons (50/50)')
    expect(plan.respecNote).toContain('Greater Talons (79/79)')
    expect(plan.respecNote).toContain('Runic Talons (115/115)')
  })

  it('defines stat rules, rationale entries and requirement reminders', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 40; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 41; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    expect(plan.early.filter((rule) => rule.fromLevel === 25 && rule.toLevel === 25)).toHaveLength(
      2,
    )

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
        const source = sourceById.get(ref.sourceId)
        expect(source, `${item.stat} source ${ref.sourceId}`).toBeDefined()
        if (ref.at !== undefined) expect(source?.kind).toBe('video')
      }
    }
    for (const item of pages[0].statRationale) {
      for (const ref of item.sources) {
        expect(ref.label.trim(), `${item.stat} resolved source label`).not.toBe('')
        expect(ref.url, `${item.stat} resolved source url`).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url), `${item.stat} resolved source url parses`).not.toThrow()
      }
    }
    const rationale = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    const strengthWhy = rationale.get('Strength') ?? ''
    expect(strengthWhy).toMatch(/Strength only unlocks gear/)
    expect(strengthWhy).toMatch(/never scales Phoenix Strike/)
    expect(strengthWhy).toMatch(/50 total Strength for Blade Talons \(50\/50\)/)
    expect(strengthWhy).toMatch(/Greater Talons need 79/)
    expect(strengthWhy).toMatch(/Runic Talons 115/)
    expect(strengthWhy).toMatch(/Kite Shield 47/)
    expect(strengthWhy).toMatch(/Mage Plate 55/)
    expect(strengthWhy).toMatch(/Monarch 156/)

    const dexterityWhy = rationale.get('Dexterity') ?? ''
    expect(dexterityWhy).toMatch(/Weapon Block \(up to 59%\)/)
    expect(dexterityWhy).toMatch(/not Dexterity/)
    expect(dexterityWhy).toMatch(/50 total Dexterity for Blade Talons \(50\/50\)/)
    expect(dexterityWhy).toMatch(/Greater Talons need 79/)
    expect(dexterityWhy).toMatch(/Runic Talons 115/)

    const vitalityWhy = rationale.get('Vitality') ?? ''
    expect(vitalityWhy).toMatch(/3 life per point/)
    expect(vitalityWhy).toMatch(/every spare point/)
    expect(vitalityWhy).toMatch(/315 Vitality points for 335 total Vitality/)

    const energyWhy = rationale.get('Energy') ?? ''
    expect(energyWhy).toMatch(/Base 25 Energy is enough/)
    expect(energyWhy).toMatch(/no source allocates Energy/)
    expect(energyWhy).toMatch(/Mana after each kill works/)
    expect(energyWhy).toMatch(/3 to 5 mana per kill/)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy/,
    )
    expect(reminder).toMatch(/level 75 plan totals 375 points/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more on the Endgame page/)
    expect(reminder).toMatch(/Strength and Dexterity never raise Phoenix Strike/)
    expect(reminder).toMatch(/Dual-claw block comes from Weapon Block \(up to 59%\)/)
    for (const token of [
      'Katar 20/20',
      'Blade Talons 50/50',
      'Quhab 57/57 level 21',
      'Greater Claws 76/76 level 33',
      'Greater Talons 79/79 level 37',
      'Suwayyah 99/99 level 44',
      'Runic Talons 115/115 level 60',
      'Scissors Suwayyah 118/118 level 64',
      'Belt 25',
      'Demonhide Sash 20 Strength and level 24',
      'Spiderweb Sash 50 Strength and level 46',
      'Mithril Coil 106 Strength and level 56',
      'Quilted 12',
      'Mage Plate 55 Strength and level 25',
      'Archon Plate 103 Strength and level 63',
      'Cap 0',
      'War Hat 20 Strength and level 22',
      'Shako 50 Strength and level 43',
      'Diadem level 64',
      'Bone Shield 25',
      'Kite Shield 47',
      'Monarch 156 Strength and level 54',
      'Bramble Mitts 50 Strength and level 42',
      'Vampirebone Gloves 50 Strength and level 47',
      'Mesh Boots 65 Strength and level 25',
      'Battle Boots 95 Strength and level 25',
      'War Boots 125 Strength and level 25',
      'Myrmidon Greaves 208 Strength and level 65',
      'Energy gets no points',
    ]) {
      expect(reminder, `requirement reminder contains ${token}`).toContain(token)
    }
    expect(reminder).toMatch(/cost 26 or 29 more points in each stat/)
    expect(reminder).toMatch(/156 or 174 life moved out of Vitality/)
    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })
})

describe('martial-arts-assassin-sc quests, milestones and wording', () => {
  it('includes the required quest reminders with expected rewards and sources', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
      'late-charsi-imbue',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.name.trim(), `${id} name`).not.toBe('')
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
    expect(`${den?.action}`).toMatch(/Burst of Speed/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(23)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)
    expect(`${radament?.action}`).toMatch(/Fists of Fire/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(29)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/i)
    expect(`${izual?.action}`).toMatch(/Dragon Tail/i)
    expect(`${izual?.action}`).toMatch(/Fists of Fire/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+?5 stat points/i)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/Vitality/i)
    expect(`${lamEsen?.name}`).toMatch(/Lam Esen's Tome/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%? to all resistances/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(41)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Phoenix Strike 20, Claws of Thunder 8, Burst of Speed 4/)
    expect(`${akara?.action}`).toMatch(/prerequisites/i)

    const charsi = byId.get('late-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/boots, gloves, a helm or a belt/i)
  })

  it('keeps shops, farms and milestones populated with valid sources', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    for (const shop of build.milestones.shops) {
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.fromLevel, `${shop.id} fromLevel`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(build.milestones.notes.length).toBeGreaterThan(0)
    for (const note of build.milestones.notes) {
      expect(note.title.trim(), `note ${note.level} title`).not.toBe('')
      expect(note.text.trim(), `note ${note.level} text`).not.toBe('')
      expect(note.sources.length, `note ${note.level} sources`).toBeGreaterThan(0)
    }
    const noteText = build.milestones.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(noteText).toMatch(/The level 41 respec uses 44 points/)
    expect(noteText).toMatch(/Cannot Be Frozen is mandatory/)
    expect(noteText).toMatch(/Attack rating is the bottleneck/)
    expect(noteText).toMatch(/Mosaic is available offline or non-Ladder/)
    expect(noteText).toMatch(/Hell entry and Cows/)
  })

  it('keeps direct wording with no placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({
      build,
      pages,
      endgame: endgamePage,
    })
    for (const text of new Set(strings)) {
      expect(text, `check the item tooltip in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `tooltip placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /item tooltip/i,
      )
      expect(text, `quest-log wording in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
      )
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })

  it('exposes the shared endgame howToUse, gear guide and resolvable sources', () => {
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
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
