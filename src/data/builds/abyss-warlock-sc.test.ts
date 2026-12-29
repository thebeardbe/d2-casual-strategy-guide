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

function requireAbyssWarlock(): CharacterBuild {
  const build = findBuildById('abyss-warlock-sc')
  if (!build) throw new Error('Missing abyss-warlock-sc build')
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
  const levelPoints = (level - 1) * 5
  return level >= 25 ? levelPoints + 5 : levelPoints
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

function assertRawRefs(
  refs: Array<{ sourceId: string; at?: number }>,
  sourceById: Map<string, CharacterBuild['sources'][number]>,
  context: string,
): void {
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped source kind`).toBe('video')
    }
  }
}

function assertValidRef(
  ref: ResolvedRefLike,
  sourceById: Map<string, CharacterBuild['sources'][number]>,
  context: string,
): void {
  const source = sourceById.get(ref.sourceId)
  expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
  if (!source) return
  expect(ref.label, `${context} label`).toBe(source.label)
  expect(ref.url, `${context} url`).toMatch(/^https?:\/\//)
  expect(() => new URL(ref.url), `${context} url parses`).not.toThrow()
  if (ref.at !== undefined) {
    expect(source.kind, `${context} timestamped source kind`).toBe('video')
    expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} timestamp url ${ref.url}`).toBe(true)
  }
}

