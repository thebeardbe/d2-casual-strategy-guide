import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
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

function requireNovaSorceress(): CharacterBuild {
  const build = findBuildById('nova-sorceress-sc')
  if (!build) throw new Error('Missing nova-sorceress-sc build')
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

function hasConcreteRequirement(requirement: string): boolean {
  return /\d/.test(requirement) || /no (str|strength)/i.test(requirement)
}

const build = requireNovaSorceress()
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

describe('nova-sorceress-sc item requirements', () => {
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
    expect(ITEM_REQUIREMENTS.Flail).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })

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
    expect(runewordRequirement('3-socket helm', 'coven')).toEqual({
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51',
    })
    expect(uniqueSetRequirement('Harlequin Crest')).toEqual({
      requirement: '50 Str / level 62',
      base: 'Shako',
      requiredStrength: 50,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement('Magefist')).toEqual({
      requirement: '45 Str / level 23',
      base: 'Light Gauntlets',
      requiredStrength: 45,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement("Trang-Oul's Claws")).toEqual({
      requirement: '58 Str / level 45',
      base: 'Heavy Bracers',
      requiredStrength: 58,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement('Stormshield')).toEqual({
      requirement: '156 Str / level 73',
      base: 'Monarch',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
    expect(uniqueSetRequirement("Mara's Kaleidoscope")).toEqual({
      requirement: 'level 67',
      base: 'Amulet',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
  })
})

describe('nova-sorceress-sc gear milestones and stat checks', () => {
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
      expect(resolved.statCheck, `${context} statCheck placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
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

    const level30Belt = resolvedMilestone(30, 'Garnet Belt of the Colossus')
    expect(level30Belt.requirement).toBe('Heavy Belt base: 45 Str / level 0')
    expect(level30Belt.requiredStrength).toBe(45)
    expect(level30Belt.statCheck).toContain('meets 45 Strength')

    const level30Gloves = resolvedMilestone(30, 'Coral Heavy Gloves')
    expect(level30Gloves.requirement).toBe('Heavy Gloves base: 0 Str / 0 Dex / level 0')
    expect(level30Gloves.requiredStrength).toBe(0)
    expect(level30Gloves.requiredDexterity).toBe(0)

    const level30Boots = resolvedMilestone(30, 'Coral Heavy Boots of Haste')
    expect(level30Boots.requirement).toBe('Heavy Boots base: 18 Str / level 0')
    expect(level30Boots.requiredStrength).toBe(18)

    const level37 = resolvedMilestone(37, 'Splendor')
    expect(level37.requirement).toBe(
      'Bone Shield 25 Str / Round Shield 53 Str / Grim Shield 58 Str; Splendor requires level 37 (Lum rune level 37)',
    )
    expect(level37.requiredStrength).toBe(25)
    expect(level37.optional).toBe(true)

    const level41 = resolvedMilestone(41, 'Lidless Wall')
    expect(level41.requirement).toBe(uniqueSetRequirement('Lidless Wall').requirement)
    expect(level41.requirement).toBe('58 Str / level 41')
    expect(level41.requiredStrength).toBe(58)
    expect(level41.statCheck).toContain('Planned stats at level 41 are 47 Strength')
    expect(level41.optional).toBe(true)

    const level42 = resolvedMilestone(42, 'The Oculus')
    expect(level42.requirement).toBe(
      'Swirling Crystal base: 0 Str / 0 Dex / level 37; The Oculus requires level 42',
    )
    expect(level42.requiredStrength).toBe(0)
    expect(level42.requiredDexterity).toBe(0)

    const level43 = resolvedMilestone(43, 'Treachery')
    expect(level43.requirement).toBe(
      runewordRequirement('3-socket body armor', 'treachery', 3).requirement,
    )
    expect(level43.statCheck).toContain('Mercenary item')

    const level45 = resolvedMilestone(45, "Trang-Oul's Claws")
    expect(level45.requirement).toBe('58 Str / level 45')
    expect(level45.requiredStrength).toBe(58)
    expect(level45.optional).toBe(true)

    const level47 = resolvedMilestone(47, 'Crescent Moon')
    expect(level47.requirement).toMatch(/Crystal Sword 43 Str or Broad Sword 48 Str/)
    expect(level47.requirement).toMatch(/level 47 \(Um rune level 47\)/)
    expect(level47.requiredStrength).toBe(43)

    const level51 = resolvedMilestone(51, 'Coven')
    expect(level51.runewordId).toBeUndefined()
    expect(level51.requirement).toBe(runewordRequirement('3-socket helm', 'coven').requirement)
    expect(level51.requirement).toMatch(/Coven requires level 51/)
    expect(level51.optional).toBe(true)
    expect(level51.note).toMatch(/RotW runeword, optional on d2r and available on d2r-rotw/)

    const level53 = resolvedMilestone(53, "Tal Rasha's Fine-Spun Cloth")
    expect(level53.requirement).toBe(
      "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53",
    )
    expect(level53.requiredStrength).toBe(58)

    const level55 = resolvedMilestone(55, 'Heart of the Oak')
    expect(level55.requirement).toBe(
      'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55',
    )
    expect(level55.requiredStrength).toBe(0)
    expect(level55.requiredDexterity).toBe(0)

    const level57 = resolvedMilestone(57, 'Call to Arms')
    expect(level57.requirement).toBe(
      runewordRequirement('5-socket Crystal Sword', 'call-to-arms', 5).requirement,
    )
    expect(level57.requirement).toBe(
      '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57',
    )
    expect(level57.requiredStrength).toBe(43)
    expect(level57.optional).toBe(true)

    const level62 = resolvedMilestone(62, 'Harlequin Crest')
    expect(level62.requirement).toBe('50 Str / level 62')
    expect(level62.requiredStrength).toBe(50)

    const level63Chains = resolvedMilestone(63, 'Chains of Honor')
    expect(level63Chains.requirement).toBe(
      'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(level63Chains.requiredStrength).toBe(77)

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

    const level67Tal = resolvedMilestone(67, "Tal Rasha's Adjudication")
    expect(level67Tal.requirement).toBe(
      "Amulet base: no Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67",
    )
    expect(level67Tal.requiredStrength).toBe(0)
    expect(level67Tal.requiredDexterity).toBe(0)
    expect(level67Tal.optional).toBe(true)

    const level70 = resolvedMilestone(70, 'Annihilus')
    expect(level70.requirement).toBe(uniqueSetRequirement('Annihilus').requirement)
    expect(level70.requirement).toBe('level 70')
    expect(level70.requiredStrength).toBe(0)

    const level71 = resolvedMilestone(71, "Gheed's Wager")
    expect(level71.requirement).toBe(
      "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71",
    )
    expect(level71.requiredStrength).toBe(151)
    expect(level71.optional).toBe(true)
    expect(level71.statCheck).toContain('152 total Strength at level 73')

    const level72 = resolvedMilestone(72, "Eschuta's Temper")
    expect(level72.requirement).toBe(
      "Eldritch Orb base: 0 Str / 0 Dex / level 50; Eschuta's Temper requires level 72",
    )
    expect(level72.requiredStrength).toBe(0)
    expect(level72.requiredDexterity).toBe(0)

    const level73Veil = resolvedMilestone(73, 'Veil of Steel')
    expect(level73Veil.requirement).toBe(uniqueSetRequirement('Veil of Steel').requirement)
    expect(level73Veil.requirement).toBe('192 Str / level 73')
    expect(level73Veil.requiredStrength).toBe(192)
    expect(level73Veil.optional).toBe(true)

    const level73 = resolvedMilestone(73, 'Stormshield')
    expect(level73.requirement).toBe(uniqueSetRequirement('Stormshield').requirement)
    expect(level73.requiredStrength).toBe(156)
    expect(level73.statCheck).toContain('156 Strength')
    expect(level73.optional).toBe(true)

    const level74 = resolvedMilestone(74, 'Spirit Monarch')
    expect(level74.requirement).toBe(
      '4-socket Monarch base: 156 Str / level 54; Spirit requires level 25',
    )
    expect(level74.requiredStrength).toBe(156)
    expect(level74.statCheck).toContain('meets 156 Strength')

    const level75Ormus = resolvedMilestone(75, "Ormus' Robes")
    expect(level75Ormus.requirement).toBe(
      "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
    )
    expect(level75Ormus.requiredStrength).toBe(77)

    const level75Crack = resolvedMilestone(75, 'Crack of the Heavens')
    expect(level75Crack.requirement).toBe(uniqueSetRequirement('Crack of the Heavens').requirement)
    expect(level75Crack.requirement).toBe('level 75')
    expect(level75Crack.requiredStrength).toBe(0)
    expect(level75Crack.requiredDexterity).toBe(0)

    const level75Torch = resolvedMilestone(75, 'Hellfire Torch')
    expect(level75Torch.requirement).toBe(uniqueSetRequirement('Hellfire Torch').requirement)
    expect(level75Torch.requirement).toBe('level 75')
  })

  it('uses only runeword ids that exist in both build versions and keeps Coven link-free', () => {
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
        'call-to-arms',
        'chains-of-honor',
        'bulwark',
        'cure',
        'obedience',
        'temper',
        'ground',
        'treachery',
        'duress',
        'smoke',
      ]),
    )
    expect(ids.has('coven')).toBe(false)
    for (const id of ids) assertRunewordAvailable(id, 'build')

    const coven = findRunewordById('coven')
    expect(coven).toBeDefined()
    expect(coven?.versions).toEqual(['d2r-rotw'])
    expect(build.versions).toContain('d2r')
    expect(coven?.versions).not.toContain('d2r')

    const milestoneCoven = build.milestones.gear.find((entry) => entry.item === 'Coven')
    expect(milestoneCoven).toBeDefined()
    expect(milestoneCoven?.runewordId).toBeUndefined()
    const endgameCoven = endgamePage.endgame.gear
      .flatMap((slot) => slot.options)
      .find((option) => option.item === 'Coven')
    expect(endgameCoven).toBeDefined()
    expect(endgameCoven?.runewordId).toBeUndefined()
  })
})

describe('nova-sorceress-sc endgame gear completeness', () => {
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
        if (option.item === 'Coven') {
          expect(option.runewordId, 'Coven stays link-free for D2R').toBeUndefined()
        }
        if (option.runewordId) assertRunewordAvailable(option.runewordId, context)
      }
    }
  })

  it('matches the d2data requirements for key player and mercenary options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'The Oculus')).toMatchObject({
      requirement: 'Swirling Crystal base: 0 Str / 0 Dex / level 37; The Oculus requires level 42',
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
        "Eldritch Orb base: 0 Str / 0 Dex / level 50; Eschuta's Temper requires level 72",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')).toMatchObject({
      base: 'Battle Staff',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requirement: 'Battle Staff base: 0 Str / 0 Dex / level 0; Heart of the Oak requires level 55',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Infinity')).toMatchObject({
      base: '4-socket Scythe',
      runewordId: 'infinity',
      sockets: 4,
      requirement: 'Scythe base: 41 Str / 41 Dex / level 0; Infinity requires level 63',
      requiredStrength: 41,
      requiredDexterity: 41,
    })
    expect(endgameOption('weapon', 'Infinity (Voulge base)')).toMatchObject({
      base: '4-socket Voulge',
      runewordId: 'infinity',
      sockets: 4,
      requirement: 'Voulge base: 50 Str / 0 Dex / level 0; Infinity requires level 63',
      requiredStrength: 50,
      requiredDexterity: 0,
    })

    expect(endgameOption('offhand', 'Splendor')).toMatchObject({
      requirement:
        'Bone Shield 25 Str / Round Shield 53 Str / Grim Shield 58 Str; Splendor requires level 37 (Lum rune level 37)',
      requiredStrength: 25,
    })
    expect(endgameOption('offhand', "Ancient's Pledge")).toMatchObject({
      base: '3-socket Kite Shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', 'Lidless Wall')).toMatchObject({
      requirement: '58 Str / level 41',
      requiredStrength: 58,
      requiredDexterity: 0,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      base: '4-socket Monarch',
      runewordId: 'spirit',
      sockets: 4,
      requirement: '4-socket Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      base: 'Monarch',
      requirement: 'Monarch base: 156 Str / level 54; Stormshield requires level 73',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement: runewordRequirement('2-socket helm', 'lore', 2).requirement,
    })
    expect(endgameOption('helm', 'Lore')?.requirement).toMatch(/Lore requires level 27/)
    expect(endgameOption('helm', 'Gemmed Cap with Ral or Tir')).toMatchObject({
      requirement: 'Cap base: 0 Str / 0 Dex / level 0',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Temper')?.requirement).toBe(
      runewordRequirement('3-socket helm', 'temper', 3).requirement,
    )
    expect(endgameOption('helm', 'Ground')?.requirement).toBe(
      runewordRequirement('3-socket helm', 'ground', 3).requirement,
    )
    expect(endgameOption('helm', 'Temper')?.requirement).toMatch(/Temper requires level 35/)
    expect(endgameOption('helm', 'Ground')?.requirement).toMatch(/Ground requires level 35/)
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: '50 Str / level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Coven')).toMatchObject({
      base: '3-socket helm',
      sockets: 3,
      requirement:
        '3-socket helm: Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str; Coven requires level 51',
    })
    expect(endgameOption('helm', 'Coven')?.runewordId).toBeUndefined()
    expect(endgameOption('helm', 'Veil of Steel')).toMatchObject({
      requirement: '192 Str / level 73',
      requiredStrength: 192,
    })
    expect(endgameOption('helm', 'Rare Diadem')).toMatchObject({
      requirement: 'Diadem base: 0 Str / 0 Dex / level 64; rare items have no extra level requirement',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', "Griffon's Eye")).toMatchObject({
      requirement: 'level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('body', 'Stealth')?.requirement).toBe(
      runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    )
    expect(endgameOption('body', 'Smoke')?.requirement).toBe(
      runewordRequirement('2-socket body armor', 'smoke', 2).requirement,
    )
    expect(endgameOption('body', 'Smoke')?.requirement).toMatch(/Smoke requires level 37/)
    expect(endgameOption('body', 'Skin of the Vipermagi')).toMatchObject({
      requirement: '43 Str / level 29',
      requiredStrength: 43,
    })
    expect(endgameOption('body', "Ormus' Robes")).toMatchObject({
      requirement: "Dusk Shroud base: 77 Str / level 49; Ormus' Robes requires level 75",
      requiredStrength: 77,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      base: '4-socket Dusk Shroud',
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement: 'Dusk Shroud base: 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
    })

    expect(endgameOption('gloves', 'Shopped resistance gloves')).toMatchObject({
      requirement: 'Heavy Gloves base: 0 Str / 0 Dex / level 0',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', 'Chance Guards')).toMatchObject({
      requirement: '25 Str / level 15',
      requiredStrength: 25,
    })
    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: '45 Str / level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: '58 Str / level 45',
      requiredStrength: 58,
    })
    expect(endgameOption('gloves', 'Frostburn')).toMatchObject({
      base: 'Gauntlets',
      requirement: 'Gauntlets base: 60 Str / level 0; Frostburn requires level 29',
      requiredStrength: 60,
    })
    expect(endgameOption('gloves', 'Magic FCR gloves with resistances')).toMatchObject({
      requirement: 'Light Gauntlets base: 45 Str / level 0; magic gloves have no extra level requirement',
      requiredStrength: 45,
    })

    expect(endgameOption('belt', 'Shopped life and resistance belt')).toMatchObject({
      requirement: 'Belt base: 25 Str / level 0',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requirement: '45 Str / level 27',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: '20 Str / level 29',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', "Tal Rasha's Fine-Spun Cloth")).toMatchObject({
      requirement: "Mesh Belt base: 58 Str / level 25; Tal Rasha's Fine-Spun Cloth requires level 53",
      requiredStrength: 58,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: '106 Str / level 63',
      requiredStrength: 106,
    })
    expect(endgameOption('belt', 'Caster Crafted Belt')).toMatchObject({
      requirement: 'Crafted item: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('belt', "Gheed's Wager")).toMatchObject({
      base: 'Troll Belt',
      requirement: "Troll Belt base: 151 Str / level 62; Gheed's Wager requires level 71",
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Arachnid Mesh')).toMatchObject({
      requirement: '50 Str / level 80',
      requiredStrength: 50,
    })

    expect(endgameOption('boots', 'Shopped faster run/walk boots')).toMatchObject({
      requirement: 'Heavy Boots base: 18 Str / level 0',
      requiredStrength: 18,
    })
    expect(endgameOption('boots', 'Waterwalk')).toMatchObject({
      requirement: '47 Str / level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'Silkweave')).toMatchObject({
      requirement: 'Mesh Boots base: 65 Str / level 25; Silkweave requires level 36',
      requiredStrength: 65,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: '95 Str / level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: '91 Str / level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Caster Crafted Boots')).toMatchObject({
      requirement: 'Crafted item: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('amulet', 'Caster Crafted Amulet')).toMatchObject({
      requirement: 'Crafted item: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', 'Rare life and resistance amulet')).toMatchObject({
      requirement: 'Amulet: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', 'Entropy Locket')).toMatchObject({
      requirement:
        'Amulet base: no Strength or Dexterity requirement; Entropy Locket requires level 54',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Tal Rasha's Adjudication")).toMatchObject({
      requirement:
        "Amulet base: no Strength or Dexterity requirement; Tal Rasha's Adjudication requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: 'level 67',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('ring', '10% FCR rare or magic ring')).toMatchObject({
      requirement: 'Ring: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Nagelring')).toMatchObject({
      requirement: 'Ring base: no Strength or Dexterity requirement; Nagelring requires level 7',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'The Stone of Jordan')).toMatchObject({
      requirement: 'level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Opalvein')).toMatchObject({
      requirement: 'Ring base: no Strength or Dexterity requirement; Opalvein requires level 50',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Sling')).toMatchObject({
      requirement: 'Ring base: no Strength or Dexterity requirement; Sling requires level 50',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(
      endgameOption('ring', 'Two Stone of Jordan or one with an FCR and resistance rare ring'),
    ).toMatchObject({
      requirement: 'Ring base: no Strength or Dexterity requirement; The Stone of Jordan requires level 29',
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
    expect(endgameOption('charms', 'Sparking Grand Charm')).toMatchObject({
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
    expect(endgameOption('charms', 'Small Charm of Good Luck with mana or resistances')).toMatchObject({
      requirement: 'Small charm: no Strength or Dexterity requirement.',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('weapon-swap', 'Wand of Lower Resistance')).toMatchObject({
      requirement: 'Wand base: no Strength or Dexterity requirement; charges usable from level 36',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Memory')).toMatchObject({
      base: '4-socket staff',
      requirement:
        '4-socket staff base: Battle Staff 0 Str / level 0; Memory requires level 37 (Lum rune level 37)',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      base: '5-socket Crystal Sword',
      runewordId: 'call-to-arms',
      sockets: 5,
      requirement: '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms and Spirit Monarch')).toMatchObject({
      requirement:
        '5-socket Crystal Sword base: 43 Str; Call to Arms requires level 57; Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
    })

    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      base: '4-socket Bill',
      runewordId: 'insight',
      sockets: 4,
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
    expect(endgameOption('merc-weapon', 'Insight (Thresher)', true)).toMatchObject({
      base: '4-socket Thresher',
      runewordId: 'insight',
      sockets: 4,
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Insight requires level 27',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      base: '4-socket Giant Thresher',
      runewordId: 'infinity',
      sockets: 4,
      requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63',
      requiredStrength: 188,
      requiredDexterity: 140,
    })

    expect(endgameOption('merc-armor', 'Smoke', true)?.requirement).toBe(
      runewordRequirement('2-socket body armor', 'smoke', 2).requirement,
    )
    expect(endgameOption('merc-armor', 'Rockfleece', true)).toMatchObject({
      base: 'Field Plate',
      requirement: 'Field Plate base: 55 Str / level 0; Rockfleece requires level 28',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-armor', 'Treachery', true)?.requirement).toBe(
      runewordRequirement('3-socket body armor', 'treachery', 3).requirement,
    )
    expect(endgameOption('merc-armor', 'Duress', true)?.requirement).toBe(
      runewordRequirement('3-socket body armor', 'duress', 3).requirement,
    )
    expect(endgameOption('merc-armor', 'Shaftstop', true)).toMatchObject({
      requirement: 'Mesh Armor base: 92 Str / level 25; Shaftstop requires level 38',
      requiredStrength: 92,
    })
    expect(endgameOption('merc-armor', "Duriel's Shell", true)).toMatchObject({
      requirement: "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41",
      requiredStrength: 65,
    })
    expect(endgameOption('merc-armor', 'Chains of Honor (Archon Plate)', true)).toMatchObject({
      base: '4-socket Archon Plate',
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement: 'Archon Plate base: 103 Str / level 63; Chains of Honor requires level 63',
      requiredStrength: 103,
    })

    expect(endgameOption('merc-helm', 'Bulwark', true)).toMatchObject({
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement: runewordRequirement('3-socket helm', 'bulwark', 3).requirement,
    })
    expect(endgameOption('merc-helm', 'Bulwark', true)?.requirement).toMatch(
      /Bulwark requires level 35/,
    )
    expect(endgameOption('merc-helm', 'Cure', true)?.requirement).toBe(
      runewordRequirement('3-socket helm', 'cure', 3).requirement,
    )
    expect(endgameOption('merc-helm', 'Cure', true)?.requirement).toMatch(/Cure requires level 35/)
    expect(endgameOption('merc-helm', 'Temper', true)?.requirement).toBe(
      runewordRequirement('3-socket helm', 'temper', 3).requirement,
    )
    expect(endgameOption('merc-helm', 'Ground', true)?.requirement).toBe(
      runewordRequirement('3-socket helm', 'ground', 3).requirement,
    )
    expect(endgameOption('merc-helm', 'Undead Crown', true)).toMatchObject({
      requirement: 'Crown base: 55 Str / level 0; Undead Crown requires level 29',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest", true)).toMatchObject({
      requirement: '55 Str / level 66',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', 'Vampire Gaze', true)).toMatchObject({
      requirement: 'Grim Helm base: 58 Str / level 25; Vampire Gaze requires level 41',
      requiredStrength: 58,
    })
    expect(endgameOption('merc-helm', 'Crown of Thieves', true)).toMatchObject({
      requirement: 'Grand Crown base: 103 Str / level 25; Crown of Thieves requires level 49',
      requiredStrength: 103,
    })
    expect(endgameOption('merc-helm', 'Stealskull', true)).toMatchObject({
      requirement: 'Casque base: 59 Str / level 25; Stealskull requires level 35',
      requiredStrength: 59,
    })
    expect(endgameOption('merc-helm', "Kira's Guardian", true)).toMatchObject({
      requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('merc-helm', 'Rockstopper', true)).toMatchObject({
      requirement: '43 Str / level 31',
      requiredStrength: 43,
    })
    expect(endgameOption('merc-helm', 'Cure (Diadem)', true)).toMatchObject({
      base: '3-socket Diadem',
      runewordId: 'cure',
      sockets: 3,
      requirement: 'Diadem base: 0 Str / 0 Dex / level 64; Cure requires level 35',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      requirement: "Demonhead base: 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
  })

  it('keeps endgame sources resolvable and includes the mercenary notes', () => {
    expect(endgamePage.endgame.mercenary.choice).toMatch(/Might is the optional damage pick/)
    expect(endgamePage.endgame.mercenary.note).toMatch(/Insight ends mana problems for a self-casting Nova/)
    expect(endgamePage.endgame.mercenary.note).toMatch(/Holy Freeze adds crowd control/)
    expect(endgamePage.endgame.mercenary.note).toMatch(/shift and 1 to 4/)
    expect(endgamePage.endgame.mercenary.differenceNote).toMatch(/Might is not used/)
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
