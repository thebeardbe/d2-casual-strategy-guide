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

function requireLightningSorceress(): CharacterBuild {
  const build = findBuildById('lightning-sorceress-sc')
  if (!build) throw new Error('Missing lightning-sorceress-sc build')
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

const build = requireLightningSorceress()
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

describe('lightning-sorceress-sc item requirements', () => {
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
    expect(ITEM_REQUIREMENTS.Flail).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(uniqueSetRequirement('Wizardspike')).toEqual({
      requirement: '38 Str / 75 Dex / level 61',
      base: 'Bone Knife',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })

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
    expect(uniqueSetRequirement('Stormshield')).toEqual({
      requirement: '156 Str / level 73',
      base: 'Monarch',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
  })
})

describe('lightning-sorceress-sc gear milestones and stat checks', () => {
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

    const level23Magefist = resolvedMilestone(23, 'Magefist')
    expect(level23Magefist.requirement).toBe(uniqueSetRequirement('Magefist').requirement)
    expect(level23Magefist.requirement).toBe('45 Str / level 23')
    expect(level23Magefist.requiredStrength).toBe(45)
    expect(level23Magefist.statCheck).toContain('meets 45 Strength')
    expect(level23Magefist.optional).toBe(true)

    const level25Spirit = resolvedMilestone(25, 'Spirit')
    expect(level25Spirit.requirement).toBe(
      runewordRequirement('4-socket Crystal Sword', 'spirit', 4).requirement,
    )
    expect(level25Spirit.requiredStrength).toBe(43)
    expect(level25Spirit.statCheck).toContain('meets 43 Strength')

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
    expect(level30.requiredStrength).toBe(45)
    expect(level30.statCheck).toContain('meets 45 Strength')

    const level31 = resolvedMilestone(31, "Moser's Blessed Circle")
    expect(level31.requirement).toBe(
      "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
    )
    expect(level31.requiredStrength).toBe(53)
    expect(level31.statCheck).toContain('Planned stats at level 31 are 47 Strength')
    expect(level31.optional).toBe(true)

    const level42 = resolvedMilestone(42, 'The Oculus')
    expect(level42.requirement).toBe(
      'No Strength or Dexterity requirement; The Oculus requires level 42',
    )
    expect(level42.requiredStrength).toBe(0)
    expect(level42.requiredDexterity).toBe(0)

    const level47 = resolvedMilestone(47, 'Crescent Moon')
    expect(level47.requirement).toMatch(/Crystal Sword 43 Str or Broad Sword 48 Str/)
    expect(level47.requirement).toMatch(/level 47 \(Um rune level 47\)/)
    expect(level47.requiredStrength).toBe(43)

    const level55 = resolvedMilestone(55, 'Heart of the Oak')
    expect(level55.requirement).toBe(
      runewordRequirement('Battle Staff', 'heart-of-the-oak', 4).requirement,
    )
    expect(level55.requirement).toMatch(/Heart of the Oak requires level 55/)
    expect(level55.requiredStrength).toBe(0)

    const level59 = resolvedMilestone(59, 'Fortitude')
    expect(level59.requirement).toBe(
      runewordRequirement('4-socket body armor', 'fortitude', 4).requirement,
    )
    expect(level59.requirement).toMatch(/Fortitude requires level 59/)
    expect(level59.statCheck).toContain('Mercenary item')

    const level62 = resolvedMilestone(62, 'Harlequin Crest')
    expect(level62.requirement).toBe('50 Str / level 62')
    expect(level62.requiredStrength).toBe(50)

    const level63 = resolvedMilestone(63, 'Infinity')
    expect(level63.requirement).toBe(
      'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
    )
    expect(level63.requiredStrength).toBe(152)
    expect(level63.requiredDexterity).toBe(118)
    expect(level63.statCheck).toContain('Mercenary item')

    const level64 = resolvedMilestone(64, 'Sandstorm Trek')
    expect(level64.requirement).toBe(
      'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64',
    )
    expect(level64.requiredStrength).toBe(91)

    const level67 = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(level67.requirement).toBe(uniqueSetRequirement("Mara's Kaleidoscope").requirement)
    expect(level67.requirement).toBe('level 67')

    expect(build.milestones.gear.some((entry) => entry.item === "Gheed's Wager")).toBe(false)
    expect(build.milestones.gear.some((entry) => entry.item === 'Coven')).toBe(false)

    const level73 = resolvedMilestone(73, 'Stormshield')
    expect(level73.requirement).toBe(uniqueSetRequirement('Stormshield').requirement)
    expect(level73.requiredStrength).toBe(156)
    expect(level73.statCheck).toContain('152 Strength')

    const level74 = resolvedMilestone(74, 'Spirit Monarch')
    expect(level74.requirement).toBe(
      'Monarch base: 156 Str / level 54; Spirit runes require level 25',
    )
    expect(level74.requiredStrength).toBe(156)
    expect(level74.statCheck).toContain('meets 156 Strength')
    expect(level74.statCheck).toContain('156 Strength')

    const level75Crack = resolvedMilestone(75, 'Crack of the Heavens')
    expect(level75Crack.requirement).toBe(uniqueSetRequirement('Crack of the Heavens').requirement)
    expect(level75Crack.requirement).toBe('level 75')
    expect(level75Crack.requiredStrength).toBe(0)
    expect(level75Crack.requiredDexterity).toBe(0)

    const level75Ormus = resolvedMilestone(75, "Ormus' Robes")
    expect(level75Ormus.requirement).toBe(
      "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
    )
    expect(level75Ormus.requiredStrength).toBe(77)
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
      expect.arrayContaining([
        'spirit',
        'ancients-pledge',
        'lore',
        'stealth',
        'insight',
        'heart-of-the-oak',
        'infinity',
        'bulwark',
        'obedience',
      ]),
    )
    for (const id of ids) assertRunewordAvailable(id, 'build')
  })
})

