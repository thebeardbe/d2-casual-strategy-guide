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
  derived?: boolean
  note?: string
}

function requireWhirlwind(): CharacterBuild {
  const build = findBuildById('whirlwind-barbarian-sc')
  if (!build) throw new Error('Missing whirlwind-barbarian-sc build')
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

const build = requireWhirlwind()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('whirlwind-barbarian-sc metadata and overview', () => {
  it('has the expected build identity, version list and metadata', () => {
    expect(build.id).toBe('whirlwind-barbarian-sc')
    expect(build.name).toBe('Whirlwind Barbarian')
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

describe('whirlwind-barbarian-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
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
      for (const ref of collectRefs(phase.sources)) {
        expect(sourceById.has(ref.sourceId), `${phase.id} source ${ref.sourceId}`).toBe(true)
      }
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
        expect(line, `desk command in ${context}`).not.toMatch(/at the desk/i)
        expect(line, `create command in ${context}`).not.toMatch(
          /create (?:your|the) barbarian/i,
        )
        expect(line, `historical wording in ${context}`).not.toMatch(
          /maxroll|mrllama|\bolder\b|\bnewer\b|\bused to\b|\bpreviously\b|\bseason\s*\d+|\b20\d\d\b/i,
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
    const hellLatePhase = phases.find((phase) => phase.id === 'hell-acts3-5')
    expect(hellLatePhase, 'Hell Acts 3 to 5 phase').toBeDefined()
    expect(hellLatePhase?.wear.join(' ')).toMatch(/Berserk unlocked/)
    const hellEarlyPhase = phases.find((phase) => phase.id === 'hell-acts1-2')
    expect(hellEarlyPhase, 'Hell Acts 1 and 2 phase').toBeDefined()
    const hellEarlyPlay = hellEarlyPhase?.play.join(' ') ?? ''
    expect(hellEarlyPlay).toMatch(/skip physical immunes until Berserk unlocks at level 75/)
    expect(hellEarlyPlay).toMatch(/mercenary Lawbringer for Decrepify/)
    expect(hellEarlyPlay).not.toMatch(/use Berserk before (?:level )?75/i)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('whirlwind-barbarian-sc')
      expect(page.buildName).toBe('Whirlwind Barbarian')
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Scepter', 'Second Scepter'])
    expect(level1.actions).toEqual([
      'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level15 = pages[14]
    expect(level15.gear.map((item) => item.item)).toContain('Malice')

    const level27 = pages[26]
    expect(level27.gear.map((item) => item.item)).toContain('Insight')

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.gear.map((item) => item.item)).toEqual([
      "The Reaper's Toll",
      'Bone Break',
      'Hellfire Torch',
    ])
  })
})

describe('whirlwind-barbarian-sc skill accounting', () => {
  it('follows the Double Swing and Frenzy leveling plan with Normal quest point placements', () => {
    expect(pages[0].skillSteps).toEqual([])
    expect(pages[0].skillTotals).toEqual({})
    expect(pages[0].actions).toEqual([
      'Create the Barbarian on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Bash'])
    expect(level2.skillTotals).toEqual({ Bash: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Bash.')

    const level4 = pages[3]
    expect(level4.skillTotals).toEqual({ Bash: 1, 'Mace Mastery': 3 })
    expect(level4.actions).toContain('Put 1 skill point into Mace Mastery.')
    expect(level4.actions).toContain('Put the Den of Evil quest point into Mace Mastery.')
    expect(level4.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level4.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    const level5 = pages[4]
    expect(level5.skillSteps).toEqual([])
    expect(level5.skillTotal).toBe(4)

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Double Swing', 'Leap'])
    expect(level6.skillTotal).toBe(6)

    const level15 = pages[14]
    const radament = level15.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Howl')
    expect(level15.skillTotals['Mace Mastery']).toBe(7)
    expect(level15.actions).toContain('Put the Radament quest point into Howl.')
    expect(level15.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level15.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    const level19 = pages[18]
    expect(
      level19.actions.some((action) =>
        action.startsWith('Complete Charsi imbue (Act 1 Quest 3) in Act 1:'),
      ),
    ).toBe(true)

    const level24 = pages[23]
    const izual24 = level24.skillSteps.find((step) => step.quest === 'izual')
    expect(izual24?.skill).toBe('Frenzy')
    expect(level24.actions).toContain('Put the Izual quest point into Frenzy.')
    expect(level24.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level24.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level24.skillTotal).toBe(26)

    const level25 = pages[24]
    const izual25 = level25.skillSteps.find((step) => step.quest === 'izual')
    expect(izual25?.skill).toBe('Battle Orders')
    expect(level25.actions).toContain('Put the Izual quest point into Battle Orders.')
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
    expect(
      level25.actions.some((action) => action.startsWith("Complete Lam Esen's Tome in Act 3:")),
    ).toBe(true)
    expect(level25.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 1,
      newTotal: 2,
      questTotal: 4,
      totalAvailable: 28,
    })
    expect(level25.skillTotal).toBe(28)

    const level30 = pages[29]
    expect(level30.skillTotals['Mace Mastery']).toBe(10)
    expect(level30.skillTotals.Whirlwind).toBe(1)
    expect(level30.skillTotals['Battle Command']).toBe(1)
    expect(level30.skillTotal).toBe(33)
    expect(level30.skillTotals).toEqual({
      Bash: 1,
      'Mace Mastery': 10,
      'Double Swing': 5,
      Leap: 1,
      Stun: 1,
      Howl: 1,
      Taunt: 1,
      'Leap Attack': 1,
      Concentrate: 1,
      'Battle Cry': 1,
      'Increased Stamina': 1,
      Shout: 1,
      'Double Throw': 1,
      Frenzy: 2,
      'Battle Orders': 2,
      'Increased Speed': 1,
      Whirlwind: 1,
      'Battle Command': 1,
    })
  })

  it('handles the level 31 respec with 34 legal points including prerequisites', () => {
    const level31 = pages[30]
    const expectedTotals: Record<string, number> = {
      Whirlwind: 2,
      'Blade Mastery': 10,
      'Double Swing': 5,
      Frenzy: 2,
      Bash: 1,
      Stun: 1,
      Concentrate: 1,
      Leap: 1,
      'Leap Attack': 1,
      'Double Throw': 1,
      Howl: 1,
      Taunt: 1,
      'Battle Cry': 1,
      Shout: 1,
      'Battle Orders': 2,
      'Battle Command': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
    }
    expect(groupSkillSteps(level31.skillSteps)).toEqual(expectedTotals)
    expect(level31.skillTotals).toEqual(expectedTotals)
    expect(level31.skillTotal).toBe(34)
    expect(level31.skillTotal).toBe(level31.level - 1 + level31.skillPoints.questTotal)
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
    expect(level31.respec?.note).toContain('4 Normal quest points')
    expect(level31.respec?.note).toContain(
      '(Bash, Stun, Concentrate, Leap, Double Throw, Howl, Taunt, Shout and Increased Stamina)',
    )
    expect(level31.respec?.sources.length).toBeGreaterThan(0)

    const respecAction = level31.actions[0]
    expect(respecAction).toMatch(/^Use the free Akara respec to reallocate 34 skill points:/)
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(respecAction, `level 31 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level31.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level31.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75 and totals 78 points', () => {
    for (let level = 32; level <= 48; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Whirlwind'])
      expect(page.skillTotals.Whirlwind, `level ${level} Whirlwind`).toBe(level - 29)
    }
    for (let level = 49; level <= 58; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Blade Mastery',
      ])
      expect(page.skillTotals['Blade Mastery'], `level ${level} Blade Mastery`).toBe(level - 38)
    }
    for (let level = 59; level <= 71; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([
        'Battle Orders',
      ])
      expect(page.skillTotals['Battle Orders'], `level ${level} Battle Orders`).toBe(level - 56)
      expect(page.skillSteps[0].note, `level ${level} Battle Orders note`).toContain(
        'Max Battle Orders next; 5 of the 8 Nightmare and Hell quest points finish Battle Orders to 20 on the Endgame page.',
      )
    }
    for (const [level, skill] of [
      [72, 'Find Potion'],
      [73, 'Find Item'],
      [74, 'Grim Ward'],
      [75, 'Berserk'],
    ] as const) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual([skill])
      expect(page.skillTotals[skill], `level ${level} ${skill}`).toBe(1)
    }

    const level58 = pages[57]
    expect(level58.skillTotals['Blade Mastery']).toBe(20)
    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Whirlwind: 19,
      'Blade Mastery': 20,
      'Battle Orders': 15,
      'Double Swing': 5,
      Frenzy: 2,
      Bash: 1,
      Stun: 1,
      Concentrate: 1,
      Leap: 1,
      'Leap Attack': 1,
      'Double Throw': 1,
      Howl: 1,
      Taunt: 1,
      'Battle Cry': 1,
      Shout: 1,
      'Battle Command': 1,
      'Increased Stamina': 1,
      'Increased Speed': 1,
      'Find Potion': 1,
      'Find Item': 1,
      'Grim Ward': 1,
      Berserk: 1,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillTotal).toBe(74 + 4)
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
      expect(page.skillTotal, `level ${page.level} total`).toBeLessThanOrEqual(
        page.skillPoints.totalAvailable,
      )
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

describe('whirlwind-barbarian-sc stats', () => {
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

  it('meets the early Flail benchmark at level 13 and the level 25 totem allocation', () => {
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
    expect(level13.statRuleNote).toMatch(/Level 13:/)
    expect(level13.statRuleNote).toMatch(/41 Strength and 35 Dexterity/)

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
    expect(level25.statRuleNote).toMatch(/Level 25: put all five level-up points into Vitality/)
    expect(level25.statRuleNote).toMatch(/Lam Esen's Tome/)
  })

  it('matches the level 31 respec and level 75 character stats', () => {
    const level31 = pages[30]
    expect(level31.statTotals).toEqual({
      strength: 11,
      dexterity: 15,
      vitality: 129,
      energy: 0,
    })
    expect(allocationTotal(level31.statTotals)).toBe(155)
    expect(level31.statPoints).toMatchObject({
      allocation: { strength: 0, dexterity: 0, vitality: 5, energy: 0 },
      total: 5,
      respec: true,
      respecTotal: 155,
    })
    expect(level31.characterStats).toEqual({
      strength: 41,
      dexterity: 35,
      vitality: 154,
      energy: 10,
    })
    expect(level31.actions).toContain(
      'Use the free respec to reallocate 155 stat points: 129 points into Vitality and 15 into Dexterity and 11 into Strength.',
    )
    expect(level31.statRuleNote).toBe(build.statPlan.respecNote)

    for (let level = 32; level <= 33; level += 1) {
      expect(pages[level - 1].statPoints.allocation, `level ${level} allocation`).toEqual({
        strength: 0,
        dexterity: 5,
        vitality: 0,
        energy: 0,
      })
    }
    for (let level = 34; level <= 75; level += 1) {
      expect(pages[level - 1].statPoints.allocation, `level ${level} allocation`).toEqual({
        strength: 0,
        dexterity: 0,
        vitality: 5,
        energy: 0,
      })
    }

    const level32 = pages[31]
    expect(level32.actions).toContain('Put all 5 stat points into Dexterity.')

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 11,
      dexterity: 25,
      vitality: 339,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 41,
      dexterity: 45,
      vitality: 364,
      energy: 10,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(level75.statRuleNote).toMatch(/Levels 41-75:/)
    expect(level75.statRuleNote).toMatch(/no shield and has no block target/)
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
        /no source mentions it|unsourced|source gap|no .* source mentions/i,
      )
      expect(entry.sources.length, `${entry.stat} sources`).toBeGreaterThan(0)
      for (const ref of entry.sources) {
        expect(sourceById.has(ref.sourceId), `${entry.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(plan.statRationale[0].why).toMatch(/Strength only unlocks gear/i)
    expect(plan.statRationale[0].why).toMatch(/41 covers Flails/)
    expect(plan.statRationale[0].why).toMatch(/118 for Arreat's Face/)
    expect(plan.statRationale[0].why).toMatch(/125 for Gore Rider/)
    expect(plan.statRationale[0].why).toMatch(/138 for a Berserker Axe/)
    expect(plan.statRationale[1].why).toMatch(/35 covers Flails/)
    expect(plan.statRationale[1].why).toMatch(/136 is the Phase Blade gate/)
    expect(plan.statRationale[1].why).toMatch(/59 covers a Berserker Axe/)
    expect(plan.statRationale[1].why).toMatch(/no shield so there is no block target/i)
    expect(plan.statRationale[2].why).toMatch(/Vitality gives 4 life per point/)
    expect(plan.statRationale[2].why).toMatch(/Battle Orders multiplies/)
    expect(plan.statRationale[2].why).toMatch(/Nightmare and Hell Lam Esen points are Vitality/)
    expect(plan.statRationale[3].why).toMatch(/Base 10 Energy/)
    expect(plan.statRationale[3].why).toMatch(/Insight's Meditation aura/)
    expect(plan.statRationale[3].why).toMatch(/12.5 to 13 mana cost/)
    expect(plan.statRationale[3].why).toMatch(/mana potion crit chance/)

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
      strength: 11,
      dexterity: 15,
      vitality: 129,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(155)
    expect(plan.respecNote).toContain('155 stat points')
    expect(plan.respecNote).toContain('150 level-up points from levels 2 to 31')
    expect(plan.respecNote).toContain('Normal Lam Esen')
    expect(plan.respecNote).toContain('11 into Strength')
    expect(plan.respecNote).toContain('15 into Dexterity')
    expect(plan.respecNote).toContain('129 into Vitality')
    expect(plan.respecNote).toContain('Energy at base 10')
    expect(plan.respecNote).toMatch(/125 Strength and 136 Dexterity/)
    expect(plan.respecNote).toMatch(/84 Strength and 91 Dexterity/)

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
      'early-vitality-tome-level',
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
        /no source mentions it|unsourced|source gap|no .* source mentions|mode ['"]/i,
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
      /Level 31 respec totals with the class base and the Normal Lam Esen points: 41 Strength, 35 Dexterity, 154 Vitality and 10 Energy with 155 points spent/,
    )
    expect(reminder).toMatch(
      /Level 75 totals with 375 allocated points: 41 Strength, 45 Dexterity, 364 Vitality and 10 Energy/,
    )
    expect(reminder).toMatch(/125 Strength and 136 Dexterity, leaving 189 Vitality/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Phase Blade 25 Strength and 136 Dexterity at level 54/)
    expect(reminder).toMatch(/Berserker Axe 138 Strength and 59 Dexterity at level 64/)
    expect(reminder).toMatch(/Bill 95 Strength at level 25/)
    expect(reminder).toMatch(/Partizan 113 Strength and 67 Dexterity at level 23/)
    expect(reminder).toMatch(/Thresher 152 Strength and 118 Dexterity at level 53/)
    expect(reminder).toMatch(/Cryptic Axe 165 Strength and 103 Dexterity at level 59/)
    expect(reminder).toMatch(/Great Poleaxe 179 Strength and 99 Dexterity at level 63/)
    expect(reminder).toMatch(/Giant Thresher 188 Strength and 140 Dexterity at level 66/)
    expect(reminder).toMatch(/Arreat's Face Slayer Guard 118 Strength at level 42/)
    expect(reminder).toMatch(/Gore Rider War Boots 125 Strength at level 47/)
    expect(reminder).toMatch(/Laying of Hands Bramble Mitts 50 Strength at level 63/)
    expect(reminder).toMatch(/Verdungo's Hearty Cord Mithril Coil 106 Strength at level 63/)
    expect(reminder).toMatch(
      /Immortal King set 225 Strength Ogre Maul, 232 Strength Sacred Armor/,
    )
    expect(reminder).toMatch(/2-socket Quilted Armor 12 Strength/)
    expect(reminder).toMatch(/Studded Leather 27 Strength/)
    expect(reminder).toMatch(/3-socket Mage Plate 55 Strength at level 25/)
    expect(reminder).toMatch(/4-socket Dusk Shroud 77 Strength at level 49/)
    expect(reminder).toMatch(/Archon Plate 103 Strength at level 63/)
    expect(reminder).toMatch(/Wire Fleece 111 Strength at level 53/)
    expect(reminder).toMatch(/Sacred Armor 232 Strength/)
    expect(reminder).toMatch(/2-socket Cap 0 Strength/)
    expect(reminder).toMatch(/Skull Cap 15 Strength/)
    expect(reminder).toMatch(/Helm 26 Strength/)
    expect(reminder).toMatch(/3-socket Mask 23 Strength/)
    expect(reminder).toMatch(/Crown 55 Strength/)
    expect(reminder).toMatch(/Great Helm 63 Strength/)
    expect(reminder).toMatch(/Winged Helm 115 Strength/)
    expect(reminder).toMatch(/Demonhead 102 Strength at level 55/)
    expect(reminder).toMatch(/Destroyer Helm 151 Strength at level 54/)
    expect(reminder).toMatch(/Slayer Guard 118 Strength/)
    expect(reminder).toMatch(/Avenger Guard 65 Strength/)
    expect(reminder).toMatch(/Heavy Gloves 0 Strength/)
    expect(reminder).toMatch(/Bramble Mitts 50 Strength at level 42/)
    expect(reminder).toMatch(/Ogre Gauntlets 185 Strength/)
    expect(reminder).toMatch(/Vampirebone Gloves 50 Strength/)
    expect(reminder).toMatch(/Heavy Boots 18 Strength/)
    expect(reminder).toMatch(/Chain Boots 30 Strength/)
    expect(reminder).toMatch(/Sharkskin Boots 47 Strength at level 25/)
    expect(reminder).toMatch(/Mesh Boots 65 Strength at level 25/)
    expect(reminder).toMatch(/Battle Boots 95 Strength at level 25/)
    expect(reminder).toMatch(/War Boots 125 Strength at level 25/)
    expect(reminder).toMatch(/Light Plated Boots 50 Strength/)
    expect(reminder).toMatch(/Demonhide Sash 20 Strength at level 24/)
    expect(reminder).toMatch(/Heavy Belt 45 Strength/)
    expect(reminder).toMatch(/Mithril Coil 106 Strength at level 56/)
    expect(reminder).toMatch(/War Belt 110 Strength at level 25/)
    expect(reminder).toMatch(/Troll Belt 151 Strength at level 62/)
    expect(reminder).toMatch(/Ogre Axe 195 Strength and 75 Dexterity at level 45/)
    expect(reminder).toMatch(/The Reaper's Toll Thresher needs level 75/)
    expect(reminder).toMatch(/Energy stays at base 10/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\); put them into Vitality/,
    )
  })
})

describe('whirlwind-barbarian-sc quests, milestones and wording', () => {
  it('includes the required quest reminders and rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'mid-akara-respec',
      'late-anya-hell',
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

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(4)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.action}`).toMatch(/Mace Mastery/)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(15)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)
    expect(`${radament?.action}`).toMatch(/Howl/)
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(24)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/i)
    expect(`${izual?.action}`).toMatch(/Frenzy and Battle Orders/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 stat points.')
    expect(`${lamEsen?.action}`).toMatch(/Lam Esen's Tome/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(30)
    expect(anya?.reward).toBe('+10% to all resistances and a rare Barbarian item.')
    expect(anya?.reward).not.toMatch(/personali[sz]ation/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)
    expect(`${anya?.action}`).toMatch(/\+10% to all resistances/)
    expect(`${anya?.reward} ${anya?.action}`).not.toMatch(/personali[sz]ation/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Bill/)

    const charsi = byId.get('early-charsi-imbue')
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/plain white weapon or boots/)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(31)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Whirlwind build/)
    expect(`${akara?.note}`).toMatch(/keeps 2 respecs in reserve/)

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
