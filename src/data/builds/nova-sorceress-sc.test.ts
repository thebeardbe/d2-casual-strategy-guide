import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveBuildPhases,
  resolveGearGuide,
} from './index'
import type { CharacterBuild, StatAllocation } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireNovaSorceress(): CharacterBuild {
  const build = findBuildById('nova-sorceress-sc')
  if (!build) throw new Error('Missing nova-sorceress-sc build')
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireNovaSorceress()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('nova-sorceress-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('nova-sorceress-sc')
    expect(build.name).toBe('Nova Sorceress')
    expect(build.classId).toBe('sorceress')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Nova/)
    expect(build.summary).toMatch(/Energy Shield/)
    expect(build.summary).toMatch(/156 Strength/)
    expect(build.summary).toMatch(/105% FCR/)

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
    expect(ids).toEqual(
      expect.arrayContaining([
        'maxroll-nova-sorceress',
        'maxroll-sorceress-leveling',
        'mrllama-nova-normal',
        'mrllama-nova-nightmare',
        'mrllama-nova-hell',
        'd2data',
      ]),
    )

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z]*(?:[ -][A-Za-z]+)*$/)
      expect(tag, `underscore in tag ${tag}`).not.toContain('_')
    }
    expect(build.playstyleTags).toEqual(
      expect.arrayContaining([
        'Lightning caster',
        'Teleport mobility',
        'Static Field',
        'Energy Shield endgame',
      ]),
    )
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Energy Shield/)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of build.overview.strengths) {
      expect(line.trim(), 'overview strength').not.toBe('')
    }
    for (const line of build.overview.goodToKnow) {
      expect(line.trim(), 'overview goodToKnow').not.toBe('')
    }
    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/The level pages end at 75 with 78 skill points/)
    expect(goodToKnow).toMatch(
      /Nightmare and Hell quest points \(8\) and Nightmare and Hell Lam Esen points \(10\) belong on the Endgame page/,
    )
    expect(goodToKnow).toMatch(/respecs at 26 into Blizzard/)
    expect(goodToKnow).toMatch(
      /reaches 78 points with Telekinesis 7 at level 75, so no respec is needed; the level 75 respec is optional cleanup only/,
    )
    expect(goodToKnow).toMatch(/Strength only unlocks gear and Dexterity stays at base 25/)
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
    expect(findBuildById('NOVA-SORCERESS-SC')?.id).toBe('nova-sorceress-sc')
    expect(findBuildById('nova-sorceress-hc')).toBeUndefined()
  })
})