describe('lightning-sorceress-sc gear guide config', () => {
  it('uses the sword, shield and base keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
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
      '+x to All Skills, Sorceress Skills or Lightning Skills',
      '-x% to Enemy Lightning Resistance above +% Lightning Skill Damage',
      'Faster Cast Rate to the Lightning breakpoint, not just the sorceress one',
      'Resistances, lightning and fire first while leveling',
      'Lightning immunity breaking',
      'Faster Hit Recovery to at least 86%',
      'Life, Strength, Dexterity and mana on gear',
      'Mana and mana per kill',
      '+ to Static Field from gear, not hard points',
      'Magic Find on a swap or a second setup',
      'Resistances, life leech, damage and Cannot Be Frozen on the mercenary',
      'A lightning sunder charm for Hell',
      'Open sockets early',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name}: ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/117%/)
    expect(priorityText).toMatch(/Crack of the Heavens/)
    expect(priorityText).toMatch(/Infinity/)
    expect(priorityText).toMatch(/Lower Resist wand/)
    expect(priorityText).toMatch(/Spirit sword alone gives 55%/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword \(43 Strength, preferred/)
    expect(keepText).toMatch(/Broad Sword \(48 Strength/)
    expect(keepText).toMatch(/Long Sword \(55 Strength and 39 Dexterity\)/)
    expect(keepText).toMatch(/4-socket Monarch \(156 Strength, level 54\)/)
    expect(keepText).toMatch(/Kite Shield \(47\)/)
    expect(keepText).toMatch(/Thresher \(152\/118\)/)
    expect(keepText).toMatch(/Heart of the Oak bases: Flail \(41 Strength, 35 Dexterity\)/)
    expect(keepText).toMatch(/Crack of the Heavens \(75\)/)
    expect(keepText).toMatch(/Andariel's Visage/)
    expect(keepText).not.toMatch(/Coven/)
    expect(keepText).not.toMatch(/Gheed's Wager/)
    expect(keepText).toMatch(/Gheed's Fortune \(62\)/)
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

describe('lightning-sorceress-sc endgame gear completeness', () => {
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
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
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
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }
  })

  it('matches the d2data requirements for key player and mercenary options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Razorswitch')).toMatchObject({
      requirement: 'Jo Staff base: 25 Str / level 0; Razorswitch requires level 28',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Suicide Branch')).toMatchObject({
      requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Spectral Shard')).toMatchObject({
      requirement: 'Blade base: 35 Str / 51 Dex / level 0; Spectral Shard requires level 25',
      requiredStrength: 35,
      requiredDexterity: 51,
    })
    expect(endgameOption('weapon', 'Wizardspike')).toMatchObject({
      requirement: '38 Str / 75 Dex / level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'The Oculus')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; The Oculus requires level 42',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Crescent Moon')).toMatchObject({
      requirement:
        '3-socket sword base: Crystal Sword 43 Str or Broad Sword 48 Str; Crescent Moon requires level 47 (Um rune level 47)',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', "Eschuta's Temper")).toMatchObject({
      requirement:
        "Eldritch Orb base: no Strength or Dexterity requirement / level 50; Eschuta's Temper requires level 72",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      requirement:
        'Battle Staff base: No Str or Dex requirement; Heart of the Oak requires level 55',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Obsession')).toMatchObject({
      requirement: '6-socket staff base: Battle Staff 0 Str / level 0; Obsession requires level 69',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Gemmed Crystal Sword with 6 Rainbow Facets')).toMatchObject({
      requirement: 'Crystal Sword base: 43 Str / level 0; Rainbow Facet jewels require level 49',
      requiredStrength: 43,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', 'Rhyme')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', "Moser's Blessed Circle")).toMatchObject({
      requirement:
        "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: '58 Str / level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('offhand', 'Sanctuary')).toMatchObject({
      requirement:
        '3-socket shield base: Kite Shield 47 Str / level 0 (Large Shield 34 Str); Sanctuary requires level 49 (Mal rune level 49)',
      requiredStrength: 47,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: '4-socket Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: '156 Str / level 73',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', "Jeweler's Monarch of Deflecting")).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Rainbow Facet jewels require level 49',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      requirement: runewordRequirement('2-socket helm', 'lore', 2).requirement,
    })
    expect(endgameOption('helm', 'Lore')?.requirement).toMatch(/Lore requires level 27/)
    expect(endgameOption('helm', 'Gemmed Cap with Ral or Tir')).toMatchObject({
      requirement: 'No Str or Dex requirement',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Tarnhelm')).toMatchObject({
      requirement: '15 Str / level 15',
      requiredStrength: 15,
    })
    expect(endgameOption('helm', 'Ground')?.requirement).toMatch(/Ground requires level 35/)
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Rare Diadem')).toMatchObject({
      requirement: 'level 64',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Coven')).toBeUndefined()
    expect(endgameOption('helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      requirement: '55 Str / level 66',
      requiredStrength: 55,
    })
    expect(endgameOption('helm', 'Veil of Steel')).toMatchObject({
      requirement: '192 Str / level 73',
      requiredStrength: 192,
    })
    expect(endgameOption('helm', "Griffon's Eye")).toMatchObject({
      requirement: 'level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: '174 Str / level 82',
      requiredStrength: 174,
    })

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      requirement: runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    })
    expect(endgameOption('body', 'Smoke')?.requirement).toMatch(/Smoke requires level 37/)
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      requirement: '43 Str / level 29',
      requiredStrength: 43,
    })
    expect(endgameOption('body', "Que-Hegan's Wisdom")).toMatchObject({
      requirement: "Mage Plate base: 55 Str / level 25; Que-Hegan's Wisdom requires level 51",
      requiredStrength: 55,
    })
    expect(endgameOption('body', "Skullder's Ire")).toMatchObject({
      requirement: '97 Str / level 42',
      requiredStrength: 97,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
    })
    expect(endgameOption('body', "Ormus' Robes")).toMatchObject({
      requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
      requiredStrength: 77,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str / level 25; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Fortitude')?.requirement).toBe(
      runewordRequirement('4-socket body armor', 'fortitude', 4).requirement,
    )
    expect(endgameOption('body', 'Treachery')?.requirement).toBe(
      runewordRequirement('3-socket body armor', 'treachery', 3).requirement,
    )

    expect(endgameOption('gloves', 'Shopped resistance gloves')).toMatchObject({
      requirement: 'No Str or Dex requirement',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', 'Bloodfist')).toMatchObject({
      requirement: 'level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: '45 Str / level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: '58 Str / level 45',
      requiredStrength: 58,
    })
    expect(endgameOption('gloves', 'Chance Guards')).toMatchObject({
      requirement: '25 Str / level 15',
      requiredStrength: 25,
    })
    expect(endgameOption('gloves', 'Magic FCR gloves with resistances')).toMatchObject({
      requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement',
      requiredStrength: 45,
    })

    expect(endgameOption('belt', 'Shopped life and resistance belt')).toMatchObject({
      requirement: 'Belt base: 25 Str / level 0',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'Nightsmoke')).toMatchObject({
      requirement: 'Belt base: 25 Str / level 0; Nightsmoke requires level 20',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: '20 Str / level 29',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requirement: '45 Str / level 27',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })
    expect(endgameOption('belt', "Tal Rasha's Fine-Spun Cloth")).toMatchObject({
      requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53",
      requiredStrength: 58,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: "Mithril Coil base: 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: '50 Str / level 80',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', "Gheed's Wager")).toBeUndefined()

    expect(endgameOption('boots', 'Shopped faster run/walk boots')).toMatchObject({
      requirement: '18 Str',
      requiredStrength: 18,
    })
    expect(endgameOption('boots', "Hsarus' Iron Heel")).toMatchObject({
      requirement: '30 Str / level 3',
      requiredStrength: 30,
    })
    expect(endgameOption('boots', 'Infernostride')).toMatchObject({
      requirement: 'Demonhide Boots base: 20 Str / level 24; Infernostride requires level 29',
      requiredStrength: 20,
    })
    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      requirement: '47 Str / level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'Silkweave')).toMatchObject({
      requirement: 'Mesh Boots base: 65 Str / level 25; Silkweave requires level 36',
      requiredStrength: 65,
    })
    expect(endgameOption('boots', "Aldur's Advance")).toMatchObject({
      requirement: '95 Str / level 45',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: 'Scarabshell Boots base: 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Marrowwalk')).toMatchObject({
      requirement: 'Boneweave Boots base: 118 Str / level 54; Marrowwalk requires level 66',
      requiredStrength: 118,
    })

    expect(endgameOption('amulet', 'Rare life and resistance amulet')).toMatchObject({
      requirement: 'Amulet: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', 'Caster Crafted Amulet')).toMatchObject({
      requirement: 'Crafted item: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', 'The Eye of Etlich')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; The Eye of Etlich requires level 15',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Tal Rasha's Adjudication")).toMatchObject({
      requirement:
        "No Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('ring', '10% FCR rare or magic ring')).toMatchObject({
      requirement: 'Ring: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Nagelring')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; Nagelring requires level 7',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Dwarf Star')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; Dwarf Star requires level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'The Stone of Jordan')).toMatchObject({
      requirement: 'level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', "Nature's Peace")).toMatchObject({
      requirement: "No Strength or Dexterity requirement; Nature's Peace requires level 69",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")).toMatchObject({
      requirement: 'level 58',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Wisp Projector')).toMatchObject({
      requirement: 'No Strength or Dexterity requirement; Wisp Projector requires level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('charms', 'Life and resistance small charms')).toMatchObject({
      requirement: 'Small charm: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: 'level 62',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Lightning skill grand charms of Vita')).toMatchObject({
      requirement: 'Grand charm: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Crack of the Heavens')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Hellfire Torch')).toMatchObject({
      requirement: 'level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Annihilus')).toMatchObject({
      requirement: 'level 70',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('weapon-swap', 'Wand of Lower Resistance')).toMatchObject({
      requirement: 'Wand base: no Strength or Dexterity requirement; charges usable from level 36',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Gull')).toMatchObject({
      requirement: 'Dagger base: no Strength or Dexterity requirement / level 0; Gull requires level 4',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Wizardspike and Stormshield')).toMatchObject({
      requirement:
        'Bone Knife base: 38 Str / 75 Dex; Wizardspike requires level 61; Monarch base: 156 Str / level 54; Stormshield requires level 73',
      requiredStrength: 156,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms and Spirit Monarch')).toMatchObject({
      requirement:
        '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('weapon-swap', 'Blade of Ali Baba')).toMatchObject({
      requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35',
      requiredStrength: 70,
      requiredDexterity: 42,
    })

    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      requirement: 'Bill base: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Obedience', true)).toMatchObject({
      base: '5-socket Thresher',
      runewordId: 'obedience',
      sockets: 5,
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Infinity requires level 63',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Smoke', true)?.requirement).toBe(
      runewordRequirement('2-socket body armor', 'smoke', 2).requirement,
    )
    expect(endgameOption('merc-armor', 'Treachery', true)?.requirement).toBe(
      runewordRequirement('3-socket body armor', 'treachery', 3).requirement,
    )
    expect(endgameOption('merc-armor', 'Duress', true)?.requirement).toBe(
      runewordRequirement('3-socket body armor', 'duress', 3).requirement,
    )
    expect(endgameOption('merc-armor', "Duriel's Shell", true)).toMatchObject({
      requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41",
      requiredStrength: 65,
    })
    expect(endgameOption('merc-armor', 'Shaftstop', true)).toMatchObject({
      requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38',
      requiredStrength: 92,
    })
    expect(endgameOption('merc-armor', 'Fortitude', true)?.requirement).toBe(
      runewordRequirement('4-socket body armor', 'fortitude', 4).requirement,
    )
    expect(endgameOption('merc-armor', 'Chains of Honor', true)).toMatchObject({
      requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
    })
    expect(endgameOption('merc-helm', 'Bulwark', true)?.requirement).toBe(
      runewordRequirement('3-socket helm', 'bulwark', 3).requirement,
    )
    expect(endgameOption('merc-helm', 'Bulwark', true)?.requirement).toMatch(
      /Bulwark requires level 35/,
    )
    expect(endgameOption('merc-helm', 'Cure', true)?.requirement).toBe(
      runewordRequirement('3-socket helm', 'cure', 3).requirement,
    )
    expect(endgameOption('merc-helm', 'Cure', true)?.requirement).toMatch(/Cure requires level 35/)
    expect(endgameOption('merc-helm', 'Rockstopper', true)).toMatchObject({
      requirement: '43 Str / level 31',
      requiredStrength: 43,
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest", true)).toMatchObject({
      requirement: '55 Str / level 66',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', 'Vampire Gaze', true)).toMatchObject({
      requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('merc-helm', 'Stealskull', true)).toMatchObject({
      requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35',
      requiredStrength: 59,
    })
    expect(endgameOption('merc-helm', 'Crown of Thieves', true)).toMatchObject({
      requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49',
      requiredStrength: 103,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      requirement: '102 Str / level 83',
      requiredStrength: 102,
    })
    expect(endgameOption('merc-helm', "Kira's Guardian", true)).toMatchObject({
      requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
  })

  it('keeps endgame sources resolvable and includes the mercenary notes', () => {
    expect(endgamePage.endgame.mercenary.note).toMatch(/Might adds physical damage/)
    expect(endgamePage.endgame.mercenary.note).toMatch(/shift and 1 to 4/)
    expect(endgamePage.endgame.mercenary.differenceNote).toMatch(/Act 3 cold or fire mercenary/)
    const refs = collectRefs(endgamePage)
    for (const ref of refs) {
      const source = sourceById.get(ref.sourceId)
      expect(source, `endgame source ${ref.sourceId}`).toBeDefined()
      if (!source) continue
      expect(ref.url).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url)).not.toThrow()
      if (ref.at !== undefined) expect(source.kind).toBe('video')
    }
  })
})
