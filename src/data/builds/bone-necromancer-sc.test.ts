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

function requireBoneNecromancer(): CharacterBuild {
  const build = findBuildById('bone-necromancer-sc')
  if (!build) throw new Error('Missing bone-necromancer-sc build')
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

function groupSkillSteps(steps: CharacterBuild['skillPlan']['postRespec']): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireBoneNecromancer()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('bone-necromancer-sc metadata and overview', () => {
  it('has the expected build identity, both D2R versions and unique sourced references', () => {
    expect(build.id).toBe('bone-necromancer-sc')
    expect(build.name).toBe('Bone Necromancer')
    expect(build.classId).toBe('necromancer')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/)
    expect(build.summary).toMatch(/Bone Spear/)
    expect(build.summary).toMatch(/Corpse Explosion/)
    expect(build.summary).toMatch(/Bone Prison/)

    for (const version of ['d2r', 'd2r-rotw'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} includes the build`,
      ).toContain('bone-necromancer-sc')
    }
    for (const version of ['lod', 'pd2'] as const) {
      expect(
        buildsForVersion(version).map((entry) => entry.id),
        `${version} excludes the build`,
      ).not.toContain('bone-necromancer-sc')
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
    }

    expect(build.playstyleTags.length).toBeGreaterThan(0)
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]*(?:[- ][A-Za-z]+)*$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[_/]/)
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

describe('bone-necromancer-sc phases and level pages', () => {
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
          /create (?:your|the) necromancer/i,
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
          /\b(?:used to|previously|formerly|originally|historically|back then|old guide|in older)\b/i,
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
      expect(page.buildId).toBe('bone-necromancer-sc')
      expect(page.buildName).toBe('Bone Necromancer')
      expect(page.classId).toBe('necromancer')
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
    expect(level1.nextGear.map((item) => item.item)).toEqual([
      '+2 or +3 Teeth wand',
      'Gemmed Cap',
    ])
    expect(level1.actions).toEqual([
      'Create the Necromancer on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
  })

  it('gives the expected action cues at key levels and rejects out-of-range levels', () => {
    const level2 = pages[1]
    expect(level2.actions).toContain('Put 1 skill point into Teeth.')
    expect(level2.actions).toContain('Put all 5 stat points into Energy.')

    const level13 = pages[12]
    expect(level13.actions).toContain('Put all 5 stat points into Strength.')
    expect(level13.actions).toContain(
      'Socket a 2-socket Cap with Ral for fire resistance and Tir for mana after each kill.',
    )

    const level21 = pages[20]
    expect(level21.actions).toContain('Put 3 points into Vitality and 2 into Strength.')
    expect(level21.actions).toContain(
      "Make Ancient's Pledge in a 3-socket Kite Shield once Ral, Ort and Tal are ready.",
    )

    const level24 = pages[23]
    expect(level24.actions).toContain(
      'Shop Ormus in Act 3 Normal for a red level 24 staff with Teleport charges and put it on swap.',
    )

    const level27 = pages[26]
    expect(level27.actions).toContain(
      "Make Lore in a 2-socket Cap or other 2-socket helm once Ort and Sol are ready.",
    )

    const level75 = pages[74]
    expect(level75.actions).toEqual([
      'Put 1 skill point into Teeth.',
      'Put all 5 stat points into Vitality.',
      "Carry Gheed's Fortune, Hellfire Torch, Annihilus and Bone Break as you find them.",
    ])

    expect(() => resolveBuildLevel(build, 0)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 76)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, -1)).toThrow(RangeError)
    expect(() => resolveBuildLevel(build, 2.5)).toThrow(RangeError)
  })
})

describe('bone-necromancer-sc skill accounting', () => {
  it('follows the pre-respec leveling plan from levels 2 to 26', () => {
    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Teeth'])
    expect(level2.skillTotals).toEqual({ Teeth: 1 })

    const level5 = pages[4]
    expect(level5.skillTotals).toEqual({ Teeth: 5 })
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Teeth')
    expect(denStep?.count).toBeUndefined()
    expect(level5.actions).toContain('Put the Den of Evil quest point into Teeth.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)
    expect(level5.quests.some((quest) => quest.id === 'early-den-of-evil')).toBe(true)

    expect(pages[5].skillTotals).toEqual({ Teeth: 5, 'Clay Golem': 1 })
    expect(pages[10].skillTotals).toEqual({
      Teeth: 9,
      'Clay Golem': 1,
      'Amplify Damage': 1,
    })
    expect(pages[11].skillTotals).toEqual({
      Teeth: 9,
      'Clay Golem': 1,
      'Amplify Damage': 1,
      'Iron Maiden': 1,
    })
    expect(pages[12].skillTotals.Teeth).toBe(10)

    const level14 = pages[13]
    expect(level14.skillTotals).toEqual({
      Teeth: 10,
      'Clay Golem': 1,
      'Amplify Damage': 1,
      'Iron Maiden': 1,
      'Bone Armor': 1,
      'Bone Wall': 1,
    })
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Bone Wall')
    expect(level14.actions).toContain('Put the Radament quest point into Bone Wall.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.quests.some((quest) => quest.id === 'early-radament')).toBe(true)

    expect(pages[14].skillTotals['Bone Wall']).toBe(2)
    expect(pages[15].skillTotals['Bone Wall']).toBe(3)
    expect(pages[16].skillTotals['Corpse Explosion']).toBe(1)
    expect(pages[17].skillTotals['Bone Spear']).toBe(1)

    const level20 = pages[19]
    const izualAt20 = level20.skillSteps.find((step) => step.quest === 'izual')
    expect(izualAt20).toBeUndefined()
    expect(level20.actions).not.toContain('Put both Izual quest points into Corpse Explosion.')
    expect(level20.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level20.quests.some((quest) => quest.id === 'early-izual')).toBe(false)
    expect(level20.skillTotals).toEqual({
      Teeth: 10,
      'Clay Golem': 1,
      'Amplify Damage': 1,
      'Iron Maiden': 1,
      'Bone Armor': 1,
      'Bone Wall': 3,
      'Corpse Explosion': 1,
      'Bone Spear': 3,
    })
    expect(level20.skillTotal).toBe(21)
    expect(level20.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 2,
      totalAvailable: 21,
    })

    const level26 = pages[25]
    const izual = level26.skillSteps.find((step) => step.quest === 'izual')
    expect(izual?.skill).toBe('Corpse Explosion')
    expect(izual?.count).toBe(2)
    expect(level26.actions).toContain('Put both Izual quest points into Corpse Explosion.')
    expect(level26.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level26.quests.some((quest) => quest.id === 'early-izual')).toBe(true)
    expect(level26.skillTotals).toEqual({
      Teeth: 10,
      'Clay Golem': 1,
      'Amplify Damage': 1,
      'Iron Maiden': 1,
      'Bone Armor': 1,
      'Bone Wall': 3,
      'Corpse Explosion': 9,
      'Bone Spear': 3,
    })
    expect(level26.skillTotal).toBe(29)
    expect(level26.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 2,
      newTotal: 3,
      questTotal: 4,
      totalAvailable: 29,
    })
  })

  it('handles the level 27 respec with exactly 30 allocated skill points and every prerequisite', () => {
    const level27 = pages[26]
    const expectedTotals: Record<string, number> = {
      Teeth: 1,
      'Bone Armor': 1,
      'Bone Wall': 1,
      'Corpse Explosion': 10,
      'Bone Spear': 13,
      'Bone Prison': 3,
      'Clay Golem': 1,
    }
    expect(
      groupSkillSteps(
        build.skillPlan.postRespec.filter((step) => step.level === build.skillPlan.respecLevel),
      ),
    ).toEqual(expectedTotals)
    expect(level27.skillTotals).toEqual(expectedTotals)
    expect(level27.skillTotal).toBe(30)
    expect(level27.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 30,
      respec: true,
      respecTotal: 30,
    })
    expect(level27.skillPoints.totalAvailable).toBe(level27.level - 1 + level27.skillPoints.questTotal)
    expect(level27.skillPoints.respecTotal).toBe(26 + 4)

    const totals = level27.skillTotals
    expect(totals.Teeth).toBeGreaterThanOrEqual(1)
    expect(totals['Corpse Explosion']).toBeGreaterThanOrEqual(1)
    expect(totals['Bone Armor']).toBeGreaterThanOrEqual(1)
    expect(totals['Bone Wall']).toBeGreaterThanOrEqual(1)
    expect(totals['Bone Spear']).toBeGreaterThanOrEqual(1)

    expect(level27.respec).toBeDefined()
    expect(level27.respec?.level).toBe(27)
    expect(level27.respec?.totalPoints).toBe(30)
    expect(level27.respec?.note).toContain('30 points')
    expect(level27.respec?.note).toContain('26 level-up points')
    expect(level27.respec?.note).toContain('4 Normal quest points')
    expect(level27.respec?.note).toContain(
      'Teeth 1, Bone Armor 1, Bone Wall 1, Corpse Explosion 10, Bone Spear 13, Bone Prison 3 and Clay Golem 1',
    )
    expect(level27.respec?.note).toContain("1 of the game's 3 respecs")
    expect(level27.respec?.sources.length).toBeGreaterThan(0)

    const respecAction = level27.actions[0]
    expect(respecAction).toMatch(
      /^Use the free Akara respec to reallocate 30 skill points:/,
    )
    for (const [skill, count] of Object.entries(expectedTotals)) {
      expect(respecAction, `level 27 respec action lists ${skill} ${count}`).toContain(
        `${skill} ${count}`,
      )
    }
    expect(level27.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(level27.quests.some((quest) => quest.id === 'mid-akara-respec')).toBe(true)
  })

  it('follows the post-respec maxing order through level 75 and ends at 78 points', () => {
    for (let level = 28; level <= 34; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Bone Spear'])
      expect(page.skillTotals['Bone Spear'], `level ${level} Bone Spear`).toBe(level - 14)
    }
    expect(pages[33].skillTotals['Bone Spear']).toBe(20)

    for (let level = 35; level <= 51; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Bone Prison'])
      expect(page.skillTotals['Bone Prison'], `level ${level} Bone Prison`).toBe(level - 31)
    }
    expect(pages[50].skillTotals['Bone Prison']).toBe(20)

    for (let level = 52; level <= 70; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Bone Wall'])
      expect(page.skillTotals['Bone Wall'], `level ${level} Bone Wall`).toBe(level - 50)
    }
    expect(pages[69].skillTotals['Bone Wall']).toBe(20)

    for (let level = 71; level <= 75; level += 1) {
      const page = pages[level - 1]
      expect(page.skillSteps.map((step) => step.skill), `level ${level}`).toEqual(['Teeth'])
      expect(page.skillTotals.Teeth, `level ${level} Teeth`).toBe(level - 69)
    }
    expect(pages[74].skillTotals.Teeth).toBe(6)

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Teeth: 6,
      'Bone Armor': 1,
      'Bone Wall': 20,
      'Corpse Explosion': 10,
      'Bone Spear': 20,
      'Bone Prison': 20,
      'Clay Golem': 1,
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

describe('bone-necromancer-sc stats', () => {
  const necromancerBase = { strength: 15, dexterity: 25, vitality: 15, energy: 25 }

  it('uses Necromancer base stats and gives 5 stat points per level plus 5 Lam Esen points at level 25', () => {
    expect(CLASS_BASE_STATS.necromancer).toEqual(necromancerBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(necromancerBase)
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
        expect(page.statTotals).toEqual({
          strength: 0,
          dexterity: 0,
          vitality: 0,
          energy: 0,
        })
      } else if (page.level === 25) {
        expect(allocationTotal(page.statPoints.allocation), 'level 25 Lam Esen points').toBe(10)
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

  it('records the Lam Esen points from level 25 and carries them into the level 27 respec', () => {
    expect(pages[24].statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 83,
      energy: 10,
    })
    expect(pages[24].characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 98,
      energy: 35,
    })
    expect(pages[24].actions).toContain('Put 10 stat points into Vitality.')
    expect(pages[24].quests.some((quest) => quest.id === 'early-lam-esen')).toBe(true)

    expect(pages[25].statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 88,
      energy: 10,
    })
    expect(allocationTotal(pages[25].statTotals)).toBe(130)

    const level27 = pages[26]
    expect(level27.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 93,
      energy: 10,
    })
    expect(allocationTotal(level27.statTotals)).toBe(135)
    expect(level27.statPoints.respec).toBe(true)
    expect(level27.statPoints.respecTotal).toBe(135)
    expect(level27.actions).toContain(
      'Use the free respec to reallocate 135 stat points: 93 points into Vitality and 32 into Strength and 10 into Energy.',
    )
    expect(level27.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 108,
      energy: 35,
    })
  })

  it('ends level 75 at 375 allocated points and 47/25/348/35 character stats', () => {
    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 333,
      energy: 10,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 47,
      dexterity: 25,
      vitality: 348,
      energy: 35,
    })
  })

  it('defines stat rules, rationale, note and the requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(27)
    expect(plan.respecAllocation).toEqual({
      strength: 32,
      dexterity: 0,
      vitality: 93,
      energy: 10,
    })
    expect(plan.respecNote).toMatch(/135 stat points/)
    expect(plan.respecNote).toMatch(/130 level-up points/)
    expect(plan.respecNote).toMatch(/5 from Normal Lam Esen's Tome/)
    expect(plan.respecNote).toMatch(/32 into Strength for 47 total/)
    expect(plan.respecNote).toMatch(/10 in Energy for 35 total/)
    expect(plan.respecNote).toMatch(/93 into Vitality for 108 total/)

    expect(plan.statRationale).toHaveLength(4)
    expect(plan.statRationale.map((item) => item.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const item of plan.statRationale) {
      expect(item.why.trim(), `${item.stat} why`).not.toBe('')
      expect(item.derived, `${item.stat} derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      for (const ref of item.sources) {
        expect(sourceById.has(ref.sourceId), `${item.stat} source ${ref.sourceId}`).toBe(true)
      }
    }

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
    expect(lamEsenRule?.description).toMatch(/carry into the level 27 respec/)
    for (let level = 2; level <= 26; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 27; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, `internal meta wording in reminder: ${line}`).not.toMatch(
        /mode\s*['"]|separate build entry|curated runeword|quest log|tooltip|\(derived\)|derived: true/i,
      )
      expect(line, `em-dash in reminder: ${line}`).not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Necromancer base stats: 15 Strength, 25 Dexterity, 15 Vitality and 25 Energy/,
    )
    expect(reminder).toMatch(/47 for a Kite Shield and Crystal Sword/)
    expect(reminder).toMatch(/58 for Homunculus/)
    expect(reminder).toMatch(/103 for an Archon Plate Enigma/)
    expect(reminder).toMatch(/156 only for a Spirit Monarch or Stormshield/)
    expect(reminder).toMatch(/Long Sword 55 Strength and 39 Dexterity/)
    expect(reminder).toMatch(/Wizardspike needs 75 Dexterity/)
    expect(reminder).toMatch(/Flail 41 Strength and 35 Dexterity/)
    expect(reminder).toMatch(/Crystal Sword 43 Strength, Broad Sword 48 Strength/)
    expect(reminder).toMatch(/Monarch 156 Strength and level 54/)
    expect(reminder).toMatch(
      /Nightmare and Hell Lam Esen's Tome add 10 more stat points \(5 per difficulty\)/,
    )
    expect(reminder).toMatch(/Put them into Vitality on the Endgame page/)

    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
    }
  })
})

