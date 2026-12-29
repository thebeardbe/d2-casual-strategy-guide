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

function requireBloodBoil(): CharacterBuild {
  const build = findBuildById('blood-boil-warlock-sc')
  if (!build) throw new Error('Missing blood-boil-warlock-sc build')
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

const build = requireBloodBoil()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('blood-boil-warlock-sc metadata and overview', () => {
  it('has the expected identity, only the d2r-rotw version and sourced references', () => {
    expect(build.id).toBe('blood-boil-warlock-sc')
    expect(build.name).toBe('Blood Boil Warlock')
    expect(build.classId).toBe('warlock')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r-rotw'])
    expect(build.lastLevel).toBe(75)

    expect(findBuildById('blood-boil-warlock-sc')?.id).toBe('blood-boil-warlock-sc')
    expect(findBuildById('BLOOD-BOIL-WARLOCK-SC')?.id).toBe('blood-boil-warlock-sc')

    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/Blood Boil/)
    expect(build.summary).toMatch(/Demon-tree summoner from level 2 with no respec/)
    expect(build.summary).toMatch(/Summon Goatman/)
    expect(build.summary).toMatch(/Summon Tainted/)
    expect(build.summary).toMatch(/Engorge/)
    expect(build.summary).toMatch(/Enigma, Obsession or Mang Song's Lesson/)
    expect(build.summary).toMatch(/an Ars Book and a fire sunder/)

    expect(buildsForVersion('d2r-rotw').map((entry) => entry.id)).toContain(
      'blood-boil-warlock-sc',
    )
    for (const version of ['lod', 'd2r', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the Warlock build`,
      ).not.toContain('blood-boil-warlock-sc')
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
      'maxroll-blood-boil-warlock',
      'maxroll-blood-boil-warlock-planner',
      'icy-veins-blood-boil-warlock',
      'icy-veins-blood-boil-warlock-skills',
      'icy-veins-blood-boil-warlock-gear',
      'icy-veins-warlock-leveling',
      'icy-veins-bindable-demons',
      'icy-veins-warlock-overview',
      'mrllama-blood-boil-warlock-normal',
      'mrllama-blood-boil-warlock-nightmare',
      'mrllama-blood-boil-warlock-hell',
      'd2data',
    ]) {
      expect(ids, `source ${requiredId}`).toContain(requiredId)
    }
    const urls = build.sources.map((source) => source.url).join(' ')
    expect(urls).toContain('maxroll.gg')
    expect(urls).toContain('icy-veins.com')
    expect(urls).toContain('youtube.com')

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const expectedTag of [
      'Caster',
      'Summoner hybrid',
      'Fire damage',
      'Physical damage',
      'Area damage',
      'Ranged',
      'Demon army',
      'Gear friendly',
      'Softcore friendly',
    ]) {
      expect(build.playstyleTags, `tag ${expectedTag}`).toContain(expectedTag)
    }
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
    expect(overviewText).toMatch(/Blood Boil hits an area around every demon/)
    expect(overviewText).toMatch(/Blood Boil is cast-speed limited with no cast delay and scales with FCR; aim for 75% first and 125% later\./)
    expect(overviewText).toMatch(/Blood Boil and Summon Tainted are both Fire skills/)
    expect(overviewText).toMatch(/The leveling route takes the Demon tree from level 2 with no respec, and the 8 Nightmare and Hell quest points all go into Engorge\./)
    expect(overviewText).toMatch(
      /The plan follows MrLlamaSC's no-respec Demon playthrough for levels 1-75 and uses Maxroll Standard as the level 99 target; Maxroll has no Blood Boil leveling guide\./,
    )
    expect(overviewText).toMatch(
      /Normal quest skill points land on the level pages\. The 8 Nightmare and Hell quest skill points and the 10 Nightmare and Hell Lam Esen stat points are saved for the Endgame page\./,
    )

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line, `em-dash in howToUse ${line}`).not.toContain('\u2014')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('blood-boil-warlock-sc phases and level pages', () => {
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
      [30, 39],
      [40, 50],
      [51, 60],
      [61, 68],
      [69, 75],
    ])
    expect(phases.map((phase) => phase.id)).toEqual([
      'miasma-bolt-act1',
      'two-goatmen-and-countess',
      'tainted-and-stealth',
      'blood-boil-and-leaf',
      'engorge-loop-and-normal-end',
      'normal-end-and-nightmare-countess',
      'nightmare-acts2-to5',
      'nightmare-end-and-hell-act1',
      'hell-acts1-to3',
      'hell-acts4-to5',
    ])
    expect(phases[0].title).toBe('Miasma Bolt in Act 1 Normal')
    expect(phases[2].title).toBe('Summon Tainted and Stealth')
    expect(phases[4].title).toBe('Engorge and the Blood Boil loop')
    expect(phases[9].title).toBe('Hell Acts 4 and 5, Ancients and Baal')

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
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:\d+|one|two|three|four|five|ten)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `point allocation into stat in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\bpoints?\s+into\b/i,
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
      expect(page.buildId).toBe('blood-boil-warlock-sc')
      expect(page.buildName).toBe('Blood Boil Warlock')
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
      '+Warlock skill dagger',
      'Stealth',
    ])
    expect(level1.phase.title).toBe('Miasma Bolt in Act 1 Normal')
    expect(level1.actions).toContain(
      'Create the Warlock on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    )
    expect(level1.skillTotal).toBe(0)
    expect(level1.skillPoints.totalAvailable).toBe(0)

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.phase.title).toBe('Hell Acts 4 and 5, Ancients and Baal')
  })
})

describe('blood-boil-warlock-sc skill accounting and demon tree', () => {
  const preRespecTotals: Record<string, number> = {
    'Summon Goatman': 1,
    'Demonic Mastery': 20,
    'Blood Oath': 1,
    'Death Mark': 1,
    'Summon Tainted': 20,
    'Blood Boil': 20,
    Engorge: 12,
    Levitate: 1,
    'Echoing Strike': 1,
    'Blade Warp': 1,
  }
  const level75Totals: Record<string, number> = {
    'Blood Boil': 20,
    'Demonic Mastery': 20,
    'Summon Tainted': 20,
    Engorge: 12,
    'Summon Goatman': 1,
    'Blood Oath': 1,
    'Death Mark': 1,
    Levitate: 1,
    'Echoing Strike': 1,
    'Blade Warp': 1,
  }

  it('follows the no-respec Demon tree from level 2 through level 75 and its four Normal quest points', () => {
    expect(groupSkillSteps(build.skillPlan.preRespec)).toEqual(preRespecTotals)
    const preRespecTotal = build.skillPlan.preRespec.reduce(
      (sum, step) => sum + (step.count ?? 1),
      0,
    )
    expect(preRespecTotal).toBe(78)
    expect(preRespecTotal).toBe(74 + 4)
    expect(build.skillPlan.preRespec.every((step) => step.level >= 2 && step.level <= 75)).toBe(
      true,
    )
    const preRespecLevel75 = build.skillPlan.preRespec.filter((step) => step.level === 75)
    expect(preRespecLevel75.map((step) => step.skill)).toEqual(['Blood Boil'])
    expect(preRespecLevel75[0].note).toMatch(
      /finishes Blood Boil at twenty and completes the 78-point no-respec tree/,
    )
    expect(build.skillPlan.postRespec.every((step) => step.level === 75)).toBe(true)
    for (const step of [...build.skillPlan.preRespec, ...build.skillPlan.postRespec]) {
      expect(step.tree, `${step.skill} at level ${step.level} stays in the Demon tree`).toBe(
        'defensive',
      )
      expect(step.skill, 'level tree has no Bind Demon').not.toBe('Bind Demon')
      expect(step.skill, 'level tree has no Summon Defiler').not.toBe('Summon Defiler')
    }

    expect(pages[1].skillSteps.map((step) => step.skill)).toEqual(['Summon Goatman'])
    expect(pages[1].actions).toContain('Put 1 skill point into Summon Goatman.')

    const level7 = pages[6]
    expect(level7.skillSteps.map((step) => step.skill)).toEqual([
      'Demonic Mastery',
      'Demonic Mastery',
    ])
    expect(level7.skillTotals['Demonic Mastery']).toBe(6)
    expect(level7.skillSteps[0].note).toMatch(/five hard points, which unlocks the second Goatman/)
    expect(level7.actions).toContain('Put 1 skill point into Demonic Mastery.')
    expect(level7.actions).toContain('Put the Den of Evil quest point into Demonic Mastery.')
    expect(level7.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level7.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    expect(pages[7].skillSteps.map((step) => step.skill)).toEqual(['Blood Oath'])
    expect(pages[7].skillSteps[0].note).toMatch(/fire synergy for Blood Boil/)
    expect(pages[8].skillSteps.map((step) => step.skill)).toEqual(['Death Mark'])
    expect(pages[8].skillSteps[0].note).toMatch(/unlocks Blood Boil/)

    expect(pages[9].skillSteps.map((step) => step.skill)).toEqual(['Demonic Mastery'])
    expect(pages[11].skillSteps.map((step) => step.skill)).toEqual(['Demonic Mastery'])

    const level13 = pages[12]
    expect(level13.skillSteps.map((step) => step.skill)).toEqual(['Summon Tainted'])
    expect(level13.skillSteps[0].note).toMatch(/unlocks at level 12/)
    expect(level13.actions).toContain('Put 1 skill point into Summon Tainted.')

    const level18 = pages[17]
    const radament = level18.skillSteps.find((step) => step.quest === 'radament')
    expect(radament).toMatchObject({ skill: 'Summon Tainted', level: 18 })
    expect(level18.skillTotals['Summon Tainted']).toBe(7)
    expect(level18.actions).toContain('Put the Radament quest point into Summon Tainted.')
    expect(level18.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level18.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    expect(pages[18].skillSteps.map((step) => step.skill)).toEqual(['Blood Boil'])
    expect(pages[18].skillSteps[0].note).toMatch(/unlocks at level 18/)

    const level25 = pages[24]
    expect(level25.skillSteps.map((step) => step.skill)).toEqual(['Engorge'])
    expect(level25.skillSteps[0].note).toMatch(/unlocks at level 24/)
    expect(level25.skillTotal).toBe(26)
    expect(level25.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 26,
    })

    const level31 = pages[30]
    expect(level31.skillSteps.map((step) => step.skill)).toEqual([
      'Summon Tainted',
      'Blood Boil',
    ])
    const izual = level31.skillSteps.find((step) => step.quest === 'izual')
    expect(izual).toMatchObject({ skill: 'Blood Boil', level: 31, count: 2 })
    expect(level31.skillTotals['Blood Boil']).toBe(8)
    expect(level31.skillTotals['Summon Tainted']).toBe(11)
    expect(level31.actions).toContain('Put 1 skill point into Summon Tainted.')
    expect(level31.actions).toContain('Put both Izual quest points into Blood Boil.')
    expect(level31.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level31.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level31.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 2,
      newTotal: 3,
      questTotal: 4,
      totalAvailable: 34,
    })
    expect(level31.skillTotal).toBe(34)

    expect(level31.skillSteps[0].sources.length).toBeGreaterThan(0)
    for (const ref of level31.skillSteps[0].sources) {
      assertValidRef(ref, sourceById, 'level 31 Summon Tainted')
    }

    expect(pages[38].skillTotal).toBe(42)
    expect(pages[38].skillTotals).toEqual({
      'Summon Goatman': 1,
      'Demonic Mastery': 11,
      'Blood Oath': 1,
      'Death Mark': 1,
      'Summon Tainted': 19,
      'Blood Boil': 8,
      Engorge: 1,
    })
    expect(pages[38].skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 42,
    })
  })

  it('keeps the no-respec level 75 tree at 78 points with every skill under the 20 cap', () => {
    expect(build.skillPlan.respecLevel).toBe(75)
    expect(build.skillPlan.respecNote).toMatch(/^No respec is needed on this route:/)
    expect(build.skillPlan.respecNote).toMatch(
      /the level 75 Blood Boil point finishes Blood Boil at twenty, so the level pages reach the same 78-point Demon build you get by spending points as you go, with 74 level-up points plus the four Normal quest points from Den of Evil, Radament and Izual/,
    )
    expect(build.skillPlan.respecNote).toMatch(
      /Keep Akara's free respec charges unused as a safety net/,
    )
    expect(build.skillPlan.respecNote).toMatch(
      /The 8 Nightmare and Hell quest skill points are saved for the Endgame page and all 8 go into Engorge \(12 to 20\), which matches the playthrough's finished 86-point tree/,
    )
    expect(build.skillPlan.respecNote).toMatch(
      /its prose asks for one point in Bind Demon, which is impossible because Bind Demon needs Engorge and Summon Defiler plus their prerequisite chain/,
    )
    expect(build.skillPlan.respecNote).toMatch(
      /Maxroll Standard and Icy Veins endgame trees are level 99 targets and are covered on the Endgame page/,
    )
    expect(build.skillPlan.respecSources.length).toBeGreaterThan(0)
    assertRawRefs(build.skillPlan.respecSources, sourceById, 'respec')

    const level50 = pages[49]
    expect(level50.skillTotals['Blood Boil']).toBe(19)
    expect(level50.skillSteps.map((step) => step.skill)).toEqual(['Blood Boil'])

    const level51 = pages[50]
    expect(level51.skillSteps.map((step) => step.skill)).toEqual(['Demonic Mastery'])
    expect(level51.skillTotals['Demonic Mastery']).toBe(12)
    const level59 = pages[58]
    expect(level59.skillTotals['Demonic Mastery']).toBe(20)

    const level60 = pages[59]
    expect(level60.skillSteps.map((step) => step.skill)).toEqual(['Summon Tainted'])
    expect(level60.skillTotals['Summon Tainted']).toBe(20)
    expect(level60.skillSteps[0].note).toMatch(/last Summon Tainted point finishes the skill at twenty/)

    const level61 = pages[60]
    expect(level61.skillSteps.map((step) => step.skill)).toEqual(['Levitate'])
    expect(level61.skillSteps[0].note).toMatch(/prerequisite for Echoing Strike and Blade Warp/)
    const level62 = pages[61]
    expect(level62.skillSteps.map((step) => step.skill)).toEqual(['Echoing Strike'])
    expect(level62.skillSteps[0].note).toMatch(/prerequisite for Blade Warp/)
    const level63 = pages[62]
    expect(level63.skillSteps.map((step) => step.skill)).toEqual(['Blade Warp'])
    expect(level63.skillSteps[0].note).toMatch(/until Enigma replaces it/)

    const level64 = pages[63]
    expect(level64.skillSteps.map((step) => step.skill)).toEqual(['Engorge'])
    expect(level64.skillTotals['Engorge']).toBe(2)
    const level74 = pages[73]
    expect(level74.skillSteps.map((step) => step.skill)).toEqual(['Engorge'])
    expect(level74.skillTotals['Engorge']).toBe(12)
    expect(level74.skillTotal).toBe(77)
    expect(level74.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 77,
    })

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
    expect(level75.respec?.note).toBe(build.skillPlan.respecNote)
    expect(level75.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level75.respec?.sources ?? []) {
      assertValidRef(ref, sourceById, 'level 75 respec')
    }
    expect(level75.actions[0]).toMatch(
      /^Use the free Akara respec to reallocate 78 skill points:/,
    )
    for (const [skill, count] of Object.entries(level75Totals)) {
      expect(level75.actions[0], `level 75 tree lists ${skill} ${count}`).toContain(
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

    const postTotals = groupSkillSteps(build.skillPlan.postRespec)
    for (const [skill, count] of Object.entries(postTotals)) {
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
        const respecQuestFiltered = Boolean(page.respec) && quest.id === 'late-akara-respec'
        expect(hasCompleteAction, `level ${page.level} ${quest.name} completion action`).toBe(
          !linkedSkillStep && !respecQuestFiltered,
        )
      }
    }

    const level25 = pages[24]
    expect(level25.quests.map((quest) => quest.id)).toEqual([
      'early-lam-esen',
      'early-larzuk-socket',
    ])
    expect(level25.actions.some((action) => /^Complete Lam Esen's Tome\b/.test(action))).toBe(true)
    expect(level25.actions.some((action) => /^Complete Larzuk socket reward\b/.test(action))).toBe(
      true,
    )

    const level31 = pages[30]
    expect(level31.quests.map((quest) => quest.id)).toEqual(['early-izual'])
    expect(level31.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
  })
})

describe('blood-boil-warlock-sc stats', () => {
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
        expect(page.statPoints.allocation).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 10,
          energy: 0,
        })
      } else {
        expect(page.statPoints.total, `level ${page.level} allocation`).toBe(5)
      }
    }

    const level25 = pages[24]
    expect(level25.statTotals).toEqual({
      strength: 10,
      dexterity: 0,
      vitality: 115,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 25,
      dexterity: 20,
      vitality: 140,
      energy: 20,
    })
  })

  it('matches the no-respec level 75 split with 375 allocated and 48-20-367-20 character totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 342,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(375)
    expect(plan.respecNote).toMatch(
      /No respec is needed on this route\. The level 75 page shows 375 stat points: 370 level-up points from levels 2 to 75 plus the 5 from Normal Lam Esen's Tome at level 25\./,
    )
    expect(plan.respecNote).toMatch(
      /Put 33 into Strength for 48 total, 0 into Dexterity so it stays at base 20, 0 into Energy and the remaining 342 into Vitality for 367 total Vitality\./,
    )
    expect(plan.respecNote).toMatch(
      /The 10 Nightmare and Hell Lam Esen stat points \(5 per difficulty\) belong on the Endgame page and go into Vitality for 377 total\./,
    )
    expect(plan.respecNote).toMatch(
      /Move points from Vitality only when a gear base needs more Strength\./,
    )

    const level74 = pages[73]
    expect(level74.statTotals).toEqual({
      strength: 33,
      dexterity: 0,
      vitality: 337,
      energy: 0,
    })
    expect(allocationTotal(level74.statTotals)).toBe(370)
    expect(level74.statRuleNote).toMatch(
      /At level 74 you have 370 points spent: 33 Strength, 332 Vitality and the 5 Normal Lam Esen points in Vitality\./,
    )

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
    expect(level75.statPoints).toMatchObject({
      respec: true,
      respecTotal: 375,
      total: 5,
    })
    expect(level75.statRuleNote).toBe(plan.respecNote)
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 342 points into Vitality and 33 into Strength.',
    )
  })

  it('defines stat rules, four rationale entries in order and sourced requirement reminders', () => {
    const plan = build.statPlan
    expect(plan.early.map((rule) => rule.id)).toEqual([
      'early-vitality-opener',
      'early-strength-belt',
      'early-vitality-to-act3',
      'early-lam-esen-vitality',
      'early-strength-gear-push',
      'early-strength-finish',
      'early-vitality-to-74',
    ])
    expect(plan.late.map((rule) => rule.id)).toEqual(['late-vitality'])

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      assertRawRefs(rule.sources, sourceById, `stat rule ${rule.id}`)
    }
    expect(plan.early.some((rule) => rule.derived === true)).toBe(true)
    expect(plan.early.find((rule) => rule.id === 'early-lam-esen-vitality')?.derived).toBe(true)
    for (let level = 2; level <= 74; level += 1) {
      const matches = plan.early.filter(
        (rule) => level >= rule.fromLevel && level <= rule.toLevel,
      )
      expect(matches.length, `early rules cover level ${level}`).toBeGreaterThan(0)
      const total = matches.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)
      expect(total, `early allocation at level ${level}`).toBe(level === 25 ? 10 : 5)
    }
    const lateVitality = plan.late.find((rule) => rule.id === 'late-vitality')
    expect(lateVitality).toBeDefined()
    expect(lateVitality?.fromLevel).toBe(75)
    expect(lateVitality?.toLevel).toBe(75)
    expect(lateVitality?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })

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
      /Strength only unlocks gear and never raises Blood Boil or Summon Tainted damage/,
    )
    expect(rationaleByStat.get('Strength')).toMatch(
      /This plan spends 33 points by level 75 for 48 total with the Normal Lam Esen points/,
    )
    expect(rationaleByStat.get('Strength')).toMatch(
      /enough for a Broad Sword Spirit base and a 47 Strength Kite Shield/,
    )
    expect(rationaleByStat.get('Strength')).toMatch(
      /82 and 95 Strength Books rely on gear or moved points/,
    )
    expect(rationaleByStat.get('Dexterity')).toMatch(
      /Dexterity is gear and block only, never spell or demon damage/,
    )
    expect(rationaleByStat.get('Dexterity')).toMatch(
      /Softcore has no block target, so it stays at base 20 with zero allocated points/,
    )
    expect(rationaleByStat.get('Dexterity')).toMatch(/45 a Kriss Void base/)
    expect(rationaleByStat.get('Dexterity')).toMatch(/Ars Tor'Baalos/)
    expect(rationaleByStat.get('Vitality')).toMatch(/Vitality gives 3 life per point/)
    expect(rationaleByStat.get('Vitality')).toMatch(
      /342 points at level 75 for 367 total Vitality/,
    )
    expect(rationaleByStat.get('Vitality')).toMatch(
      /then the 10 Nightmare and Hell Lam Esen points go here for 377 total/,
    )
    expect(rationaleByStat.get('Energy')).toMatch(/Base 20 Energy is enough/)
    expect(rationaleByStat.get('Energy')).toMatch(/no source puts points here/)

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
      /At level 75 the plan spends 375 points: 33 Strength, 0 Dexterity, 342 Vitality and 0 Energy, for character stats of 48 Strength, 20 Dexterity, 367 Vitality and 20 Energy before gear\./,
    )
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)\. Put them into Vitality at level 25\. Nightmare and Hell Lam Esen's Tome add 10 more points for the Endgame page, put them into Vitality for 377 total\./,
    )
    expect(reminder).toMatch(
      /Strength and Dexterity never raise Blood Boil or Summon Tainted damage; Strength unlocks gear and Dexterity handles gear and block only\. Warlock Vitality gives 3 life per point and is your main defense\./,
    )
    expect(reminder).toMatch(
      /Levels 10-11 reach 25 Strength for a 12-potion belt\. Levels 27-31 reach 45 to 48 Strength for Crystal Sword, Broad Sword and Kite Shield; Maxroll Starter at 75 instead uses 32 hard Strength for 47 total\./,
    )
    expect(reminder).toMatch(
      /Dagger base: Dagger has no Strength or Dexterity requirement and level 0\. Kriss needs 45 Dexterity and level 0 for the Void endgame weapon\./,
    )
    expect(reminder).toMatch(
      /Sword bases: Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity\. Spirit requires level 25, Call to Arms level 57 and Heart of the Oak level 55\./,
    )
    expect(reminder).toMatch(
      /Shield bases: Large Shield 34 Strength, Kite Shield 47 Strength, Grim Shield 58 Strength and level 25, Monarch 156 Strength and level 54\. Ancients' Pledge needs level 21, Rhyme level 29, Splendor level 37 and Spirit level 25\./,
    )
    expect(reminder).toMatch(
      /Book bases: Codex 18 Strength and level 12, Compendium 20 Strength and level 15, Grimoire 25 Strength and level 18, Occult Tome 82 Strength and level 49, Occult Codex 91 Strength and level 50, Blasphemous Compendium 95 Strength and level 60, Blasphemous Grimoire 106 Strength and level 65\. Books cap at 2 sockets\./,
    )
    expect(reminder).toMatch(
      /Body armor bases: 2-socket Leather Armor 15 Strength, 3-socket Breast Plate 30 Strength, 3-socket Mage Plate 55 Strength and level 25, 4-socket Archon Plate 103 Strength and level 63\. Enigma needs level 65, Chains of Honor level 63 and Fortitude level 59\./,
    )
    expect(reminder).toMatch(
      /Helm bases: Skull Cap 15 Strength, Mask 23 Strength, Crown 55 Strength, Death Mask 55 Strength and level 25, Shako 50 Strength and level 43, Diadem no Strength or Dexterity and level 64, Demonhead 102 Strength and level 55, Corona 174 Strength and level 66\./,
    )
    expect(reminder).toMatch(/Gloves, belts and boots: Light Gauntlets 45 Strength \(Magefist level 23\)/)
    expect(reminder).toMatch(
      /Heavy Bracers 58 Strength and level 25 \(Trang-Oul's Claws level 45\)/,
    )
    expect(reminder).toMatch(
      /Spiderweb Sash 50 Strength and level 46 \(Arachnid Mesh level 80\)/,
    )
    expect(reminder).toMatch(/Mirrored Boots 163 Strength and level 60 \(Wraithstep level 67\)/)
    expect(reminder).toMatch(
      /Key unique and set requirements: Peasant Crown 20 Strength and level 28, Tarnhelm 15 Strength and level 15, Harlequin Crest 50 Strength and level 62, Hellwarden's Will 55 Strength and level 50, Horazon's Countenance 102 Strength and level 62, Crown of Ages 174 Strength and level 82/,
    )
    expect(reminder).toMatch(
      /Ars Tor'Baalos 95 Strength and level 73, Ars Dul'Mephistos 82 Strength and level 78, Stormshield 156 Strength and level 73\./,
    )
    expect(reminder).toMatch(
      /Mercenary gear needs are on the mercenary: Partizan 113 Strength and 67 Dexterity at level 23, Thresher 152 Strength and 118 Dexterity at level 53, Cryptic Axe 165 Strength and 103 Dexterity at level 59, Giant Thresher 188 Strength and 140 Dexterity at level 66, Demonhead 102 Strength at level 55, Archon Plate 103 Strength at level 63, Crown 55 Strength\./,
    )
    expect(reminder).toMatch(
      /Move points from Vitality only when a gear base needs more Strength or Dexterity, then re-check every requirement after a gear change\./,
    )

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

describe('blood-boil-warlock-sc endgame skill plan and notes', () => {
  it('documents the 78-point Demon tree, the 86-point goal and Bind Demon prerequisites', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary).toBe(build.summary)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.summarySources, sourceById, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toMatch(
      /At level 75: 20 Blood Boil, 20 Demonic Mastery, 20 Summon Tainted, 12 Engorge, 1 Summon Goatman, 1 Blood Oath, 1 Death Mark, 1 Levitate, 1 Echoing Strike and 1 Blade Warp, for 78 points spent\./,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /The 86-point playthrough endgame at level 75 adds the 8 Nightmare and Hell quest points to Engorge: 20 Blood Boil, 20 Demonic Mastery, 20 Summon Tainted, 20 Engorge and 1 each Summon Goatman, Blood Oath, Death Mark, Levitate, Echoing Strike and Blade Warp\./,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Maxroll's level 99 Standard tree \(110 points\) instead uses 10 Demonic Mastery, 15 Bind Demon, 16 Blood Oath, 20 Engorge, 20 Blood Boil, 20 Summon Tainted, 1 Summon Defiler, 1 Death Mark, 1 Summon Goatman and 1 each Hex Bane, Hex Purge, Hex Siphon, Sigil Lethargy, Sigil Rancor and Sigil Death\./,
    )
    expect(endgame.skillPlan.remaining).toMatch(
      /The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual \(4 per difficulty\) are not on the level pages\. Put all 8 into Engorge \(12 to 20\) to finish the 86-point Demon tree at level 75\./,
    )
    expect(endgame.skillPlan.remaining).toMatch(
      /Nightmare and Hell Lam Esen's Tome adds 10 more stat points \(5 per difficulty\) for Vitality\./,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Maxroll's level 75 Starter planner totals 86 points because it includes all 12 quest points, while the level pages show 78 with only the 4 Normal quest points\./,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Maxroll's Starter prose asks for 1 point in Bind Demon, which is impossible because Bind Demon needs Engorge and Summon Defiler plus their prerequisite chain; the Starter planner has no Bind Demon\./,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /This plan follows the no-respec playthrough at 86 points after the 8 Nightmare and Hell quest points, with Maxroll Standard as the level 99 long-term target\./,
    )
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    assertRawRefs(endgame.skillPlan.sources, sourceById, 'endgame skill plan')

    const notesByTitle = new Map(endgame.notes.map((note) => [note.title, note]))
    const levelingNote = notesByTitle.get('No Blood Boil leveling guide')
    expect(levelingNote?.text).toMatch(
      /Maxroll has no Blood Boil leveling page and links only the Abyss Warlock leveling guide; Icy Veins has only a generic Fire to Magic table with a level 49 respec\./,
    )
    expect(levelingNote?.text).toMatch(
      /This 1-75 plan follows MrLlamaSC's no-respec Demon playthrough and the Maxroll Starter planner shape\./,
    )
    const bindDemonNote = notesByTitle.get('Bind Demon and Sigil conflict')
    expect(bindDemonNote?.text).toMatch(
      /Maxroll Standard spends 15 in Bind Demon plus one point in each Sigil, Hex Bane, Hex Purge and Hex Siphon; Icy Veins spends 0 in Bind Demon and one in three Sigils plus Consume; the playthrough uses none of them\./,
    )
    expect(bindDemonNote?.text).toMatch(
      /Bind Demon is optional and needs 15 hard points for Uniques and 20 for Super Uniques, while the Starter prose's one point in Bind Demon is impossible because it needs six prerequisite points\./,
    )
    const demonicNote = notesByTitle.get('Demonic Mastery cap conflict')
    expect(demonicNote?.text).toMatch(
      /Current data gives the second demon at 5 hard points and the third at 10, so 20 only adds damage and attack speed/,
    )
    const playthroughNote = notesByTitle.get('Playthrough final tree')
    expect(playthroughNote?.text).toMatch(
      /The playthrough finished level 74 at 85 points with Summon Tainted 20, Blood Boil 20, Demonic Mastery 20, Engorge 19 and one point in each of Summon Goatman, Blood Oath, Death Mark, Levitate, Echoing Strike and Blade Warp\./,
    )
    expect(playthroughNote?.text).toMatch(
      /This plan puts the 8 Nightmare and Hell quest points into Engorge so the same tree finishes at 86 points by level 75\./,
    )
  })

  it('records endgame stat targets that add up with the level pages', () => {
    const endgame = endgamePage.endgame
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toMatch(
      /48 total at level 75 \(33 allocated with Normal Lam Esen\) for a Broad Sword Spirit base and a 47 Strength Kite Shield; 55 for Mage Plate, 82 for an Occult Tome, 95 for a Blasphemous Compendium and 156 only for a Spirit Monarch\./,
    )
    expect(byStat.get('Strength')?.note).toMatch(
      /Strength only unlocks gear and never raises Blood Boil or Summon Tainted damage\. Enigma and charms can close the gap to 82 or 95 without moving points\./,
    )
    expect(byStat.get('Dexterity')?.target).toMatch(
      /Base 20 with 0 allocated points; 39 for a Long Sword, 45 for a Kriss Void base and 136 for a Phase Blade, with no Softcore block target\./,
    )
    expect(byStat.get('Dexterity')?.note).toMatch(
      /Softcore keeps base 20\./,
    )
    expect(byStat.get('Vitality')?.target).toMatch(
      /342 allocated points at level 75 for 367 total Vitality, then 10 Nightmare and Hell Lam Esen points for 377 total\./,
    )
    expect(byStat.get('Vitality')?.note).toMatch(/Vitality gives 3 life per point/)
    expect(byStat.get('Energy')?.target).toBe('Base 20 with 0 allocated points.')
    expect(byStat.get('Energy')?.note).toMatch(
      /No source puts points into Energy; mana comes from potions early, then Spirit and an Insight mercenary\./,
    )
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      assertRawRefs(target.sources, sourceById, `stat target ${target.stat}`)
    }
  })
})

describe('blood-boil-warlock-sc clean content', () => {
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
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it/i,
      )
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
