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

function requireSummonerWarlock(): CharacterBuild {
  const build = findBuildById('summoner-warlock-sc')
  if (!build) throw new Error('Missing summoner-warlock-sc build')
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

const build = requireSummonerWarlock()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('summoner-warlock-sc metadata and overview', () => {
  it('has the expected identity, only the d2r-rotw version and sourced references', () => {
    expect(build.id).toBe('summoner-warlock-sc')
    expect(build.name).toBe('Summoner Warlock')
    expect(build.classId).toBe('warlock')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/Goatman/)
    expect(build.summary).toMatch(/Bind Demon/)
    expect(build.summary).toMatch(/Obsession/)

    expect(findBuildById('summoner-warlock-sc')?.id).toBe('summoner-warlock-sc')
    expect(findBuildById('SUMMONER-WARLOCK-SC')?.id).toBe('summoner-warlock-sc')
    expect(findBuildById('Summoner-Warlock-Sc')?.id).toBe('summoner-warlock-sc')

    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain('summoner-warlock-sc')
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the Warlock build`,
      ).not.toContain('summoner-warlock-sc')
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
      'maxroll-summoner-warlock',
      'maxroll-summoner-warlock-planner',
      'maxroll-summoner-warlock-hc-planner',
      'maxroll-abyss-warlock-leveling',
      'icy-veins-magic-warlock',
      'icy-veins-reign-of-the-warlock',
      'mrllama-demon-warlock-normal',
      'mrllama-demon-warlock-nightmare',
      'mrllama-demon-warlock-hell',
      'd2runewizard-authority',
      'd2r-org-vigilance',
      'd2data',
    ]) {
      expect(ids, `source ${requiredId}`).toContain(requiredId)
    }
    const urls = build.sources.map((source) => source.url).join(' ')
    expect(urls).toContain('maxroll.gg')
    expect(urls).toContain('icy-veins.com')
    expect(urls).toContain('youtube.com')
    expect(urls).toContain('d2runewizard.com')
    expect(urls).toContain('d2r.org')
    expect(urls).toContain('github.com')

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    expect(build.playstyleTags).toContain('Summoner')
    expect(build.playstyleTags).toContain('Physical damage')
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
    expect(overviewText).toMatch(/Goatman/)
    expect(overviewText).toMatch(/Bind Demon/)
    expect(overviewText).toMatch(/Sigil Lethargy/)
    expect(overviewText).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(overviewText).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
    expect(overviewText).toMatch(/Dexterity stays at base 20/)
    expect(overviewText).toMatch(/no Summoner leveling guide/i)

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

describe('summoner-warlock-sc phases and level pages', () => {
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
      [35, 45],
      [46, 55],
      [56, 67],
      [68, 75],
    ])
    expect(phases.map((phase) => phase.title)).toEqual([
      'Summon Goatman in Act 1',
      'Cleave and the Countess',
      'Act 2 Normal and Stealth',
      'Acts 3 and 4 Normal',
      'End of Normal and Terror Zones',
      'Nightmare Act 1 and the first bound demon',
      'Nightmare Acts 3 to 5 and the third demon',
      'Nightmare end and Hell Act 1',
      'Hell Acts 1 to 3 and the full Bind Demon',
      'Hell Acts 3 to 5, Ancients and Baal',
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
      const phaseUrls = phase.sources.map((ref) => ref.url)
      expect(
        phaseUrls.some((url) => url.includes('maxroll.gg')),
        `${phase.id} Maxroll source`,
      ).toBe(true)
      expect(
        phaseUrls.some((url) => url.includes('youtube.com')),
        `${phase.id} MrLlamaSC source`,
      ).toBe(true)
      expect(
        phase.sources.some((ref) => ref.sourceId === 'd2data'),
        `${phase.id} d2data source`,
      ).toBe(true)
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `at the desk in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `quest log in ${context}`).not.toMatch(/quest log/i)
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
      expect(page.buildId).toBe('summoner-warlock-sc')
      expect(page.buildName).toBe('Summoner Warlock')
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
      expect(
        pageUrls.some((url) => url.includes('github.com')),
        `level ${page.level} d2data`,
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
      '+skill dagger',
      '2-socket white body armor',
    ])
    expect(level1.phase.title).toBe('Summon Goatman in Act 1')
    expect(level1.actions).toContain(
      'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )
    expect(level1.skillTotal).toBe(0)

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('summoner-warlock-sc skill accounting', () => {
  const level75Totals: Record<string, number> = {
    'Summon Goatman': 20,
    'Demonic Mastery': 20,
    'Bind Demon': 20,
    Engorge: 9,
    'Death Mark': 1,
    'Blood Boil': 1,
    'Summon Tainted': 1,
    'Summon Defiler': 1,
    'Blood Oath': 1,
    'Sigil Lethargy': 1,
    Levitate: 1,
    'Echoing Strike': 1,
    'Blade Warp': 1,
  }

  it('assigns damage and buff skills to the offensive tree and utility and prerequisites to defensive', () => {
    const offensive = new Set([
      'Summon Goatman',
      'Demonic Mastery',
      'Bind Demon',
      'Death Mark',
      'Engorge',
    ])
    const defensive = new Set([
      'Sigil Lethargy',
      'Blood Boil',
      'Summon Tainted',
      'Blood Oath',
      'Summon Defiler',
      'Levitate',
      'Echoing Strike',
      'Blade Warp',
    ])
    expect(new Set([...offensive, ...defensive])).toEqual(new Set(Object.keys(level75Totals)))

    const allSteps = [...build.skillPlan.preRespec, ...build.skillPlan.postRespec]
    for (const step of allSteps) {
      const expectedTree = offensive.has(step.skill) ? 'offensive' : 'defensive'
      expect(defensive.has(step.skill) || offensive.has(step.skill), `${step.skill} classified`).toBe(
        true,
      )
      expect(step.tree, `level ${step.level} ${step.skill} tree`).toBe(expectedTree)
    }
    for (const skill of Object.keys(level75Totals)) {
      expect(
        allSteps.some((step) => step.skill === skill && step.tree === (offensive.has(skill) ? 'offensive' : 'defensive')),
        `${skill} has steps in its expected tree`,
      ).toBe(true)
    }
  })

  it('follows the delivered Demon leveling plan before the level 75 respec', () => {
    const preRespecTotals = groupSkillSteps(build.skillPlan.preRespec)
    expect(preRespecTotals).toEqual({
      'Summon Goatman': 20,
      'Demonic Mastery': 20,
      'Bind Demon': 20,
      Engorge: 8,
      'Death Mark': 1,
      'Blood Boil': 1,
      'Summon Tainted': 1,
      'Summon Defiler': 1,
      'Blood Oath': 1,
      'Sigil Lethargy': 1,
      Levitate: 1,
      'Echoing Strike': 1,
      'Blade Warp': 1,
    })
    const preRespecTotal = build.skillPlan.preRespec.reduce(
      (sum, step) => sum + (step.count ?? 1),
      0,
    )
    expect(preRespecTotal).toBe(77)
    expect(preRespecTotal).toBe(73 + 4)
    for (const [skill, count] of Object.entries(preRespecTotals)) {
      expect(count, `pre-respec ${skill}`).toBeLessThanOrEqual(20)
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Summon Goatman'])
    expect(level2.skillTotals).toEqual({ 'Summon Goatman': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Summon Goatman.')

    const level5 = pages[4]
    const den = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(den).toMatchObject({ skill: 'Summon Goatman', level: 5 })
    expect(level5.skillTotals['Summon Goatman']).toBe(5)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Summon Goatman.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level17 = pages[16]
    const radament = level17.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Sigil Lethargy')
    expect(level17.skillTotals['Sigil Lethargy']).toBe(1)
    expect(level17.skillTotals['Summon Goatman']).toBe(17)
    expect(level17.actions).toContain('Put the Radament quest point into Sigil Lethargy.')
    expect(level17.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level17.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    expect(pages[18].skillSteps.map((step) => step.skill)).toEqual(['Death Mark'])
    expect(pages[19].skillSteps.map((step) => step.skill)).toEqual(['Blood Boil'])
    expect(pages[20].skillSteps.map((step) => step.skill)).toEqual(['Summon Tainted'])
    expect(pages[23].skillSteps.map((step) => step.skill)).toEqual(['Engorge'])
    expect(pages[24].skillSteps.map((step) => step.skill)).toEqual(['Blood Oath'])
    expect(pages[26].skillSteps.map((step) => step.skill)).toEqual(['Summon Defiler'])

    const level28 = pages[27]
    const izual = level28.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Summon Goatman')
    expect(izual?.count).toBe(2)
    expect(level28.skillTotals['Summon Goatman']).toBe(20)
    expect(level28.actions).toContain('Put both Izual quest points into Summon Goatman.')
    expect(level28.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level28.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level28.skillPoints.questTotal).toBe(4)

    expect(pages[29].skillSteps.map((step) => step.skill)).toEqual(['Bind Demon'])
    expect(pages[29].skillTotals['Bind Demon']).toBe(1)
    expect(pages[44].skillSteps.map((step) => step.skill)).toEqual(['Demonic Mastery'])
    expect(pages[44].skillTotals['Demonic Mastery']).toBe(20)
    expect(pages[63].skillSteps.map((step) => step.skill)).toEqual(['Bind Demon'])
    expect(pages[63].skillTotals['Bind Demon']).toBe(20)
    expect(pages[64].skillSteps.map((step) => step.skill)).toEqual(['Levitate'])
    expect(pages[65].skillSteps.map((step) => step.skill)).toEqual(['Echoing Strike'])
    expect(pages[66].skillSteps.map((step) => step.skill)).toEqual(['Blade Warp'])

    const level74 = pages[73]
    expect(level74.skillSteps.map((step) => step.skill)).toEqual(['Engorge'])
    expect(level74.skillTotals['Engorge']).toBe(8)
    expect(level74.skillTotal).toBe(77)
    expect(level74.skillPoints.totalAvailable).toBe(77)
  })

  it('buys the Bind Demon prerequisite chains in order before unlocking the skill at 30', () => {
    const level24 = pages[23]
    expect(level24.skillTotals).toMatchObject({
      Engorge: 1,
      'Blood Boil': 1,
      'Death Mark': 1,
      'Summon Goatman': 18,
    })
    expect(level24.skillTotals['Bind Demon']).toBeUndefined()

    const level27 = pages[26]
    expect(level27.skillTotals).toMatchObject({
      'Summon Defiler': 1,
      'Summon Tainted': 1,
      'Summon Goatman': 18,
    })
    expect(level27.skillTotals['Bind Demon']).toBeUndefined()

    const level30 = pages[29]
    expect(level30.skillTotals['Bind Demon']).toBe(1)
    expect(level30.skillTotals['Engorge']).toBeGreaterThanOrEqual(1)
    expect(level30.skillTotals['Blood Boil']).toBeGreaterThanOrEqual(1)
    expect(level30.skillTotals['Death Mark']).toBeGreaterThanOrEqual(1)
    expect(level30.skillTotals['Summon Defiler']).toBeGreaterThanOrEqual(1)
    expect(level30.skillTotals['Summon Tainted']).toBeGreaterThanOrEqual(1)
    expect(level30.skillTotals['Summon Goatman']).toBe(20)
    expect(level30.skillTotals['Demonic Mastery']).toBeGreaterThanOrEqual(5)
    expect(level30.skillTotals['Blood Oath']).toBe(1)

    expect(pages[64].skillTotals.Levitate).toBe(1)
    expect(pages[65].skillTotals['Echoing Strike']).toBe(1)
    expect(pages[66].skillTotals['Blade Warp']).toBe(1)
  })

  it('handles the level 75 respec with 78 points and every skill under the 20 cap', () => {
    expect(build.skillPlan.respecLevel).toBe(75)
    const level75 = pages[74]
    expect(groupSkillSteps(build.skillPlan.postRespec)).toEqual(level75Totals)
    expect(level75.skillTotals).toEqual(level75Totals)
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
    expect(level75.skillTotal).toBe(74 + 4)
    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toContain('78-point tree')
    expect(level75.respec?.note).toContain('74 level-up points')
    expect(level75.respec?.note).toContain('4 Normal quest points')
    expect(level75.respec?.note).toContain('Bind Demon needs both Engorge and Summon Defiler')
    expect(level75.respec?.note).toContain('1 Engorge and 7 Death Mark')
    expect(level75.respec?.note).toContain('86-point Starter tree')
    expect(level75.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level75.respec?.sources ?? []) {
      assertValidRef(ref, sourceById, 'level 75 respec')
    }

    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(level75Totals)) {
      expect(level75.actions[0], `level 75 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level75.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level75.quests.some((quest) => quest.id === 'late-akara-respec')).toBe(true)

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

describe('summoner-warlock-sc stats', () => {
  const warlockBase = { strength: 15, dexterity: 20, vitality: 25, energy: 20 }

  it('uses Warlock base stats and gives 5 stat points per level plus 10 at level 25', () => {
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
        expect(page.statPoints.allocation).toEqual({
          strength: 10,
          dexterity: 0,
          vitality: 0,
          energy: 0,
        })
      } else {
        expect(page.statPoints.total, `level ${page.level} allocation`).toBe(5)
      }
    }
    expect(pages[24].statTotals).toEqual({
      strength: 20,
      dexterity: 0,
      vitality: 105,
      energy: 0,
    })
    expect(pages[27].statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 108,
      energy: 0,
    })
    expect(pages[27].characterStats).toEqual({
      strength: 47,
      dexterity: 20,
      vitality: 133,
      energy: 20,
    })
  })

  it('matches the level 75 respec with 375 points and 47-20-368-20 character totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 343,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(/375 stat points/)
    expect(plan.respecNote).toMatch(/370 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Normal Lam Esen's Tome at level 25/)
    expect(plan.respecNote).toMatch(/32 into Strength for 47 total/)
    expect(plan.respecNote).toMatch(/343 into Vitality for 368 total Vitality/)
    expect(plan.respecNote).toMatch(/3 life per point/)
    expect(plan.respecNote).toMatch(/Broad Sword needs 48 Strength/)
    expect(plan.respecNote).toMatch(/10 Nightmare and Hell Lam Esen stat points \(5 per difficulty\)/)
    expect(plan.respecNote).toMatch(/go into Vitality for 378 total/)

    const level74 = pages[73]
    expect(level74.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 338,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 343,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 47,
      dexterity: 20,
      vitality: 368,
      energy: 20,
    })
    expect(level75.statPoints).toMatchObject({
      respec: true,
      respecTotal: 375,
    })
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 343 points into Vitality and 32 into Strength.',
    )
    expect(level75.statRuleNote).toBe(plan.respecNote)
  })

  it('defines stat rules that cover levels 2 to 75 and resolve Lam Esen at 25', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      assertRawRefs(rule.sources, sourceById, `stat rule ${rule.id}`)
    }
    expect(plan.early.some((rule) => rule.derived === true)).toBe(true)
    for (let level = 2; level <= 74; level += 1) {
      const matches = plan.early.filter(
        (rule) => level >= rule.fromLevel && level <= rule.toLevel,
      )
      expect(matches.length, `early rules cover level ${level}`).toBeGreaterThan(0)
      const total = matches.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)
      expect(total, `early allocation at level ${level}`).toBe(level === 25 ? 10 : 5)
    }
    for (let level = 75; level <= 75; level += 1) {
      const rule = plan.late.find((entry) => level >= entry.fromLevel && level <= entry.toLevel)
      expect(rule, `late rule covers level ${level}`).toBeDefined()
      expect(
        allocationTotal(
          rule?.allocation ?? { strength: 0, dexterity: 0, vitality: 0, energy: 0 },
        ),
      ).toBe(5)
    }
    const lamEsenRule = plan.early.find((rule) => rule.id === 'early-lam-esen-strength')
    expect(lamEsenRule?.fromLevel).toBe(25)
    expect(lamEsenRule?.toLevel).toBe(25)
    expect(lamEsenRule?.description).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(lamEsenRule?.description).toMatch(/Put them into Strength/)
    expect(lamEsenRule?.description).toMatch(/47 total Strength/)
  })

  it('defines four rationale entries in order with sourced facts and requirement reminders', () => {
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
      expect(item.why, `${item.stat} em-dash`).not.toContain('\u2014')
      expect(item.derived, `${item.stat} not derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      assertRawRefs(item.sources, sourceById, `rationale ${item.stat}`)
    }
    const rationaleByStat = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    expect(rationaleByStat.get('Strength')).toMatch(
      /Strength only unlocks gear and never raises demon damage/,
    )
    expect(rationaleByStat.get('Strength')).toMatch(/32 points into Strength for 47 total/)
    expect(rationaleByStat.get('Strength')).toMatch(/Crystal Sword \(43\)/)
    expect(rationaleByStat.get('Strength')).toMatch(/Kite Shield \(47\)/)
    expect(rationaleByStat.get('Strength')).toMatch(/Broad Sword needs 48/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/Base 20 covers every Softcore item/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/39 Dexterity is only needed for a Long Sword/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/45 for a Kriss/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/75 for a Wizardspike/)
    expect(rationaleByStat.get('Vitality')).toMatch(/3 life per point/)
    expect(rationaleByStat.get('Vitality')).toMatch(
      /343 allocated points at level 75 for 368 total Vitality/,
    )
    expect(rationaleByStat.get('Vitality')).toMatch(/10 Nightmare and Hell Lam Esen points/)
    expect(rationaleByStat.get('Vitality')).toMatch(/378/)
    expect(rationaleByStat.get('Energy')).toMatch(/Base 20 Energy is enough/)
    expect(rationaleByStat.get('Energy')).toMatch(/mercenary Insight/)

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
      /At level 75 the plan spends 375 points: 32 Strength, 0 Dexterity, 343 Vitality and 0 Energy, for character stats of 47 Strength, 20 Dexterity, 368 Vitality and 20 Energy before gear\./,
    )
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/Put them into Strength at level 25/)
    expect(reminder).toMatch(/Nightmare and Hell Lam Esen's Tome add 10 more points/)
    expect(reminder).toMatch(/Levels 10-11 reach 25 Strength for a 12-slot belt/)
    expect(reminder).toMatch(/Crystal Sword \(43\) and Kite Shield \(47\)/)
    expect(reminder).toMatch(/a Broad Sword needs 48 Strength, one more point from Vitality/)
    expect(reminder).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Monarch for a Spirit swap needs 156 Strength and level 54/)
    expect(reminder).toMatch(/Occult Tome 82 \/ level 49/)
    expect(reminder).toMatch(/Blasphemous Compendium 95 \/ level 60/)
    expect(reminder).toMatch(/All Books cap at 2 sockets/)
    expect(reminder).toMatch(/Mage Plate 55 Strength and level 25/)
    expect(reminder).toMatch(/Archon Plate 103 Strength and level 63/)
    expect(reminder).toMatch(/Troll Belt 151 Strength and level 62 \(Gheed's Wager\)/)
    expect(reminder).toMatch(/Mirrored Boots 163 Strength and level 60 \(Wraithstep\)/)
    expect(reminder).toMatch(/Ars Tor'Baalos 95 Strength \/ level 73/)
    expect(reminder).toMatch(/Ars Dul'Mephistos 82 Strength \/ level 78/)
    expect(reminder).toMatch(/Partizan 113 Strength and 67 Dexterity at level 23/)
    expect(reminder).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)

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

describe('summoner-warlock-sc clean content', () => {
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
