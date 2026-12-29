import { describe, expect, it } from 'vitest'
import {
  CLASS_BASE_STATS,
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
}

function requireFrenzy(): CharacterBuild {
  const build = findBuildById('frenzy-barbarian-sc')
  if (!build) throw new Error('Missing frenzy-barbarian-sc build')
  return build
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireFrenzy()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('frenzy-barbarian-sc metadata and overview', () => {
  it('has the expected identity, supported versions, tags and sources', () => {
    expect(build.id).toBe('frenzy-barbarian-sc')
    expect(build.name).toBe('Frenzy Barbarian')
    expect(build.classId).toBe('barbarian')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary).toMatch(/Frenzy/)
    expect(build.summary).toMatch(/Double Swing/)

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }

    const expectedSourceIds = [
      'mrllama-frenzy-guide',
      'mrllama-frenzy-sc-normal',
      'mrllama-frenzy-sc-nightmare',
      'mrllama-frenzy-sc-hell',
      'maxroll-barbarian-leveling',
      'maxroll-frenzy-barbarian',
      'maxroll-attack-speed',
      'maxroll-breakpoints-animations',
      'd2data',
    ]
    expect(build.sources.map((source) => source.id)).toEqual(expectedSourceIds)
    expect(new Set(build.sources.map((source) => source.id)).size).toBe(build.sources.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
      if (source.kind === 'video') {
        expect(source.url, `${source.id} video url`).toMatch(/youtube\.com\/watch\?v=/)
        expect(source.updated, `${source.id} updated`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
    expect(sourceById.get('d2data')?.url).toBe('https://github.com/blizzhackers/d2data')
  })

  it('ships overview copy, sourced strengths and five howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, 'overview em-dash').not.toContain('\u2014')
    }
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(
      build.howToUse.some((line) =>
        line.includes(
          'Normal quest skill points land on the level where that quest usually happens. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both.',
        ),
      ),
    ).toBe(true)
  })
})

