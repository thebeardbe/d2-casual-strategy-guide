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
}

function requireMeteorb(): CharacterBuild {
  const build = findBuildById('meteorb-sorceress-sc')
  if (!build) throw new Error('Missing meteorb-sorceress-sc build')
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
  steps: Array<{ skill: string; count?: number }>,
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireMeteorb()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('meteorb-sorceress-sc metadata and overview', () => {
  it('has the expected identity, version list and metadata', () => {
    expect(build.id).toBe('meteorb-sorceress-sc')
    expect(build.name).toBe('Meteorb Sorceress')
    expect(build.classId).toBe('sorceress')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Frozen Orb/i)
    expect(build.summary).toMatch(/Meteor/i)

    expect(build.sources.length).toBe(11)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    const urls = build.sources.map((source) => source.url)
    expect(new Set(urls).size, 'unique source urls').toBe(urls.length)
    for (const id of [
      'maxroll-meteorb-sorceress',
      'maxroll-frozen-orb-sorceress',
      'maxroll-sorceress-leveling',
      'mrllama-meteorb-guide',
      'mrllama-fire-guide',
      'mrllama-meteorb-normal',
      'mrllama-meteorb-nightmare',
      'mrllama-meteorb-hell',
      'sorceress-breakpoints',
      'sorceress-breakpoints-wizard',
      'd2data',
    ]) {
      expect(sourceById.has(id), `source ${id}`).toBe(true)
    }
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    for (const id of [
      'mrllama-meteorb-guide',
      'mrllama-fire-guide',
      'mrllama-meteorb-normal',
      'mrllama-meteorb-nightmare',
      'mrllama-meteorb-hell',
    ]) {
      expect(sourceById.get(id)?.kind, `${id} is a video`).toBe('video')
    }

    expect(build.playstyleTags).toEqual([
      'Two-element caster',
      'Frozen Orb',
      'Meteor',
      'Area damage',
      'Teleport mobility',
      'Magic find',
      'Gear friendly',
      'Solo friendly',
    ])
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z]*(?:[ -][A-Za-z]+)*$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[_/]/)
      expect(tag, `lowercase start in tag ${tag}`).not.toBe(tag.toLowerCase())
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Frozen Orb/i)
    expect(build.overview.why).toMatch(/Meteor/i)
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, `em-dash in overview line ${line}`).not.toContain('\u2014')
    }
    expect(build.overview.goodToKnow.join('\n')).toMatch(/105% at endgame/)
    expect(build.overview.goodToKnow.join('\n')).toMatch(
      /The level pages end at 75 with 78 skill points\. Nightmare and Hell quest points and Nightmare and Hell Lam Esen points belong on the Endgame page\./,
    )
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
      expect(line, `em-dash in howToUse line ${line}`).not.toContain('\u2014')
    }
    const scopeLinePattern =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLinePattern.test(line))).toHaveLength(1)
  })
})

