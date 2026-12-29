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

function requireTrapsin(): CharacterBuild {
  const build = findBuildById('trapsin-hc')
  if (!build) throw new Error('Missing trapsin-hc build')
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

const build = requireTrapsin()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('trapsin-hc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('trapsin-hc')
    expect(build.name).toBe('Trap Assassin')
    expect(build.classId).toBe('assassin')
    expect(build.mode).toBe('hardcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')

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

    expect(build.playstyleTags.length).toBeGreaterThan(0)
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

describe('trapsin-hc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases.length).toBeGreaterThan(0)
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
      }
    }
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('trapsin-hc')
      expect(page.buildName).toBe('Trap Assassin')
      expect(page.classId).toBe('assassin')
      expect(page.mode).toBe('hardcore')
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Stealth', 'Leaf'])
    expect(level1.actions).toContain(
      'Create the Assassin on Hardcore and Normal, start Act 1 and clear the Den of Evil.',
    )

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('trapsin-hc skill accounting', () => {
  it('puts Fire Blast at level 2, the Den of Evil point into Claw Mastery and sets Burst of Speed / Wake of Fire caps', () => {
    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(level2.skillTotals).toEqual({ 'Fire Blast': 1 })
    expect(level2.actions).toContain('Put 1 skill point into Fire Blast.')

    const level5 = pages[4]
    const clawMastery = level5.skillSteps.find((step) => step.skill === 'Claw Mastery')
    expect(clawMastery).toMatchObject({ quest: 'den-of-evil' })
    expect(level5.skillTotals['Claw Mastery']).toBe(1)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Claw Mastery.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level11 = pages[10]
    expect(level11.skillTotals['Burst of Speed']).toBe(5)

    const level14 = pages[13]
    expect(level14.skillTotals['Wake of Fire']).toBe(3)
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Fire Blast')
    expect(level14.actions).toContain('Put the Radament quest point into Fire Blast.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level25 = pages[24]
    const izual = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Fire Blast')
    expect(izual?.count).toBe(2)
    expect(level25.actions).toContain('Put both Izual quest points into Fire Blast.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level25.skillPoints.questTotal).toBe(4)

    const level31 = pages[30]
    expect(level31.skillTotals['Wake of Fire']).toBe(20)
  })

  it('handles the level 38 respec with exactly 41 allocated skill points', () => {
    const level38 = pages[37]
    const expectedTotals: Record<string, number> = {
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
      'Fire Blast': 1,
      'Shock Web': 1,
      'Burst of Speed': 3,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Lightning Sentry': 15,
      'Death Sentry': 9,
      'Charged Bolt Sentry': 8,
    }
    expect(groupSkillSteps(level38.skillSteps)).toEqual(expectedTotals)
    expect(level38.skillTotals).toEqual(expectedTotals)
    expect(level38.skillTotal).toBe(41)
    expect(level38.skillPoints.respec).toBe(true)
    expect(level38.skillPoints.respecTotal).toBe(41)
    expect(level38.respec).toBeDefined()
    expect(level38.respec?.level).toBe(38)
    expect(level38.respec?.totalPoints).toBe(41)
    expect(level38.respec?.note).toContain('41 points')
    expect(level38.respec?.note).toContain('37 level-up points')
    expect(level38.respec?.note).toContain('four Normal quest points')
    expect(level38.respec?.sources.length).toBeGreaterThan(0)
    expect(
      level38.actions.some((action) =>
        /^Use the free Akara respec to reallocate 41 skill points:/.test(action),
      ),
    ).toBe(true)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(
        level38.actions[0],
        `level 38 respec action lists ${skill} ${count}`,
      ).toContain(`${skill} ${count}`)
    }
    expect(level38.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level38.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75', () => {
    for (let level = 39; level <= 43; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Lightning Sentry',
      ])
      expect(page.skillTotals['Lightning Sentry'], `level ${level} LS`).toBe(level - 23)
    }
    expect(pages[42].skillTotals['Lightning Sentry']).toBe(20)

    for (let level = 44; level <= 55; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Charged Bolt Sentry',
      ])
      expect(page.skillTotals['Charged Bolt Sentry'], `level ${level} CBS`).toBe(level - 35)
    }
    expect(pages[54].skillTotals['Charged Bolt Sentry']).toBe(20)

    for (let level = 56; level <= 74; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Shock Web'])
      expect(page.skillTotals['Shock Web'], `level ${level} SW`).toBe(level - 54)
    }
    expect(pages[73].skillTotals['Shock Web']).toBe(20)

    const level75 = pages[74]
    expect(level75.skillSteps.map((step) => step.skill)).toEqual(['Fire Blast'])
    expect(level75.skillTotals['Fire Blast']).toBe(2)
    expect(level75.skillTotals).toEqual({
      'Lightning Sentry': 20,
      'Charged Bolt Sentry': 20,
      'Shock Web': 20,
      'Death Sentry': 9,
      'Fire Blast': 2,
      'Burst of Speed': 3,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
  })

  it('never exceeds 20 points in any skill across levels 1 to 75', () => {
    for (const page of pages) {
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

describe('trapsin-hc stats', () => {
  const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }

  it('uses Assassin base stats and gives 5 stat points per level plus 5 Lam Esen points at level 25', () => {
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
        expect(allocationTotal(page.statPoints.allocation), 'level 25 Lam Esen points').toBe(10)
        expect(page.statPoints.allocation).toEqual({
          strength: 3,
          dexterity: 0,
          vitality: 7,
          energy: 0,
        })
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(
          5,
        )
      }
    }
    expect(pages[24].statTotals).toEqual({
      strength: 23,
      dexterity: 0,
      vitality: 92,
      energy: 10,
    })
  })

  it('matches the level 38 respec and level 75 character stats', () => {
    const level38 = pages[37]
    expect(level38.statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 162,
      energy: 0,
    })
    expect(allocationTotal(level38.statTotals)).toBe(190)
    expect(level38.statPoints.respec).toBe(true)
    expect(level38.statPoints.respecTotal).toBe(190)
    expect(level38.actions).toContain(
      'Use the free respec to reallocate 190 stat points: 162 points into Vitality and 28 into Strength.',
    )
    expect(level38.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 182,
      energy: 25,
    })

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 347,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 48,
      dexterity: 20,
      vitality: 367,
      energy: 25,
    })
  })

  it('defines stat rules, descriptions, sources and the requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(38)
    expect(plan.respecAllocation).toEqual({
      strength: 28,
      dexterity: 0,
      vitality: 162,
      energy: 0,
    })
    expect(plan.respecNote).toMatch(/190 stat points/)
    expect(plan.respecNote).toMatch(/28 Strength/)
    expect(plan.respecNote).toMatch(/48 total/)
    expect(plan.respecNote).toMatch(/Kite Shield/)
    expect(plan.respecNote).toMatch(/162 into Vitality for 182 Vitality total/)
    expect(plan.respecNote).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(plan.respecNote).toMatch(/belong on the Endgame page and go into Vitality/)

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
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
    expect(lamEsenRule?.description).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(lamEsenRule?.description).toMatch(/carry into the level 38 respec/)
    for (let level = 2; level <= 37; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 38; level <= 75; level += 1) {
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
    expect(reminder).toMatch(/Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy/)
    expect(reminder).toMatch(/Broad Sword 48/)
    expect(reminder).toMatch(/Kite Shield 47/)
    expect(reminder).toMatch(/Greater Talons 79\/79 level 37/)
    expect(reminder).toMatch(/Greater Claws 76\/76 level 33/)
    expect(reminder).toMatch(/Quhab 57\/57 level 21/)
    expect(reminder).toMatch(/Suwayyah 99\/99/)
    const longSwordReminder = plan.requirementReminder.find((line) =>
      /Long Sword Spirit needs/.test(line),
    )
    expect(longSwordReminder, 'Long Sword requirement reminder').toBeDefined()
    expect(longSwordReminder).toMatch(/55 Strength and 39 Dexterity/)
    expect(longSwordReminder).toMatch(/39 Dexterity costs 19 points over the base 20/)
    expect(longSwordReminder).toMatch(
      /55 Strength costs 7 more than the 48 Strength Broad Sword baseline/,
    )
    expect(longSwordReminder).toMatch(/about 26 points total out of Vitality/)
    expect(longSwordReminder).toMatch(/lays traps slightly faster/i)
    const lamEsenReminder = plan.requirementReminder.find((line) => /Lam Esen's Tome/.test(line))
    expect(lamEsenReminder, 'Lam Esen requirement reminder').toBeDefined()
    expect(lamEsenReminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(lamEsenReminder).toMatch(/They are included at level 25 and carried into the level 38 respec/)
    expect(lamEsenReminder).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(lamEsenReminder).toMatch(/Endgame page and go into Vitality/)
    expect(lamEsenReminder).toMatch(/game quest reward/i)
    expect(lamEsenReminder).not.toMatch(/5 extra stat points in each difficulty|not counted in (?:the )?level totals/)
    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })
})

describe('trapsin-hc quests, milestones and Hardcore guidance', () => {
  it('includes the required quest reminders with direct wording and no Lam Esen', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
      'late-charsi-imbue',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }

    const den = byId.get('early-den-of-evil')
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)
    expect(`${radament?.action}`).toMatch(/Radament/i)

    const izual = byId.get('early-izual')
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal or Broad Sword/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(38)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Lightning Sentry and Death Sentry/i)

    const charsi = byId.get('late-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/gloves, boots or a helm/i)

    const anya = byId.get('early-anya')
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)

    expect(quests.some((quest) => /lam esen/i.test(quest.name))).toBe(false)
  })

  it('contains the Hardcore safety facts across phases, notes and endgame', () => {
    const phaseText = phases
      .flatMap((phase) => [...phase.play, ...phase.wear, ...phase.lookFor])
      .join(' ')
    const noteText = build.milestones.notes.map((note) => `${note.title} ${note.text}`).join(' ')
    const endgameText = collectStrings(endgamePage.endgame).join(' ')
    const allText = [phaseText, noteText, endgameText].join(' ')

    expect(allText).toMatch(/resistances?(?: are)? (?:capped )?at 75%|75%.*resistan|resistan.*75%/i)
    expect(allText).toMatch(/level 38 to 40|enter Hell at 65 or higher|65 or higher/i)
    expect(allText).toMatch(/Reset the Ancients if Talic or Korlic is lightning immune/i)
    expect(allText).toMatch(/Fanaticism or Might/i)
    expect(allText).toMatch(/Mind Blast/)
    expect(allText).toMatch(/Cloak of Shadows/)
    expect(allText).toMatch(/Dolls/i)
    expect(allText).toMatch(/thawing/i)
    expect(allText).toMatch(/antidote/i)
    expect(allText).toMatch(/mercenary tank/i)

    expect(phaseText).toMatch(/thawing and antidote potions/i)
    expect(phaseText).toMatch(/Mind Blast and Cloak of Shadows/i)
    expect(noteText).toMatch(/Ancients reset rules/i)
    expect(noteText).toMatch(/Stygian Dolls/i)
    expect(endgameText).toMatch(/Hardcore priorities/i)
    expect(endgameText).toMatch(/Mind Blast and Cloak of Shadows/i)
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
      expect(text, `quest-log placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /quest log/i,
      )
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"]hardcore['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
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
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