describe('bone-necromancer-sc quests, notes and wording hygiene', () => {
  it('includes the required quest reminders with direct rewards', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const id of [
      'early-den-of-evil',
      'early-charsi-imbue',
      'early-radament',
      'early-izual',
      'early-lam-esen',
      'mid-akara-respec',
      'mid-larzuk-socket',
      'mid-anya',
    ]) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      expect(quest?.action.trim(), `${id} action`).not.toBe('')
      expect(quest?.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest?.sources.length, `${id} sources`).toBeGreaterThan(0)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/Den of Evil/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(14)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(26)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/both skill points go into Corpse Explosion at level 26/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toMatch(/\+5 stat points/i)
    expect(lamEsen?.action).toMatch(/Vitality/)

    const larzuk = byId.get('mid-larzuk-socket')
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Bone Wand base for White/i)

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(27)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Bone Spear, Bone Prison, Bone Wall and Corpse Explosion/)

    const anya = byId.get('mid-anya')
    expect(anya?.level).toBe(30)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)

    expect(quests.some((quest) => /lam esen/i.test(quest.name) && quest.id !== 'early-lam-esen')).toBe(
      false,
    )
  })

  it('ships level notes for the key milestones and Endgame handoff', () => {
    const notes = build.milestones.notes
    const byTitle = new Map(notes.map((note) => [note.title, note]))
    for (const title of [
      'Starting skill',
      'Teeth does not shotgun',
      'Clay Golem is a one point wonder',
      'Bone Wall before more Teeth',
      'Bone Spear replaces Teeth',
      'Why a respec at 27',
      'Necromancer FCR breakpoints',
      'Corpse Explosion and Amplify Damage',
      'Do not enter Hell at 56',
      'Bone Prison aggros from off-screen',
      'Izual points at 26',
      'Level 75 and the Endgame page',
    ]) {
      const note = byTitle.get(title)
      expect(note, `note ${title}`).toBeDefined()
      expect(note?.text.trim(), `${title} text`).not.toBe('')
      expect(note?.sources.length, `${title} sources`).toBeGreaterThan(0)
    }
    const start = byTitle.get('Starting skill')
    expect(start?.level).toBe(1)
    expect(start?.text).toMatch(/Raise Skeleton/)
    const izualNote = byTitle.get('Izual points at 26')
    expect(izualNote?.level).toBe(26)
    expect(izualNote?.text).toMatch(/both Izual skill points go into Corpse Explosion at level 26/)
    const handoff = byTitle.get('Level 75 and the Endgame page')
    expect(handoff?.level).toBe(75)
    expect(handoff?.text).toMatch(/78 skill points and 375 stat points/)
    expect(handoff?.text).toMatch(/8 Nightmare and Hell quest skill points/)
    expect(handoff?.text).toMatch(/10 Nightmare and Hell Lam Esen stat points/)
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
        /mode\s*['"]softcore['"]/i,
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
  })
})