describe('meteorb-sorceress-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases.map((phase) => [phase.fromLevel, phase.toLevel])).toEqual([
      [1, 5],
      [6, 11],
      [12, 17],
      [18, 23],
      [24, 30],
      [31, 35],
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
          /\b(?:was|were|previously|used to|formerly|old guide|in the past|was changed|has changed|outdated|legacy)\b/i,
        )
      }
    }
    const nightmareAct1 = phases.find((phase) => phase.id === 'nightmare-act1-frozen-orb')
    expect(nightmareAct1, 'Nightmare Act 1 phase').toBeDefined()
    expect(nightmareAct1?.play).toContain(
      'Use Static Field on elites and bosses; its base radius is small.',
    )
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('meteorb-sorceress-sc')
      expect(page.buildName).toBe('Meteorb Sorceress')
      expect(page.classId).toBe('sorceress')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
      expect(page.howToUse).toEqual(build.howToUse)
      expect(page).not.toHaveProperty('questPointScope')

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
        expect(action, `level ${page.level} unpinned base`).not.toMatch(
          /No single base is pinned/i,
        )
      }

      expect(page.sources.length, `level ${page.level} sources`).toBeGreaterThan(0)
      const refs = collectRefs(page)
      for (const ref of refs) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `level ${page.level} source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label).toBe(source.label)
        expect(ref.label.trim(), `level ${page.level} source label`).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
        if (ref.at !== undefined) {
          expect(source.kind, `level ${page.level} ${ref.sourceId} video`).toBe('video')
          expect(ref.url.endsWith(`&t=${ref.at}s`), `level ${page.level} ${ref.url}`).toBe(true)
        }
      }

      for (const item of page.gear) {
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.requirement.trim(), `level ${page.level} ${item.item} requirement`).not.toBe('')
        expect(item.requirement, `level ${page.level} ${item.item} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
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
    expect(level1.currentGear.map((item) => item.item)).toEqual([
      'Fire-skill staff or orb from a vendor',
    ])
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '2-socket white helm with Ral or Tir (Gemmed Cap)',
      "Hsarus' Iron Heel",
    ])
    expect(level1.phase.title).toBe('Fire Bolt and the Den of Evil')
    expect(level1.actions).toEqual([
      'Create the Sorceress on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      'Buy a fire-skill staff or orb from Akara and equip it.',
    ])

    const level30 = pages[29]
    expect(level30.phase.title).toBe('Act 4 to 5, the socket quest and the Frozen Orb respec')
    expect(level30.actions).toEqual([
      'Use the free Akara respec to reallocate 33 skill points: Warmth 1, Static Field 1, Telekinesis 1, Teleport 1, Frozen Armor 1, Cold Mastery 1, Ice Bolt 3, Ice Blast 1, Glacial Spike 1, Blizzard 1, Frost Nova 1, Frozen Orb 20.',
      'Use the free respec to reallocate 150 stat points: 113 points into Vitality and 37 into Strength.',
      'Equip Telling of Beads.',
    ])

    const level74 = pages[73]
    expect(level74.actions).toContain('Put 4 points into Strength and 1 into Vitality.')
    expect(level74.actions).toContain(
      'Make Spirit Monarch in a 4-socket Monarch (Tal + Thul + Ort + Amn) and equip it.',
    )
    expect(level74.characterStats).toEqual({
      strength: 156,
      dexterity: 25,
      vitality: 234,
      energy: 35,
    })

    const level75 = pages[74]
    expect(level75.phase.title).toBe(
      'Hell Act 4 and 5, Ancients, Baal and the endgame sheet',
    )
    expect(level75.actions).toEqual([
      'Put 1 skill point into Fire Mastery.',
      'Put all 5 stat points into Vitality.',
      "Equip Ormus' Robes in a Dusk Shroud.",
      'Equip Hellfire Torch in a Charm.',
    ])
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('meteorb-sorceress-sc skill accounting', () => {
  it('levels with Fire Bolt and Fire Ball to 30 and records the 33-point pre-respec plan', () => {
    const plan = build.skillPlan
    expect(plan.respecLevel).toBe(30)
    expect(plan.preRespec.every((step) => step.level <= 30)).toBe(true)
    expect(groupSkillSteps(plan.preRespec)).toEqual({
      'Fire Bolt': 10,
      'Static Field': 1,
      'Fire Ball': 19,
      Telekinesis: 1,
      Teleport: 1,
      'Fire Mastery': 1,
    })
    expect(plan.preRespec.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(33)

    for (let level = 1; level <= 29; level += 1) {
      const page = pages[level - 1]
      expect(page.skillTotal, `level ${level} pre-respec total`).toBe(
        level - 1 + page.skillPoints.questTotal,
      )
    }

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Fire Bolt'])
    expect(level2.skillTotals).toEqual({ 'Fire Bolt': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Fire Bolt.')

    const level6 = pages[5]
    expect(level6.skillTotals).toEqual({ 'Fire Bolt': 5, 'Static Field': 1 })

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual(['Fire Ball'])
    expect(level12.skillTotals['Fire Ball']).toBe(1)

    const level17 = pages[16]
    const radamentStep = level17.skillSteps.find((step) => step.quest === 'radament')
    expect(radamentStep?.skill).toBe('Telekinesis')
    expect(level17.actions).toContain('Put the Radament quest point into Telekinesis.')
    expect(level17.skillPoints.questTotal).toBe(2)

    const level24 = pages[23]
    const izualStep = level24.skillSteps.find((step) => step.quest === 'izual')
    expect(izualStep?.skill).toBe('Fire Ball')
    expect(izualStep?.count).toBe(2)
    expect(level24.actions).toContain('Put both Izual quest points into Fire Ball.')
    expect(level24.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level24.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 2,
      newTotal: 3,
      questTotal: 4,
    })

    const level29 = pages[28]
    expect(level29.skillTotals).toEqual({
      'Fire Bolt': 10,
      'Static Field': 1,
      'Fire Ball': 19,
      Telekinesis: 1,
      Teleport: 1,
    })
    expect(level29.skillTotal).toBe(32)
  })

  it('handles the level 30 respec with exactly 33 legal points and all prerequisites', () => {
    const expectedRespec: Record<string, number> = {
      Warmth: 1,
      'Static Field': 1,
      Telekinesis: 1,
      Teleport: 1,
      'Frozen Armor': 1,
      'Cold Mastery': 1,
      'Ice Bolt': 3,
      'Ice Blast': 1,
      'Glacial Spike': 1,
      Blizzard: 1,
      'Frost Nova': 1,
      'Frozen Orb': 20,
    }
    const level30 = pages[29]
    expect(groupSkillSteps(level30.skillSteps)).toEqual(expectedRespec)
    expect(level30.skillTotals).toEqual(expectedRespec)
    expect(Object.values(expectedRespec).reduce((sum, points) => sum + points, 0)).toBe(33)
    expect(level30.skillTotal).toBe(33)
    expect(level30.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 33,
      respec: true,
      respecTotal: 33,
    })
    expect(level30.skillPoints.questTotal).toBe(4)
    expect(level30.skillPoints.respecTotal).toBe(29 + level30.skillPoints.questTotal)

    expect(level30.respec).toBeDefined()
    expect(level30.respec?.level).toBe(30)
    expect(level30.respec?.totalPoints).toBe(33)
    expect(level30.respec?.note).toContain('33 points')
    expect(level30.respec?.note).toContain('29 level-up points')
    expect(level30.respec?.note).toContain('four Normal quest points')
    expect(level30.respec?.note).toContain(
      'Ice Bolt, Ice Blast, Glacial Spike, Blizzard and Frost Nova prerequisites',
    )
    expect(level30.respec?.note).toContain('Telekinesis chain')
    expect(level30.respec?.note).toContain('Frozen Orb is already 20 when Nightmare starts')
    expect(level30.respec?.sources.length).toBeGreaterThan(0)

    expect(
      level30.actions.some((action) =>
        /^Use the free Akara respec to reallocate 33 skill points:/.test(action),
      ),
    ).toBe(true)
    expect(level30.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    for (const [skill, count] of Object.entries(expectedRespec)) {
      expect(level30.actions[0], `level 30 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level30.quests.some((quest) => quest.id === 'akara-respec-level-30')).toBe(true)

    const required: Record<string, { level: number; needs: string[] }> = {
      'Frozen Orb': { level: 30, needs: ['Blizzard'] },
      Blizzard: { level: 24, needs: ['Frost Nova', 'Glacial Spike'] },
      'Glacial Spike': { level: 18, needs: ['Ice Blast'] },
      'Ice Blast': { level: 6, needs: ['Ice Bolt'] },
      'Frost Nova': { level: 6, needs: [] },
      'Ice Bolt': { level: 1, needs: [] },
      Teleport: { level: 18, needs: ['Telekinesis'] },
      Telekinesis: { level: 6, needs: [] },
      Warmth: { level: 1, needs: [] },
      'Static Field': { level: 6, needs: [] },
      'Frozen Armor': { level: 1, needs: [] },
      'Cold Mastery': { level: 30, needs: [] },
    }
    for (const [skill, entry] of Object.entries(required)) {
      expect(level30.skillTotals[skill], `level 30 ${skill} points`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${skill} required level fits at 30`).toBeLessThanOrEqual(30)
      for (const prerequisite of entry.needs) {
        expect(
          level30.skillTotals[prerequisite],
          `level 30 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('follows the post-respec progression to exactly 78 on-page points at level 75', () => {
    for (let level = 31; level <= 47; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Ice Bolt'])
      expect(page.skillTotals['Ice Bolt'], `level ${level} Ice Bolt`).toBe(level - 27)
    }
    expect(pages[46].skillTotals['Ice Bolt']).toBe(20)

    for (const [level, skill] of [
      [48, 'Fire Bolt'],
      [49, 'Fire Ball'],
      [50, 'Inferno'],
      [51, 'Blaze'],
      [52, 'Fire Wall'],
    ] as const) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([skill])
    }

    for (let level = 53; level <= 72; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Meteor'])
      expect(page.skillTotals.Meteor, `level ${level} Meteor`).toBe(level - 52)
    }
    expect(pages[71].skillTotals.Meteor).toBe(20)

    for (let level = 73; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Fire Mastery',
      ])
      expect(page.skillTotals['Fire Mastery'], `level ${level} Fire Mastery`).toBe(level - 72)
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'Frozen Orb': 20,
      'Ice Bolt': 20,
      Meteor: 20,
      'Fire Mastery': 3,
      'Fire Bolt': 1,
      'Fire Ball': 1,
      Inferno: 1,
      Blaze: 1,
      'Fire Wall': 1,
      Warmth: 1,
      'Static Field': 1,
      Telekinesis: 1,
      Teleport: 1,
      'Frozen Armor': 1,
      'Cold Mastery': 1,
      'Ice Blast': 1,
      'Glacial Spike': 1,
      Blizzard: 1,
      'Frost Nova': 1,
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
    for (let level = 30; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillTotal, `level ${level} post-respec total`).toBe(level + 3)
      expect(page.skillPoints.quest, `level ${level} has no page quest points`).toBe(0)
    }
    expect(level75.skillPoints.questTotal).toBe(4)
    expect(
      build.skillPlan.postRespec
        .filter((step) => step.level > 30)
        .reduce((sum, step) => sum + (step.count ?? 1), 0),
    ).toBe(45)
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
    }
  })

  it('deduplicates quest actions at quest levels while keeping non-skill quest reminders', () => {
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
        const respecQuestFiltered = Boolean(page.respec) &&
          (/akara[-_\s]?respec/i.test(quest.id) || /akara\s+respec/i.test(quest.name))
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }

    const level3 = pages[2]
    expect(level3.skillSteps.find((step) => step.quest === 'den-of-evil')?.skill).toBe(
      'Fire Bolt',
    )
    expect(level3.actions).toContain('Put the Den of Evil quest point into Fire Bolt.')
    expect(level3.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level3.quests.some((quest) => quest.id === 'den-of-evil')).toBe(true)
    expect(level3.skillPoints.quest).toBe(1)
    expect(level3.skillTotal).toBe(3)

    const level17 = pages[16]
    expect(level17.skillSteps.find((step) => step.quest === 'radament')?.skill).toBe(
      'Telekinesis',
    )
    expect(level17.actions).toContain('Put the Radament quest point into Telekinesis.')
    expect(level17.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level17.quests.some((quest) => quest.id === 'radament')).toBe(true)

    const level24 = pages[23]
    expect(level24.skillSteps.find((step) => step.quest === 'izual')?.skill).toBe('Fire Ball')
    expect(level24.skillSteps.find((step) => step.quest === 'izual')?.count).toBe(2)
    expect(level24.actions).toContain('Put both Izual quest points into Fire Ball.')
    expect(level24.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level24.quests.some((quest) => quest.id === 'izual')).toBe(true)

    const level25 = pages[24]
    expect(level25.quests.some((quest) => quest.id === 'lam-esen')).toBe(true)
    expect(level25.actions.some((action) => /^Complete Lam Esen's Tome\b/.test(action))).toBe(true)
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
  })
})

describe('meteorb-sorceress-sc stats', () => {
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
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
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
  })

  it('matches the early checkpoints, level 30 respec and level 75 character stats', () => {
    const level13 = pages[12]
    expect(level13.statTotals).toEqual({
      strength: 15,
      dexterity: 0,
      vitality: 45,
      energy: 0,
    })
    expect(level13.characterStats).toEqual({
      strength: 25,
      dexterity: 25,
      vitality: 55,
      energy: 35,
    })

    const level21 = pages[20]
    expect(level21.statTotals).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 63,
      energy: 0,
    })
    expect(level21.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 73,
      energy: 35,
    })

    const level25 = pages[24]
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

    const level30 = pages[29]
    expect(level30.statTotals).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 113,
      energy: 0,
    })
    expect(allocationTotal(level30.statTotals)).toBe(150)
    expect(level30.statPoints).toMatchObject({
      respec: true,
      respecTotal: 150,
    })
    expect(level30.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 123,
      energy: 35,
    })
    expect(level30.actions).toContain(
      'Use the free respec to reallocate 150 stat points: 113 points into Vitality and 37 into Strength.',
    )

    const level52 = pages[51]
    expect(level52.statTotals).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 223,
      energy: 0,
    })
    expect(allocationTotal(level52.statTotals)).toBe(260)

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
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')

    const plan = build.statPlan
    expect(plan.respecLevel).toBe(30)
    expect(plan.respecAllocation).toEqual({
      strength: 37,
      dexterity: 0,
      vitality: 113,
      energy: 0,
    })
    expect(plan.respecNote).toMatch(/150 stat points/)
    expect(plan.respecNote).toMatch(/145 level-up points plus 5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/37 into Strength for 47 total/)
    expect(plan.respecNote).toMatch(/Kite Shield and Crystal Sword/)
    expect(plan.respecNote).toMatch(/all remaining 113 points into Vitality/)
    expect(plan.respecNote).toMatch(/Dexterity stays at base 25/)
  })

  it('defines stat rules, rationale and requirement reminders with expected gear numbers', () => {
    const plan = build.statPlan
    expect(plan.early.length).toBeGreaterThan(0)
    expect(plan.late.length).toBeGreaterThan(0)
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const lamEsenRule = plan.early.find((rule) => rule.id === 'early-lam-esen-vitality')
    expect(lamEsenRule, 'early Lam Esen rule').toBeDefined()
    expect(lamEsenRule?.fromLevel).toBe(25)
    expect(lamEsenRule?.toLevel).toBe(25)
    expect(lamEsenRule?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(lamEsenRule?.description).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)/,
    )
    expect(lamEsenRule?.description).toMatch(/carry into the level 30 respec/)
    for (let level = 2; level <= 29; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 30; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Sorceress base stats: 10 Strength, 25 Dexterity, 10 Vitality and 35 Energy/,
    )
    expect(reminder).toMatch(/Planned points are added on top of those base stats/)
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 gives 5 extra stat points in each difficulty\. Normal is on the level 25 rule; Nightmare and Hell add 10 more on the Endgame page, put them into Vitality\./,
    )
    expect(reminder).toMatch(/25 total at level 13 for a 3-row belt/)
    expect(reminder).toMatch(/47 total at level 21 for a Kite Shield and Crystal Sword/)
    expect(reminder).toMatch(/156 total at level 74 for a Spirit Monarch/)
    expect(reminder).toMatch(
      /Crystal Sword 43 Strength, Broad Sword 48 Strength, Long Sword 55 Strength and 39 Dexterity/,
    )
    expect(reminder).toMatch(/Large Shield 34 Strength, Kite Shield 47,/)
    expect(reminder).toMatch(/Monarch 156 and level 54/)
    expect(reminder).toMatch(/Aegis 219 and level 59, Ward 185 and level 63/)
    expect(reminder).toMatch(/Dusk Shroud 77 and level 49/)
    expect(reminder).toMatch(/Archon Plate 103 and level 63/)
    expect(reminder).toMatch(/Harlequin Crest 50 Str \/ level 62/)
    expect(reminder).toMatch(/Mara's Kaleidoscope level 67/)
    expect(reminder).toMatch(/Sandstorm Trek 91 Str \/ level 64/)
    expect(reminder).toMatch(/Tal Rasha's Fine-Spun Cloth 47 Str effective \/ level 53/)
    expect(reminder).toMatch(/Tal Rasha's Guardianship 84 Str effective \/ level 71/)
    expect(reminder).toMatch(/Death's Fathom level 73/)
    expect(reminder).toMatch(/Ormus' Robes 77 Str \/ level 75/)
    expect(reminder).toMatch(/Arachnid Mesh 50 Str \/ level 80/)
    expect(reminder).toMatch(/Andariel's Visage 102 Str \/ level 83/)
    expect(reminder).toMatch(/Bone Knife 38 Strength and 75 Dexterity and level 43/)
    expect(reminder).toMatch(
      /Stealth 17, Ancient's Pledge 21, Spirit 25, Lore 27, Insight 27, Rhyme 29, Bulwark 35, Smoke 37/,
    )
    expect(reminder).toMatch(/Infinity 63, Obsession 69/)

    const rationale = plan.statRationale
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
      /Strength only unlocks gear and never raises Frozen Orb or Meteor damage/i,
    )
    expect(why.Strength).toMatch(/47 for a Kite Shield and Crystal Sword/i)
    expect(why.Strength).toMatch(/156 for a Spirit Monarch/i)
    expect(why.Dexterity).toMatch(/Softcore spends 0 points and keeps base 25/i)
    expect(why.Dexterity).toMatch(
      /Wizardspike 75, Spectral Shard 51, Long Sword 39 and Flail 35 are avoidable/i,
    )
    expect(why.Vitality).toMatch(/Vitality gives 2 life per point/i)
    expect(why.Vitality).toMatch(/Spirit sword, Spirit Monarch, Lore and Insight cover mana/i)
    expect(why.Energy).toMatch(/Energy gives 2 mana per point/i)
    expect(why.Energy).toMatch(/base 35 plus Spirit, Lore and Insight is enough/i)
    expect(why.Energy).toMatch(/level 30 respec would return them anyway/i)

    const first = pages[0]
    for (const page of pages) {
      expect(page.statRationale, `level ${page.level} copies level 1 rationale`).toEqual(
        first.statRationale,
      )
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }

    const statText = [
      plan.respecNote,
      ...plan.early.map((rule) => rule.description),
      ...plan.late.map((rule) => rule.description),
      ...plan.requirementReminder,
      ...plan.statRationale.map((entry) => entry.why),
    ].join('\n')
    expect(statText).not.toMatch(/no source mentions it|no Sorceress source mentions it/i)
    expect(statText).not.toMatch(/dossier|placeholder|TODO/i)
    expect(statText).not.toContain('\u2014')
  })
})

describe('meteorb-sorceress-sc quests and wording', () => {
  it('includes the quest reminders with the expected rewards and actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'den-of-evil',
      'radament',
      'izual',
      'lam-esen',
      'larzuk-socket',
      'ancients-pledge-runes',
      'anya-res',
      'charsi-imbue',
      'akara-respec-level-30',
      'hellforge',
      'nm-hell-skill-quests',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.level, `${id} level`).toBeGreaterThanOrEqual(1)
      expect(quest?.level, `${id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest?.sources ?? []) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
    }

    const den = byId.get('den-of-evil')
    expect(den?.level).toBe(3)
    expect(den?.reward).toBe('+1 skill point.')
    expect(den?.name).toBe('Den of Evil')
    expect(den?.action).toMatch(/Fire Bolt/)

    const radament = byId.get('radament')
    expect(radament?.level).toBe(17)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(radament?.action).toMatch(/Radament|Telekinesis/i)
    expect(radament?.action).toMatch(/Telekinesis/)

    const izual = byId.get('izual')
    expect(izual?.level).toBe(24)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(izual?.name).toBe('Izual')
    expect(izual?.action).toMatch(/Fire Ball/)

    const lamEsen = byId.get('lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 attribute points.')
    expect(lamEsen?.action).toMatch(/Alkor/)
    expect(lamEsen?.action).toMatch(/Ruined Temple/)
    expect(lamEsen?.action).toMatch(/5 stat points/)
    expect(lamEsen?.action).toMatch(/Vitality/)

    const larzuk = byId.get('larzuk-socket')
    expect(larzuk?.level).toBe(26)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(larzuk?.action).toMatch(/Crystal Sword or Broad Sword/)

    const ancients = byId.get('ancients-pledge-runes')
    expect(ancients?.level).toBe(25)
    expect(ancients?.reward).toBe('Ral, Ort and Tal runes.')
    expect(ancients?.action).toMatch(/Ancient's Pledge/)

    const anya = byId.get('anya-res')
    expect(anya?.level).toBe(28)
    expect(anya?.reward).toBe('+10% to all resistances.')
    expect(anya?.action).toMatch(/Frozen River/)
    expect(anya?.action).toMatch(/Malah/)

    const charsi = byId.get('charsi-imbue')
    expect(charsi?.level).toBe(28)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(charsi?.action).toMatch(/circlet or tiara/)
    expect(charsi?.action).toMatch(/boots/)

    const respec = byId.get('akara-respec-level-30')
    expect(respec?.level).toBe(30)
    expect(`${respec?.reward} ${respec?.action}`).toMatch(/respec/i)
    expect(respec?.action).toContain('Warmth 1')
    expect(respec?.action).toContain('Ice Bolt 3')
    expect(respec?.action).toContain('Frozen Orb 20')
    expect(respec?.note).toMatch(/33 point split/)
    expect(respec?.derived).toBe(true)

    const hellforge = byId.get('hellforge')
    expect(hellforge?.level).toBe(63)
    expect(`${hellforge?.reward} ${hellforge?.action}`).toMatch(/Hell rune/)

    const nmHell = byId.get('nm-hell-skill-quests')
    expect(nmHell?.level).toBe(36)
    expect(nmHell?.reward).toBe('8 skill points, 4 per difficulty.')
    expect(nmHell?.action).toMatch(/Save the 8 points for the Endgame page/)
    expect(nmHell?.action).toMatch(/Meteor is level 10 or higher/)

    expect(quests.some((quest) => /lam esen/i.test(quest.name))).toBe(true)
  })

  it('keeps direct wording with no quest-log placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `check quest log in ${JSON.stringify(text)}`).not.toMatch(
        /check the quest log/i,
      )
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
      expect(text, `dossier wording in ${JSON.stringify(text)}`).not.toMatch(/dossier/i)
      expect(text, `no-source wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it|no Sorceress source mentions it/i,
      )
      expect(text, `placeholder wording in ${JSON.stringify(text)}`).not.toMatch(
        /\b(?:placeholder|TODO|TBD)\b/,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })
})

describe('meteorb-sorceress-sc endgame plan', () => {
  it('completes the skill plan, stat targets, mercenary, breakpoints, farming and notes', () => {
    const endgame = endgamePage.endgame
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }

    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/105% FCR/)
    expect(endgame.summary).toMatch(/Frozen Orb/)
    expect(endgame.summary).toMatch(/Meteor/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toBe(
      'At level 75: 20 Frozen Orb, 20 Ice Bolt, 20 Meteor, 3 Fire Mastery and 1 each in Fire Ball, Warmth, Static Field, Telekinesis, Teleport, Frozen Armor, Cold Mastery, Ice Blast, Glacial Spike, Blizzard, Frost Nova, Fire Bolt, Inferno, Blaze and Fire Wall, for 78 points spent.',
    )
    expect(endgame.skillPlan.finalTarget).toBe(
      "With the 8 Nightmare and Hell quest points at level 75: 20 Frozen Orb, 20 Ice Bolt, 20 Meteor, 11 Fire Mastery and the same one-point skills, for 86 points. The published Maxroll list costs 114 points against the game maximum of 110, so the practical 110-point sheet trims Fire Ball to 16 or uses MrLlama's Cold Mastery 16 variant.",
    )
    expect(endgame.skillPlan.remaining).toBe(
      "The 8 Nightmare and Hell quest skill points from Den of Evil, Radament and Izual (4 per difficulty) are saved for this page, and Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality.",
    )
    expect(endgame.skillPlan.remaining).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(endgame.skillPlan.remaining).toMatch(/4 per difficulty/)
    expect(endgame.skillPlan.remaining).toMatch(
      /Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality/,
    )
    expect(endgame.skillPlan.differenceNote?.trim()).not.toBe('')
    expect(endgame.skillPlan.differenceNote).toMatch(/Fire Mastery 3 and Fire Ball 1/)
    expect(endgame.skillPlan.differenceNote).toMatch(/28 more points/)
    expect(endgame.skillPlan.differenceNote).toMatch(/110 point cap/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Fire Ball stops at 16/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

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
    expect(statTargets.get('Strength')?.target).toBe(
      "156 for a Spirit Monarch; 151 for Gheed's Wager, 174 for Crown of Ages, 192 for Veil of Steel, 110 for Immortal King's Detail, 102 for Andariel's Visage, 95 for War Traveler and Aldur's Advance, 91 for Sandstorm Trek, 88 for Snowclash, 84 for Tal Rasha's Guardianship, 77 for Dusk Shroud, 70 for Blade of Ali Baba, 53 for Moser's, 47 for Kite Shield and Tal Rasha's Fine-Spun Cloth, 45 for Magefist and Goldwrap, 43 for Crystal Sword, Vipermagi and Rockstopper, 41 for Flail and 34 for Large Shield.",
    )
    expect(statTargets.get('Strength')?.target).toMatch(/156 for a Spirit Monarch/)
    expect(statTargets.get('Strength')?.target).toMatch(/151 for Gheed's Wager/)
    expect(statTargets.get('Strength')?.target).toMatch(/192 for Veil of Steel/)
    expect(statTargets.get('Strength')?.note).toMatch(
      /Strength only unlocks gear and never raises Frozen Orb or Meteor damage/,
    )
    expect(statTargets.get('Strength')?.note).toMatch(/spends 146 points for 156 total/)
    expect(statTargets.get('Dexterity')?.target).toBe(
      'Base 25 with 0 points spent; Wizardspike needs 75, Spectral Shard 51, Blade of Ali Baba 42, Long Sword 39 and Flail 35 if you choose them.',
    )
    expect(statTargets.get('Dexterity')?.note).toMatch(/Softcore has no block target/)
    expect(statTargets.get('Vitality')?.target).toBe(
      '239 total with 229 points spent at level 75.',
    )
    expect(statTargets.get('Vitality')?.note).toMatch(
      /The 375 points at 75 are 146 Strength, 0 Dexterity, 229 Vitality and 0 Energy, including the 5 Normal Lam Esen points/,
    )
    expect(statTargets.get('Energy')?.target).toBe('Base 35 with 0 points spent.')
    expect(statTargets.get('Energy')?.note).toMatch(/50 to 60 Energy while leveling/)
    expect(statTargets.get('Energy')?.note).toMatch(/level 30 respec returns early Energy/)

    expect(endgame.mercenary.choice.trim()).not.toBe('')
    expect(endgame.mercenary.choice).toMatch(/Act 2 Desert Mercenary/)
    expect(endgame.mercenary.choice).toMatch(/Greiz/)
    expect(endgame.mercenary.choice).toMatch(/Might aura/)
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.note).toMatch(/thawing and antidote potions/)
    expect(endgame.mercenary.note).toMatch(/revive cost caps at 50,000 gold/)
    expect(endgame.mercenary.differenceNote?.trim()).not.toBe('')
    expect(endgame.mercenary.differenceNote).toMatch(/Holy Freeze/)
    expect(endgame.mercenary.differenceNote).toMatch(/Infinity's Conviction/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBe(3)

    expect(endgame.breakpoints).toHaveLength(8)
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
    const breakpointText = endgame.breakpoints
      .map((breakpoint) => `${breakpoint.name} ${breakpoint.target} ${breakpoint.note}`)
      .join('\n')
    expect(breakpointText).toMatch(/37%/)
    expect(breakpointText).toMatch(/63%/)
    expect(breakpointText).toMatch(/105%/)
    expect(breakpointText).toMatch(/60%/)
    expect(breakpointText).toMatch(/86%/)
    expect(breakpointText).toMatch(/200%/)
    expect(breakpointText).toMatch(/no source recommends it/i)
    expect(breakpointText).toMatch(/Frozen Orb 25 frames; Meteor 30 frames/)
    expect(breakpointText).toMatch(/cannot be reduced/)
    expect(breakpointText).toMatch(/No Softcore target/)
    expect(breakpointText).toMatch(/Stormshield/)
    expect(breakpointText).toMatch(/FCR 9 \/ 20 \/ 37 \/ 63 \/ 105 \/ 200/)
    expect(breakpointText).toMatch(/FHR 5 \/ 9 \/ 14 \/ 20 \/ 30 \/ 42 \/ 60 \/ 86 \/ 142 \/ 280/)

    expect(endgame.farmingSpots.length).toBe(24)
    const farmIds = endgame.farmingSpots.map((farm) => farm.id)
    expect(new Set(farmIds).size, 'unique farm ids').toBe(farmIds.length)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), 'farm name').not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.difficulty, `${farm.name} difficulty`).toBe('hell')
      expect(farm.act, `${farm.name} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.name} act`).toBeLessThanOrEqual(5)
      expect(farm.fromLevel, `${farm.name} from`).toBeGreaterThanOrEqual(1)
      expect(farm.fromLevel, `${farm.name} range`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starterNames = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    expect(starterNames).toHaveLength(10)
    for (const name of [
      'Mausoleum',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tombs',
      'Ancient Tunnels',
      'The Summoner',
      'Arachnid Lair',
      'Lower Kurast',
      'Mephisto',
      'Pindleskin',
    ]) {
      expect(starterNames, `starter farm ${name}`).toContain(name)
    }
    const nonStarterNames = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'The Countess',
      'The Pit',
      'Arcane Sanctuary',
      'Travincal',
      'River of Flame',
      'Chaos Sanctuary',
      'Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Thresh Socket',
      'Drifter Cavern',
      'Nihlathak',
      'Terror Zones',
    ]) {
      expect(nonStarterNames, `non-starter farm ${name}`).toContain(name)
    }
    expect(
      nonStarterNames.some((name) => /Worldstone Keep/.test(name) && /Baal and waves/.test(name)),
    ).toBe(true)
    const terrorZone = endgame.farmingSpots.find((farm) => farm.id === 'endgame-terror-zones')
    expect(terrorZone?.fromLevel).toBe(70)
    expect(terrorZone?.toLevel).toBe(80)
    expect(terrorZone?.note).toMatch(/rough window/)

    expect(endgame.notes).toHaveLength(10)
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
      'Cold Mastery split',
      'Ice Bolt split',
      '114 point list versus 110 cap',
      'Sunder charms',
      'Infinity on the mercenary',
      'Mercenary aura',
      'Energy preference',
      'Leveling route and respec',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const noteText = endgame.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(noteText).toMatch(/Softcore has no block target/)
    expect(noteText).toMatch(/Hardcore adds Dexterity for 50% block with Stormshield/)
    expect(noteText).toMatch(/Oculus is dangerous on Hardcore/)
    expect(noteText).toMatch(/Cold Mastery/)
    expect(noteText).toMatch(/Ice Bolt/)
    expect(noteText).toMatch(/114 points/)
    expect(noteText).toMatch(/sunder charms are not recommended/i)
    expect(noteText).toMatch(/Infinity/)
    expect(noteText).toMatch(/Might is the guide pick/)
    expect(noteText).toMatch(/50 to 60 Energy while leveling/)
    expect(noteText).toMatch(/respecs at 30 into Frozen Orb/)

    const refs = collectRefs(endgamePage)
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind, `endgame ${ref.sourceId} video`).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), `endgame ${ref.url}`).toBe(true)
      }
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
