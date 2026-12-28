import { describe, expect, it } from 'vitest'
import { findBuildById, resolveBuildEndgame } from './index'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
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

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireBuild('zealot-paladin-sc')
const page = resolveBuildEndgame(build)
const sourceById = new Map(build.sources.map((source) => [source.id, source]))

describe('resolveBuildEndgame', () => {
  it('returns build metadata and non-empty endgame sections', () => {
    expect(page.buildId).toBe('zealot-paladin-sc')
    expect(page.buildName).toBe(build.name)
    expect(page.classId).toBe('paladin')
    expect(page.mode).toBe('softcore')

    const endgame = page.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.skillPlan.currentAt75.trim()).not.toBe('')
    expect(endgame.skillPlan.finalTarget.trim()).not.toBe('')
    expect(endgame.skillPlan.remaining.trim()).not.toBe('')
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

    expect(endgame.statTargets.length).toBeGreaterThan(0)
    for (const target of endgame.statTargets) {
      expect(target.stat.trim()).not.toBe('')
      expect(target.target.trim()).not.toBe('')
      expect(target.note.trim()).not.toBe('')
      expect(target.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.gear.length).toBeGreaterThan(0)
    for (const slot of endgame.gear) {
      expect(slot.label.trim()).not.toBe('')
      expect(slot.options.length).toBeGreaterThan(0)
      for (const option of slot.options) {
        expect(option.item.trim()).not.toBe('')
        expect(option.why.trim()).not.toBe('')
        expect(option.requirement.trim()).not.toBe('')
        expect(option.sources.length).toBeGreaterThan(0)
      }
    }

    expect(endgame.mercenary.choice.trim()).not.toBe('')
    expect(endgame.mercenary.note.trim()).not.toBe('')
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    expect(endgame.mercenary.gear.length).toBeGreaterThan(0)
    for (const slot of endgame.mercenary.gear) {
      expect(slot.options.length).toBeGreaterThan(0)
      for (const option of slot.options) {
        expect(option.sources.length).toBeGreaterThan(0)
      }
    }

    expect(endgame.breakpoints.length).toBeGreaterThan(0)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim()).not.toBe('')
      expect(farm.target.trim()).not.toBe('')
      expect(farm.why.trim()).not.toBe('')
      expect(farm.sources.length).toBeGreaterThan(0)
    }

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim()).not.toBe('')
      expect(note.text.trim()).not.toBe('')
      expect(note.sources.length).toBeGreaterThan(0)
    }
  })

  it('includes the Normal-only quest point scope note and remaining quest point wording', () => {
    expect(page.questPointScope).toMatch(
      /Level pages assign only the four Normal-difficulty quest skill points.*The Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further skill points, unassigned here and covered in the endgame remaining plan\./,
    )
    expect(page.endgame.skillPlan.remaining).toContain(
      'the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points',
    )
    expect(page.endgame.skillPlan.differenceNote).toContain(
      'the Nightmare and Hell versions of Den of Evil, Radament and Izual add 4 further points, unassigned on the level pages',
    )
  })

  it('resolves every endgame source reference to a label and valid url', () => {
    expect(page.sources.length).toBeGreaterThan(0)
    const refs = collectRefs(page)
    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) {
        expect(source.kind).toBe('video')
        expect(ref.url.endsWith(`&t=${ref.at}s`), ref.url).toBe(true)
      }
    }
  })
})

