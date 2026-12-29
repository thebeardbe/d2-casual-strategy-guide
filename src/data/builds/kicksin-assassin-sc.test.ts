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

function requireKicksin(): CharacterBuild {
  const build = findBuildById('kicksin-assassin-sc')
  if (!build) throw new Error('Missing kicksin-assassin-sc build')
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

function expectedStatTotal(level: number): number {
  return (level - 1) * 5 + (level >= 25 ? 5 : 0)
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

function assertSourcesResolve(build: CharacterBuild, value: unknown, context: string): void {
  const sourceById = new Map(build.sources.map((source) => [source.id, source]))
  for (const ref of collectRefs(value)) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    expect(ref.label, `${context} ${ref.sourceId} label`).toBe(source.label)
    expect(ref.url, `${context} ${ref.sourceId} url`).toMatch(/^https?:\/\//)
    expect(() => new URL(ref.url), `${context} ${ref.sourceId} url parses`).not.toThrow()
    if (ref.at !== undefined) {
      expect(source.kind, `${context} ${ref.sourceId} timestamp kind`).toBe('video')
      expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} ${ref.url}`).toBe(true)
    }
  }
}

const build = requireKicksin()
const phases = resolveBuildPhases(build)
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('kicksin-assassin-sc metadata and overview', () => {
  it('has the expected identity, versions, sources and humanised tags', () => {
    expect(build.id).toBe('kicksin-assassin-sc')
    expect(build.name).toBe('Kicksin Assassin')
    expect(build.classId).toBe('assassin')
    expect(build.mode).toBe('softcore')
    expect(build.versions).toEqual(['d2r', 'd2r-rotw'])
    expect(build.lastLevel).toBe(75)
    expect(build.summary.trim()).not.toBe('')
    expect(build.summary).toMatch(/Softcore Kicksin Assassin/)
    expect(build.summary).toMatch(/Dragon Talon from level 2/)
    expect(build.summary).toMatch(/boot damage, Crushing Blow and Open Wounds/)
    expect(build.summary).toMatch(/Fade, Venom, Death Sentry/)
    expect(build.summary).toMatch(/Black, Duress, Spirit and Sanctuary/)

    expect(build.sources).toHaveLength(6)
    const ids = build.sources.map((source) => source.id)
    expect(new Set(ids).size, 'unique source ids').toBe(ids.length)
    expect(ids.sort()).toEqual(
      [
        'd2data',
        'maxroll-assassin-leveling',
        'maxroll-dragon-talon-assassin',
        'mrllama-kicksin-guide',
        'mrllama-kicksin-speedrun',
        'mrllama-procsin-showcase',
      ].sort(),
    )
    const urls = build.sources.map((source) => source.url)
    expect(new Set(urls).size, 'unique source urls').toBe(urls.length)
    for (const source of build.sources) {
      expect(source.id.trim(), 'source id').not.toBe('')
      expect(source.label.trim(), `${source.id} label`).not.toBe('')
      expect(source.url, `${source.id} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(source.url), `${source.id} url parses`).not.toThrow()
      expect(['video', 'article'], `${source.id} kind`).toContain(source.kind)
    }
    const maxroll = sourceById.get('maxroll-dragon-talon-assassin')
    expect(maxroll?.label).toBe(
      'Maxroll Dragon Talon Assassin Endgame Build Guide for Season 16',
    )
    expect(maxroll?.author).toBe('Teo1904')
    expect(maxroll?.updated).toBe('2026-11-12')
    expect(sourceById.get('d2data')?.url).toBe('https://github.com/blizzhackers/d2data')

    expect(build.playstyleTags).toContain('Kicks')
    expect(build.playstyleTags).toContain('Physical damage')
    expect(build.playstyleTags).toContain('Melee')
    expect(build.playstyleTags).toContain('Crushing Blow')
    expect(build.playstyleTags).toContain('Crowd control')
    expect(build.playstyleTags).toContain('Softcore friendly')
    expect(build.playstyleTags).toContain('Boss killer')
    expect(build.playstyleTags).toContain('Solo friendly')
    for (const tag of build.playstyleTags) {
      expect(tag.trim(), 'tag').not.toBe('')
      expect(tag, `humanised tag ${tag}`).toMatch(/^[A-Z][A-Za-z ]+$/)
      expect(tag, `separator in tag ${tag}`).not.toMatch(/[-_]/)
    }
  })

  it('ships overview copy, sources and howToUse bullets', () => {
    expect(build.overview.why.trim()).not.toBe('')
    expect(build.overview.why).toMatch(/physical kicker/)
    expect(build.overview.why).toMatch(/Dragon Talon from level 2/)
    expect(build.overview.why).toMatch(/Fade, Venom and Death Sentry/)
    expect(build.overview.why).toMatch(/Cloak of Shadows and Mind Blast/)

    expect(build.overview.strengths.length).toBeGreaterThan(0)
    expect(build.overview.goodToKnow.length).toBeGreaterThan(0)
    for (const line of [...build.overview.strengths, ...build.overview.goodToKnow]) {
      expect(line.trim(), 'overview line').not.toBe('')
      expect(line, 'em-dash in overview line').not.toContain('\u2014')
    }
    const strengths = build.overview.strengths.join('\n')
    expect(strengths).toMatch(/Kick damage comes from boots/)
    expect(strengths).toMatch(/Crushing Blow and Open Wounds carry high-health bosses and Ubers/)
    expect(strengths).toMatch(/made for Uber Tristram and the Mini Ubers/)
    const goodToKnow = build.overview.goodToKnow.join('\n')
    expect(goodToKnow).toMatch(/Kicks use boot damage only/)
    expect(goodToKnow).toMatch(/Deadly Strike does not apply to kicks/)
    expect(goodToKnow).toMatch(/optional respec at 75 trims Burst of Speed into Death Sentry/)
    expect(goodToKnow).toMatch(/Cannot Be Frozen source/)
    expect(goodToKnow).toMatch(/cap fire, lightning and cold resistance at 75% before Hell/)
    expect(goodToKnow).toMatch(/Softcore has no block target/)
    expect(goodToKnow).toMatch(/Ubers want level 90 or higher/)

    expect(build.overview.sources.length).toBeGreaterThan(0)
    for (const ref of build.overview.sources) {
      expect(sourceById.has(ref.sourceId), `overview source ${ref.sourceId}`).toBe(true)
    }

    expect(build.howToUse).toHaveLength(5)
    for (const line of build.howToUse) {
      expect(line.trim(), 'howToUse line').not.toBe('')
      expect(line.length, `howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    const scopeLine =
      /Normal quest skill points land on the level where that quest usually happens\. Nightmare and Hell quest points are saved for the Endgame page: 4 per difficulty, 8 across both\./
    expect(build.howToUse.filter((line) => scopeLine.test(line))).toHaveLength(1)
  })
})

describe('kicksin-assassin-sc phases', () => {
  it('covers levels 1 to 75 with ten contiguous phases and unique ids', () => {
    expect(phases.map((phase) => [phase.id, phase.fromLevel, phase.toLevel])).toEqual([
      ['start-act1', 1, 5],
      ['burst-of-speed-and-countess', 6, 11],
      ['act2-normal', 12, 19],
      ['act3-act4-normal', 20, 25],
      ['act5-normal-and-cows', 26, 31],
      ['nightmare-act1-act2', 32, 40],
      ['nightmare-act3-act5', 41, 53],
      ['hell-act1-act2', 54, 62],
      ['hell-act3-act4', 63, 70],
      ['hell-act5-and-75', 71, 75],
    ])
    expect(phases[0].fromLevel).toBe(1)
    expect(phases[phases.length - 1].toLevel).toBe(build.lastLevel)
    expect(new Set(phases.map((phase) => phase.id)).size, 'unique phase ids').toBe(phases.length)
    for (let index = 0; index < phases.length; index += 1) {
      const phase = phases[index]
      expect(phase.fromLevel).toBeLessThanOrEqual(phase.toLevel)
      if (index > 0) expect(phase.fromLevel).toBe(phases[index - 1].toLevel + 1)
    }
  })

  it('gives every phase complete, clean guidance and sourced references', () => {
    for (const phase of phases) {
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
        expect(line, `placeholder in ${context}`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
        )
      }
      for (const ref of phase.sources) {
        expect(sourceById.has(ref.sourceId), `${phase.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const text = phases
      .flatMap((phase) => [...phase.play, ...phase.wear, ...phase.lookFor])
      .join('\n')
    expect(text).toMatch(/Dragon Talon/)
    expect(text).toMatch(/kick damage comes from your boots, not the weapon/)
    expect(text).toMatch(/Burst of Speed/)
    expect(text).toMatch(/Death Sentry/)
    expect(text).toMatch(/Cannot Be Frozen/)
    expect(text).toMatch(/Life Tap/)
    expect(text).toMatch(/Uber Tristram/)
  })
})

describe('kicksin-assassin-sc level pages', () => {
  it('resolves levels 1 to 75 sequentially with phases, actions, sources and gear checks', () => {
    expect(pages).toHaveLength(75)
    expect(pages.map((page) => page.level)).toEqual(
      Array.from({ length: 75 }, (_, index) => index + 1),
    )
    for (const page of pages) {
      expect(page.buildId).toBe('kicksin-assassin-sc')
      expect(page.buildName).toBe('Kicksin Assassin')
      expect(page.classId).toBe('assassin')
      expect(page.mode).toBe('softcore')
      expect(page.summary.trim()).not.toBe('')
      expect(page.howToUse).toEqual(build.howToUse)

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
      const refs = collectRefs(page)
      for (const ref of refs) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `level ${page.level} source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label).toBe(source.label)
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }

      for (const item of page.gear) {
        expect(item.level, `level ${page.level} gear ${item.item}`).toBe(page.level)
        expect(item.requirement.trim(), `level ${page.level} ${item.item} requirement`).not.toBe('')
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
      const slots = page.currentGear.map((item) => item.slot)
      expect(new Set(slots).size, `level ${page.level} unique current slots`).toBe(slots.length)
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
  })

  it('starts at level 1 with the create action, starting gear and base stats', () => {
    const level1 = pages[0]
    expect(level1.actions).toEqual([
      'Create the Assassin on Softcore and Normal, start Act 1 and clear the Den of Evil.',
      'Equip the starting Katar and Buckler.',
    ])
    expect(level1.gear.map((item) => item.item)).toEqual(['Starting Katar and Buckler'])
    expect(level1.currentGear.map((item) => item.item)).toEqual(['Starting Katar and Buckler'])
    expect(level1.nextGear.map((item) => item.item)).toEqual(['Boots upgrade', 'Bloodfist'])
    expect(level1.gear[0].requirement).toBe('Katar: 20 Str / 20 Dex; Buckler: 12 Str / level 0')
    expect(level1.characterStats).toEqual({ strength: 20, dexterity: 20, vitality: 20, energy: 25 })
    expect(level1.skillSteps).toEqual([])
  })

  it('ends at level 75 with the optional 78-point respec, 375 stat points and final gear', () => {
    const level75 = pages[74]
    expect(level75.nextGear).toEqual([])
    expect(level75.gear.map((item) => item.item)).toEqual(['Hellfire Torch and Annihilus'])
    expect(level75.gear[0].optional).toBe(true)
    expect(level75.gear[0].requirement).toBe(
      'Charm: no Strength or Dexterity requirement; Hellfire Torch requires level 75 and Annihilus requires level 70',
    )

    expect(level75.respec).toBeDefined()
    expect(level75.respec?.level).toBe(75)
    expect(level75.respec?.totalPoints).toBe(78)
    expect(level75.respec?.note).toContain('Optional at level 75')
    expect(level75.respec?.note).toContain(
      "Akara's free respec trims Burst of Speed from 4 to 1 and moves those 3 points into Death Sentry",
    )
    expect(level75.respec?.note).toContain(
      'The 78 points are 74 level-up points plus the 4 Normal quest points',
    )
    expect(level75.respec?.note).toContain(
      'Claw Mastery, Psychic Hammer, Dragon Claw, Dragon Tail and the four Death Sentry trap prerequisites',
    )
    expect(level75.respec?.note).toContain(
      'Skip the respec and keep the leveling tree if you prefer; both end at 78 points.',
    )
    expect(level75.respec?.sources.length).toBeGreaterThan(0)

    const respecAction = level75.actions[0]
    expect(respecAction).toMatch(/^Use the free Akara respec to reallocate 78 skill points:/)
    for (const phrase of [
      'Dragon Talon 20',
      'Fade 20',
      'Venom 20',
      'Death Sentry 6',
      'Burst of Speed 1',
      'Cloak of Shadows 1',
      'Mind Blast 1',
      'Dragon Flight 1',
      'Claw Mastery 1',
      'Psychic Hammer 1',
      'Dragon Claw 1',
      'Dragon Tail 1',
      'Fire Blast 1',
      'Shock Web 1',
      'Charged Bolt Sentry 1',
      'Lightning Sentry 1',
    ]) {
      expect(respecAction, `level 75 respec lists ${phrase}`).toContain(phrase)
    }
    expect(level75.actions).toContain(
      'Use the free respec to reallocate 375 stat points: 345 points into Vitality and 30 into Strength.',
    )
    expect(level75.actions).toContain('Optional: Equip Hellfire Torch and Annihilus.')
    expect(level75.actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
  })
})

describe('kicksin-assassin-sc skill accounting', () => {
  it('levels kick-first with Dragon Talon and its kick prerequisites before the optional respec', () => {
    const plan = build.skillPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.preRespec.every((step) => step.level <= 75)).toBe(true)
    expect(groupSkillSteps(plan.preRespec)).toEqual({
      'Dragon Talon': 20,
      'Claw Mastery': 1,
      'Burst of Speed': 4,
      Fade: 20,
      'Psychic Hammer': 1,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Dragon Claw': 1,
      'Dragon Tail': 1,
      'Dragon Flight': 1,
      'Fire Blast': 1,
      'Shock Web': 1,
      'Charged Bolt Sentry': 1,
      'Lightning Sentry': 1,
      'Death Sentry': 3,
      Venom: 20,
    })
    expect(plan.preRespec.reduce((sum, step) => sum + (step.count ?? 1), 0)).toBe(78)

    const level2 = pages[1]
    expect(level2.skillSteps.map((step) => step.skill)).toEqual(['Dragon Talon'])
    expect(level2.actions).toContain('Put 1 skill point into Dragon Talon.')
    expect(level2.skillTotals).toEqual({ 'Dragon Talon': 1 })

    const level5 = pages[4]
    const denStep = level5.skillSteps.find((step) => step.quest === 'den-of-evil')
    expect(denStep?.skill).toBe('Dragon Talon')
    expect(level5.skillPoints.quest).toBe(1)
    expect(level5.actions).toContain('Put the Den of Evil quest point into Dragon Talon.')
    expect(level5.actions.some((action) => /^Complete Den of Evil\b/.test(action))).toBe(false)

    const level14 = pages[13]
    const radament = level14.skillSteps.find((step) => step.quest === 'radament')
    expect(radament?.skill).toBe('Dragon Talon')
    expect(level14.skillPoints.quest).toBe(1)
    expect(level14.actions).toContain('Put the Radament quest point into Dragon Talon.')
    expect(level14.actions.some((action) => /^Complete Radament\b/.test(action))).toBe(false)
    expect(level14.skillTotals['Dragon Talon']).toBe(10)

    const level24 = pages[23]
    expect(level24.skillSteps).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ skill: 'Dragon Talon', note: expect.stringContaining('reaches 20') }),
      ]),
    )
    expect(level24.skillTotals['Dragon Talon']).toBe(20)

    const level25 = pages[24]
    const izualSteps = level25.skillSteps.filter((step) => step.quest === 'izual')
    expect(izualSteps.map((step) => `${step.skill} ${step.count ?? 1}`)).toEqual(['Fade 2'])
    expect(level25.actions).toContain('Put both Izual quest points into Fade.')
    expect(level25.actions.some((action) => /^Complete Izual\b/.test(action))).toBe(false)
    expect(level25.skillTotals['Fade']).toBe(3)

    const level29 = pages[28]
    const dragonClaw = level29.skillSteps.find((step) => step.skill === 'Dragon Claw')
    expect(dragonClaw?.note).toMatch(/unlocks Dragon Tail/)
    const level30 = pages[29]
    const dragonTail = level30.skillSteps.find((step) => step.skill === 'Dragon Tail')
    expect(dragonTail?.note).toMatch(/unlocks Dragon Flight/)
    const level31 = pages[30]
    expect(level31.skillSteps.map((step) => step.skill)).toEqual(['Dragon Flight'])
    expect(level31.skillTotals['Dragon Flight']).toBe(1)

    const level53 = pages[52]
    expect(level53.skillTotals['Fade']).toBe(20)
    const level73 = pages[72]
    expect(level73.skillSteps.map((step) => step.skill)).toEqual(['Venom'])
    expect(level73.skillTotals['Venom']).toBe(20)
    const level74 = pages[73]
    expect(level74.skillSteps.map((step) => step.skill)).toEqual(['Death Sentry'])
    expect(level74.skillTotal).toBe(77)
  })

  it('ends the optional level 75 respec at 78 points with every kick prerequisite present', () => {
    const level75 = pages[74]
    const expectedFinal: Record<string, number> = {
      'Dragon Talon': 20,
      Fade: 20,
      Venom: 20,
      'Death Sentry': 6,
      'Burst of Speed': 1,
      'Cloak of Shadows': 1,
      'Mind Blast': 1,
      'Dragon Flight': 1,
      'Claw Mastery': 1,
      'Psychic Hammer': 1,
      'Dragon Claw': 1,
      'Dragon Tail': 1,
      'Fire Blast': 1,
      'Shock Web': 1,
      'Charged Bolt Sentry': 1,
      'Lightning Sentry': 1,
    }
    expect(level75.skillTotals).toEqual(expectedFinal)
    expect(level75.skillTotal).toBe(78)
    expect(groupSkillSteps(build.skillPlan.postRespec)).toEqual(expectedFinal)
    expect(level75.skillPoints).toMatchObject({
      levelUp: 1,
      quest: 0,
      newTotal: 1,
      questTotal: 4,
      totalAvailable: 78,
      respec: true,
      respecTotal: 78,
    })

    const required: Record<string, { level: number; needs: string[] }> = {
      'Dragon Talon': { level: 1, needs: [] },
      'Claw Mastery': { level: 1, needs: [] },
      'Burst of Speed': { level: 6, needs: ['Claw Mastery'] },
      Fade: { level: 18, needs: ['Burst of Speed'] },
      'Psychic Hammer': { level: 1, needs: [] },
      'Cloak of Shadows': { level: 12, needs: ['Psychic Hammer'] },
      'Mind Blast': { level: 24, needs: ['Cloak of Shadows'] },
      'Dragon Claw': { level: 6, needs: ['Dragon Talon'] },
      'Dragon Tail': { level: 18, needs: ['Dragon Claw'] },
      'Dragon Flight': { level: 24, needs: ['Dragon Tail'] },
      'Fire Blast': { level: 1, needs: [] },
      'Shock Web': { level: 6, needs: ['Fire Blast'] },
      'Charged Bolt Sentry': { level: 12, needs: ['Shock Web'] },
      'Lightning Sentry': { level: 24, needs: ['Charged Bolt Sentry'] },
      'Death Sentry': { level: 30, needs: ['Lightning Sentry'] },
    }
    for (const [skill, entry] of Object.entries(required)) {
      expect(level75.skillTotals[skill], `level 75 ${skill} points`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${skill} level fits at 75`).toBeLessThanOrEqual(75)
      for (const prerequisite of entry.needs) {
        expect(
          level75.skillTotals[prerequisite],
          `level 75 ${skill} prerequisite ${prerequisite}`,
        ).toBeGreaterThanOrEqual(1)
      }
    }
    expect(level75.skillTotals['Dragon Talon']).toBe(20)
    expect(level75.skillSteps.find((step) => step.skill === 'Dragon Claw')?.note).toMatch(
      /Prerequisite for Dragon Tail and Dragon Flight/,
    )
    expect(level75.skillSteps.find((step) => step.skill === 'Dragon Tail')?.note).toMatch(
      /Prerequisite for Dragon Flight/,
    )
  })

  it('never exceeds 20 points in any skill and keeps totals consistent on every level page', () => {
    for (const page of pages) {
      for (const [skill, points] of Object.entries(page.skillTotals)) {
        expect(points, `level ${page.level} ${skill}`).toBeGreaterThan(0)
        expect(points, `level ${page.level} ${skill}`).toBeLessThanOrEqual(20)
      }
      expect(page.skillTotal, `level ${page.level} total equals skillTotals`).toBe(
        Object.values(page.skillTotals).reduce((sum, value) => sum + value, 0),
      )
      for (const step of page.skillSteps) {
        expect(step.sources.length, `level ${page.level} ${step.skill} sources`).toBeGreaterThan(0)
      }
    }
  })
})

