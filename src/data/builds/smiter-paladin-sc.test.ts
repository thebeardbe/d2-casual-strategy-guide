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
  derived?: boolean
  note?: string
}

function requireSmiter(): CharacterBuild {
  const build = findBuildById('smiter-paladin-sc')
  if (!build) throw new Error('Missing smiter-paladin-sc build')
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
  steps: CharacterBuild['skillPlan']['postRespec'],
): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const step of steps) {
    totals[step.skill] = (totals[step.skill] ?? 0) + (step.count ?? 1)
  }
  return totals
}

const build = requireSmiter()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('smiter-paladin-sc metadata and overview', () => {
  it('has the expected build identity, versions and metadata', () => {
    expect(build.id).toBe('smiter-paladin-sc')
    expect(build.name).toBe('Smiter Paladin')
    expect(build.classId).toBe('paladin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore/i)
    expect(build.summary).toMatch(/Smite/)
    expect(build.summary).toMatch(/Holy Shield/)
    expect(build.summary).toMatch(/Fanaticism/)
    expect(build.summary).toMatch(/respec at level 40/i)

    expect(build.sources).toHaveLength(11)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    for (const expectedId of [
      'mrllama-smiter-guide',
      'mrllama-hc-smiter-normal',
      'mrllama-hc-smiter-nightmare',
      'mrllama-hc-smiter-hell',
      'mrllama-hc-smiter-ubers',
      'mrllama-blocking-guide',
      'maxroll-smite-paladin',
      'maxroll-paladin-leveling',
      'maxroll-breakpoints-animations',
      'maxroll-attack-speed',
      'd2data',
    ]) {
      expect(ids, `source ${expectedId}`).toContain(expectedId)
    }
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    expect(build.sources.filter((source) => source.kind === 'video')).toHaveLength(6)
    expect(build.sources.filter((source) => source.kind === 'article')).toHaveLength(5)

    expect(build.playstyleTags).toHaveLength(9)
    for (const tag of ['Melee', 'Physical damage', 'Single target', 'Boss killer', 'Uber killer', 'Tanky']) {
      expect(build.playstyleTags, `tag ${tag}`).toContain(tag)
    }
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/Smite/)
    expect(build.overview.why).toMatch(/Holy Shield/)
    expect(build.overview.why).toMatch(/Fanaticism/)
    expect(build.overview.strengths).toHaveLength(5)
    expect(build.overview.goodToKnow).toHaveLength(6)
    expect(build.overview.sources).toHaveLength(10)
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, `em-dash in ${line}`).not.toContain('\u2014')
    }
    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/levels directly as a Smiter/i)
    expect(goodToKnow).toMatch(/Smite base damage is your shield damage plus Holy Shield damage/)
    expect(goodToKnow).toMatch(/Crushing Blow and Open Wounds do apply to Smite/)
    expect(goodToKnow).toMatch(/Strength adds 1% Smite damage per point/)
    expect(goodToKnow).toMatch(/75% Chance to Block with Holy Shield on/)
    expect(goodToKnow).toMatch(/48% Faster Hit Recovery/)
    expect(goodToKnow).toMatch(/300%\+ lightning resistance for Uber Mephisto/)
    expect(goodToKnow).toMatch(/Lam Esen's Tome adds 5 stat points in Act 3 Normal/)

    const strengths = build.overview.strengths.join('\n')
    expect(strengths).toMatch(/Smite always hits regardless of Attack Rating/)
    expect(strengths).toMatch(/Holy Shield adds base Smite damage/)
    expect(strengths).toMatch(/Life Tap from a wand/)
    expect(strengths).toMatch(/Gear is cheap to start: Black, Crushflange, Rhyme, Spirit and Smoke/)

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

describe('smiter-paladin-sc phases and level pages', () => {
  it('covers levels 1 to 75 with contiguous phases and complete guidance', () => {
    expect(phases).toHaveLength(10)
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(phases.map((phase) => phase.title)).toEqual([
      'Smite starts in Act 1',
      'Charge and first runewords',
      'Act 2 and Act 3 Normal',
      'Holy Shield comes online',
      'Act 4, Act 5 and Cows',
      'Nightmare and the level 40 respec',
      'Nightmare Act 3 and Act 4',
      'Nightmare Act 5 and Hell prep',
      'Hell Act 1 and Act 2',
      'Hell Acts 3 to 5 and Ubers prep',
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
      for (const line of [...phase.play, ...phase.wear, ...phase.lookFor]) {
        const context = `${phase.id}: ${line}`
        expect(line.trim(), context).not.toBe('')
        expect(line, `em-dash in ${context}`).not.toContain('\u2014')
      }
      for (const ref of phase.sources) {
        expect(sourceById.has(ref.sourceId), `${phase.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const respecPhase = phases.find((phase) => phase.fromLevel === 38)
    expect(respecPhase?.toLevel).toBe(47)
    expect(respecPhase?.title).toBe('Nightmare and the level 40 respec')
    expect(respecPhase?.play.join('\n')).toMatch(/level 40/)
    expect(respecPhase?.play.join('\n')).toMatch(/75% block/)

    const earlyPhase = phases.find((phase) => phase.id === 'start-act1')
    expect(earlyPhase?.play.join('\n')).toMatch(/Smite always hits/)
    expect(earlyPhase?.lookFor.join('\n')).toMatch(/Ancient's Pledge/)
    expect(earlyPhase?.lookFor.join('\n')).toMatch(/Stealth/)

    const ubersPhase = phases.find((phase) => phase.id === 'hell-finish-and-ubers')
    const ubersText = [...(ubersPhase?.play ?? []), ...(ubersPhase?.wear ?? [])].join('\n')
    expect(ubersText).toMatch(/Crushing Blow/)
    expect(ubersText).toMatch(/Open Wounds/)
    expect(ubersText).toMatch(/Life Tap/)
    expect(ubersText).toMatch(/Cannot Be Frozen/)
    expect(ubersText).toMatch(/300%\+ lightning resistance for Uber Mephisto/)
    expect(ubersText).toMatch(/Talic/)
    expect(ubersText).toMatch(/Grief Phase Blade/)
    expect(ubersText).toMatch(/Guillaume's Face/)
    expect(ubersText).toMatch(/Herald of Zakarum/)
  })

  it('resolves levels 1 to 75 sequentially with actions, phases, gear and sources', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('smiter-paladin-sc')
      expect(page.buildName).toBe('Smiter Paladin')
      expect(page.classId).toBe('paladin')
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

      for (const item of page.gear) {
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.requirement.trim(), `level ${page.level} ${item.item} requirement`).not.toBe('')
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      for (const item of page.currentGear) {
        expect(item.level, `level ${page.level} current ${item.item}`).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const currentSlots = page.currentGear.map((item) => item.slot)
      expect(new Set(currentSlots).size, `level ${page.level} unique current slots`).toBe(
        currentSlots.length,
      )
      for (const item of page.nextGear) {
        expect(item.level, `level ${page.level} next ${item.item}`).toBeGreaterThan(page.level)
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
    expect(level1.nextGear.map((item) => item.item)).toEqual(['The Gnasher', 'Spiked Shield'])
    expect(level1.actions).toEqual([
      'Create the Paladin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
    ])

    const level75 = pages[74]
    expect(level75.currentGear.length).toBeGreaterThan(0)
    expect(level75.nextGear).toEqual([])
    expect(level75.quests).toEqual([])
  })

  it('keeps the level 40 respec page and the level 75 page wired to their phase and milestones', () => {
    const level40 = pages[39]
    expect(level40.phase.title).toBe('Nightmare and the level 40 respec')
    expect(level40.respec?.level).toBe(40)
    expect(level40.quests.map((quest) => quest.id)).toEqual(['mid-akara-respec'])
    expect(level40.farms.map((farm) => farm.id)).toContain('mid-nightmare-countess')
    expect(level40.shops.map((shop) => shop.id)).toContain('mid-nightmare-vendors')
    expect(level40.notes.map((note) => note.title)).toContain('Block is a character-screen check')
    expect(level40.gear).toEqual([])

    const level75 = pages[74]
    expect(level75.phase.title).toBe('Hell Acts 3 to 5 and Ubers prep')
    expect(level75.gear.map((item) => item.item)).toEqual(['Hellfire Torch (Paladin)'])
    expect(level75.notes.map((note) => note.title)).toEqual([
      'Uber Mephisto lightning resistance',
      'Softcore vs Hardcore differences',
    ])
    expect(level75.respec).toBeUndefined()
  })
})

describe('smiter-paladin-sc skill accounting', () => {
  it('levels as a Smiter with the Holy Shield and Fanaticism prerequisite chains in place', () => {
    expect(build.skillPlan.respecLevel).toBe(40)

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Might'])
    expect(level2.skillTotals).toEqual({ Might: 1 })
    expect(level2.actions).toContain('Put 1 skill point into Might.')

    const level3 = pages[2]
    expect(level3.skillSteps.map((step) => step.skill)).toEqual(['Smite'])
    expect(level3.actions).toContain('Put 1 skill point into Smite.')

    const level6 = pages[5]
    expect(level6.skillSteps.map((step) => step.skill)).toEqual(['Smite', 'Smite'])
    expect(level6.skillSteps.find((step) => step.quest === 'den-of-evil')?.skill).toBe('Smite')
    expect(level6.actions).toContain('Put the Den of Evil quest point into Smite.')

    const level12 = pages[11]
    expect(level12.skillSteps.map((step) => step.skill)).toEqual(['Charge'])
    expect(level12.skillTotals.Charge).toBe(1)

    const level18 = pages[17]
    expect(level18.skillSteps.map((step) => step.skill)).toEqual(['Smite', 'Smite'])
    expect(level18.skillSteps.find((step) => step.quest === 'radament')?.skill).toBe('Smite')
    expect(level18.actions).toContain('Put the Radament quest point into Smite.')

    const level22 = pages[21]
    expect(level22.skillSteps.map((step) => step.skill)).toEqual(['Holy Bolt'])
    expect(level22.skillTotals['Holy Bolt']).toBe(1)

    const level23 = pages[22]
    expect(level23.skillSteps.map((step) => step.skill)).toEqual(['Blessed Hammer'])
    expect(level23.skillTotals).toEqual({
      Might: 1,
      Smite: 20,
      Charge: 1,
      'Holy Bolt': 1,
      'Blessed Hammer': 1,
    })

    const level24 = pages[23]
    expect(level24.skillSteps.map((step) => step.skill)).toEqual(['Holy Shield'])
    expect(level24.skillTotals).toEqual({
      Might: 1,
      Smite: 20,
      Charge: 1,
      'Holy Bolt': 1,
      'Blessed Hammer': 1,
      'Holy Shield': 1,
    })
    for (const prereq of ['Charge', 'Holy Bolt', 'Blessed Hammer']) {
      expect(level24.skillTotals[prereq], `Holy Shield prerequisite ${prereq}`).toBeGreaterThanOrEqual(1)
    }

    const level28 = pages[27]
    expect(level28.skillSteps.map((step) => step.skill)).toEqual(['Blessed Aim', 'Holy Shield'])
    expect(level28.skillSteps.find((step) => step.quest === 'izual')?.count).toBe(2)
    expect(level28.actions).toContain('Put both Izual quest points into Holy Shield.')
    expect(level28.skillTotals['Blessed Aim']).toBe(1)
    expect(level28.skillTotals['Holy Shield']).toBe(6)

    const level29 = pages[28]
    expect(level29.skillSteps.map((step) => step.skill)).toEqual(['Concentration'])
    expect(level29.skillTotals.Concentration).toBe(1)

    const level30 = pages[29]
    expect(level30.skillSteps.map((step) => step.skill)).toEqual(['Fanaticism'])
    expect(level30.skillTotals.Fanaticism).toBe(1)
    for (const prereq of ['Might', 'Blessed Aim', 'Concentration']) {
      expect(level30.skillTotals[prereq], `Fanaticism prerequisite ${prereq}`).toBeGreaterThanOrEqual(1)
    }

    for (let level = 31; level <= 39; level += 1) {
      const page = pages[level - 1]
      const levelUpSteps = page.skillSteps.filter((step) => !step.quest)
      expect(levelUpSteps.map((step) => step.skill), `level ${level}`).toEqual(['Holy Shield'])
      expect(page.skillTotals['Holy Shield'], `level ${level} Holy Shield`).toBe(level - 24)
    }
    expect(pages[38].skillTotals['Holy Shield']).toBe(15)
    expect(pages[38].skillTotal).toBe(42)
  })

  it('handles the level 40 respec with exactly 43 legal skill points and keeps every prerequisite', () => {
    const level40 = pages[39]
    const expectedTotals: Record<string, number> = {
      Smite: 20,
      'Holy Shield': 16,
      Fanaticism: 1,
      Might: 1,
      Charge: 1,
      'Holy Bolt': 1,
      'Blessed Hammer': 1,
      'Blessed Aim': 1,
      Concentration: 1,
    }
    expect(groupSkillSteps(level40.skillSteps)).toEqual(expectedTotals)
    expect(level40.skillTotals).toEqual(expectedTotals)
    expect(level40.skillTotal).toBe(43)
    expect(level40.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 43,
      respec: true,
      respecTotal: 43,
    })
    expect(level40.respec).toBeDefined()
    expect(level40.respec?.level).toBe(40)
    expect(level40.respec?.totalPoints).toBe(43)
    expect(level40.respec?.note).toContain('45 skill points earned')
    expect(level40.respec?.note).toContain(
      '39 level-up points, 4 Normal quest points and 2 Nightmare quest points from Den of Evil and Radament',
    )
    expect(level40.respec?.note).toContain(
      'Place 43 now on Smite 20, Holy Shield 16, Fanaticism 1',
    )
    expect(level40.respec?.note).toContain(
      'Might, Charge, Holy Bolt, Blessed Hammer, Blessed Aim and Concentration prerequisites',
    )
    expect(level40.respec?.note).toContain(
      'intentionally hold the 2 Nightmare points for the Endgame page',
    )
    expect(level40.respec?.note).toContain(
      'The Endgame page spends 8 total: those 2 held points plus 2 Nightmare Izual points and 4 Hell points, all into Resist Lightning from 11 to 19 for the 86-point tree.',
    )
    expect(level40.respec?.sources.length).toBeGreaterThan(0)
    for (const ref of level40.respec?.sources ?? []) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }

    expect(level40.actions[0]).toBe(
      'Use the free Akara respec to reallocate 43 skill points: Smite 20, Holy Shield 16, Fanaticism 1, Might 1, Charge 1, Holy Bolt 1, Blessed Hammer 1, Blessed Aim 1, Concentration 1.',
    )
    expect(level40.actions).toContain(
      'Use the free respec to reallocate 200 stat points: 93 points into Vitality and 56 into Dexterity and 51 into Strength.',
    )
    expect(level40.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)

    for (const prereq of ['Might', 'Charge', 'Holy Bolt', 'Blessed Hammer', 'Blessed Aim', 'Concentration']) {
      expect(level40.skillTotals[prereq], `respec prerequisite ${prereq}`).toBeGreaterThanOrEqual(1)
    }
    expect(level40.skillTotals.Smite).toBe(20)
    expect(level40.skillTotals['Holy Shield']).toBe(16)
    expect(level40.skillTotals.Fanaticism).toBe(1)
  })

  it('maxes Holy Shield at 44, Fanaticism at 63 and finishes level 75 with 78 points', () => {
    for (let level = 41; level <= 44; level += 1) {
      const page = pages[level - 1]
      const levelUpSteps = page.skillSteps.filter((step) => !step.quest)
      expect(levelUpSteps.map((step) => step.skill), `level ${level}`).toEqual(['Holy Shield'])
      expect(page.skillTotals['Holy Shield'], `level ${level} Holy Shield`).toBe(level - 24)
    }
    expect(pages[43].skillTotals['Holy Shield']).toBe(20)
    expect(pages[43].skillTotal).toBe(47)

    for (let level = 45; level <= 63; level += 1) {
      const page = pages[level - 1]
      const levelUpSteps = page.skillSteps.filter((step) => !step.quest)
      expect(levelUpSteps.map((step) => step.skill), `level ${level}`).toEqual(['Fanaticism'])
      expect(page.skillTotals.Fanaticism, `level ${level} Fanaticism`).toBe(level - 43)
    }
    expect(pages[62].skillTotals.Fanaticism).toBe(20)
    expect(pages[62].skillTotal).toBe(66)

    const level64 = pages[63]
    expect(level64.skillSteps.map((step) => step.skill)).toEqual(['Salvation'])
    expect(level64.skillTotals.Salvation).toBe(1)
    expect(level64.skillTotal).toBe(67)

    for (let level = 65; level <= 75; level += 1) {
      const page = pages[level - 1]
      const levelUpSteps = page.skillSteps.filter((step) => !step.quest)
      expect(levelUpSteps.map((step) => step.skill), `level ${level}`).toEqual(['Resist Lightning'])
      expect(page.skillTotals['Resist Lightning'], `level ${level} Resist Lightning`).toBe(
        level - 64,
      )
    }

    const level75 = pages[74]
    expect(level75.skillTotals).toEqual({
      Smite: 20,
      'Holy Shield': 20,
      Fanaticism: 20,
      Might: 1,
      Charge: 1,
      'Holy Bolt': 1,
      'Blessed Hammer': 1,
      'Blessed Aim': 1,
      Concentration: 1,
      Salvation: 1,
      'Resist Lightning': 11,
    })
    expect(level75.skillTotal).toBe(78)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
    })
    expect(level75.actions).toContain('Put 1 skill point into Resist Lightning.')
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
    expect(pages[49].skillPoints.questTotal).toBe(4)
  })

  it('keeps totalAvailable aligned and never exceeds 20 points in any skill', () => {
    for (const page of pages) {
      expect(
        page.skillPoints.totalAvailable,
        `level ${page.level} totalAvailable`,
      ).toBe(page.level - 1 + page.skillPoints.questTotal)
      expect(page.skillTotal, `level ${page.level} spent against available`).toBe(
        page.skillPoints.totalAvailable,
      )
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
      }
      expect(page.skillTotal, `level ${page.level} total`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
    }
    expect(pages[0].skillPoints.totalAvailable).toBe(0)
    expect(pages[17].skillPoints.questTotal).toBe(2)
    expect(pages[27].skillPoints.questTotal).toBe(4)
    expect(pages[74].skillPoints.questTotal).toBe(4)
  })
})

describe('smiter-paladin-sc stats', () => {
  const paladinBase = { strength: 25, dexterity: 20, vitality: 25, energy: 15 }

  it('uses Paladin base stats, 5 stat points per level and the level 25 Lam Esen points', () => {
    expect(CLASS_BASE_STATS.paladin).toEqual(paladinBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(paladinBase)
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

  it('matches the level 40 respec and level 75 totals', () => {
    const level25 = pages[24]
    expect(level25.statPoints.allocation).toEqual({
      strength: 0,
      dexterity: 2,
      vitality: 8,
      energy: 0,
    })
    expect(level25.statTotals).toEqual({
      strength: 5,
      dexterity: 28,
      vitality: 92,
      energy: 0,
    })
    expect(level25.characterStats).toEqual({
      strength: 30,
      dexterity: 48,
      vitality: 117,
      energy: 15,
    })
    expect(level25.actions).toContain('Put 8 points into Vitality and 2 into Dexterity.')

    const level40 = pages[39]
    expect(level40.statTotals).toEqual({
      strength: 51,
      dexterity: 56,
      vitality: 93,
      energy: 0,
    })
    expect(level40.statPoints).toMatchObject({
      respec: true,
      respecTotal: 200,
      total: 5,
    })
    expect(allocationTotal(level40.statTotals)).toBe(200)
    expect(level40.characterStats).toEqual({
      strength: 76,
      dexterity: 76,
      vitality: 118,
      energy: 15,
    })
    expect(level40.actions).toContain(
      'Use the free respec to reallocate 200 stat points: 93 points into Vitality and 56 into Dexterity and 51 into Strength.',
    )

    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 90,
      dexterity: 116,
      vitality: 169,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 115,
      dexterity: 136,
      vitality: 194,
      energy: 15,
    })
    expect(level75.actions).toContain('Put all 5 stat points into Vitality.')
  })

  it('defines the stat rules, descriptions, sources, respec and requirement reminder', () => {
    const plan = build.statPlan
    expect(plan.respecLevel).toBe(40)
    expect(plan.respecAllocation).toEqual({
      strength: 51,
      dexterity: 56,
      vitality: 93,
      energy: 0,
    })
    expect(allocationTotal(plan.respecAllocation)).toBe(200)
    expect(plan.respecNote).toContain('200 stat points')
    expect(plan.respecNote).toContain('195 level-up points from levels 2-40')
    expect(plan.respecNote).toContain('5 Normal Lam Esen points')
    expect(plan.respecNote).toContain('51 into Strength for 76 total')
    expect(plan.respecNote).toContain('56 into Dexterity for 76 total')
    expect(plan.respecNote).toContain('93 into Vitality for 118 total')
    expect(plan.respecNote).toContain('leaving Energy at base 15')
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `stat respec source ${ref.sourceId}`).toBe(true)
    }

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
    for (let level = 2; level <= 39; level += 1) {
      expect(
        plan.early.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `early rule covers level ${level}`,
      ).toBe(true)
    }
    for (let level = 40; level <= 75; level += 1) {
      expect(
        plan.late.some((rule) => level >= rule.fromLevel && level <= rule.toLevel),
        `late rule covers level ${level}`,
      ).toBe(true)
    }
    expect(plan.early.find((rule) => rule.id === 'early-spiked-shield-strength')?.allocation).toEqual({
      strength: 5,
      dexterity: 0,
      vitality: 0,
      energy: 0,
    })
    expect(plan.early.find((rule) => rule.id === 'early-lam-esen')?.allocation).toEqual({
      strength: 0,
      dexterity: 0,
      vitality: 5,
      energy: 0,
    })
    expect(plan.late.find((rule) => rule.id === 'late-seventythree')?.allocation).toEqual({
      strength: 0,
      dexterity: 5,
      vitality: 0,
      energy: 0,
    })

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Paladin base stats: 25 Strength, 20 Dexterity, 25 Vitality and 15 Energy/,
    )
    expect(reminder).toMatch(
      /Lam Esen's Tome in Act 3 Normal gives 5 stat points \(game quest reward\)\. They are counted at level 25 and included in the level 40 respec; the 10 Nightmare and Hell Lam Esen points \(5 per difficulty\) belong on the Endgame page and go into Vitality\./,
    )
    expect(reminder).toMatch(
      /Level 75 allocated points total 375: 90 Strength, 116 Dexterity, 169 Vitality and 0 Energy\. Character stats are 115 Strength, 136 Dexterity, 194 Vitality and 15 Energy\./,
    )
    expect(reminder).toMatch(/Paladin shield bases: Targe 16 Str \/ level 3, Rondache 26 \/ 6/)
    expect(reminder).toMatch(/Sacred Targe 86 \/ 47/)
    expect(reminder).toMatch(/Vortex Shield 148 \/ 66/)
    expect(reminder).toMatch(
      /Strength gear targets: Sacred Targe 86, Herald of Zakarum 89, Thundergod's Vigor 110, Guillaume's Face 115, Crown of Ages 174 and Veil of Steel 192/,
    )
    expect(reminder).toMatch(
      /Dexterity gear targets: Flail 41 Str and 35 Dex, Bone Knife 38 Str and 75 Dex, Fanged Knife 42 Str and 86 Dex, Caduceus 97 Str and 70 Dex, Phase Blade 25 Str and 136 Dex/,
    )
    expect(reminder).toMatch(
      /Reach 75% Chance to Block with a shield equipped and Holy Shield active/,
    )
    expect(reminder).toMatch(
      /At level 75 with Holy Shield 20, 112 Dexterity reaches 75% block with Herald of Zakarum and 134 with a Sacred Targe-type shield; Grief Phase Blade needs 136 Dexterity/,
    )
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
    expect(why.Strength).toMatch(/Strength adds 1% Smite damage per point/)
    expect(why.Strength).toMatch(/76 at the level 40 respec/)
    expect(why.Strength).toMatch(/115 for Guillaume's Face/)
    expect(why.Strength).toMatch(/86 for Sacred Targe/)
    expect(why.Strength).toMatch(/89 for Herald of Zakarum/)
    expect(why.Dexterity).toMatch(/75% Chance to Block with Holy Shield active/)
    expect(why.Dexterity).toMatch(/Smite always hits and ignores Attack Rating/)
    expect(why.Dexterity).toMatch(/136 for a Grief Phase Blade/)
    expect(why.Vitality).toMatch(/3 life per point plus 2 life per level/)
    expect(why.Vitality).toMatch(/169 Vitality points here for 194 Vitality/)
    expect(why.Vitality).toMatch(/10 Nightmare and Hell Lam Esen points/)
    expect(why.Energy).toMatch(/this build spends no points on it/)
    expect(why.Energy).toMatch(/Smite costs 2 mana/)
    expect(why.Energy).toMatch(/Spirit adds 89-112 mana/)

    const firstPage = pages[0]
    for (const page of pages) {
      expect(page.statRationale, `level ${page.level} rationale`).toEqual(firstPage.statRationale)
      expect(
        page.statRationale.map((entry) => entry.stat),
        `level ${page.level} rationale order`,
      ).toEqual(['Strength', 'Dexterity', 'Vitality', 'Energy'])
      for (const entry of page.statRationale) {
        expect(entry.sources.length, `level ${page.level} ${entry.stat} sources`).toBeGreaterThan(0)
        expect(entry.derived, `level ${page.level} ${entry.stat} derived`).not.toBe(true)
      }
    }
  })
})

describe('smiter-paladin-sc milestones, Ubers notes and wording', () => {
  it('includes the required quest reminders with direct rewards and actions', () => {
    const quests = build.milestones.quests
    expect(quests).toHaveLength(11)
    expect(quests.map((quest) => quest.id)).toEqual([
      'early-den-of-evil',
      'early-radament',
      'early-lam-esen',
      'early-hellforge',
      'early-izual',
      'early-larzuk-socket',
      'early-anya',
      'early-ancients-normal',
      'mid-akara-respec',
      'mid-charsi-imbue',
      'late-ancients-hell',
    ])
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    for (const quest of quests) {
      expect(quest.action.trim(), `${quest.id} action`).not.toBe('')
      expect(quest.reward.trim(), `${quest.id} reward`).not.toBe('')
      expect(quest.name.trim(), `${quest.id} name`).not.toBe('')
      expect(quest.sources.length, `${quest.id} sources`).toBeGreaterThan(0)
      for (const ref of quest.sources) {
        expect(sourceById.has(ref.sourceId), `${quest.id} source ${ref.sourceId}`).toBe(true)
      }
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(4)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.reward} ${den?.action}`).toMatch(/respec/i)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(18)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/i)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(`${lamEsen?.reward} ${lamEsen?.action}`).toMatch(/\+5 stat points/i)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/i)

    const hellforge = byId.get('early-hellforge')
    expect(hellforge?.level).toBe(28)
    expect(hellforge?.reward).toBe('One rune per difficulty.')

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(28)
    expect(`${izual?.reward} ${izual?.action}`).toMatch(/\+2 skill points/i)
    expect(`${izual?.action}`).toMatch(/Izual/i)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(30)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/sockets/i)
    expect(`${larzuk?.action}`).toMatch(/Paladin shield/i)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(30)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)

    const ancientsNormal = byId.get('early-ancients-normal')
    expect(ancientsNormal?.level).toBe(30)
    expect(ancientsNormal?.reward).toBe('Quest completion; no skill point.')

    const akara = byId.get('mid-akara-respec')
    expect(akara?.level).toBe(40)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Nightmare Act 3/)
    expect(`${akara?.action}`).toMatch(/level 40/)
    expect(`${akara?.action}`).toMatch(/75% block/)

    const charsi = byId.get('mid-charsi-imbue')
    expect(charsi?.level).toBe(48)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)

    const ancientsHell = byId.get('late-ancients-hell')
    expect(ancientsHell?.level).toBe(72)
    expect(`${ancientsHell?.action}`).toMatch(/Talic/)
    expect(`${ancientsHell?.action}`).toMatch(/Moon Lords/)
  })

  it('covers shops, farm stops and level notes with valid sources', () => {
    expect(build.milestones.shops).toHaveLength(9)
    for (const shop of build.milestones.shops) {
      expect(shop.fromLevel, `${shop.id} fromLevel`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${shop.id} npc`).not.toBe('')
      expect(shop.location.trim(), `${shop.id} location`).not.toBe('')
      expect(shop.what.trim(), `${shop.id} what`).not.toBe('')
      expect(shop.sources.length, `${shop.id} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${shop.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const akaraStarter = build.milestones.shops.find((shop) => shop.id === 'early-akara-starter')
    expect(akaraStarter).toMatchObject({ npc: 'Akara', fromLevel: 2, toLevel: 13, difficulty: 'normal' })
    expect(akaraStarter?.what).toMatch(/Life Tap charge wands/)
    const ormus = build.milestones.shops.find((shop) => shop.id === 'early-ormus-teleport-staff')
    expect(ormus).toMatchObject({ npc: 'Ormus', fromLevel: 20, toLevel: 23, difficulty: 'normal' })
    expect(ormus?.what).toMatch(/level 24/)
    const lifeTap = build.milestones.shops.find((shop) => shop.id === 'mid-life-tap-wands')
    expect(lifeTap).toMatchObject({ npc: 'Akara or Drognan', fromLevel: 38, toLevel: 50 })
    expect(lifeTap?.what).toMatch(/Life Tap charges/)
    expect(build.milestones.shops.find((shop) => shop.id === 'any-gamble-rings')?.note).toContain(
      'Paladin shields cannot be gambled.',
    )

    expect(build.milestones.farms).toHaveLength(9)
    for (const farm of build.milestones.farms) {
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const cows = build.milestones.farms.find((farm) => farm.id === 'early-normal-cows')
    expect(cows).toMatchObject({
      fromLevel: 32,
      toLevel: 35,
      difficulty: 'normal',
      act: 5,
      players: '/players 1',
    })
    expect(cows?.target).toMatch(/Death's Hand and Death's Guard/)
    expect(cows?.target).toMatch(/Cow King's Hoofs/)
    const normalCountess = build.milestones.farms.find((farm) => farm.id === 'early-normal-countess')
    expect(normalCountess).toMatchObject({ fromLevel: 8, toLevel: 17, difficulty: 'normal', act: 1 })
    expect(normalCountess?.players).toMatch(/spawn at \/players 8, drop to 1 before she dies/)
    const nmTz = build.milestones.farms.find((farm) => farm.id === 'mid-nightmare-terror-zones')
    expect(nmTz).toMatchObject({
      fromLevel: 60,
      toLevel: 73,
      difficulty: 'nightmare',
      act: 5,
      derived: true,
    })
    const hellCountess = build.milestones.farms.find((farm) => farm.id === 'late-hell-countess')
    expect(hellCountess).toMatchObject({ fromLevel: 71, toLevel: 99, difficulty: 'hell', act: 1 })
    expect(hellCountess?.target).toMatch(/Key of Terror/)
    const ubers = build.milestones.farms.find((farm) => farm.id === 'late-ubers')
    expect(ubers).toMatchObject({
      fromLevel: 75,
      toLevel: 99,
      difficulty: 'hell',
      act: 5,
      derived: true,
    })
    expect(ubers?.target).toMatch(/Hellfire Torch/)
    expect(ubers?.why).toMatch(/main purpose of the build/)
    expect(ubers?.note).toMatch(/keys, a Life Tap source, full rejuvenation potions/)
    expect(ubers?.note).toMatch(/lightning resistance for Mephisto/)

    expect(build.milestones.notes).toHaveLength(21)
    for (const note of build.milestones.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `em-dash in note ${note.title}`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const notesByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    expect(notesByTitle.get('Smite always hits')?.level).toBe(3)
    expect(notesByTitle.get('Smite always hits')?.text).toMatch(/cannot be blocked by monsters/)
    expect(notesByTitle.get('Smite damage formula')?.level).toBe(24)
    expect(notesByTitle.get('Smite damage formula')?.text).toMatch(
      /shield damage plus Holy Shield damage plus flat Damage \+x such as Grief/,
    )
    expect(notesByTitle.get('Smite damage formula')?.text).toMatch(/Strength adds 1% per point/)
    expect(notesByTitle.get('Holy Shield duration')?.text).toMatch(/30 seconds at one point/)
    expect(notesByTitle.get('Weapon speed, range and durability')?.text).toMatch(
      /Smite uses weapon speed, range and durability/,
    )
    expect(notesByTitle.get('Shield progression rule')?.text).toMatch(
      /No normal-tier paladin shield beats a Spiked Shield for Smite/,
    )
    expect(notesByTitle.get('What does not apply to Smite')?.text).toMatch(/Deadly Strike/)
    expect(notesByTitle.get('What does not apply to Smite')?.text).toMatch(/Life Tap works/)
    expect(notesByTitle.get('Physical immunes')?.text).toMatch(/Bone Break/)
    expect(notesByTitle.get('Mercenary in Ubers')?.text).toMatch(
      /not worth keeping alive in Ubers/,
    )
    expect(notesByTitle.get('Block is a character-screen check')?.level).toBe(40)
    expect(notesByTitle.get('Block is a character-screen check')?.text).toMatch(
      /Activate Holy Shield before checking your Chance to Block/,
    )
    expect(notesByTitle.get('Running caps block and zeroes defense')?.text).toMatch(/capped at 25%/)
    expect(notesByTitle.get('Running caps block and zeroes defense')?.text).toMatch(
      /defense is zero/,
    )
    expect(notesByTitle.get('Life Tap mechanics')?.text).toMatch(/heals 50% of final physical damage/)
    expect(notesByTitle.get('Crushing Blow timing')?.text).toMatch(/scales off current life/)
    expect(notesByTitle.get('Prevent Monster Heal on bosses')?.text).toMatch(
      /does not work on Uber bosses/,
    )
    expect(notesByTitle.get('Prevent Monster Heal on bosses')?.text).toMatch(/Open Wounds/)
    expect(notesByTitle.get('Open Wounds on a budget')?.text).toMatch(/Steel is preferred over Malice/)
    expect(notesByTitle.get('Crescent Moon off-list option')?.text).toMatch(/Static Field/)
    expect(notesByTitle.get('Slow target on bosses')?.text).toMatch(/General's Tan Do Li Ga/)
    expect(notesByTitle.get('Slow target on bosses')?.text).toMatch(/48% slow/)
    expect(notesByTitle.get('Life Tap wand')?.level).toBe(64)
    expect(notesByTitle.get('Life Tap wand')?.text).toMatch(/weapon swap for boss fights/)
    expect(notesByTitle.get('Salvation as a travel aura')?.text).toMatch(/flashed while charging/)
  })

  it('contains the Ubers preparation, boss routine and Mephisto lightning notes', () => {
    const notesByTitle = new Map(build.milestones.notes.map((note) => [note.title, note]))
    const mephisto = notesByTitle.get('Uber Mephisto lightning resistance')
    expect(mephisto?.level).toBe(75)
    expect(mephisto?.text).toMatch(/about -125% lightning resistance/)
    expect(mephisto?.text).toMatch(/300% lightning resistance/)
    expect(mephisto?.text).toMatch(/309%/)
    expect(mephisto?.text).toMatch(/maximum lightning resistance was 84%/)
    expect(mephisto?.text).toMatch(/stack resistance gear and Resist Lightning/)

    const softcore = notesByTitle.get('Softcore vs Hardcore differences')
    expect(softcore?.level).toBe(75)
    expect(softcore?.text).toMatch(/75% block/)
    expect(softcore?.text).toMatch(/73% block/)
    expect(softcore?.text).toMatch(/entered Hell at 64/)
    expect(softcore?.text).toMatch(/2026 playthrough sources are Hardcore/)
  })

  it('keeps direct wording with no placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `quest log in ${context}`).not.toMatch(/check the quest log/i)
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
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `unpinned base placeholder in ${context}`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })
})
