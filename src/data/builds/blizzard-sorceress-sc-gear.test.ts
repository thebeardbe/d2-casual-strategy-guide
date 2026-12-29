import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireBlizzardSorceress(): CharacterBuild {
  const build = findBuildById('blizzard-sorceress-sc')
  if (!build) throw new Error('Missing blizzard-sorceress-sc build')
  return build
}

function refKey(ref: ResolvedRefLike & { derived?: boolean; note?: string }): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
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

function hasConcreteRequirement(requirement: string): boolean {
  return /\d/.test(requirement) || /no (str|strength)/i.test(requirement)
}

const build = requireBlizzardSorceress()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

function resolvedMilestone(level: number, item: string) {
  const found = pages[level - 1].gear.find((entry) => entry.item === item)
  if (!found) throw new Error(`Missing resolved gear milestone level ${level} ${item}`)
  return found
}

function endgameOption(slotId: string, item: string, fromMercenary = false) {
  const slots = fromMercenary
    ? endgamePage.endgame.mercenary.gear
    : endgamePage.endgame.gear
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

describe('blizzard-sorceress-sc item requirements', () => {
  it('holds the d2data numbers for the Sorceress bases and runewords', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Large Shield'].reqstr).toBe(34)
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Monarch']).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS.Aegis.reqstr).toBe(219)
    expect(ITEM_REQUIREMENTS['Dusk Shroud'].reqstr).toBe(77)
    expect(ITEM_REQUIREMENTS.Thresher).toEqual({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Winged Helm'].reqstr).toBe(115)

    expect(baseRequirement('3-socket Kite Shield')).toEqual({
      requirement: '47 Str',
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(baseRequirement('4-socket Crystal Sword')).toEqual({
      requirement: '43 Str',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('4-socket Crystal Sword', 'spirit', 4)).toEqual({
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3)).toEqual({
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement('Harlequin Crest')).toEqual({
      requirement: '50 Str / level 62',
      base: 'Shako',
      requiredStrength: 50,
      requiredDexterity: 0,
    })
  })
})

describe('blizzard-sorceress-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirements and a stat check', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      expect(entry.level, `${entry.item} level`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${entry.item} level`).toBeLessThanOrEqual(build.lastLevel)
      const resolved = resolvedMilestone(entry.level, entry.item)
      const context = `level ${entry.level} ${entry.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(
        hasConcreteRequirement(resolved.requirement),
        `${context} numeric or zero requirement: ${resolved.requirement}`,
      ).toBe(true)
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      if (resolved.requiredStrength !== undefined && resolved.requiredStrength > 0) {
        expect(resolved.requirement, `${context} required Strength`).toContain(
          String(resolved.requiredStrength),
        )
      }
      if (resolved.requiredDexterity !== undefined && resolved.requiredDexterity > 0) {
        expect(resolved.requirement, `${context} required Dexterity`).toContain(
          String(resolved.requiredDexterity),
        )
      }
      if (entry.runewordId) assertRunewordAvailable(entry.runewordId, context)
    }
  })

  it('resolves key milestones from the d2data base and unique values', () => {
    const level17 = resolvedMilestone(17, 'Stealth')
    expect(level17.requirement).toBe(
      runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    )
    expect(level17.requirement).toMatch(/Stealth requires level 17/)
    expect(level17.requirement).toMatch(/Quilted 12/)
    expect(level17.statCheck).toContain('At level 17 you have 30 Strength')

    const level21 = resolvedMilestone(21, "Ancient's Pledge")
    expect(level21.requirement).toBe(
      runewordRequirement('3-socket Kite Shield', 'ancients-pledge', 3).requirement,
    )
    expect(level21.requiredStrength).toBe(47)
    expect(level21.statCheck).toContain('meets 47 Strength')

    const level23 = resolvedMilestone(23, 'Magefist')
    expect(level23.requirement).toBe(uniqueSetRequirement('Magefist').requirement)
    expect(level23.requiredStrength).toBe(45)

    const level25 = resolvedMilestone(25, 'Spirit')
    expect(level25.requirement).toBe(
      runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement,
    )
    expect(level25.requiredStrength).toBe(43)
    expect(level25.statCheck).toContain('meets 43 Strength')

    const level27Lore = resolvedMilestone(27, 'Lore')
    expect(level27Lore.requirement).toBe(
      runewordRequirement('2-socket helm', 'lore', 2).requirement,
    )
    expect(level27Lore.requirement).toMatch(/Lore requires level 27/)
    expect(level27Lore.statCheck).toContain('At level 27 you have 47 Strength')

    const level27Insight = resolvedMilestone(27, 'Insight')
    expect(level27Insight.requirement).toBe('Bill base: 95 Str / level 25; Insight requires level 27')
    expect(level27Insight.requiredStrength).toBe(95)
    expect(level27Insight.statCheck).toContain('Mercenary item')

    const level29 = resolvedMilestone(29, 'Skin of the Vipermagi')
    expect(level29.requirement).toBe(uniqueSetRequirement('Skin of the Vipermagi').requirement)
    expect(level29.requirement).toBe('43 Str / level 29')

    const level30 = resolvedMilestone(30, 'Garnet Belt of the Colossus')
    expect(level30.requirement).toBe('Heavy Belt base: 45 Str / level 0')
    expect(level30.statCheck).toContain('meets 45 Strength')

    const level31 = resolvedMilestone(31, "Moser's Blessed Circle")
    expect(level31.requirement).toMatch(/53 Str/)
    expect(level31.requirement).toMatch(/level 31/)
    expect(level31.statCheck).toContain('Planned stats at level 31 are 47 Strength')
    expect(level31.optional).toBe(true)

    const level42 = resolvedMilestone(42, 'The Oculus')
    expect(level42.requirement).toBe(
      'No Strength or Dexterity requirement; The Oculus requires level 42',
    )
    expect(level42.requiredStrength).toBe(0)
    expect(level42.requiredDexterity).toBe(0)

    const level59 = resolvedMilestone(59, 'Fortitude')
    expect(level59.requirement).toBe(
      runewordRequirement('4-socket body armor', 'fortitude', 4).requirement,
    )
    expect(level59.requirement).toMatch(/Fortitude requires level 59/)
    expect(level59.statCheck).toContain('Mercenary item')

    const level63 = resolvedMilestone(63, 'Infinity')
    expect(level63.requirement).toBe(
      'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
    )
    expect(level63.requiredStrength).toBe(152)
    expect(level63.requiredDexterity).toBe(118)
    expect(level63.statCheck).toContain('Mercenary item')

    const level62 = resolvedMilestone(62, 'Harlequin Crest')
    expect(level62.requirement).toBe('50 Str / level 62')
    expect(level62.requiredStrength).toBe(50)

    const level64 = resolvedMilestone(64, 'Sandstorm Trek')
    expect(level64.requirement).toBe(
      'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64',
    )
    expect(level64.requiredStrength).toBe(91)

    const level67 = resolvedMilestone(67, "Nightwing's Veil")
    expect(level67.requirement).toBe(
      "Spired Helm base: 192 Str / level 59, reduced 50% to 96 Str; Nightwing's Veil requires level 67",
    )
    expect(level67.requiredStrength).toBe(96)

    const level67Amulet = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(level67Amulet.requirement).toBe(uniqueSetRequirement("Mara's Kaleidoscope").requirement)
    expect(level67Amulet.requirement).toBe('level 67')

    const level73 = resolvedMilestone(73, "Death's Fathom")
    expect(level73.requirement).toBe(
      "Dimensional Shard base: no Strength or Dexterity requirement / level 66; Death's Fathom requires level 73",
    )
    expect(level73.requiredStrength).toBe(0)

    const level74 = resolvedMilestone(74, 'Spirit Monarch')
    expect(level74.requirement).toBe(
      'Monarch base: 156 Str / level 54; Spirit runes require level 25',
    )
    expect(level74.requiredStrength).toBe(156)
    expect(level74.statCheck).toContain('meets 156 Strength')

    const level75 = resolvedMilestone(75, 'Cold Rupture')
    expect(level75.requirement).toBe(
      'No Strength or Dexterity requirement; Cold Rupture requires level 75',
    )
    expect(level75.requiredStrength).toBe(0)
    expect(level75.requiredDexterity).toBe(0)
  })

  it('uses only runeword ids that exist in both build versions', () => {
    const ids = new Set<string>()
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.add(entry.runewordId)
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.add(option.runewordId)
      }
    }
    expect([...ids]).toEqual(
      expect.arrayContaining(['spirit', 'ancients-pledge', 'lore', 'stealth', 'insight']),
    )
    for (const id of ids) assertRunewordAvailable(id, 'build')
  })
})

describe('blizzard-sorceress-sc gear guide config', () => {
  it('uses the sword, shield and base keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title.trim()).not.toBe('')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which swords, shields and bases to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      '+x to All Skills, Sorceress Skills or Cold Skills',
      'Faster Cast Rate to the next breakpoint',
      'Resistances, lightning and fire first',
      '+x% Cold Skill Damage and -x% Enemy Cold Resistance',
      'Faster Hit Recovery to at least 60%',
      'A cold sunder charm for Hell',
      'Not FCR for Blizzard cooldown',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword \(43 Strength, preferred\)/)
    expect(keepText).toMatch(/Broad Sword \(48 Strength\)/)
    expect(keepText).toMatch(/Long Sword \(55 Strength and 39 Dexterity\)/)
    expect(keepText).toMatch(/4-socket Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/Kite Shield \(47 Strength\)/)
    expect(keepText).toMatch(/Thresher \(152 Strength, 118 Dexterity\)/)
    expect(keepText).toMatch(/Cold Rupture \(level 75\)/)
    expect(keepText).toMatch(/Andariel's Visage/)
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )
    for (const priority of resolved.gearGuide.priorities) {
      expect(priority.sources.length, `${priority.name} resolved sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved source ${ref.sourceId}`).toBe(
          true,
        )
        expect(ref.label.trim()).not.toBe('')
        expect(ref.url).toMatch(/^https?:\/\//)
        expect(() => new URL(ref.url)).not.toThrow()
      }
    }
    for (const ref of resolved.gearGuide.keepSources) {
      expect(sourceById.has(ref.sourceId), `resolved keep source ${ref.sourceId}`).toBe(true)
      expect(ref.label.trim()).not.toBe('')
      expect(ref.url).toMatch(/^https?:\/\//)
    }

    for (const page of pages) {
      expect(page.gearGuide.title).toBe(guide.title)
      expect(page.gearGuide.keepTitle).toBe(guide.keepTitle)
      expect(page.gearGuide.keep).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
    const pageSourceKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageSourceKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})

describe('blizzard-sorceress-sc endgame gear completeness', () => {
  it('fills every player and mercenary slot with budget, mid and best requirements', () => {
    const endgame = endgamePage.endgame
    expect(endgame.gear.map((slot) => slot.slot)).toEqual([
      'weapon',
      'offhand',
      'helm',
      'body',
      'gloves',
      'belt',
      'boots',
      'amulet',
      'ring',
      'charms',
      'weapon-swap',
    ])
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual([
      'merc-weapon',
      'merc-armor',
      'merc-helm',
    ])

    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      expect(slot.label.trim(), `${slot.slot} label`).not.toBe('')
      expect(slot.options.length, `${slot.slot} options`).toBeGreaterThan(0)
      const tiers = new Set(slot.options.map((option) => option.tier))
      for (const tier of ['budget', 'mid', 'best'] as const) {
        expect(tiers.has(tier), `${slot.slot} has ${tier} option`).toBe(true)
      }
      for (const option of slot.options) {
        const context = `${slot.slot} ${option.item}`
        expect(option.item.trim(), `${context} item`).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(
          hasConcreteRequirement(option.requirement),
          `${context} numeric or zero requirement: ${option.requirement}`,
        ).toBe(true)
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        if (option.requiredStrength !== undefined && option.requiredStrength > 0) {
          expect(option.requirement, `${context} required Strength`).toContain(
            String(option.requiredStrength),
          )
        }
        if (option.requiredDexterity !== undefined && option.requiredDexterity > 0) {
          expect(option.requirement, `${context} required Dexterity`).toContain(
            String(option.requiredDexterity),
          )
        }
      }
    }
  })

  it('matches the d2data requirements for key player and mercenary options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('weapon', "Death's Fathom")).toMatchObject({
      requirement:
        "Dimensional Shard base: no Strength or Dexterity requirement / level 66; Death's Fathom requires level 73",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', "Nightwing's Veil")).toMatchObject({
      requirement:
        "Spired Helm base: 192 Str / level 59, reduced 50% to 96 Str; Nightwing's Veil requires level 67",
      requiredStrength: 96,
    })
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('body', "Ormus' Robes")).toMatchObject({
      requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
      requiredStrength: 77,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: '58 Str / level 45',
      requiredStrength: 58,
    })
    expect(endgameOption('charms', 'Cold Rupture')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; Cold Rupture requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      requirement: 'Bill base: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Fortitude', true)?.requirement).toBe(
      runewordRequirement('4-socket body armor', 'fortitude', 4).requirement,
    )
    expect(endgameOption('merc-helm', 'Bulwark', true)).toMatchObject({
      requirement: 'Winged Helm base: 115 Str / level 25; Bulwark requires level 35',
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
    })
  })

  it('keeps endgame sources resolvable and includes the mercenary notes', () => {
    expect(endgamePage.endgame.mercenary.note).toMatch(/Might adds physical damage/)
    expect(endgamePage.endgame.mercenary.note).toMatch(/thawing and antidote potions/)
    expect(endgamePage.endgame.mercenary.differenceNote).toMatch(/Insight if you equip Cold Rupture/)
    const refs = collectRefs(endgamePage)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
    }
  })
})