describe('frenzy-barbarian-sc phases and level pages', () => {
  it('covers levels 1 to 75 with ten contiguous phases and complete guidance', () => {
    expect(phases.map((phase) => phase.id)).toEqual([
      'start-act1',
      'double-swing-and-rakanishu',
      'flails-and-radament',
      'acts-2-to-4-normal',
      'frenzy-unlocks',
      'nightmare-act1-and-countess',
      'nightmare-acts-2-to-5',
      'nightmare-farming-and-dual-honour',
      'hell-acts-1-and-2',
      'hell-acts-3-to-5-and-farming',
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
        expect(line, `placeholder in ${context}`).not.toMatch(
          /check the item tooltip|No single base is pinned|check the quest log/i,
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
      expect(page.buildId).toBe('frenzy-barbarian-sc')
      expect(page.buildName).toBe('Frenzy Barbarian')
      expect(page.classId).toBe('barbarian')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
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
        expect(action, `level ${page.level} placeholder`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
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
          expect(ref.url.endsWith(`&t=${ref.at}s`), `level ${page.level} ${ref.url}`).toBe(true)
        }
      }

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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Scepter', 'Second Scepter'])
    expect(level1.actions).toEqual([
      'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level24 = pages[23]
    expect(level24.phase.id).toBe('frenzy-unlocks')
    expect(level24.gear.map((item) => item.item)).toEqual(['Staff of Teleportation'])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('frenzy-barbarian-sc skill accounting and prerequisites', () => {
  const prereqs: Record<string, string[]> = {
    Bash: [],
    'Double Swing': ['Bash'],
    'Double Throw': ['Double Swing'],
    Frenzy: ['Bash', 'Double Swing', 'Double Throw'],
    Leap: [],
    'Leap Attack': ['Leap'],
    Howl: [],
    Shout: ['Howl'],
    Taunt: ['Howl'],
    'Battle Cry': ['Taunt'],
    'Battle Orders': ['Howl', 'Shout'],
    'Battle Command': ['Battle Orders'],
    'Iron Skin': [],
    'Increased Stamina': [],
    'Increased Speed': ['Increased Stamina'],
    'Natural Resistance': ['Iron Skin'],
    'Mace Mastery': [],
  }

  it('handles the level 24 respec with 27 legal skill points and all prerequisites', () => {
    const preLevel23 = pages[22]
    expect(preLevel23.skillTotal).toBe(26)
    expect(preLevel23.skillPoints.questTotal).toBe(4)

    const level24 = pages[23]
    const expectedTotals: Record<string, number> = {
      'Mace Mastery': 10,
      'Double Swing': 8,
      Frenzy: 1,
      Bash: 1,
      'Double Throw': 1,
      'Iron Skin': 1,
      Howl: 1,
      Shout: 1,
      Taunt: 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
    }
    expect(groupSkillSteps(level24.skillSteps)).toEqual(expectedTotals)
    expect(level24.skillTotals).toEqual(expectedTotals)
    expect(level24.skillTotal).toBe(27)
    expect(level24.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 27,
      respec: true,
      respecTotal: 27,
    })
    expect(level24.respec).toBeDefined()
    expect(level24.respec?.level).toBe(24)
    expect(level24.respec?.totalPoints).toBe(27)
    expect(level24.respec?.note).toContain('27 points')
    expect(level24.respec?.note).toContain('23 level-up points from levels 2 to 24')
    expect(level24.respec?.note).toContain('4 Normal quest points')
    expect(level24.respec?.note).toContain('10 in Mace Mastery')
    expect(level24.respec?.note).toContain('8 in Double Swing')
    expect(level24.respec?.note).toContain('1 in Frenzy')
    expect(level24.respec?.note).toContain('Bash, Double Throw, Iron Skin, Howl, Shout, Taunt, Increased Stamina and Increased Speed')
    expect(level24.respec?.note).toContain('The 8 Nightmare and Hell quest points are saved for the Endgame page')
    expect(level24.respec?.note).toContain('level 46 Honour stat target')
    expect(level24.respec?.sources.length).toBeGreaterThan(0)
    expect(level24.actions[0]).toMatch(/^Use the free Akara respec to reallocate 27 skill points:/)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(level24.actions[0], `level 24 respec lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level24.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
  })

  it('never learns a skill before its prerequisite across levels 1 to 75', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
        expect(points, `level ${page.level} ${skill} cap`).toBeLessThanOrEqual(20)
        for (const required of prereqs[skill] ?? []) {
          expect(
            page.skillTotals[required] ?? 0,
            `level ${page.level} ${skill} needs ${required}`,
          ).toBeGreaterThan(0)
        }
      }
    }
  })

  it('follows the post-respec level order to 78 points at level 75', () => {
    for (let level = 25; level <= 75; level += 1) {
      expect(pages[level - 1].skillSteps, `level ${level} skill count`).toHaveLength(1)
    }
    expect(pages[24].skillTotals['Battle Orders']).toBe(1)
    expect(pages[29].skillTotals['Battle Command']).toBe(1)
    expect(pages[30].skillTotals['Natural Resistance']).toBe(1)
    expect(pages[45].skillTotals.Frenzy, 'Frenzy at 46').toBe(19)
    expect(pages[54].skillTotals['Mace Mastery'], 'Mace Mastery at 55').toBe(19)
    expect(pages[67].skillTotals['Battle Orders'], 'Battle Orders at 68').toBe(14)

    const level75 = pages[74]
    const expectedTotals: Record<string, number> = {
      'Mace Mastery': 19,
      'Double Swing': 15,
      Frenzy: 19,
      Bash: 1,
      'Double Throw': 1,
      'Iron Skin': 1,
      Howl: 1,
      Shout: 1,
      Taunt: 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      'Battle Orders': 14,
      'Battle Cry': 1,
      'Battle Command': 1,
      'Natural Resistance': 1,
    }
    expect(level75.skillTotals).toEqual(expectedTotals)
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.respec).toBeUndefined()
  })
})

describe('frenzy-barbarian-sc stats', () => {
  const barbarianBase = { strength: 30, dexterity: 20, vitality: 25, energy: 10 }

  it('uses Barbarian base stats and keeps cumulative totals consistent at every level', () => {
    expect(CLASS_BASE_STATS.barbarian).toEqual(barbarianBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(barbarianBase)
      expect(page.characterStats, `level ${page.level} character stats`).toEqual({
        strength: page.baseStats.strength + page.statTotals.strength,
        dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
        vitality: page.baseStats.vitality + page.statTotals.vitality,
        energy: page.baseStats.energy + page.statTotals.energy,
      })
      const expectedSpent = (page.level - 1) * 5 + (page.level >= 25 ? 5 : 0)
      expect(allocationTotal(page.statTotals), `level ${page.level} statTotals total`).toBe(
        expectedSpent,
      )
      if (page.level === 1) {
        expect(page.statPoints.total, 'level 1 allocation total').toBe(0)
      } else if (page.level < 24) {
        expect(page.statPoints.total, `level ${page.level} allocation total`).toBe(5)
      } else if (page.level === 24) {
        expect(page.statPoints.total, 'level 24 this-level total').toBe(5)
        expect(page.statPoints.respecTotal, 'level 24 respec total').toBe(115)
      } else if (page.level === 25) {
        expect(page.statPoints.total, 'level 25 combined allocation').toBe(10)
      } else {
        expect(page.statPoints.total, `level ${page.level} allocation total`).toBe(5)
      }
    }
  })

  it('reallocates 115 stat points at the level 24 respec and matches character totals', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(24)
    expect(plan.respecAllocation).toEqual({
      strength: 11,
      dexterity: 15,
      vitality: 89,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(115)
    expect(plan.respecNote).toContain('115 stat points')
    expect(plan.respecNote).toContain('23 level-up points from levels 2 to 24')
    expect(plan.respecNote).toContain('11 into Strength')
    expect(plan.respecNote).toContain('15 into Dexterity')
    expect(plan.respecNote).toContain('89 into Vitality')
    expect(plan.respecNote).toContain('Energy at base 10')

    const level13 = pages[12]
    expect(level13.statPoints.allocation).toEqual({
      strength: 1,
      dexterity: 0,
      vitality: 4,
      energy: 0,
    })
    expect(level13.characterStats).toEqual({
      strength: 41,
      dexterity: 35,
      vitality: 59,
      energy: 10,
    })

    const level24 = pages[23]
    expect(level24.statTotals).toEqual({
      strength: 11,
      dexterity: 15,
      vitality: 89,
      energy: 0,
    })
    expect(allocationTotal(level24.statTotals)).toBe(115)
    expect(level24.characterStats).toEqual({
      strength: 41,
      dexterity: 35,
      vitality: 114,
      energy: 10,
    })
    expect(level24.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 115,
    })
    expect(level24.statRuleNote).toBe(plan.respecNote)
    expect(level24.actions[1]).toBe(
      'Use the free respec to reallocate 115 stat points: 89 points into Vitality and 15 into Dexterity and 11 into Strength.',
    )

    const level46 = pages[45]
    expect(level46.statTotals).toEqual({
      strength: 60,
      dexterity: 53,
      vitality: 117,
      energy: 0,
    })
    expect(allocationTotal(level46.statTotals)).toBe(230)
    expect(level46.characterStats).toEqual({
      strength: 90,
      dexterity: 73,
      vitality: 142,
      energy: 10,
    })
  })

  it('finishes level 75 with 375 stat points and the documented character totals', () => {
    const level75 = pages[74]
    expect(level75.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(level75.statTotals).toEqual({
      strength: 60,
      dexterity: 53,
      vitality: 262,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 90,
      dexterity: 73,
      vitality: 287,
      energy: 10,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')

    for (const rule of [...build.statPlan.early, ...build.statPlan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 23; level += 1) {
      expect(
        build.statPlan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 24; level <= 75; level += 1) {
      expect(
        build.statPlan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    const level25Rules = build.statPlan.late.filter(
      (rule) => 25 >= rule.fromLevel && 25 <= rule.toLevel,
    )
    expect(level25Rules.map((rule) => rule.id)).toEqual([
      'late-strength-honour-one',
      'late-lam-esen-vitality',
    ])
    expect(level25Rules.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)).toBe(10)

    expect(build.statPlan.statRationale.map((entry) => entry.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const entry of build.statPlan.statRationale) {
      expect(entry.why.trim(), `${entry.stat} why`).not.toBe('')
      expect(entry.why, `${entry.stat} em-dash`).not.toContain('\u2014')
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const rationale = build.statPlan.statRationale
    expect(rationale[0].why).toMatch(/41 covers Flails/)
    expect(rationale[0].why).toMatch(/125 covers Arreat's Face and Gore Rider/)
    expect(rationale[1].why).toMatch(/136 is the Phase Blade gate/)
    expect(rationale[1].why).toMatch(/no block target/)
    expect(rationale[2].why).toMatch(/Vitality gives 4 life per point/)
    expect(rationale[3].why).toMatch(/spends no points in Energy/)

    const reminder = build.statPlan.requirementReminder.join('\n')
    expect(build.statPlan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of build.statPlan.requirementReminder) {
      expect(line.trim(), 'empty reminder').not.toBe('')
      expect(line, 'reminder em-dash').not.toContain('\u2014')
    }
    expect(reminder).toMatch(
      /Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(
      /Level 24 respec totals with the class base: 41 Strength, 35 Dexterity, 114 Vitality and 10 Energy with 115 points spent/,
    )
    expect(reminder).toMatch(
      /Level 46 Honour mace setup: 90 base Strength plus 13 from gear for a 103 Strength Divine Scepter, 73 Dexterity for a Knout, 142 Vitality and 10 Energy with 230 points spent/,
    )
    expect(reminder).toMatch(
      /Level 75 totals with 375 allocated points: 90 Strength, 73 Dexterity, 287 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(/Phase Blade 25 Str \/ 136 Dex at level 54/)
    expect(reminder).toMatch(/Gore Rider War Boots 125 Str/)
    expect(reminder).toMatch(/Mercenary polearm bases: Bill 95 Str at level 25/)
  })
})

describe('frenzy-barbarian-sc sources, quests, milestones and wording', () => {
  it('resolves every source reference and uses all declared sources', () => {
    const referenced = new Set<string>()
    for (const ref of [...pages.flatMap((page) => collectRefs(page)), ...collectRefs(endgamePage)]) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      referenced.add(ref.sourceId)
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.at).toBeGreaterThanOrEqual(0)
        expect(ref.url.endsWith(`&t=${ref.at}s`), `${ref.sourceId} timestamp ${ref.url}`).toBe(true)
      } else if (source.kind === 'article') {
        expect(ref.url).toBe(source.url)
      }
    }
    expect([...referenced].sort()).toEqual([...sourceById.keys()].sort())

    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })

  it('includes the sourced quest reminders and valid milestone ranges', () => {
    const quests = build.milestones.quests
    expect(quests.map((quest) => quest.id)).toEqual([
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-izual',
      'early-akara-respec',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
    ])
    for (const quest of quests) {
      expect(quest.level, `${quest.id} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${quest.id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.name.trim(), `${quest.id} name`).not.toBe('')
      expect(quest.reward.trim(), `${quest.id} reward`).not.toBe('')
      expect(quest.action.trim(), `${quest.id} action`).not.toBe('')
      expect(quest.sources.length, `${quest.id} sources`).toBeGreaterThan(0)
      for (const ref of quest.sources) {
        expect(sourceById.has(ref.sourceId), `${quest.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    expect(byId.get('early-den-of-evil')?.level).toBe(5)
    expect(byId.get('early-radament')?.level).toBe(17)
    expect(byId.get('early-izual')?.level).toBe(23)
    expect(byId.get('early-akara-respec')?.level).toBe(24)
    expect(byId.get('early-lam-esen')?.level).toBe(25)
    expect(byId.get('early-larzuk-socket')?.level).toBe(30)
    expect(byId.get('early-anya')?.level).toBe(30)
    expect(byId.get('early-lam-esen')?.action).toMatch(/Vitality/)
    expect(byId.get('early-izual')?.action).toMatch(/Mace Mastery and Increased Stamina/)

    for (const shop of build.milestones.shops) {
      expect(shop.fromLevel, `${shop.id} from`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${shop.id} to`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.fromLevel, `${shop.id} range`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (const farm of build.milestones.farms) {
      expect(farm.fromLevel, `${farm.id} from`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${farm.id} to`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.fromLevel, `${farm.id} range`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (const note of build.milestones.notes) {
      expect(note.level, `${note.title} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `${note.title} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(build.milestones.notes.map((note) => note.level)).toContain(24)
    expect(build.milestones.notes.map((note) => note.level)).toContain(75)
  })
})