describe('nova-sorceress-sc phases and level pages', () => {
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
      for (const ref of phase.sources) {
        expect(sourceById.has(ref.sourceId), `${phase.id} source ${ref.sourceId}`).toBe(true)
      }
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
      expect(page.buildId).toBe('nova-sorceress-sc')
      expect(page.buildName).toBe('Nova Sorceress')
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
      '2-socket white helm (Gemmed Cap)',
      'Ring or Amulet of the Apprentice',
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

describe('nova-sorceress-sc skill accounting', () => {
  it('levels through Charged Bolt and Nova to level 75 with no required respec', () => {
    const plan = build.skillPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.preRespec.every((step) => step.level <= 75)).toBe(true)
    expect(plan.preRespec.some((step) => step.level > 75)).toBe(false)
    expect(
      plan.preRespec.some((step) => step.level === 75 && step.skill === 'Telekinesis'),
    ).toBe(true)
    expect(plan.preRespec.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(78)

    for (let level = 1; level <= 74; level += 1) {
      const page = pages[level - 1]
      expect(page.respec, `level ${level} has no respec`).toBeUndefined()
      if (level === 5) {
        expect(page.skillTotal, 'level 5 saves one point for level 6').toBe(4)
        expect(page.skillPoints.totalAvailable).toBe(5)
        expect(page.skillSteps).toEqual([])
      } else if (level >= 6) {
        expect(page.skillTotal, `level ${level} spent`).toBe(
          level - 1 + page.skillPoints.questTotal,
        )
        expect(page.skillTotal, `level ${level} available`).toBe(
          page.skillPoints.totalAvailable,
        )
      }
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Charged Bolt'])
    expect(level2.skillTotals).toEqual({ 'Charged Bolt': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Charged Bolt.')

    const level3 = pages[2]
    const denStep = level3.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Charged Bolt')
    expect(level3.actions).toContain('Put 1 skill point into Charged Bolt.')
    expect(level3.actions).toContain('Put the Den of Evil quest point into Charged Bolt.')
    expect(level3.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level3.skillPoints.quest).toBe(1)
    expect(level3.skillTotal).toBe(3)

    const level5 = pages[4]
    expect(level5.notes.some((note) => note.title === 'Banking the level 5 point')).toBe(true)

    const level6 = pages[5]
    expect(level6.skillTotals).toEqual({
      'Charged Bolt': 4,
      'Frost Nova': 1,
      'Static Field': 1,
    })
    expect(level6.skillTotal).toBe(6)
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Frost Nova', 'Static Field'])

    const level18 = pages[17]
    const radament = level18.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Teleport')
    expect(level18.actions).toContain('Put the Radament quest point into Teleport.')
    expect(level18.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level18.quests.some((quest) => quest.id === 'radament')).toBe(true)
    expect(level18.skillPoints.questTotal).toBe(2)
    expect(level18.skillTotal).toBe(19)

    const level25 = pages[24]
    const izualSteps = level25.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => step.skill)).toEqual(['Static Field', 'Warmth'])
    expect(level25.actions).toContain('Put the Izual quest point into Static Field.')
    expect(level25.actions).toContain('Put the Izual quest point into Warmth.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'izual')).toBe(true)
    expect(level25.quests.some((quest) => quest.id === 'lam-esen')).toBe(true)
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
    expect(level25.skillPoints.questTotal).toBe(4)
    expect(level25.skillTotal).toBe(28)

    const level26 = pages[25]
    expect(level26.respec).toBeUndefined()
    expect(level26.skillTotal).toBe(29)
    expect(level26.notes.some((note) => note.title === 'No respec needed at 26')).toBe(true)
    expect(
      level26.actions.some((action) =>
        /^Complete Akara respec \(optional\) in Act 1: Skip the level 26 respec/.test(action),
      ),
    ).toBe(true)

    expect(pages[30].skillTotals['Nova'], 'level 31 Nova maxed').toBe(20)
    expect(pages[30].skillSteps.map((step) => step.skill)).toEqual(['Nova'])
    expect(pages[31].skillSteps.map((step) => step.skill)).toEqual(['Lightning Mastery'])
    expect(pages[50].skillTotals['Lightning Mastery'], 'level 51 Lightning Mastery maxed').toBe(20)
    expect(pages[51].skillSteps.map((step) => step.skill)).toEqual(['Static Field'])
    expect(pages[65].skillTotals['Static Field'], 'level 66 Static Field maxed').toBe(20)
    expect(pages[73].skillTotals['Telekinesis'], 'level 74 Telekinesis').toBe(6)
    expect(pages[73].skillTotals['Energy Shield']).toBe(1)
    expect(pages[73].skillTotal).toBe(77)
  })

  it('meets Energy Shield prerequisites in order and caps every skill at 20', () => {
    const level67 = pages[66]
    expect(level67.skillSteps.map((step) => step.skill)).toEqual(['Lightning'])
    expect(level67.skillTotals['Lightning']).toBe(1)

    const level68 = pages[67]
    expect(level68.skillSteps.map((step) => step.skill)).toEqual(['Chain Lightning'])
    expect(level68.skillTotals['Chain Lightning']).toBe(1)
    expect(level68.skillTotals['Energy Shield']).toBeUndefined()
    expect(level68.skillTotals['Lightning']).toBeGreaterThanOrEqual(1)
    expect(level68.skillTotals['Charged Bolt']).toBeGreaterThanOrEqual(1)

    const level69 = pages[68]
    const energyShieldStep = level69.skillSteps.find((step) => step.skill === 'Energy Shield')
    expect(energyShieldStep?.level).toBe(69)
    expect(energyShieldStep?.derived).toBe(true)
    expect(energyShieldStep?.note).toMatch(/Teleport and Chain Lightning plus level 24/)
    expect(level69.skillTotals['Energy Shield']).toBe(1)
    expect(level69.skillTotals['Lightning']).toBeGreaterThanOrEqual(1)
    expect(level69.skillTotals['Chain Lightning']).toBeGreaterThanOrEqual(1)
    expect(level69.skillTotals['Telekinesis']).toBeGreaterThanOrEqual(1)
    expect(level69.skillTotals['Teleport']).toBeGreaterThanOrEqual(1)

    for (let level = 70; level <= 74; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Telekinesis',
      ])
      expect(page.skillTotals['Telekinesis'], `level ${level} Telekinesis`).toBe(level - 68)
    }

    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
      }
      expect(page.skillTotal, `level ${page.level} total equals skillTotals`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
    }
  })

  it('treats the level 75 respec as optional cleanup with 78 points and all prerequisites', () => {
    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      Nova: 20,
      'Lightning Mastery': 20,
      'Static Field': 20,
      Telekinesis: 7,
      'Energy Shield': 1,
      'Frozen Armor': 1,
      Warmth: 1,
      Teleport: 1,
      'Charged Bolt': 4,
      'Frost Nova': 1,
      Lightning: 1,
      'Chain Lightning': 1,
    }
    expect(level75.skillSteps).toHaveLength(12)
    expect(level75.skillSteps.every((step) => step.level === 75)).toBe(true)
    expect(level75.skillSteps.every((step) => step.derived === true)).toBe(true)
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
    expect(level75.skillPoints.totalAvailable).toBe(74 + 4)

    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toBe(build.skillPlan.respecNote)
    expect(groupSkillSteps(build.skillPlan.preRespec)).toEqual(expectedTotals)
    expect(level75.respec?.note).toMatch(
      /No respec is needed: the pre-respec route reaches all 78 points at level 75 with Telekinesis 7 \(74 level-up points plus the 4 Normal quest points\), matching the final tree/,
    )
    expect(level75.respec?.note).toMatch(/The level 75 respec is optional cleanup only/)
    expect(level75.respec?.note).toMatch(/it keeps the same 78-point list/)
    expect(level75.respec?.note).toMatch(/can drop three Charged Bolt points and the Frost Nova point/)
    expect(level75.respec?.note).toMatch(/All three Akara respecs stay free/)
    expect(level75.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level75.respec?.sources ?? []) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level75.actions[0], `respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level75.actions.some((action) => /^Complete Akara respec/.test(action))).toBe(false)

    for (const prerequisite of [
      'Lightning',
      'Chain Lightning',
      'Teleport',
      'Telekinesis',
      'Charged Bolt',
    ]) {
      expect(
        level75.skillTotals[prerequisite],
        `level 75 Energy Shield prerequisite ${prerequisite}`,
      ).toBeGreaterThanOrEqual(1)
    }
    expect(level75.skillTotals['Energy Shield']).toBe(1)

    const noteByTitle = new Map(level75.notes.map((note) => [note.title, note]))
    expect(noteByTitle.get('Endgame quest points')?.text).toMatch(
      /level pages end on 78 skill points at level 75/,
    )
    expect(noteByTitle.get('Endgame quest points')?.text).toMatch(
      /8 Nightmare and Hell quest skill points and the 10 Nightmare and Hell Lam Esen stat points/,
    )
  })
})

describe('nova-sorceress-sc stats', () => {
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

  it('matches the level 25 Lam Esen points, level 74 pre-respec and level 75 totals', () => {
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
    expect(level74.statTotals).toEqual({
      strength: 146,
      dexterity: 0,
      vitality: 224,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)
    expect(level74.characterStats).toEqual({
      strength: 156,
      dexterity: 25,
      vitality: 234,
      energy: 35,
    })
    expect(level74.actions).toContain('Put 4 points into Strength and 1 into Vitality.')
    expect(level74.respec).toBeUndefined()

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
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 229 points into Vitality and 146 into Strength.',
    )
    expect(level75.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 375,
    })
    expect(level75.statRuleNote).toBe(build.statPlan.respecNote)

    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 146,
      dexterity: 0,
      vitality: 229,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(/optional level 75 respec gives 375 stat points/)
    expect(plan.respecNote).toMatch(/370 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/146 into Strength for 156 total/)
    expect(plan.respecNote).toMatch(
      /0 into Dexterity, 0 into Energy and 229 into Vitality for 239 total before gear/,
    )
    expect(plan.respecNote).toMatch(/10 Nightmare and Hell Lam Esen points add 10 more Vitality later/)
    expect(plan.respecNote).toMatch(
      /156 Strength with 229 Energy and a Spirit Monarch, or 41 Strength and 41 Dexterity with 328 Energy for a self-wield Infinity Scythe/,
    )
    expect(plan.respecNote).toMatch(/Dexterity stays at base 25|0 into Dexterity|Softcore/)
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `stat respec source ${ref.sourceId}`).toBe(true)
    }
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
    expect(reminder).toMatch(/level 75 plan totals 375 points including the 5 Normal Lam Esen points/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more stat points \(5 per difficulty\) on the Endgame page/)
    expect(reminder).toMatch(/25 total at level 13 for a 3-row belt/)
    expect(reminder).toMatch(/47 total at level 21 for a Kite Shield and Crystal Sword/)
    expect(reminder).toMatch(/156 total at level 74 for a Spirit Monarch/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Large Shield 34 Strength, Kite Shield 47, Bone Shield 25/)
    expect(reminder).toMatch(/Monarch 156 and level 54, Aegis 219 and level 59, Ward 185 and level 63/)
    expect(reminder).toMatch(/Dusk Shroud 77 and level 49/)
    expect(reminder).toMatch(/Archon Plate 103 and level 63/)
    expect(reminder).toMatch(/Harlequin Crest 50 Str \/ level 62/)
    expect(reminder).toMatch(/Mara's Kaleidoscope level 67/)
    expect(reminder).toMatch(/Sandstorm Trek 91 Str \/ level 64/)
    expect(reminder).toMatch(/Griffon's Eye 0 Str \/ level 76/)
    expect(reminder).toMatch(/Ormus' Robes 77 Str \/ level 75/)
    expect(reminder).toMatch(/Arachnid Mesh 50 Str \/ level 80/)
    expect(reminder).toMatch(/Stormshield 156 Str \/ level 73/)
    expect(reminder).toMatch(/Coven 51/)
    expect(reminder).toMatch(
      /Stealth 17, Ancient's Pledge 21, Spirit 25, Lore 27, Insight 27, Temper 35, Ground 35, Bulwark 35, Cure 35, Smoke 37/,
    )
    expect(reminder).toMatch(/Heart of the Oak 55, Call to Arms 57, Chains of Honor 63, Infinity 63/)
    expect(reminder).toMatch(/Crescent Moon 47 from the Um rune/)
    expect(reminder).toMatch(/Energy gets no points on the level pages/)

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
    expect(why.Strength).toMatch(
      /Strength only unlocks gear and never raises Nova, Static Field or Lightning Mastery damage/i,
    )
    expect(why.Strength).toMatch(/25 for a 3-row belt/)
    expect(why.Strength).toMatch(/47 for a Kite Shield and Crystal Sword/)
    expect(why.Strength).toMatch(/41 for a self-wield Infinity Scythe/)
    expect(why.Strength).toMatch(/156 for a Spirit Monarch/)
    expect(why.Dexterity).toMatch(/Softcore spends 0 points and keeps base 25/i)
    expect(why.Dexterity).toMatch(
      /Long Sword at 39, a Flail at 35, a Scythe at 41, Wizardspike at 75 or Phase Blade at 136/,
    )
    expect(why.Vitality).toMatch(/Vitality gives 2 life per point/i)
    expect(why.Vitality).toMatch(/229 points plus base 10 reaches 239 Vitality at level 75/)
    expect(why.Vitality).toMatch(/Starter and Hydra Hybrid variants keep the same Vitality plan/)
    expect(why.Energy).toMatch(/Energy gives 2 mana per point/i)
    expect(why.Energy).toMatch(/base 35 plus Spirit, Lore, Warmth and Insight covers leveling/)
    expect(why.Energy).toMatch(/264 total with Spirit Monarch or 363 with a self-wield Scythe/)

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

describe('nova-sorceress-sc quests, notes and wording', () => {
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
      'akara-respec-normal',
      'nightmare-hell-skill-quests',
      'nightmare-hellforge',
      'nihlathak-personalization',
      'hell-cows-base',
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
    expect(new Set(quests.map((quest) => quest.id)).size, 'unique quest ids').toBe(quests.length)

    const den = byId.get('den-of-evil')
    expect(den?.reward).toBe('+1 skill point.')
    expect(den?.action).toMatch(/Den of Evil/i)
    expect(den?.action).toMatch(/page point goes to Charged Bolt/)
    expect(den?.action).toMatch(/Hell check Corpsefire is not lightning immune or lightning enchanted/)
    expect(den?.level).toBe(3)

    const radament = byId.get('radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/page point goes to Teleport at level 18/)
    expect(radament?.level).toBe(18)

    const izual = byId.get('izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.action).toMatch(/Static Field and Warmth/)
    expect(izual?.level).toBe(25)

    const lamEsen = byId.get('lam-esen')
    expect(lamEsen?.reward).toBe('+5 stat points, put into Vitality.')
    expect(lamEsen?.action).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(lamEsen?.action).toMatch(/return it to Alkor/)
    expect(lamEsen?.action).toMatch(/Normal points go to Vitality on the page/)
    expect(lamEsen?.action).toMatch(/Nightmare and Hell add 10 more on the Endgame page/)
    expect(lamEsen?.level).toBe(25)

    const larzuk = byId.get('larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/Crystal Sword, Broad Sword or Long Sword/i)
    expect(larzuk?.action).toMatch(/6 sockets/)
    expect(larzuk?.level).toBe(25)

    const ancients = byId.get('ancients-pledge-runes')
    expect(ancients?.reward).toMatch(/Ral, Ort and Tal runes/)
    expect(ancients?.action).toMatch(/Ancient's Pledge/)
    expect(ancients?.action).toMatch(/Kite Shield \(47 Strength\)/)
    expect(ancients?.level).toBe(21)

    const anya = byId.get('anya-res')
    expect(anya?.reward).toBe('+10% to all resistances.')
    expect(anya?.action).toMatch(/Frozen River/)
    expect(anya?.action).toMatch(/Malah/)
    expect(anya?.level).toBe(25)

    const charsi = byId.get('charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.level).toBe(40)

    const normalRespec = byId.get('akara-respec-normal')
    expect(normalRespec?.level).toBe(26)
    expect(`${normalRespec?.reward} ${normalRespec?.action}`).toMatch(/respec/i)
    expect(normalRespec?.action).toMatch(/Skip the level 26 respec on the page route/)
    expect(normalRespec?.action).toMatch(/all three free respecs/)
    expect(normalRespec?.action).toMatch(/endgame Energy Shield cleanup/)

    const nmHell = byId.get('nightmare-hell-skill-quests')
    expect(nmHell?.reward).toMatch(/8 skill points, 4 per difficulty/)
    expect(nmHell?.action).toMatch(/save the 8 points for the Endgame page/)
    expect(nmHell?.action).toMatch(/finish Telekinesis and Energy Shield/)

    const hellforge = byId.get('nightmare-hellforge')
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/Um/)
    expect(hellforge?.level).toBe(55)

    const nihlathak = byId.get('nihlathak-personalization')
    expect(`${nihlathak?.reward} ${nihlathak?.action}`).toMatch(/personalization/i)
    expect(nihlathak?.action).toMatch(/Skip it/)
    expect(nihlathak?.level).toBe(75)

    const cows = byId.get('hell-cows-base')
    expect(`${cows?.reward} ${cows?.action}`).toMatch(/Normal Cows/)
    expect(cows?.action).toMatch(/Hell Cows for a 4-socket Monarch/)
    expect(cows?.level).toBe(75)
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

describe('nova-sorceress-sc endgame plan', () => {
  it('completes the skill plan, stat targets, mercenary, breakpoints, farming and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Energy Shield/)
    expect(endgame.summary).toMatch(/105% FCR/)
    expect(endgame.summary).toMatch(/self-wield Infinity Scythe/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    expect(endgame.skillPlan.currentAt75).toBe(
      'At level 75: 20 Nova, 20 Lightning Mastery, 20 Static Field, 7 Telekinesis, 4 Charged Bolt, and 1 each in Energy Shield, Frozen Armor, Warmth, Teleport, Frost Nova, Lightning and Chain Lightning, for 78 points spent.',
    )
    expect(endgame.skillPlan.finalTarget).toBe(
      'With the 8 Nightmare and Hell quest points at level 75: 20 Nova, 20 Lightning Mastery, 20 Static Field, 15 Telekinesis, 4 Charged Bolt, and 1 each in Energy Shield, Frozen Armor, Warmth, Teleport, Frost Nova, Lightning and Chain Lightning, for 86 points spent.',
    )
    expect(endgame.skillPlan.remaining).toContain(
      'The 8 Nightmare and Hell quest points from Den of Evil, Radament and Izual (4 per difficulty) go into Telekinesis',
    )
    expect(endgame.skillPlan.remaining).toContain(
      "the 10 Nightmare and Hell Lam Esen's Tome stat points (5 per difficulty) go into Vitality",
    )
    expect(endgame.skillPlan.remaining).toMatch(/After 75, Telekinesis reaches 20 at 80/)
    expect(endgame.skillPlan.remaining).toMatch(/Energy Shield reaches 20 at 99/)
    expect(endgame.skillPlan.remaining).toMatch(/leftover points go into Warmth/)
    expect(endgame.skillPlan.differenceNote).toMatch(/No endgame respec is required/)
    expect(endgame.skillPlan.differenceNote).toMatch(
      /optional respec at 75 or later drops Frost Nova and three Charged Bolt points/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/106-point core at 95/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }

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
    expect(statTargets.get('Strength')?.target).toMatch(/41 for a self-wield Infinity Scythe/)
    expect(statTargets.get('Strength')?.target).toMatch(/47 for a Kite Shield and Crystal Sword/)
    expect(statTargets.get('Strength')?.note).toMatch(/spends 146 points for 156 total/)
    expect(statTargets.get('Strength')?.note).toMatch(/31 for 41 with a Scythe/)
    expect(statTargets.get('Dexterity')?.target).toMatch(/Base 25 with 0 points spent/)
    expect(statTargets.get('Dexterity')?.target).toMatch(/41 for a self-wield Infinity Scythe/)
    expect(statTargets.get('Dexterity')?.note).toMatch(/Softcore has no block target/)
    expect(statTargets.get('Vitality')?.target).toBe(
      '239 total with 229 points spent at level 75, including the 5 Normal Lam Esen points.',
    )
    expect(statTargets.get('Vitality')?.note).toMatch(
      /375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy/,
    )
    expect(statTargets.get('Energy')?.target).toBe(
      'Base 35 with 0 points spent on the level pages; 264 total with 229 points on the Standard Spirit Monarch setup, or 363 total with 328 points for a self-wield Infinity Scythe.',
    )
    expect(statTargets.get('Energy')?.note).toMatch(/Energy Shield turns the mana pool into your life pool/)
    expect(statTargets.get('Energy')?.note).toMatch(/MrLlama carries 15 Energy/)

    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary from Greiz/)
    expect(endgame.mercenary.choice).toMatch(/Holy Freeze as the safe default with Insight/)
    expect(endgame.mercenary.choice).toMatch(/Might is the optional damage pick/)
    expect(endgame.mercenary.note).toMatch(/shift and 1 to 4/)
    expect(endgame.mercenary.note).toMatch(/revive cost caps at 50,000 gold/)
    expect(endgame.mercenary.differenceNote).toMatch(/Maxroll Essentials says Holy Freeze with Insight/)
    expect(endgame.mercenary.differenceNote).toMatch(/Might is not used/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])

    expect(endgame.breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim(), 'breakpoint name').not.toBe('')
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const breakpointsByName = new Map(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpointsByName.get('Faster Cast Rate (FCR) early')?.target).toBe('37%.')
    expect(breakpointsByName.get('Faster Cast Rate (FCR) mid')?.target).toBe('63%.')
    expect(breakpointsByName.get('Faster Cast Rate (FCR) endgame')?.target).toBe('105%.')
    expect(breakpointsByName.get('Faster Cast Rate (top)')?.target).toBe('200%.')
    expect(breakpointsByName.get('Faster Cast Rate frames read by MrLlama')?.target).toBe(
      '25% is 11 frames, 37% is 10 and 63% is 9.',
    )
    expect(breakpointsByName.get('Faster Hit Recovery (FHR)')?.target).toBe('At least 20%.')
    expect(breakpointsByName.get('Faster Hit Recovery frames read by MrLlama')?.target).toBe(
      '25% moves 15 frames to 11.',
    )
    expect(breakpointsByName.get('Energy Shield absorption')?.target).toBe(
      '20% at level 1, 75% at hard 20 and 95% cap.',
    )
    expect(breakpointsByName.get('Energy Shield mana cost')?.target).toBe(
      '2.0 mana per HP at Telekinesis 0, 1.0 at 16 and 0.75 at 20.',
    )
    expect(breakpointsByName.get('Static Field radius')?.target).toBe(
      'Base 5, +1 per level in the data files.',
    )
    expect(breakpointsByName.get('Teleport mana cost')?.target).toBe(
      'Drops with skill level to 1.',
    )
    expect(breakpointsByName.get('Block')?.target).toBe('No Softcore target.')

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
      expect(farm.fromLevel).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel).toBeLessThanOrEqual(99)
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
      'Andariel',
      'The Secret Cow Level',
      'Arcane Sanctuary',
      'The Summoner',
      'Mephisto',
      'Travincal',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Cold Plains and Dark Wood',
      'Hell Terror Zones',
    ]) {
      expect(starterNames, `starter farm ${name}`).toContain(name)
    }
    const nonStarterNames = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'The Pit',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Drifter Cavern',
      'Worldstone Keep, Throne of Destruction and Baal',
    ]) {
      expect(nonStarterNames, `non-starter farm ${name}`).toContain(name)
    }
    const terrorZones = endgame.farmingSpots.find((farm) => farm.id === 'endgame-terror-zones')
    expect(terrorZones?.target).toMatch(/Crack of the Heavens/)
    expect(terrorZones?.why).toMatch(/Pike women/)

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Softcore priorities',
      'Hardcore differences',
      'Infinity placement conflict',
      'Energy Shield conflict',
      'Mercenary aura conflict',
      'Faster Cast Rate target conflict',
      'Static Field max order conflict',
      'Starter and Hydra Hybrid quirks',
      'Spirit Monarch versus self-wield Infinity',
      'Magic Find claim',
      'Skill prerequisite conflict',
      'Leveling guide conflict',
      'Data and RotW item notes',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const notesText = endgame.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(notesText).toMatch(/Softcore has no block target/)
    expect(notesText).toMatch(/Dexterity stays at base 25/)
    expect(notesText).toMatch(/Maxroll Standard and Magic Find self-wield Infinity Scythe/)
    expect(notesText).toMatch(/Skill prerequisite conflict/)
    expect(notesText).toMatch(/adds Lightning 1 and Chain Lightning 1/)
    expect(notesText).toMatch(/Leveling guide conflict/)
    expect(notesText).toMatch(/skips the 26 respec/)
  })
})

describe('nova-sorceress-sc gear guide config', () => {
  it('uses the base keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which swords, staves, shields and bases to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      '+x to All, Sorceress or Lightning Skills',
      '-x% to Enemy Lightning Resistance above +% Lightning Skill Damage',
      'Faster Cast Rate to 105% for the endgame',
      'Energy Shield and a big mana pool on the Energy Shield variants',
      'Telekinesis and Energy Shield levels together',
      'Poison resistance first on the Energy Shield variants, then resistances while leveling',
      'Faster Hit Recovery at least 20%',
      'Mana, Warmth and mana per kill',
      'Strength and Dexterity only unlock gear or block',
      'A lightning sunder plus -enemy lightning resistance for Hell',
      'Magic Find as a variant, not a core stat',
      'Open sockets early for runewords',
      'Mercenary survivability feeds the build',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name}: ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/105%/)
    expect(priorityText).toMatch(/Crack of the Heavens/)
    expect(priorityText).toMatch(/Infinity/)
    expect(priorityText).toMatch(/Lower Resist wand/)
    expect(priorityText).toMatch(/Telekinesis/)
    expect(priorityText).toMatch(/Poison resistance/)
    expect(priorityText).toMatch(/Crescent Moon/)
    expect(priorityText).toMatch(/156 for a Spirit Monarch/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/4-socket swords: Crystal Sword \(43 Strength, 0 Dexterity, preferred/)
    expect(keepText).toMatch(/Broad Sword \(48 Strength, 0 Dexterity, caps at 4\)/)
    expect(keepText).toMatch(/Long Sword \(55 Strength and 39 Dexterity, caps at 4\)/)
    expect(keepText).toMatch(/4-socket Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/Large Shield \(34 Strength\), Kite Shield \(47\)/)
    expect(keepText).toMatch(/Thresher \(152\/118, level 53\)/)
    expect(keepText).toMatch(/4-socket Flail \(41 Strength, 35 Dexterity/)
    expect(keepText).toMatch(/3-socket helms for Temper, Ground, Cure, Bulwark and Coven/)
    expect(keepText).toMatch(/Coven \(level 51\)/)
    expect(keepText).toMatch(/Gheed's Wager \(level 71\)/)
    expect(keepText).toMatch(/Crack of the Heavens \(level 75\)/)
    expect(keepText).toMatch(/Andariel's Visage \(level 83\)/)
    expect(keepText).toMatch(/Scythe \(41 Strength, 41 Dexterity, level 0\) for self-wield Infinity/)
    expect(keepText).toMatch(/Gheed's Fortune \(level 62\)/)
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )
    for (const priority of resolved.gearGuide.priorities) {
      expect(priority.sources.length, `${priority.name} resolved sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source ${ref.sourceId}`).toBe(
          true,
        )
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
    const pageSourceKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageSourceKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