describe('resolveBuildEndgame gear guide', () => {
  it('exposes resolved gear priorities, scepters and scepter sources', () => {
    expect(build.gearPriorities.length).toBeGreaterThan(0)
    expect(build.scepters.length).toBeGreaterThan(0)
    expect(build.scepterSources.length).toBeGreaterThan(0)

    expect(page.gearPriorities.map((item) => item.name)).toEqual(
      build.gearPriorities.map((item) => item.name),
    )
    for (const priority of page.gearPriorities) {
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        const source = sourceById.get(ref.sourceId)
        expect(source, `${priority.name} source ${ref.sourceId}`).toBeDefined()
        if (!source) continue
        expect(ref.label).toBe(source.label)
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }

    expect(page.scepters).toEqual(build.scepters)
    expect(page.scepterSources.length).toBe(build.scepterSources.length)
    for (const ref of page.scepterSources) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `scepter source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.label).toBe(source.label)
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
    }

    const pageKeys = new Set(page.sources.map(refKey))
    for (const ref of [
      ...page.gearPriorities.flatMap((item) => item.sources),
      ...page.scepterSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})

describe('resolveBuildEndgame requirements and notes', () => {
  const allOptions = [
    ...page.endgame.gear,
    ...page.endgame.mercenary.gear,
  ].flatMap((slot) => slot.options)

  it('gives endgame gear options real requirement text instead of the tooltip placeholder', () => {
    expect(allOptions.length).toBeGreaterThan(0)
    for (const option of allOptions) {
      expect(option.requirement.trim(), `${option.item} requirement`).not.toBe('')
      expect(option.requirement, `${option.item} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      if (option.base) {
        expect(option.requirement, `${option.item} base ${option.base} numbers`).toMatch(/\d/)
      }
    }
  })

  it('resolves known endgame base requirements with Strength and Dexterity values', () => {
    const weapon = page.endgame.gear.find((slot) => slot.slot === 'weapon')
    const grief = weapon?.options.find((option) => option.item === 'Grief')
    expect(grief).toBeDefined()
    expect(grief?.requirement).toBe('25 Str / 136 Dex / level 54')
    expect(grief?.requiredStrength).toBe(25)
    expect(grief?.requiredDexterity).toBe(136)

    const shield = page.endgame.gear.find((slot) => slot.slot === 'offhand')
    const herald = shield?.options.find((option) => option.item === 'Herald of Zakarum')
    expect(herald).toBeDefined()
    expect(herald?.base).toBe('Gilded Shield')
    expect(herald?.requirement).toBe('89 Str / level 38')
    expect(herald?.requiredStrength).toBe(89)

    const spirit = shield?.options.find((option) => option.item === 'Spirit')
    expect(spirit?.sockets).toBe(4)
    expect(spirit?.requirement).toContain('4-socket Paladin shield bases')
    expect(spirit?.requirement).toContain('Targe 16 Str / level 3')
    expect(spirit?.requirement).toContain('all Paladin shields have 4 sockets')
  })

  it('uses socket-aware requirements for Fortitude, Treachery and Crescent Moon', () => {
    const body = page.endgame.gear.find((slot) => slot.slot === 'body')
    const fortitude = body?.options.find((option) => option.item === 'Fortitude')
    expect(fortitude?.sockets).toBe(4)
    expect(fortitude?.requirement).toContain('4 sockets')
    expect(fortitude?.requirement).toContain('Dusk Shroud 77')

    const treachery = body?.options.find((option) => option.item === 'Treachery')
    expect(treachery?.sockets).toBe(3)
    expect(treachery?.requirement).toBe(
      'Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str',
    )

    const mercArmor = page.endgame.mercenary.gear.find((slot) => slot.slot === 'merc-armor')
    const mercTreachery = mercArmor?.options.find((option) => option.item === 'Treachery')
    expect(mercTreachery?.requirement).toContain('3 sockets')
    expect(mercTreachery?.requirement).toContain('Breast Plate 30')

    const weapon = page.endgame.gear.find((slot) => slot.slot === 'weapon')
    const crescentMoon = weapon?.options.find((option) => option.item === 'Crescent Moon')
    expect(crescentMoon?.requirement).toContain('Crystal Sword 43')
    expect(crescentMoon?.requirement).toContain('Broad Sword 48')
    expect(crescentMoon?.requirement).not.toBe('Base varies: Bill 95 Str / level 25')
  })

  it('gives the Hardcore endgame note plain survivability advice without internal mode wording', () => {
    const note = page.endgame.notes.find((entry) => /hardcore/i.test(entry.title))
    expect(note).toBeDefined()
    expect(note?.text).toMatch(/stack resistances beyond 75/i)
    expect(note?.text).toMatch(/damage reduction/i)
    expect(note?.text).toMatch(/Cannot Be Frozen/i)
    expect(note?.text).not.toMatch(/mode\s*['"]hardcore['"]/i)
    expect(note?.text).not.toMatch(/separate build entry/i)
    expect(note?.title).not.toMatch(/separate build entry/i)

    const strings = collectRefs(page).flatMap((ref) => [ref.label, ref.url])
    for (const text of strings) {
      expect(text).not.toMatch(/curated runeword list/i)
      expect(text).not.toMatch(/mode\s*['"]hardcore['"]/i)
      expect(text).not.toMatch(/separate build entry/i)
    }
  })
})