const build = requireAbyssWarlock()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('abyss-warlock-sc metadata and overview', () => {
  it('has the expected build identity, only the d2r-rotw version and sourced references', () => {
    expect(build.id).toBe('abyss-warlock-sc')
    expect(build.name).toBe('Abyss Warlock')
    expect(build.classId).toBe('warlock')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/Miasma Bolt/)
    expect(build.summary).toMatch(/Miasma Chains/)
    expect(build.summary).toMatch(/Sigil: Death/)

    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain('abyss-warlock-sc')
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the Warlock build`,
      ).not.toContain('abyss-warlock-sc')
    }

    expect(build.sources.length).toBeGreaterThan(0)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
      if (source.kind === 'video') {
        expect(source.url, `${source.id} video url`).toContain('youtube.com')
      }
    }
    for (const requiredId of [
      'maxroll-abyss-warlock-leveling',
      'maxroll-abyss-warlock-endgame',
      'maxroll-abyss-warlock-planner',
      'icy-veins-magic-warlock',
      'icy-veins-magic-warlock-skills',
      'icy-veins-magic-warlock-gear',
      'icy-veins-warlock-leveling',
      'icy-veins-reign-of-the-warlock',
      'mrllama-abyss-warlock-sc',
      'mrllama-warlock-hc-normal',
      'mrllama-warlock-hc-nightmare',
      'mrllama-warlock-hc-hell',
      'd2data',
    ]) {
      expect(ids, `source ${requiredId}`).toContain(requiredId)
    }
    const urls = build.sources.map((source) => source.url).join(' ')
    expect(urls).toContain('maxroll.gg')
    expect(urls).toContain('icy-veins.com')
    expect(urls).toContain('youtube.com')

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    expect(build.playstyleTags).toContain('Softcore friendly')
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
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview bullet').not.toBe('')
      expect(line, `em-dash in overview ${line}`).not.toContain('\u2014')
    }
    assertRawRefs(build.overview.sources, sourceById, 'overview')
    const overviewText = `${build.overview.why} ${build.overview.strengths.join(' ')} ${build.overview.goodToKnow.join(' ')}`
    expect(overviewText).toMatch(/Miasma Chains/)
    expect(overviewText).toMatch(/Abyss/)
    expect(overviewText).toMatch(/level 40/)
    expect(overviewText).toMatch(/43 points at 40/)
    expect(overviewText).toMatch(/Nightmare and Hell quest points/)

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

describe('abyss-warlock-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and clean guidance', () => {
    expect(phases).toHaveLength(10)
    expect(
      phases.map((phase) => [phase.fromLevel, phase.toLevel]),
      'phase ranges',
    ).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 29],
      [30, 34],
      [35, 40],
      [41, 48],
      [49, 62],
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
      for (const ref of phase.sources) {
        assertValidRef(ref, sourceById, `phase ${phase.id}`)
      }
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `at the desk in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) (?:warlock|abyss warlock)/i,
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
          /\b(?:used to|previously|formerly|old guide|in the past|was changed|has changed|outdated|legacy)\b/i,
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
      expect(page.buildId).toBe('abyss-warlock-sc')
      expect(page.buildName).toBe('Abyss Warlock')
      expect(page.classId).toBe('warlock')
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
        expect(action, `level ${page.level} quest-log placeholder`).not.toMatch(/quest log/i)
      }

      expect(page.sources.length, `level ${page.level} sources`).toBeGreaterThan(0)
      const refs = collectRefs(page)
      for (const ref of refs) assertValidRef(ref, sourceById, `level ${page.level}`)
      const pageUrls = page.sources.map((ref) => ref.url)
      expect(pageUrls.some((url) => url.includes('maxroll.gg')), `level ${page.level} Maxroll`).toBe(
        true,
      )
      expect(
        pageUrls.some((url) => url.includes('icy-veins.com')),
        `level ${page.level} Icy Veins`,
      ).toBe(true)
      expect(
        pageUrls.some((url) => url.includes('youtube.com')),
        `level ${page.level} MrLlamaSC`,
      ).toBe(true)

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
    }

    const level1 = pages[0]
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '+Miasma Bolt dagger',
      'Stealth',
    ])
    expect(level1.phase.title).toBe('Miasma Bolt in Act 1 Normal')
    expect(level1.actions).toContain(
      'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )
    expect(level1.skillTotal).toBe(0)

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('abyss-warlock-sc skill accounting', () => {
  it('follows the pre-respec Miasma plan and the derived Abyss point that keeps Chains capped', () => {
    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Miasma Bolt'])
    expect(level2.skillTotals).toEqual({ 'Miasma Bolt': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Miasma Bolt.')

    const level5 = pages[4]
    const den = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(den).toMatchObject({ skill: 'Miasma Bolt', level: 5 })
    expect(level5.skillTotals['Miasma Bolt']).toBe(5)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Miasma Bolt.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual(['Miasma Chains'])
    expect(level12.skillTotals).toEqual({ 'Miasma Bolt': 11, 'Miasma Chains': 1 })
    expect(level12.actions).toContain('Put 1 skill point into Miasma Chains.')

    const level14 = pages[13]
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Sigil Lethargy')
    expect(level14.skillTotals['Sigil Lethargy']).toBe(1)
    expect(level14.actions).toContain('Put the Radament quest point into Sigil Lethargy.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    expect(pages[15].skillSteps.map((step) => step.skill)).toEqual(['Levitate'])
    expect(pages[16].skillSteps.map((step) => step.skill)).toEqual(['Echoing Strike'])
    expect(pages[17].skillSteps.map((step) => step.skill)).toEqual(['Blade Warp'])
    expect(pages[23].skillSteps.map((step) => step.skill)).toEqual(['Enhanced Entropy'])

    const level25 = pages[24]
    const izual = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Miasma Chains')
    expect(izual?.count).toBe(2)
    expect(level25.skillTotals['Miasma Chains']).toBe(12)
    expect(level25.actions).toContain('Put 1 skill point into Miasma Chains.')
    expect(level25.actions).toContain('Put both Izual quest points into Miasma Chains.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level25.skillPoints.questTotal).toBe(4)
    expect(level25.skillTotal).toBe(28)

    expect(pages[29].skillSteps.map((step) => step.skill)).toEqual(['Abyss'])
    expect(pages[29].actions).toContain('Put 1 skill point into Abyss.')

    const level34 = pages[33]
    const capFix = level34.skillSteps.find((step) => step.skill === 'Abyss')
    expect(capFix?.derived).toBe(true)
    expect(capFix?.note).toMatch(/cap|20 point cap/i)
    expect(level34.skillTotals['Miasma Chains']).toBe(19)
    expect(level34.skillTotals['Abyss']).toBe(2)

    const preRespecTotals = groupSkillSteps(build.skillPlan.preRespec)
    expect(preRespecTotals).toEqual({
      'Miasma Bolt': 11,
      'Miasma Chains': 19,
      'Sigil Lethargy': 1,
      Levitate: 1,
      'Echoing Strike': 1,
      'Blade Warp': 1,
      'Enhanced Entropy': 1,
      Abyss: 8,
    })
    const preRespecTotal = build.skillPlan.preRespec.reduce(
      (sum, step) => sum + (step.count ?? 1),
      0,
    )
    expect(preRespecTotal).toBe(43)
    expect(preRespecTotal).toBe(39 + 4)
    expect(preRespecTotals['Miasma Chains']).toBeLessThanOrEqual(20)
    for (const [skill, count] of Object.entries(preRespecTotals)) {
      expect(count, `pre-respec ${skill}`).toBeLessThanOrEqual(20)
    }
    expect(pages[38].skillTotal).toBe(42)
  })

  it('handles the level 40 respec with 43 points, all prerequisites and Miasma Chains at 20', () => {
    expect(build.skillPlan.respecLevel).toBe(40)
    const level40 = pages[39]
    const expectedTotals: Record<string, number> = {
      'Summon Goatman': 1,
      'Demonic Mastery': 1,
      'Summon Tainted': 1,
      'Summon Defiler': 1,
      'Blood Oath': 1,
      Consume: 1,
      Levitate: 1,
      'Echoing Strike': 1,
      'Blade Warp': 1,
      'Sigil Lethargy': 1,
      'Sigil Rancor': 1,
      'Sigil Death': 1,
      'Miasma Bolt': 1,
      'Miasma Chains': 20,
      'Enhanced Entropy': 1,
      Abyss: 9,
    }
    expect(groupSkillSteps(build.skillPlan.postRespec.filter((step) => step.level === 40))).toEqual(
      expectedTotals,
    )
    expect(level40.skillTotals).toEqual(expectedTotals)
    expect(level40.skillTotal).toBe(43)
    expect(allocationTotal(level40.statTotals)).toBe(200)
    expect(level40.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 43,
      respec: true,
      respecTotal: 43,
    })
    expect(level40.skillPoints.respecTotal).toBe(level40.level - 1 + level40.skillPoints.questTotal)
    expect(level40.respec).toBeDefined()
    expect(level40.respec?.level).toBe(40)
    expect(level40.respec?.totalPoints).toBe(43)
    expect(level40.respec?.note).toContain('43 points')
    expect(level40.respec?.note).toContain('39 level-up points')
    expect(level40.respec?.note).toContain('four Normal quest points')
    expect(level40.respec?.note).toContain('caps Miasma Chains at 20')
    expect(level40.respec?.note).toContain('Abyss to 9')
    expect(level40.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level40.respec?.sources ?? []) {
      assertValidRef(ref, sourceById, 'level 40 respec')
    }

    expect(level40.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 43 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level40.actions[0], `level 40 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level40.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level40.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
    expect(level40.skillTotals['Miasma Chains']).toBe(20)
    expect(level40.skillTotals['Abyss']).toBe(9)
    expect(level40.skillTotals['Miasma Bolt']).toBe(1)
  })

  it('follows the post-respec progression to 78 skill points at level 75 without exceeding 20', () => {
    for (let level = 41; level <= 48; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Abyss'])
      expect(page.skillTotals['Abyss'], `level ${level} Abyss`).toBe(level - 31)
    }
    for (let level = 49; level <= 62; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Miasma Bolt'])
      expect(page.skillTotals['Miasma Bolt'], `level ${level} Miasma Bolt`).toBe(level - 47)
    }
    for (let level = 63; level <= 69; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Sigil Death'])
      expect(page.skillTotals['Sigil Death'], `level ${level} Sigil Death`).toBe(level - 61)
    }
    for (let level = 70; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Enhanced Entropy',
      ])
      expect(page.skillTotals['Enhanced Entropy'], `level ${level} Enhanced Entropy`).toBe(
        level - 68,
      )
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'Summon Goatman': 1,
      'Demonic Mastery': 1,
      'Summon Tainted': 1,
      'Summon Defiler': 1,
      'Blood Oath': 1,
      Consume: 1,
      Levitate: 1,
      'Echoing Strike': 1,
      'Blade Warp': 1,
      'Sigil Lethargy': 1,
      'Sigil Rancor': 1,
      'Sigil Death': 8,
      'Miasma Bolt': 15,
      'Miasma Chains': 20,
      'Enhanced Entropy': 7,
      Abyss: 17,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.skillPoints.totalAvailable).toBe(74 + 4)
    expect(level75.skillTotal).toBe(74 + 4)

    for (const page of pages) {
      const expectedAvailable = page.level - 1 + page.skillPoints.questTotal
      expect(page.skillPoints.totalAvailable, `level ${page.level} available`).toBe(
        expectedAvailable,
      )
      expect(page.skillTotal, `level ${page.level} spent`).toBe(expectedAvailable)
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
    }

    const preCumulative: Record<string, number> = {}
    for (const step of [...build.skillPlan.preRespec].sort((a, b) => a.level - b.level)) {
      preCumulative[step.skill] = (preCumulative[step.skill] ?? 0) + (step.count ?? 1)
      expect(preCumulative[step.skill], `pre-respec ${step.skill} at ${step.level}`).toBeLessThanOrEqual(20)
    }
    const postCumulative = groupSkillSteps(build.skillPlan.postRespec)
    for (const [skill, count] of Object.entries(postCumulative)) {
      expect(count, `post-respec ${skill}`).toBeLessThanOrEqual(20)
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

    const level25 = pages[24]
    expect(level25.quests.map((quest) => quest.id)).toEqual([
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
    ])
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.actions.some((action) => /^Complete Lam Esen's Tome\b/.test(action))).toBe(true)
    expect(level25.actions.some((action) => /^Complete Larzuk socket reward\b/.test(action))).toBe(
      true,
    )
  })
})

describe('abyss-warlock-sc stats', () => {
  const warlockBase = { strength: 15, dexterity: 20, vitality: 25, energy: 20 }

  it('uses Warlock base stats and gives 5 stat points per level with 10 at level 25', () => {
    expect(CLASS_BASE_STATS.warlock).toEqual(warlockBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(warlockBase)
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
        expect(page.statPoints.total, 'level 25 includes Normal Lam Esen +5').toBe(10)
      } else {
        expect(page.statPoints.total, `level ${page.level} allocation`).toBe(5)
      }
    }
  })

  it('matches the level 40 respec and the 375 allocated / 48-35-352-20 level 75 totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(40)
    expect(plan.respecAllocation).toEqual({
      strength: 33,
      dexterity: 15,
      vitality: 152,
      energy: 0,
    })
    expect(plan.respecNote).toMatch(/200 stat points/)
    expect(plan.respecNote).toMatch(/195 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/33 into Strength for 48 total/)
    expect(plan.respecNote).toMatch(/15 into Dexterity for 35 total/)
    expect(plan.respecNote).toMatch(/152 into Vitality for 177 total/)
    expect(plan.respecNote).toMatch(
      /The 5 Nightmare Lam Esen stat points are not part of these 200 reallocated points; save them for the Endgame page and put them into Vitality\./,
    )

    const level40 = pages[39]
    expect(level40.statTotals).toEqual({
      strength: 33,
      dexterity: 15,
      vitality: 152,
      energy: 0,
    })
    expect(allocationTotal(level40.statTotals)).toBe(200)
    expect(level40.statPoints).toMatchObject({
      respec: true,
      respecTotal: 200,
    })
    expect(level40.statPoints.total).toBe(5)
    expect(level40.characterStats).toEqual({
      strength: 48,
      dexterity: 35,
      vitality: 177,
      energy: 20,
    })
    expect(level40.statRuleNote).toBe(plan.respecNote)
    expect(level40.actions).toContain(
      'Use the free respec to reallocate 200 stat points: 152 points into Vitality and 33 into Strength and 15 into Dexterity.',
    )

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 33,
      dexterity: 15,
      vitality: 327,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 48,
      dexterity: 35,
      vitality: 352,
      energy: 20,
    })
  })

  it('defines stat rules, four rationale entries in order and sourced requirement reminders', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      assertRawRefs(rule.sources, sourceById, `stat rule ${rule.id}`)
    }
    expect(plan.early.some((rule) => rule.derived === true)).toBe(true)
    for (let level = 2; level <= 39; level += 1) {
      const matches = plan.early.filter(
        (rule) => level >= rule.fromLevel && level <= rule.toLevel,
      )
      expect(matches.length, `early rules cover level ${level}`).toBeGreaterThan(0)
      const total = matches.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)
      expect(total, `early allocation at level ${level}`).toBe(level === 25 ? 10 : 5)
    }
    for (let level = 40; level <= 75; level += 1) {
      const rule = plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
      expect(rule, `late rule covers level ${level}`).toBeDefined()
      expect(allocationTotal(rule?.allocation ?? { strength: 0, dexterity: 0, vitality: 0, energy: 0 })).toBe(5)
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
      expect(item.derived, `${item.stat} not derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      assertRawRefs(item.sources, sourceById, `rationale ${item.stat}`)
    }
    const rationaleByStat = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    expect(rationaleByStat.get('Strength')).toMatch(/gear only|only unlocks gear/i)
    expect(rationaleByStat.get('Strength')).toMatch(/33 points into Strength for 48 total/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/35 total Dexterity/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/45 is needed for a Kriss/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/75 for a Wizardspike/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/no block target/i)
    expect(rationaleByStat.get('Vitality')).toMatch(/3 life per point/)
    expect(rationaleByStat.get('Vitality')).toMatch(/327 points at level 75 for 352 total Vitality/)
    expect(rationaleByStat.get('Vitality')).toMatch(/10 Nightmare and Hell Lam Esen points/)
    expect(rationaleByStat.get('Energy')).toMatch(/Base 20 Energy/)
    expect(rationaleByStat.get('Energy')).toMatch(/not mana hungry/i)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Warlock base stats: 15 Strength, 20 Dexterity, 25 Vitality and 20 Energy\./,
    )
    expect(reminder).toMatch(
      /At level 75 the plan spends 375 points: 33 Strength, 15 Dexterity, 327 Vitality and 0 Energy, for character stats of 48 Strength, 35 Dexterity, 352 Vitality and 20 Energy before gear\./,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/Nightmare and Hell Lam Esen's Tome add 10 more points/)
    expect(reminder).toMatch(/level 40 respec uses 200 points: 33 Strength, 15 Dexterity and 152 Vitality/)
    expect(reminder).toMatch(/Dagger has no Strength or Dexterity requirement and level 0/)
    expect(reminder).toMatch(/Kriss needs 45 Dexterity/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Spirit requires level 25; Call to Arms requires level 57; Heart of the Oak requires level 55/)
    expect(reminder).toMatch(/Kite Shield 47/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(/Occult Tome 82 Strength and level 49/)
    expect(reminder).toMatch(/Blasphemous Grimoire 106 Strength and level 65/)
    expect(reminder).toMatch(/Wraithstep 163 Strength and level 67/)
    expect(reminder).toMatch(/Gheed's Wager 151 Strength and level 71/)
    expect(reminder).toMatch(/Ars Dul'Mephistos 82 Strength and level 78/)
    expect(reminder).toMatch(/Crown of Ages 174 Strength and level 82/)
    expect(reminder).toMatch(/Partizan 113 Strength and 67 Dexterity at level 23/)
    expect(reminder).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)
    expect(reminder).toMatch(/Demonhead 102 Strength at level 55 and Sacred Armor 232 Strength at level 66/)

    for (const page of pages) {
      expect(page.statRationale.map((item) => item.stat), `level ${page.level} rationale`).toEqual([
        'Strength',
        'Dexterity',
        'Vitality',
        'Energy',
      ])
      expect(page.statRequirementReminder, `level ${page.level} reminder`).toEqual(
        plan.requirementReminder,
      )
    }
  })
})

describe('abyss-warlock-sc clean content', () => {
  it('keeps direct wording with no em-dashes, placeholders or internal meta wording', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `tooltip placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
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
      expect(text, `desk command in ${JSON.stringify(text)}`).not.toMatch(/at the desk/i)
    }
  })

  it('includes the endgame howToUse and resolves source references cleanly', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgamePage)) {
      assertValidRef(ref, sourceById, 'endgame page')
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