describe('kicksin-assassin-sc stats and rationale', () => {
  const assassinBase = { strength: 20, dexterity: 20, vitality: 20, energy: 25 }

  it('uses Assassin base stats, 5 points per level and the level 25 Lam Esen bonus on every page', () => {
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
        expect(allocationTotal(page.statPoints.allocation), 'level 25 allocation').toBe(10)
      } else {
        expect(allocationTotal(page.statPoints.allocation), `level ${page.level} allocation`).toBe(5)
      }
    }

    const level25 = pages[24]
    expect(level25.statTotals).toEqual({
      strength: 15,
      dexterity: 0,
      vitality: 110,
      energy: 0,
    })
    expect(allocationTotal(level25.statTotals)).toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 35,
      dexterity: 20,
      vitality: 130,
      energy: 25,
    })
    expect(level25.statRuleNote).toContain("Lam Esen's Tome in Act 3 Normal gives 5 stat points")
    expect(level25.actions).toContain('Put 10 stat points into Vitality.')
  })

  it('reaches 375 stat points and 50/20/365/25 character stats at level 75 with the optional respec', () => {
    const level75 = pages[74]
    expect(level75.statTotals).toEqual({
      strength: 30,
      dexterity: 0,
      vitality: 345,
      energy: 0,
    })
    expect(allocationTotal(level75.statTotals)).toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 50,
      dexterity: 20,
      vitality: 365,
      energy: 25,
    })
    expect(level75.statPoints).toMatchObject({
      respec: true,
      respecTotal: 375,
    })
    expect(allocationTotal(level75.statPoints.allocation)).toBe(5)
    expect(level75.statRuleNote).toContain(
      'The optional level 75 respec only trims Burst of Speed into Death Sentry, so the stats stay the same.',
    )
    expect(level75.statRuleNote).toContain(
      'The 375 points are 370 level-up points plus 5 from Normal Lam Esen',
    )
    expect(level75.statRuleNote).toContain(
      '30 Strength, 0 Dexterity, 345 Vitality and 0 Energy, for character stats of 50 Strength, 20 Dexterity, 365 Vitality and 25 Energy before gear.',
    )

    const plan = build.statPlan
    expect(plan.respecLevel).toBe(75)
    expect(plan.respecAllocation).toEqual({
      strength: 30,
      dexterity: 0,
      vitality: 345,
      energy: 0,
    })
    expect(plan.respecNote).toContain('375 points are 370 level-up points plus 5')
    expect(plan.respecNote).toContain('Nightmare and Hell Lam Esen\'s Tome adds 10 more Endgame points')
    expect(plan.respecNote).toMatch(
      /Raven Frost \(\+20\) covers it from base 20, while Twitchthroe \(\+10\) and Stealth \(\+6\) only partially close the gap/,
    )
    expect(plan.respecNote).toContain(
      'Mirrored Boots 163, Myrmidon Greaves 208, Troll Nest 106 or Monarch 156',
    )
    expect(plan.respecSources.length).toBeGreaterThan(0)
    for (const ref of plan.respecSources) {
      expect(sourceById.has(ref.sourceId), `respec source ${ref.sourceId}`).toBe(true)
    }
  })

  it('defines stat rationale, early and late rules, and requirement reminders', () => {
    const plan = build.statPlan
    for (const rule of [...plan.early, ...plan.late]) {
      expect(rule.description.trim(), `${rule.id} description`).not.toBe('')
      expect(allocationTotal(rule.allocation), `${rule.id} points`).toBe(5)
      expect(rule.sources.length, `${rule.id} sources`).toBeGreaterThan(0)
      for (const ref of rule.sources) {
        expect(sourceById.has(ref.sourceId), `${rule.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (let level = 2; level <= 75; level += 1) {
      expect(
        [...plan.early, ...plan.late].some(
          (rule) => level >= rule.fromLevel && level <= rule.toLevel,
        ),
        `stat rule covers level ${level}`,
      ).toBe(true)
    }
    expect(plan.early.filter((rule) => rule.fromLevel === 25 && rule.toLevel === 25)).toHaveLength(2)
    expect(plan.late.filter((rule) => rule.fromLevel === 75 && rule.toLevel === 75)).toHaveLength(1)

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
      expect(item.derived, `${item.stat} derived`).not.toBe(true)
      expect(item.sources.length, `${item.stat} sources`).toBeGreaterThan(0)
      for (const ref of item.sources) {
        expect(sourceById.has(ref.sourceId), `${item.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const rationale = new Map(plan.statRationale.map((item) => [item.stat, item.why]))
    const strengthWhy = rationale.get('Strength') ?? ''
    expect(strengthWhy).toMatch(/Strength only unlocks gear/)
    expect(strengthWhy).toMatch(/never scales kick damage/)
    expect(strengthWhy).toMatch(/50 total Strength for a 3-row belt at 25/)
    expect(strengthWhy).toMatch(/Large Shield at 34, Flail 41, Crystal Sword 43, Broad Sword 48 and Light Plated Boots 50/)
    expect(strengthWhy).toMatch(/Mirrored Boots 163, Myrmidon Greaves 208, Troll Nest 106 or Monarch 156/)

    const dexterityWhy = rationale.get('Dexterity') ?? ''
    expect(dexterityWhy).toMatch(/Dexterity only unlocks gear and raises shield block chance/)
    expect(dexterityWhy).toMatch(/Flail or Black needs 35 Dexterity/)
    expect(dexterityWhy).toMatch(/Raven Frost \(\+20\) covers it/)
    expect(dexterityWhy).toMatch(
      /Twitchthroe \(\+10\) and Stealth \(\+6\) only partially close the gap from base 20/,
    )
    expect(dexterityWhy).toMatch(
      /move 15 points from Vitality or make up only the remainder after those bonuses/,
    )
    expect(dexterityWhy).toMatch(/Softcore has no block target/)
    expect(dexterityWhy).toMatch(/97 Dexterity/)
    expect(dexterityWhy).toMatch(/27 to 32% block/)

    const vitalityWhy = rationale.get('Vitality') ?? ''
    expect(vitalityWhy).toMatch(/3 life per point/)
    expect(vitalityWhy).toMatch(/345 Vitality points for 365 total with base 20/)
    expect(vitalityWhy).toMatch(/5 Normal Lam Esen points/)
    expect(vitalityWhy).toMatch(/Nightmare and Hell Lam Esen add 10 more/)

    const energyWhy = rationale.get('Energy') ?? ''
    expect(energyWhy).toMatch(/Base 25 Energy is enough/)
    expect(energyWhy).toMatch(/no source puts points into Energy/)
    expect(energyWhy).toMatch(/Mana potions cover the early game/)
    expect(energyWhy).toMatch(/0 Energy/)

    expect(plan.requirementReminder.length).toBeGreaterThan(1)
    for (const line of plan.requirementReminder) {
      expect(line.trim(), 'empty requirement reminder').not.toBe('')
      expect(line, 'em-dash in requirement reminder').not.toContain('\u2014')
    }
    const reminder = plan.requirementReminder.join('\n')
    expect(reminder).toMatch(
      /Assassin base stats: 20 Strength, 20 Dexterity, 20 Vitality and 25 Energy/,
    )
    expect(reminder).toMatch(/level 75 plan totals 375 points, including the 5 Normal Lam Esen points/)
    expect(reminder).toMatch(/Nightmare and Hell add 10 more stat points \(5 per difficulty\) on the Endgame page/)
    expect(reminder).toMatch(/Strength and Dexterity only unlock gear/)
    expect(reminder).toMatch(/Kick damage comes from boots, so no stat raises kick damage/)
    expect(reminder).toMatch(/Softcore has no block target/)
    expect(reminder).toMatch(/The level 75 plan spends 375 points: 30 Strength, 0 Dexterity, 345 Vitality and 0 Energy/)
    expect(reminder).toMatch(/50 Strength, 20 Dexterity, 365 Vitality and 25 Energy before gear/)
    for (const token of [
      'Heavy Boots 4-10 (18 Str)',
      'Light Plated Boots 8-16 (50 Str)',
      'War Boots 39-80 (125 Str, level 25)',
      'Mirrored Boots 50-145 (163 Str, level 60)',
      'Myrmidon Greaves 83-149 (208 Str, level 65)',
      'Flail 41 Str and 35 Dex',
      'Greater Talons 79/79 at level 37',
      'Runic Talons 115/115 at level 60',
      'Troll Nest 106 Str at level 57',
      'Monarch 156 Str at level 54',
      'Dusk Shroud 77 at level 49',
      'Mage Plate 55 at level 25',
      'Winged Helm 115 at level 25',
      'Diadem 0 at level 64',
      'Bramble Mitts 50 at level 42',
      'War Belt 110 at level 25',
    ]) {
      expect(reminder, `requirement reminder contains ${token}`).toContain(token)
    }
    for (const page of pages) {
      expect(page.statRequirementReminder).toEqual(plan.requirementReminder)
      for (const item of page.statRationale) {
        expect(item.sources.length, `level ${page.level} ${item.stat} rationale sources`).toBeGreaterThan(0)
      }
    }
  })
})

describe('kicksin-assassin-sc quests, milestones and wording', () => {
  it('includes sourced quest reminders linked to the right levels and filters linked actions', () => {
    const quests = build.milestones.quests
    const byId = new Map(quests.map((quest) => [quest.id, quest]))
    const expectedIds = [
      'early-den-of-evil',
      'early-radament',
      'early-charsi-imbue',
      'early-izual',
      'early-lam-esen',
      'early-larzuk-socket',
      'early-anya',
      'late-akara-respec',
    ]
    expect(quests).toHaveLength(expectedIds.length)
    for (const id of expectedIds) {
      const quest = byId.get(id)
      expect(quest, `quest ${id}`).toBeDefined()
      if (!quest) continue
      expect(quest.name.trim(), `${id} name`).not.toBe('')
      expect(quest.action.trim(), `${id} action`).not.toBe('')
      expect(quest.reward.trim(), `${id} reward`).not.toBe('')
      expect(quest.action, `${id} em-dash`).not.toContain('\u2014')
      expect(quest.reward, `${id} em-dash`).not.toContain('\u2014')
      expect(quest.level, `${id} level`).toBeGreaterThanOrEqual(1)
      expect(quest.level, `${id} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(quest.act, `${id} act`).toBeGreaterThanOrEqual(1)
      expect(quest.act, `${id} act`).toBeLessThanOrEqual(5)
      expect(quest.sources.length, `${id} sources`).toBeGreaterThan(0)
      for (const ref of quest.sources) {
        expect(sourceById.has(ref.sourceId), `${id} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[quest.level - 1].quests.some((pageQuest) => pageQuest.id === id),
        `${id} appears on level ${quest.level}`,
      ).toBe(true)
    }

    const den = byId.get('early-den-of-evil')
    expect(den?.level).toBe(5)
    expect(`${den?.reward} ${den?.action}`).toMatch(/\+1 skill point/i)
    expect(`${den?.action}`).toMatch(/Den of Evil/i)
    expect(`${den?.action}`).toMatch(/Dragon Talon/)

    const radament = byId.get('early-radament')
    expect(radament?.level).toBe(14)
    expect(radament?.reward).toBe('+1 skill point.')
    expect(`${radament?.action}`).toMatch(/Radament/)
    expect(`${radament?.action}`).toMatch(/Dragon Talon/)
    expect(`${radament?.reward} ${radament?.action}`).not.toMatch(/vendor|discount/i)

    const charsi = byId.get('early-charsi-imbue')
    expect(charsi?.level).toBe(15)
    expect(`${charsi?.reward} ${charsi?.action}`).toMatch(/imbue/i)
    expect(`${charsi?.action}`).toMatch(/boots/)

    const izual = byId.get('early-izual')
    expect(izual?.level).toBe(25)
    expect(izual?.reward).toBe('+2 skill points.')
    expect(`${izual?.action}`).toMatch(/Izual/)
    expect(`${izual?.action}`).toMatch(/both points go into Fade/)

    const lamEsen = byId.get('early-lam-esen')
    expect(lamEsen?.level).toBe(25)
    expect(lamEsen?.reward).toBe('+5 stat points, put into Vitality.')
    expect(`${lamEsen?.action}`).toMatch(/Talk to Alkor/)
    expect(`${lamEsen?.action}`).toMatch(/Ruined Temple in Kurast Bazaar/)
    expect(`${lamEsen?.action}`).toMatch(/5 stat points/)
    expect(`${lamEsen?.action}`).toMatch(/Vitality/)

    const larzuk = byId.get('early-larzuk-socket')
    expect(larzuk?.level).toBe(26)
    expect(`${larzuk?.reward} ${larzuk?.action}`).toMatch(/socket/i)
    expect(`${larzuk?.action}`).toMatch(/Crystal or Broad Sword/)
    expect(`${larzuk?.action}`).toMatch(/Cow Level/)

    const anya = byId.get('early-anya')
    expect(anya?.level).toBe(31)
    expect(`${anya?.reward} ${anya?.action}`).toMatch(/\+10%?.*all resistances/i)
    expect(`${anya?.action}`).toMatch(/Frozen River/)

    const akara = byId.get('late-akara-respec')
    expect(akara?.level).toBe(75)
    expect(`${akara?.reward} ${akara?.action}`).toMatch(/respec/i)
    expect(`${akara?.action}`).toMatch(/Optional: use Akara's free respec at level 75 in Hell/)
    expect(`${akara?.action}`).toMatch(/trim Burst of Speed from 4 to 1 and move those 3 points into Death Sentry/)
    expect(`${akara?.action}`).toMatch(/skip it and keep the leveling tree if you prefer/)
    expect(pages[74].actions.some((action) => /^Complete Akara respec\b/.test(action))).toBe(false)
    expect(pages[24].actions.some((action) => /^Complete Lam Esen's Tome in Act 3:/.test(action))).toBe(true)
  })

  it('keeps shops, farms and notes populated with valid levels, sources and expected IDs', () => {
    expect(build.milestones.shops.length).toBeGreaterThan(0)
    for (const shop of build.milestones.shops) {
      const context = `shop ${shop.id}`
      expect(shop.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(shop.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(shop.fromLevel, `${context} level order`).toBeLessThanOrEqual(shop.toLevel)
      expect(shop.npc.trim(), `${context} npc`).not.toBe('')
      expect(shop.location.trim(), `${context} location`).not.toBe('')
      expect(shop.what.trim(), `${context} what`).not.toBe('')
      expect(shop.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of shop.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[shop.fromLevel - 1].shops.some((pageShop) => pageShop.id === shop.id),
        `${context} starts on level ${shop.fromLevel}`,
      ).toBe(true)
    }

    expect(build.milestones.farms.length).toBeGreaterThan(0)
    for (const farm of build.milestones.farms) {
      const context = `farm ${farm.id}`
      expect(farm.fromLevel, `${context} fromLevel`).toBeGreaterThanOrEqual(1)
      expect(farm.toLevel, `${context} toLevel`).toBeLessThanOrEqual(build.lastLevel)
      expect(farm.fromLevel, `${context} level order`).toBeLessThanOrEqual(farm.toLevel)
      expect(farm.name.trim(), `${context} name`).not.toBe('')
      expect(farm.target.trim(), `${context} target`).not.toBe('')
      expect(farm.why.trim(), `${context} why`).not.toBe('')
      expect(['normal', 'nightmare', 'hell'], `${context} difficulty`).toContain(farm.difficulty)
      expect(farm.act, `${context} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${context} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[farm.fromLevel - 1].farms.some((pageFarm) => pageFarm.id === farm.id),
        `${context} starts on level ${farm.fromLevel}`,
      ).toBe(true)
    }

    expect(build.milestones.notes).toHaveLength(20)
    for (const note of build.milestones.notes) {
      const context = `note level ${note.level} ${note.title}`
      expect(note.level, `${context} level`).toBeGreaterThanOrEqual(1)
      expect(note.level, `${context} level`).toBeLessThanOrEqual(build.lastLevel)
      expect(note.title.trim(), `${context} title`).not.toBe('')
      expect(note.text.trim(), `${context} text`).not.toBe('')
      expect(note.text, `${context} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
      expect(
        pages[note.level - 1].notes.some((pageNote) => pageNote.title === note.title),
        `${context} appears on level ${note.level}`,
      ).toBe(true)
    }
    const titles = build.milestones.notes.map((note) => note.title)
    for (const title of [
      'Kicks use boot damage',
      'Burst of Speed and Fade cannot be up together',
      'Boot tier is base damage',
      'Crushing Blow carries bosses',
      'Venom is added to kicks',
      'Death Sentry is online',
      'Boot upgrade Strength conflict',
      'Cannot Be Frozen',
      'Sanctuary and Troll Nest',
      'Upgraded boots',
      'Laying of Hands',
      'Life Tap on the swap',
      'Level 75 and the Endgame page',
    ]) {
      expect(titles, `note ${title}`).toContain(title)
    }
    const noteText = build.milestones.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(noteText).toMatch(/Kick damage comes from your boots, not your weapon/)
    expect(noteText).toMatch(/leveling plan ends at 75 with 78 skill points and 375 stat points including the 5 Normal Lam Esen points/)
    expect(noteText).toMatch(/Death Sentry needs five prerequisite points/)
    expect(noteText).toMatch(/Myrmidon Greaves at 208 Strength and level 65/)
    expect(noteText).toMatch(/Use 208 Strength for the upgraded boots/)
    expect(noteText).toMatch(/the two cannot be active at the same time/)
    expect(noteText).toMatch(
      /Raven Frost covers the Dexterity from base 20, while Twitchthroe or Stealth only partially close the gap, so move 15 points from Vitality or make up the remainder/,
    )
  })

  it('keeps direct wording with no placeholders, internal meta or em-dashes', () => {
    const strings = collectStrings({ build, pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `check the item tooltip in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(text, `quest-log wording in ${JSON.stringify(text)}`).not.toMatch(/quest log/i)
      expect(text, `curated runeword wording in ${JSON.stringify(text)}`).not.toMatch(
        /curated runeword list/i,
      )
      expect(text, `internal mode wording in ${JSON.stringify(text)}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
      )
      expect(text, `separate build entry wording in ${JSON.stringify(text)}`).not.toMatch(
        /separate build entry/i,
      )
      expect(text, `source-gap wording in ${JSON.stringify(text)}`).not.toMatch(
        /no source mentions it/i,
      )
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
    }
  })

  it('exposes shared endgame howToUse, gear guide and resolvable sources', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.howToUse).toEqual(build.howToUse)
    expect(endgamePage.howToUse).toHaveLength(5)
    for (const line of endgamePage.howToUse) {
      expect(line.trim(), 'endgame howToUse line').not.toBe('')
      expect(line.length, `endgame howToUse line length: ${line}`).toBeLessThanOrEqual(200)
    }
    expect(endgamePage.sources.length).toBeGreaterThan(0)
    assertSourcesResolve(build, endgamePage, 'endgame page')
    for (const ref of endgamePage.sources) {
      expect(sourceById.has(ref.sourceId), `endgame source ${ref.sourceId}`).toBe(true)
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
