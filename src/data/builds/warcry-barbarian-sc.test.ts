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

function requireWarcry(): CharacterBuild {
  const build = findBuildById('warcry-barbarian-sc')
  if (!build) throw new Error('Missing warcry-barbarian-sc build')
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

const build = requireWarcry()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('warcry-barbarian-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('warcry-barbarian-sc')
    expect(build.name).toBe('Warcry Singer Barbarian')
    expect(build.classId).toBe('barbarian')
    expect(build.mode).toBe('softcore')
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
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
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

describe('warcry-barbarian-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases.length).toBe(10)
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
          /create (?:your|the) barbarian/i,
        )
        expect(line, `historical wording in ${context}`).not.toMatch(
          /maxroll|mrllama|\bolder\b|\bnewer\b|\bprevious\b|\bused to\b|\bseason\s*\d+|\b20\d\d\b/i,
        )
        expect(line, `point allocation in ${context}`).not.toMatch(
          /\b(?:put|place|spend|allocate|assign)\b[^.]*\b(?:points?|dexterity|vitality|strength|energy)\b/i,
        )
        const withoutQuestReward = line.replace(
          /\bIzual \+2 skill points(?: reward)?\b/gi,
          'Izual quest reward',
        )
        expect(withoutQuestReward, `numbered point allocation in ${context}`).not.toMatch(
          /\b(?:1|one|\d+|all\s+5)\s+(?:skill\s+|stat\s+)?points?\b/i,
        )
        expect(line, `level-up point wording in ${context}`).not.toMatch(
          /\b(?:level[- ]up\s+)?points?\s+(?:every|each)\s+level\b|\bevery level[- ]up point\b|\blevel[- ]up point\b/i,
        )
      }
    }
  })

  it('phase 10 gives Anya, Izual and Warcries guidance without an Ancients skill reward', () => {
    expect(phases[9].id).toBe('hell-act3-act5')
    const phase = phases[9]
    const lines = [...phase.play, ...phase.wear, ...phase.lookFor]
    const text = lines.join('\n')
    for (const line of lines) {
      expect(line, `Ancients skill reward in ${line}`).not.toMatch(
        /Ancients[^.]*\+?2\s+skill\s+points?/i,
      )
      expect(line, `Ancients skills reward in ${line}`).not.toMatch(
        /Ancients[^.]*\+?2\s+to\s+skills/i,
      )
    }
    expect(text).toMatch(/Anya's \+10 all resistances/)
    expect(text).toMatch(/Izual \+2 skill points reward/)
    expect(text).toMatch(/\+Warcries grand charms/)
    expect(text).not.toMatch(/Ancients'? \+2 skills reward/i)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('warcry-barbarian-sc')
      expect(page.buildName).toBe('Warcry Singer Barbarian')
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Scepters x2', 'Bloodfist'])
    expect(level1.actions).toEqual([
      'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })
})

describe('warcry-barbarian-sc skill accounting', () => {
  it('levels from Bash and Mace Mastery through the melee plan to level 30', () => {
    expect(pages[0].skillSteps).toEqual([])
    expect(pages[0].skillTotals).toEqual({})

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Bash'])
    expect(level2.skillTotals).toEqual({ Bash: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Bash.')

    const level4 = pages[3]
    expect(level4.skillTotals['Mace Mastery']).toBe(2)
    expect(level4.skillTotals.Bash).toBe(2)
    expect(level4.actions).toContain('Put 1 skill point into Mace Mastery.')
    expect(level4.actions).toContain('Put the Den of Evil quest point into Bash.')
    expect(level4.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)

    const level15 = pages[14]
    const radament = level15.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Howl')
    expect(level15.actions).toContain('Put the Radament quest point into Howl.')
    expect(level15.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)

    const level24 = pages[23]
    const izual24 = level24.skillSteps.find((step) => step.quest === 'izual')
    expect(izual24?.skill).toBe('Frenzy')
    expect(level24.actions).toContain('Put the Izual quest point into Frenzy.')
    expect(level24.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)

    const level25 = pages[24]
    const izual25 = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual25?.skill).toBe('Battle Orders')
    expect(level25.skillPoints.questTotal).toBe(4)
    expect(level25.actions.some((action) => /^Complete Lam Esen/.test(action))).toBe(true)

    const level30 = pages[29]
    expect(level30.skillTotal).toBe(33)
    expect(level30.skillTotals).toEqual({
      Bash: 9,
      'Mace Mastery': 3,
      'Double Swing': 6,
      Leap: 1,
      'Leap Attack': 1,
      Taunt: 1,
      'Battle Cry': 1,
      'Increased Stamina': 1,
      Shout: 1,
      'Double Throw': 1,
      Frenzy: 2,
      'Battle Orders': 2,
      'Increased Speed': 1,
      'War Cry': 1,
      'Battle Command': 1,
      Howl: 1,
    })
  })

  it('handles the level 31 respec with 34 legal points including all prerequisites', () => {
    const level31 = pages[30]
    const expectedTotals: Record<string, number> = {
      Leap: 1,
      'Leap Attack': 1,
      Concentrate: 1,
      Whirlwind: 1,
      Bash: 1,
      Stun: 1,
      'Mace Mastery': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      'Iron Skin': 1,
      'Natural Resistance': 1,
      Howl: 1,
      Taunt: 1,
      Shout: 1,
      'Battle Cry': 9,
      'Battle Orders': 8,
      'Battle Command': 1,
      'War Cry': 2,
    }
    expect(groupSkillSteps(level31.skillSteps)).toEqual(expectedTotals)
    expect(level31.skillTotals).toEqual(expectedTotals)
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
    expect(level31.respec).toBeDefined()
    expect(level31.respec?.level).toBe(31)
    expect(level31.respec?.totalPoints).toBe(34)
    expect(level31.respec?.note).toContain('34 points')
    expect(level31.respec?.note).toContain('30 level-up points from levels 2 to 31')
    expect(level31.respec?.note).toContain('four Normal quest points')
    expect(level31.respec?.note).toContain(
      'seven prerequisite points Maxroll\'s printed list omits (Bash, Stun, Howl, Taunt, Shout, Iron Skin and Increased Stamina)',
    )
    expect(level31.respec?.sources.length).toBeGreaterThan(0)
    expect(level31.skillPoints.totalAvailable).toBe(level31.level - 1 + 4)

    const respecAction = level31.actions[0]
    expect(respecAction).toMatch(/^Use the free Akara respec to reallocate 34 skill points:/)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(respecAction, `level 31 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level31.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level31.actions).toContain(
      'Complete Larzuk socket reward (Act 5 Quest 1) in Act 5: Use the Normal socket reward on one white Crystal Sword from Normal Cows for 4 sockets, then keep the second Crystal Sword for the Nightmare Act 5 socket quest.',
    )
    expect(level31.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75 and totals 78 points', () => {
    for (let level = 32; level <= 47; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['War Cry'])
      expect(page.skillTotals['War Cry'], `level ${level} War Cry`).toBe(level - 29)
    }
    for (let level = 48; level <= 56; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Battle Cry'])
      expect(page.skillTotals['Battle Cry'], `level ${level} Battle Cry`).toBe(level - 38)
    }
    for (let level = 57; level <= 72; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Taunt'])
      expect(page.skillTotals.Taunt, `level ${level} Taunt`).toBe(level - 55)
    }
    for (let level = 73; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Howl'])
      expect(page.skillTotals.Howl, `level ${level} Howl`).toBe(level - 71)
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      'War Cry': 18,
      'Battle Cry': 18,
      Taunt: 17,
      'Battle Orders': 8,
      Howl: 4,
      'Battle Command': 1,
      Shout: 1,
      Bash: 1,
      Stun: 1,
      Concentrate: 1,
      Leap: 1,
      'Leap Attack': 1,
      Whirlwind: 1,
      'Mace Mastery': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      'Iron Skin': 1,
      'Natural Resistance': 1,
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
        const respecQuestFiltered = Boolean(page.respec) && quest.id === 'mid-akara-respec'
        expect(
          hasCompleteAction,
          `level ${page.level} ${quest.name} completion action`,
        ).toBe(!linkedSkillStep && !respecQuestFiltered)
      }
    }
  })
})

describe('warcry-barbarian-sc stats', () => {
  const barbarianBase = { strength: 30, dexterity: 20, vitality: 25, energy: 10 }

  it('uses Barbarian base stats and allocates 5 stat points per level plus 5 Lam Esen at 25', () => {
    expect(CLASS_BASE_STATS.barbarian).toEqual(barbarianBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(barbarianBase)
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

  it('meets the early Flail benchmark at level 13 and the respec totals at level 31', () => {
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

    const level25 = pages[24]
    expect(level25.statTotals).toEqual({
      strength: 11,
      dexterity: 15,
      vitality: 99,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 41,
      dexterity: 35,
      vitality: 124,
      energy: 10,
    })

    const level31 = pages[30]
    expect(level31.statTotals).toEqual({
      strength: 13,
      dexterity: 40,
      vitality: 102,
      energy: 0,
    })
    expect(allocationTotal(level31.statTotals)).toBe(155)
    expect(level31.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 2, vitality: 3, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 155,
    })
    expect(level31.characterStats).toEqual({
      strength: 43,
      dexterity: 60,
      vitality: 127,
      energy: 10,
    })
    expect(level31.actions).toContain(
      'Use the free respec to reallocate 155 stat points: 102 points into Vitality and 40 into Dexterity and 13 into Strength.',
    )
  })

  it('matches the level 32 to 75 stat progression and the 375-point level 75 totals', () => {
    for (let level = 31; level <= 36; level += 1) {
      expect(pages[level - 1].statPoints.allocation, `level ${level} allocation`).toEqual({
        strength: 0,
        dexterity: 2,
        vitality: 3,
        energy: 0,
      })
    }
    for (let level = 37; level <= 75; level += 1) {
      expect(pages[level - 1].statPoints.allocation, `level ${level} allocation`).toEqual({
        strength: 0,
        dexterity: 0,
        vitality: 5,
        energy: 0,
      })
    }

    const level32 = pages[31]
    expect(level32.statTotals).toEqual({
      strength: 13,
      dexterity: 42,
      vitality: 105,
      energy: 0,
    })
    expect(level32.actions).toContain('Put 3 points into Vitality and 2 into Dexterity.')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 13,
      dexterity: 50,
      vitality: 312,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 43,
      dexterity: 70,
      vitality: 337,
      energy: 10,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
  })

  it('defines four non-derived stat rationales in order with valid sources', () => {
    const plan = build.statPlan
    expect(plan.statRationale).toHaveLength(4)
    expect(plan.statRationale.map((item) => item.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const entry of plan.statRationale) {
      expect(entry.why.trim(), `${entry.stat} why`).not.toBe('')
      expect(entry.why, `${entry.stat} em-dash`).not.toContain('\u2014')
      expect(entry.derived, `${entry.stat} derived`).not.toBe(true)
      expect(entry.why, `${entry.stat} meta wording`).not.toMatch(
        /no source mentions it|unsourced|source gap|Trap Assassin/i,
      )
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(plan.statRationale[0].why).toMatch(/War Cry damage scales with skill level/i)
    expect(plan.statRationale[0].why).toMatch(/Crystal Sword/)
    expect(plan.statRationale[1].why).toMatch(/War Cry always hits/i)
    expect(plan.statRationale[1].why).toMatch(/70 Dexterity/)
    expect(plan.statRationale[2].why).toMatch(/4 life per point/i)
    expect(plan.statRationale[2].why).toMatch(/337 Vitality/)
    expect(plan.statRationale[3].why).toMatch(/Base 10 Energy/i)
    expect(plan.statRationale[3].why).toMatch(/Insight/)

    const firstPage = pages[0]
    for (const page of pages) {
      expect(page.statRationale, `level ${page.level} rationale`).toEqual(firstPage.statRationale)
      const pageKeys = new Set(page.sources.map(refKey))
      for (const entry of page.statRationale) {
        for (const ref of entry.sources) {
          expect(
            pageKeys.has(refKey(ref)),
            `level ${page.level} page source for ${entry.stat} ${refKey(ref)}`,
          ).toBe(true)
        }
      }
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })

  it('defines stat rules, descriptions and a requirement reminder with the expected gear numbers', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(31)
    expect(plan.respecAllocation).toEqual({
      strength: 13,
      dexterity: 40,
      vitality: 102,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(155)
    expect(plan.respecNote).toContain('155 stat points')
    expect(plan.respecNote).toContain('13 into Strength')
    expect(plan.respecNote).toContain('40 into Dexterity')
    expect(plan.respecNote).toContain('102 into Vitality')
    expect(plan.respecNote).toContain('Energy stays at base 10')

    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.allocation, `${rule.id} allocation`).toBeDefined()
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(rule.description, `${rule.id} em-dash`).not.toContain('\u2014')
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const level25Rules = plan.early.filter(
      (rule) => 25 >= rule.fromLevel && 25 <= rule.toLevel,
    )
    expect(level25Rules, 'level 25 early rules').toHaveLength(2)
    expect(level25Rules.map((rule) => rule.id)).toEqual([
      'early-vitality-four',
      'early-lam-esen-vitality',
    ])
    expect(level25Rules.reduce((sum, rule) => sum + allocationTotal(rule.allocation), 0)).toBe(10)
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

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'reminder em-dash').not.toContain('\u2014')
      expect(line, 'reminder meta wording').not.toMatch(
        /no source mentions it|unsourced|source gap|Trap Assassin|mode ['"]/i,
      )
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Barbarian base stats: 30 Strength, 20 Dexterity, 25 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(/Vitality gives 4 life per point/)
    expect(reminder).toMatch(/Lam Esen's Tome in Act 3 Normal gives 5 stat points/)
    expect(reminder).toMatch(/10 Nightmare and Hell Lam Esen points \(5 per difficulty\)/)
    expect(reminder).toMatch(/Early Flail benchmark: 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(
      /Level 31 respec totals with the class base: 43 Strength, 60 Dexterity, 127 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(
      /ending at 43 Strength, 70 Dexterity, 337 Vitality and 10 Energy with 375 points spent/,
    )
    expect(reminder).toMatch(/Crystal Sword 43 Strength/)
    expect(reminder).toMatch(/Broad Sword 48 Strength/)
    expect(reminder).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Dimensional Blade 85 Strength and 60 Dexterity at level 25/)
    expect(reminder).toMatch(/Phase Blade 25 Strength and 136 Dexterity at level 54/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Knout 82 Strength and 73 Dexterity at level 25/)
    expect(reminder).toMatch(/Scourge 125 Strength and 77 Dexterity at level 57/)
    expect(reminder).toMatch(/Monarch 156 Strength at level 54/)
    expect(reminder).toMatch(/Aegis 219 Strength at level 59/)
    expect(reminder).toMatch(/Bone Shield 25 Strength/)
    expect(reminder).toMatch(/Kite Shield 47/)
    expect(reminder).toMatch(/Large Shield 34/)
    expect(reminder).toMatch(/Tower Shield 75/)
    expect(reminder).toMatch(/Mage Plate 55 at level 25/)
    expect(reminder).toMatch(/Dusk Shroud 77 at level 49/)
    expect(reminder).toMatch(/Archon Plate 103 at level 63/)
    expect(reminder).toMatch(/Shako 50 Strength at level 43/)
    expect(reminder).toMatch(/Slayer Guard 118 Strength at level 40/)
    expect(reminder).toMatch(/Avenger Guard 65 Strength at level 18/)
    expect(reminder).toMatch(/Demonhide Sash 20 Strength at level 24/)
    expect(reminder).toMatch(/Spiderweb Sash 50 at level 46/)
    expect(reminder).toMatch(/Mithril Coil 106 at level 56/)
    expect(reminder).toMatch(/Troll Belt 151 at level 62/)
    expect(reminder).toMatch(/Scythe 41 Strength and 41 Dexterity/)
    expect(reminder).toMatch(/Bill 95 Strength at level 25/)
    expect(reminder).toMatch(/Thresher 152 Strength and 118 Dexterity at level 53/)
    expect(reminder).toMatch(/Cryptic Axe 165 Strength and 103 Dexterity at level 59/)
    expect(reminder).toMatch(/Great Poleaxe 179 Strength and 99 Dexterity at level 63/)
    expect(reminder).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)
    expect(reminder).toMatch(
      /Endgame Strength options: 50 for Harlequin Crest, 55 for a Mage Plate Enigma, 118 for Arreat's Face, 151 for an Echoing Destroyer Helm, 156 for a Spirit Monarch or Stormshield/,
    )
  })
})

describe('warcry-barbarian-sc quests, milestones and wording', () => {
  it('includes the required quest reminders and rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-izual',
      'early-lam-esen',
      'early-anya',
      'early-larzuk-socket',
      'mid-akara-respec',
      'mid-charsi-imbue',
      'late-anya-hell',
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
    expect(`${radament?.action}`).toMatch(/Radament/i)
    expect(`${radament?.action}`).not.toMatch(/vendor|discount/i)

    const izual = byId.get('early-izual')
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(`${lamEsen?.action}`).toMatch(/Lam Esen's Tome/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/i)

    const anya = byId.get('early-anya')
    expect(anya?.reward).toBe('+10% to all resistances.')
    expect(`${anya?.action}`).toMatch(/Frozen River/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal Sword/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(31)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/level 31/i)

    const charsi = byId.get('mid-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/belt|Malice/i)

    const anyaHell = byId.get('late-anya-hell')
    expect(anyaHell?.level).toBe(72)
    expect(anyaHell?.reward).toBe('+10% to all resistances.')
    expect(`${anyaHell?.action}`).toMatch(/Act 5 Hell/i)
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
        /mode\s*['"](?:softcore|hardcore)['"]/i,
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
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
