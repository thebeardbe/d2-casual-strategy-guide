import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { runewordRequirement } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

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

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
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

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

const ZERO_REQUIREMENT = /no\s+(?:strength|str)\b/i
const PLACEHOLDER = /check the item tooltip|No single base is pinned/i

const build = requireKicksin()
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

describe('kicksin-assassin-sc gear milestones', () => {
  it('uses d2data base values and gives every milestone a concrete requirement', () => {
    expect(ITEM_REQUIREMENTS['Flail']).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Crystal Sword']).toEqual({ reqstr: 43, reqdex: 0, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Broad Sword']).toEqual({ reqstr: 48, reqdex: 0, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Greater Talons']).toEqual({ reqstr: 79, reqdex: 79, levelreq: 37 })
    expect(ITEM_REQUIREMENTS['Bone Shield'].reqstr).toBe(25)
    expect(ITEM_REQUIREMENTS['Grim Shield']).toEqual({
      reqstr: 58,
      reqdex: 0,
      levelreq: 25,
      gemsockets: 2,
    })
    expect(ITEM_REQUIREMENTS['Monarch']).toEqual({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })

    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      expect(entry.level, `${entry.item} level`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${entry.item} level`).toBeLessThanOrEqual(build.lastLevel)
      const resolved = resolvedMilestone(entry.level, entry.item)
      const context = `level ${entry.level} ${entry.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} placeholder`).not.toMatch(PLACEHOLDER)
      expect(resolved.requirement, `${context} em-dash`).not.toContain('\u2014')
      expect(
        /\d/.test(resolved.requirement) || ZERO_REQUIREMENT.test(resolved.requirement),
        `${context} numeric or zero requirement: ${resolved.requirement}`,
      ).toBe(true)
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      for (const ref of resolved.sources) {
        expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
      }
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

  it('resolves a concrete stat check without placeholders for every gear milestone', () => {
    const offenders = build.milestones.gear.flatMap((entry) => {
      const resolved = resolvedMilestone(entry.level, entry.item)
      if (!resolved.statCheck?.trim()) {
        return [`level ${entry.level} ${entry.item}: empty statCheck`]
      }
      if (PLACEHOLDER.test(resolved.statCheck)) {
        return [`level ${entry.level} ${entry.item}: ${resolved.statCheck}`]
      }
      return []
    })
    expect(offenders).toEqual([])
  })

  it('resolves the key gear milestones from d2data, runeword and unique values', () => {
    const level1 = resolvedMilestone(1, 'Starting Katar and Buckler')
    expect(level1.requirement).toBe('Katar: 20 Str / 20 Dex; Buckler: 12 Str / level 0')
    expect(level1.requiredStrength).toBe(20)
    expect(level1.requiredDexterity).toBe(20)
    expect(level1.statCheck).toContain('meets 20 Strength and 20 Dexterity')

    const level11 = resolvedMilestone(11, '3-row belt')
    expect(level11.requirement).toBe('Belt base: 25 Str / level 0')
    expect(level11.requiredStrength).toBe(25)
    expect(level11.statCheck).toContain('meets 25 Strength')

    const level17Stealth = resolvedMilestone(17, 'Stealth')
    expect(level17Stealth.requirement).toBe(
      '2-socket body armor: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(level17Stealth.runewordId).toBe('stealth')
    expect(level17Stealth.statCheck).toContain('At level 17 you have 30 Strength')
    expect(level17Stealth.statCheck).toContain('fits Quilted')

    const level21 = resolvedMilestone(21, "Ancient's Pledge")
    expect(level21.requirement).toBe(
      "Large Shield: 34 Str; Kite Shield: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(level21.requiredStrength).toBe(34)
    expect(level21.runewordId).toBe('ancients-pledge')

    const level24 = resolvedMilestone(24, 'Battle Staff of Teleportation')
    expect(level24.requirement).toBe(
      'Battle Staff: 0 Str / level 0; Teleport charges on shop staves require level 24',
    )
    expect(level24.statCheck).toContain('you only need character level 24')

    const level25Spirit = resolvedMilestone(25, 'Spirit')
    expect(level25Spirit.requirement).toBe(
      'Crystal Sword: 43 Str; Broad Sword: 48 Str; Spirit requires level 25',
    )
    expect(level25Spirit.requiredStrength).toBe(43)
    expect(level25Spirit.runewordId).toBe('spirit')

    const level25Strength = resolvedMilestone(25, 'Strength')
    expect(level25Strength.requirement).toBe(
      'Flail: 41 Str / 35 Dex; Strength requires level 25',
    )
    expect(level25Strength.requiredStrength).toBe(41)
    expect(level25Strength.requiredDexterity).toBe(35)
    expect(level25Strength.runewordId).toBe('strength')

    const level27Lore = resolvedMilestone(27, 'Lore')
    expect(level27Lore.requirement).toBe(
      '2-socket helm: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str; Lore requires level 27',
    )
    expect(level27Lore.runewordId).toBe('lore')
    expect(level27Lore.statCheck).toContain('At level 27 you have 45 Strength')

    const level28 = resolvedMilestone(28, 'The Spirit Shroud')
    expect(level28.requirement).toBe(
      'Ghost Armor base: 38 Str / level 22; The Spirit Shroud requires level 28',
    )
    expect(level28.requiredStrength).toBe(38)

    const level29Rhyme = resolvedMilestone(29, 'Rhyme')
    expect(level29Rhyme.requirement).toBe(
      'Bone Shield: 25 Str; Grim Shield: 58 Str / level 25; Rhyme requires level 29',
    )
    expect(level29Rhyme.requiredStrength).toBe(25)
    expect(level29Rhyme.statCheck).toContain('meets 25 Strength')

    const level29Belt = resolvedMilestone(29, 'String of Ears')
    expect(level29Belt.requirement).toBe(
      'Demonhide Sash base: 20 Str / level 24; String of Ears requires level 29',
    )
    expect(level29Belt.requiredStrength).toBe(20)

    const level35Black = resolvedMilestone(35, 'Black')
    expect(level35Black.requirement).toBe(
      'Flail: 41 Str / 35 Dex; Black requires level 35',
    )
    expect(level35Black.requiredStrength).toBe(41)
    expect(level35Black.requiredDexterity).toBe(35)
    expect(level35Black.runewordId).toBeUndefined()

    const level41 = resolvedMilestone(41, "Duriel's Shell")
    expect(level41.requirement).toBe(
      "Cuirass base: 65 Str / level 25; Duriel's Shell requires level 41",
    )
    expect(level41.requiredStrength).toBe(65)

    const level43Treachery = resolvedMilestone(43, 'Treachery')
    expect(level43Treachery.requirement).toBe(
      '3-socket body armor: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str / level 25; Treachery requires level 43',
    )
    expect(level43Treachery.runewordId).toBe('treachery')

    const level47Gore = resolvedMilestone(47, 'Gore Rider')
    expect(level47Gore.requirement).toBe(
      'War Boots base: 125 Str / level 25; Gore Rider requires level 47',
    )
    expect(level47Gore.requiredStrength).toBe(125)

    const level47Duress = resolvedMilestone(47, 'Duress')
    expect(level47Duress.requirement).toBe(
      'Dusk Shroud: 77 Str / level 49; Duress requires level 47',
    )
    expect(level47Duress.requiredStrength).toBe(77)
    expect(level47Duress.runewordId).toBe('duress')

    const level49Sanctuary = resolvedMilestone(49, 'Sanctuary')
    expect(level49Sanctuary.requirement).toBe(
      'Troll Nest: 106 Str / level 57; Grim Shield: 58 Str / level 25; Sanctuary requires level 49',
    )
    expect(level49Sanctuary.requiredStrength).toBe(58)
    expect(level49Sanctuary.runewordId).toBeUndefined()

    const level53Mosaic = resolvedMilestone(53, 'Mosaic')
    expect(level53Mosaic.requirement).toBe(
      'Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
    )
    expect(level53Mosaic.requiredStrength).toBe(79)
    expect(level53Mosaic.requiredDexterity).toBe(79)
    expect(level53Mosaic.runewordId).toBe('mosaic')
    expect(level53Mosaic.note).toMatch(/Mosaic is disabled on Ladder in Season 16/)

    const level60 = resolvedMilestone(60, 'Mirrored Boots (upgraded Goblin Toe)')
    expect(level60.requirement).toBe(
      'Mirrored Boots base: 163 Str / level 60; cube upgrade from Light Plated Boots',
    )
    expect(level60.requiredStrength).toBe(163)

    const level63Laying = resolvedMilestone(63, 'Laying of Hands')
    expect(level63Laying.requirement).toBe(
      'Bramble Mitts base: 50 Str / level 42; Laying of Hands requires level 63',
    )
    expect(level63Laying.requiredStrength).toBe(50)

    const level63CoH = resolvedMilestone(63, 'Chains of Honor')
    expect(level63CoH.requirement).toBe(
      'Dusk Shroud: 77 Str / level 49; Chains of Honor requires level 63',
    )
    expect(level63CoH.requiredStrength).toBe(77)
    expect(level63CoH.runewordId).toBe('chains-of-honor')

    const level65Myrmidon = resolvedMilestone(65, 'Myrmidon Greaves (upgraded Gore Rider)')
    expect(level65Myrmidon.requirement).toBe(
      'Myrmidon Greaves base: 208 Str / level 65; cube upgrade from War Boots',
    )
    expect(level65Myrmidon.requiredStrength).toBe(208)

    const level65Enigma = resolvedMilestone(65, 'Enigma')
    expect(level65Enigma.requirement).toBe(
      'Mage Plate: 55 Str / level 25; Enigma requires level 65',
    )
    expect(level65Enigma.requiredStrength).toBe(55)
    expect(level65Enigma.runewordId).toBe('enigma')

    const level67 = resolvedMilestone(67, "Mara's Kaleidoscope")
    expect(level67.requirement).toBe(
      "Amulet: no Strength or Dexterity requirement; Mara's Kaleidoscope requires level 67",
    )

    const level73 = resolvedMilestone(73, 'Stormshield')
    expect(level73.requirement).toBe(
      'Monarch base: 156 Str / level 54; Stormshield requires level 73',
    )
    expect(level73.requiredStrength).toBe(156)

    const level75 = resolvedMilestone(75, 'Hellfire Torch and Annihilus')
    expect(level75.requirement).toBe(
      'Charm: no Strength or Dexterity requirement; Hellfire Torch requires level 75 and Annihilus requires level 70',
    )
  })

  it('only references valid runeword ids and leaves Black, Beast and Sanctuary unlinked', () => {
    const ids = new Set<string>()
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.add(entry.runewordId)
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.add(option.runewordId)
      }
    }
    expect([...ids].sort()).toEqual([
      'ancients-pledge',
      'call-to-arms',
      'chains-of-honor',
      'duress',
      'enigma',
      'flickering-flame',
      'fortitude',
      'infinity',
      'insight',
      'lore',
      'mosaic',
      'obedience',
      'rhyme',
      'smoke',
      'spirit',
      'stealth',
      'strength',
      'treachery',
    ])
    for (const id of ids) assertRunewordAvailable(id, 'build')

    expect(endgameOption('weapon', 'Black')).toBeDefined()
    expect(endgameOption('weapon', 'Black')?.runewordId).toBeUndefined()
    expect(endgameOption('weapon', 'Beast')).toBeDefined()
    expect(endgameOption('weapon', 'Beast')?.runewordId).toBeUndefined()
    expect(endgameOption('offhand', 'Sanctuary')).toBeDefined()
    expect(endgameOption('offhand', 'Sanctuary')?.runewordId).toBeUndefined()
  })

  it('keeps every pinned socketed base socket count consistent with its runeword', () => {
    const offenders: string[] = []
    for (const entry of build.milestones.gear) {
      if (!entry.runewordId || entry.sockets === undefined) continue
      const match = /^(\d+)-socket/.exec(entry.base ?? '')
      if (match && Number(match[1]) !== entry.sockets) {
        offenders.push(`milestone ${entry.item}: ${entry.base} but ${entry.sockets} sockets`)
      }
    }
    for (const slot of [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (!option.runewordId || option.sockets === undefined) continue
        const match = /^(\d+)-socket/.exec(option.base ?? '')
        if (match && Number(match[1]) !== option.sockets) {
          offenders.push(
            `${slot.slot} ${option.item}: base ${option.base} but runeword needs ${option.sockets} sockets`,
          )
        }
      }
    }
    expect(offenders).toEqual([])
  })
})

describe('kicksin-assassin-sc gear guide config', () => {
  it('uses the boot and base keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which boots and bases to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(
        priority.sources.length > 0 || priority.derived === true,
        `${priority.name} has sources or is derived`,
      ).toBe(true)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(guide.priorities.some((priority) => priority.derived === true)).toBe(true)
    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      'Boot kick damage first',
      'Crushing Blow',
      'Open Wounds',
      'Cannot Be Frozen',
      'Attack rating',
      'The weapon is a stat stick',
      'Deadly Strike is not a kick stat',
      'IAS and weapon base drive kick speed',
      'Resistances and survivability while leveling',
      'Life recovery',
      '+skills still help',
      'FHR, FBR and damage reduction',
      'Strength, Vitality and Energy',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }
    const priorityText = guide.priorities
      .map((priority) => `${priority.name}: ${priority.why}`)
      .join('\n')
    expect(priorityText).toMatch(/3-8 kick damage to 83-149 on Myrmidon Greaves/)
    expect(priorityText).toMatch(/Crushing Blow is a percentage of a monster's current life/)
    expect(priorityText).toMatch(/Open Wounds ticks damage over about eight seconds/)
    expect(priorityText).toMatch(/Being frozen slows kicks and movement/)
    expect(priorityText).toMatch(/Dragon Talon gives up to 685% attack rating/)
    expect(priorityText).toMatch(/Deadly Strike does not apply to kicks/)
    expect(priorityText).toMatch(/Kicks use IAS and weapon speed, never Faster Cast Rate/)
    expect(priorityText).toMatch(/cap fire, lightning and cold resistance at 75% before Nightmare and Hell/)
    expect(priorityText).toMatch(/Life Tap wand on the swap/)
    expect(priorityText).toMatch(/\+skills do not touch the kick itself/)
    expect(priorityText).toMatch(/48% FHR and 32% FBR with a shield/)
    expect(priorityText).toMatch(/3 life per point/)
    expect(priorityText).toMatch(/Energy stays at base 25/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest-log wording in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    for (const token of [
      'Sharkskin Boots 28-50 (47 Str, level 25)',
      'Mesh Boots 23-52 (65 Str, level 25)',
      'Battle Boots 37-64 (95 Str, level 25)',
      'War Boots 39-80 (125 Str, level 25)',
      'Wyrmhide Boots 65-100 (50 Str, level 45)',
      'Scarabshell Boots 60-110 (91 Str, level 49)',
      'Boneweave Boots 69-118 (118 Str, level 54)',
      'Mirrored Boots 50-145 (163 Str, level 60)',
      'Myrmidon Greaves 83-149 (208 Str, level 65)',
      'Goblin Toe at level 22 for 25% Crushing Blow',
      'Gore Rider at level 47',
      'Shadow Dancer',
      "Hsarus' Iron Heel or Sander's Riprap",
      'Flail (41 Str, 35 Dex) for Black and Strength',
      'Scourge (125 Str, 77 Dex, level 57) for Stormlash',
      'Berserker Axe (138 Str, 59 Dex, level 64) for Beast',
      'Phase Blade (25 Str, 136 Dex)',
      'Bone Knife (38 Str, 75 Dex) for Wizardspike',
      'Greater Talons (79/79 Str/Dex, level 37, speed -30, 3 sockets)',
      'Greater Claws (76/76, level 33, speed -20)',
      'Runic Talons (115/115, level 60, speed -30)',
      'Blade Talons (50/50, level 0)',
      'Crystal Sword (43 Str) and Broad Sword (48 Str)',
      'Long Sword (55 Str, 39 Dex)',
      'Troll Nest (106 Str, level 57) for Sanctuary',
      'Monarch (156 Str, level 54)',
      "3-socket Large Shield (34 Str) or Kite Shield (47 Str) for Ancient's Pledge",
      'Bone Shield (25 Str) or Grim Shield (58 Str, level 25) for Rhyme',
      'Dusk Shroud (77 Str, level 49) for Duress and Chains of Honor',
      'Mage Plate (55 Str, level 25) for Enigma',
      '2-socket Cap (0 Str)',
      "Winged Helm (115 Str, level 25) for Guillaume's Face",
      'Diadem (0 Str, level 64) for a Flickering Flame merc helm',
      "War Belt (110 Str, level 25) for Thundergod's Vigor",
      'Demonhide Sash (20 Str, level 24) for String of Ears',
      "Vampirebone Gloves (50 Str, level 47) for Dracul's Grasp",
      'Raven Frost for Cannot Be Frozen',
      'Angelic Halo plus Angelic Wings for attack rating',
      'Hellfire Torch and Annihilus',
      'Keep 1 chipped gem and 1 Ort rune to repair Teleport and Life Tap charges.',
    ]) {
      expect(keepText, `keep guide contains ${token}`).toContain(token)
    }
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
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(priorityNames)
    assertSourcesResolve(build, resolved.gearGuide, 'gear guide')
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

describe('kicksin-assassin-sc endgame completeness', () => {
  it('fills the endgame summary, skill plan and stat targets', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Softcore Kicksin Assassin/)
    expect(endgame.summary).toMatch(/damage comes from boots, Crushing Blow and Open Wounds/)
    expect(endgame.summary).toMatch(/Dragon Talon from level 2/)
    expect(endgame.summary).toMatch(/Fade, Venom, Death Sentry, Cloak of Shadows and Mind Blast/)
    expect(endgame.summary).toMatch(/prepare for Ubers/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Dragon Talon',
      '20 Fade',
      '20 Venom',
      '6 Death Sentry',
      '1 Burst of Speed',
      '1 Cloak of Shadows',
      '1 Mind Blast',
      '1 Dragon Flight',
      '1 Claw Mastery',
      '1 Psychic Hammer',
      '1 Dragon Claw',
      '1 Dragon Tail',
      '1 Fire Blast',
      '1 Shock Web',
      '1 Charged Bolt Sentry',
      '1 Lightning Sentry',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toContain(
      'Dragon Talon, Fade, Venom and Death Sentry in that order',
    )
    expect(endgame.skillPlan.finalTarget).toContain('Lightning Sentry and Charged Bolt Sentry')
    expect(endgame.skillPlan.finalTarget).toMatch(/Shadow Warrior or Cobra Strike/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain(
      "Nightmare and Hell Lam Esen's Tome adds 10 more stat points for Vitality (5 per difficulty)",
    )
    expect(endgame.skillPlan.remaining).toContain('take it from 6 to 14')
    expect(endgame.skillPlan.remaining).toContain('levels 76-81 add 6 more to finish Death Sentry at 20')
    expect(endgame.skillPlan.differenceNote).toMatch(/2021 guide maxed Venom straight after Dragon Talon/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Maxroll Budget planner tab instead runs Venom 16 and Shadow Master 20/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    const targets = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
    }
    expect(targets.get('Strength')?.target).toContain('50 at level 75 with 30 allocated')
    expect(targets.get('Strength')?.target).toContain('106 for Sanctuary Troll Nest')
    expect(targets.get('Strength')?.target).toContain('163 for Mirrored Boots and 208 for Myrmidon Greaves')
    expect(targets.get('Strength')?.note).toMatch(/never scales kick damage/)
    expect(targets.get('Dexterity')?.target).toContain(
      '20 at level 75 with 0 allocated; 35 for Flail and Black',
    )
    expect(targets.get('Dexterity')?.target).toContain('no Softcore block target')
    expect(targets.get('Dexterity')?.note).toMatch(/Raven Frost \(\+20\) covers Flail and Black from base 20/)
    expect(targets.get('Dexterity')?.note).toMatch(
      /Twitchthroe \(\+10\) and Stealth \(\+6\) only partially close the gap/,
    )
    expect(targets.get('Dexterity')?.note).toMatch(
      /move 15 points from Vitality or make up the remainder after those bonuses/,
    )
    expect(targets.get('Dexterity')?.note).toMatch(/97 Dexterity reaches about 27 to 32%/i)
    expect(targets.get('Vitality')?.target).toContain(
      '345 points at level 75 for 365 total Vitality with base 20',
    )
    expect(targets.get('Vitality')?.target).toContain(
      '355 points for 375 total after the 10 Nightmare and Hell Lam Esen points',
    )
    expect(targets.get('Vitality')?.note).toMatch(/3 life per point/)
    expect(targets.get('Vitality')?.note).toContain('5 Normal Lam Esen points')
    expect(targets.get('Energy')?.target).toBe('Base 25; 0 points allocated.')
    expect(targets.get('Energy')?.note).toMatch(/No source puts points into Energy/)
  })

  it('fills every player and mercenary gear slot with budget, mid and best concrete requirements', () => {
    const endgame = endgamePage.endgame
    const playerSlots = endgame.gear.map((slot) => slot.slot)
    expect([...playerSlots].sort()).toEqual(
      [
        'amulet',
        'belt',
        'body',
        'boots',
        'charms',
        'gloves',
        'helm',
        'offhand',
        'ring',
        'weapon',
        'weapon-swap',
      ].sort(),
    )
    const mercSlots = endgame.mercenary.gear.map((slot) => slot.slot)
    expect([...mercSlots].sort()).toEqual(['merc-armor', 'merc-helm', 'merc-weapon'])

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
        expect(option.why, `${context} why em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(PLACEHOLDER)
        expect(option.requirement, `${context} em-dash`).not.toContain('\u2014')
        expect(
          /\d/.test(option.requirement) || ZERO_REQUIREMENT.test(option.requirement),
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
        if (option.runewordId) {
          assertRunewordAvailable(option.runewordId, context)
          if (option.sockets !== undefined) {
            expect(option.sockets, `${context} sockets`).toBe(
              findRunewordById(option.runewordId)?.sockets,
            )
          }
        }
      }
    }
  })

  it('matches d2data, runeword and unique requirements for key player and mercenary options', () => {
    expect(endgameOption('weapon', 'Black')).toMatchObject({
      tier: 'budget',
      base: 'Flail',
      sockets: 3,
      requirement: 'Flail: 41 Str / 35 Dex; Black requires level 35',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Beast')).toMatchObject({
      tier: 'best',
      base: 'Berserker Axe',
      sockets: 5,
      requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Beast requires level 63',
      requiredStrength: 138,
      requiredDexterity: 59,
    })
    expect(endgameOption('weapon', 'Mosaic (dual-claw Standard)')).toMatchObject({
      tier: 'best',
      base: 'Greater Talons',
      runewordId: 'mosaic',
      sockets: 3,
      requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
      requiredStrength: 79,
      requiredDexterity: 79,
    })
    expect(endgameOption('weapon', 'Mosaic (dual-claw Standard)')?.why).toMatch(
      /disabled on Ladder in Season 16/,
    )
    expect(endgameOption('weapon', 'Stormlash')).toMatchObject({
      base: 'Scourge',
      requirement: 'Scourge base: 125 Str / 77 Dex / level 57; Stormlash requires level 82',
      requiredStrength: 125,
      requiredDexterity: 77,
    })

    expect(endgameOption('offhand', 'Sanctuary')).toMatchObject({
      tier: 'budget',
      base: 'Troll Nest',
      sockets: 3,
      requirement: 'Troll Nest: 106 Str / level 57; Sanctuary requires level 49',
      requiredStrength: 106,
    })
    expect(endgameOption('offhand', "Moser's Blessed Circle")).toMatchObject({
      requirement: "Round Shield base: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: uniqueSetRequirement('Stormshield').requirement,
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Mosaic Greater Talons (off-hand, Standard)')).toMatchObject({
      runewordId: 'mosaic',
      sockets: 3,
      requirement: 'Greater Talons: 79 Str / 79 Dex / level 37; Mosaic requires level 53',
      requiredStrength: 79,
      requiredDexterity: 79,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      runewordId: 'lore',
      sockets: 2,
      requirement: runewordRequirement('2-socket helm', 'lore', 2).requirement,
    })
    expect(endgameOption('helm', "Guillaume's Face")).toMatchObject({
      base: 'Winged Helm',
      requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(endgameOption('helm', "Kira's Guardian")).toMatchObject({
      base: 'Tiara',
      requirement: "Tiara base: 0 Str / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
    })

    expect(endgameOption('body', 'Stealth')).toMatchObject({
      runewordId: 'stealth',
      sockets: 2,
      requirement: runewordRequirement('2-socket body armor', 'stealth', 2).requirement,
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      runewordId: 'smoke',
      sockets: 2,
      requirement: runewordRequirement('2-socket body armor', 'smoke', 2).requirement,
    })
    expect(endgameOption('body', 'Duress')).toMatchObject({
      runewordId: 'duress',
      sockets: 3,
      requirement: 'Dusk Shroud: 77 Str / level 49; Duress requires level 47',
      requiredStrength: 77,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement: 'Dusk Shroud: 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      runewordId: 'enigma',
      base: 'Mage Plate',
      sockets: 3,
      requirement: runewordRequirement('Mage Plate', 'enigma', 3).requirement,
      requiredStrength: 55,
    })

    expect(endgameOption('gloves', "Dracul's Grasp")).toMatchObject({
      base: 'Vampirebone Gloves',
      requirement: "Vampirebone Gloves base: 50 Str / level 47; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: uniqueSetRequirement('Laying of Hands').requirement,
      requiredStrength: 50,
    })
    expect(endgameOption('belt', 'String of Ears')).toMatchObject({
      requirement: uniqueSetRequirement('String of Ears').requirement,
      requiredStrength: 20,
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })
    expect(endgameOption('boots', 'Goblin Toe')).toMatchObject({
      requirement: 'Light Plated Boots base: 50 Str / level 0; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(endgameOption('boots', 'Myrmidon Greaves (upgraded Gore Rider)')).toMatchObject({
      requirement: 'Myrmidon Greaves base: 208 Str / level 65; cube upgrade from War Boots',
      requiredStrength: 208,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: uniqueSetRequirement("Mara's Kaleidoscope").requirement,
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Raven Frost')).toMatchObject({
      requirement: uniqueSetRequirement('Raven Frost').requirement,
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')).toMatchObject({
      requirement: uniqueSetRequirement(['Hellfire Torch', 'Annihilus']).requirement,
    })

    expect(endgameOption('weapon-swap', 'Wand of Life Tap')).toMatchObject({
      requirement: 'Wand: 0 Str / 0 Dex / level 0; Life Tap charges come from a shopped wand',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon-swap', 'Battle Staff of Teleportation')).toMatchObject({
      requirement: 'Battle Staff: 0 Str / 0 Dex / level 0; Teleport charges on shop staves require level 24',
      requiredStrength: 0,
    })
    expect(endgameOption('weapon-swap', 'Strength')).toMatchObject({
      runewordId: 'strength',
      base: 'Flail',
      sockets: 2,
      requirement: runewordRequirement('Flail', 'strength', 2).requirement,
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      runewordId: 'call-to-arms',
      base: 'Flail',
      sockets: 5,
      requirement: runewordRequirement('Flail', 'call-to-arms', 5).requirement,
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon-swap', 'Spirit Monarch')).toMatchObject({
      runewordId: 'spirit',
      base: '4-socket Monarch',
      sockets: 4,
      requirement: runewordRequirement('4-socket Monarch', 'spirit', 4).requirement,
      requiredStrength: 156,
    })
  })

  it('fills the mercenary choice, notes and gear with concrete requirements', () => {
    const mercenary = endgamePage.endgame.mercenary
    expect(mercenary.choice).toBe('Act 3 Fire Iron Wolf hired from Asheara.')
    expect(mercenary.note).toMatch(/does not attack with his equipped sword/)
    expect(mercenary.note).toMatch(/Enchant, up to \+452% attack rating/)
    expect(mercenary.note).toMatch(/Eldritch the Rectifier/)
    expect(mercenary.note).toMatch(/shift and 1 to 4/)
    expect(mercenary.note).toContain('Lidless Wall Grim Shield at 58 Strength and level 41')
    expect(mercenary.note).toContain('Spirit Monarch at 156 Strength and level 54')
    expect(mercenary.note).toContain('revive cost caps at 50,000 gold')
    expect(mercenary.differenceNote).toMatch(/2021 guide uses an Act 2 mercenary with Infinity, Fortitude and Andariel's Visage/)
    expect(mercenary.differenceNote).toMatch(/newer Act 3 Enchant merc fixes attack rating/)
    expect(mercenary.differenceNote).toMatch(/Act 2 Holy Freeze or Might merc is a cheap fallback/)
    expect(mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgameOption('merc-weapon', 'Hexfire', true)).toMatchObject({
      requirement: 'Shamshir base: 58 Str / 58 Dex / level 23; Hexfire requires level 33',
      requiredStrength: 58,
      requiredDexterity: 58,
    })
    expect(endgameOption('merc-weapon', 'Insight', true)).toMatchObject({
      runewordId: 'insight',
      base: '4-socket Bill',
      sockets: 4,
      requirement: runewordRequirement('4-socket Bill', 'insight', 4).requirement,
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Obedience', true)).toMatchObject({
      runewordId: 'obedience',
      base: '5-socket Thresher',
      sockets: 5,
      requirement: runewordRequirement('5-socket Thresher', 'obedience', 5).requirement,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Infinity', true)).toMatchObject({
      runewordId: 'infinity',
      base: '4-socket Thresher',
      sockets: 4,
      requirement: runewordRequirement('4-socket Thresher', 'infinity', 4).requirement,
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-armor', 'Fortitude', true)).toMatchObject({
      runewordId: 'fortitude',
      base: 'Dusk Shroud',
      sockets: 4,
      requirement: 'Dusk Shroud: 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
    })
    expect(endgameOption('merc-helm', 'Flickering Flame', true)).toMatchObject({
      runewordId: 'flickering-flame',
      base: 'Diadem',
      sockets: 3,
      requirement: 'Diadem: 0 Str / level 64; Flickering Flame requires level 55',
      requiredStrength: 0,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", true)).toMatchObject({
      requirement: uniqueSetRequirement("Andariel's Visage").requirement,
      requiredStrength: 102,
    })
  })

  it('lists breakpoints with the expected targets', () => {
    const endgame = endgamePage.endgame
    const names = endgame.breakpoints.map((breakpoint) => breakpoint.name)
    for (const name of [
      'Kick speed (IAS and weapon base)',
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Kicks per attack',
      'Crushing Blow, Open Wounds and Deadly Strike',
      'Attack rating',
    ]) {
      expect(names, `breakpoint ${name}`).toContain(name)
    }
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.name.trim()).not.toBe('')
      expect(breakpoint.target.trim()).not.toBe('')
      expect(breakpoint.note.trim()).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
    }
    const text = endgame.breakpoints
      .map((breakpoint) => `${breakpoint.name}: ${breakpoint.target} ${breakpoint.note}`)
      .join('\n')
    expect(text).toMatch(/fastest ordinary kicks were 3 frames per kick with a 7-frame final kick/)
    expect(text).toMatch(/55% gear IAS plus level 21 Burst of Speed reached 2-frame kicks/)
    expect(text).toMatch(/At least 42% FCR for Teleport and casts/)
    expect(text).toMatch(/FCR only speeds up Teleport, Mind Blast and Cloak of Shadows, never kicks/)
    expect(text).toMatch(/At least 48% FHR/)
    expect(text).toMatch(/At least 32% FBR when using a shield; Softcore has no block target/)
    expect(text).toMatch(/Floor\(Dragon Talon level \/ 6\) \+ 1 kicks per attack/)
    expect(text).toMatch(/7 kicks at effective level 36 to 41 and 8 kicks at 42 to 47/)
    expect(text).toMatch(/Deadly Strike does not apply to kicks/)
    expect(text).toMatch(/Open Wounds ticks over about eight seconds/)
    expect(text).toMatch(/Dragon Talon gives up to 685% attack rating/)
    expect(text).toMatch(/Maxroll recommends level 90 before Ubers/)
  })

  it('populates farming spots and notes with sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.farmingSpots).toHaveLength(17)
    for (const farm of endgame.farmingSpots) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.id} toLevel`).toBe(99)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
    }
    const farmNames = endgame.farmingSpots.map((farm) => farm.name)
    for (const name of [
      'Uber Tristram and the Mini Ubers',
      'The Countess',
      'Andariel',
      'The Secret Cow Level',
      'Arcane Sanctuary',
      'The Summoner',
      'Lower Kurast',
      'Travincal',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Chaos Sanctuary',
      'Diablo',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ]) {
      expect(farmNames, `farming spot ${name}`).toContain(name)
    }
    expect(endgame.farmingSpots.filter((farm) => farm.starter === true)).toHaveLength(12)
    for (const name of [
      'Uber Tristram and the Mini Ubers',
      'Chaos Sanctuary',
      'Diablo',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ]) {
      expect(
        endgame.farmingSpots.find((farm) => farm.name === name)?.starter,
        `${name} is not starter friendly`,
      ).not.toBe(true)
    }
    const ubers = endgame.farmingSpots.find((farm) => farm.name === 'Uber Tristram and the Mini Ubers')
    expect(ubers?.note).toMatch(/level 90 or higher before Ubers/)

    expect(endgame.notes).toHaveLength(11)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Ubers sequence',
      'Softcore and Hardcore differences',
      'Respec and leveling route choice',
      'Boot choice and Strength conflict',
      'Final skill tree conflict',
      'Maxroll planner tab conflict',
      'Maxroll block line conflict',
      'Mercenary conflict',
      'Shadow Warrior and Shadow Master are optional',
      'Mosaic availability',
      'Teleport staff base conflict',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const notesText = endgame.notes.map((note) => `${note.title} ${note.text}`).join('\n')
    expect(notesText).toMatch(/Split Mephisto, Diablo and Baal in Tristram/)
    expect(notesText).toMatch(/Maxroll calls this build hardcore viable/)
    expect(notesText).toMatch(/optional level 75 respec only trims Burst of Speed into Death Sentry/)
    expect(notesText).toMatch(/respecs at 38 into Lightning Sentry and then respecs again at 75 into kicks/)
    expect(notesText).toMatch(/use 208/)
    expect(notesText).toMatch(/Maxroll Season 16 maxes Dragon Talon, Fade, Venom and Death Sentry in that order/)
    expect(notesText).toMatch(/Venom 16 and Shadow Master 20 with no Death Sentry/)
    expect(notesText).toMatch(/88 Strength does not cover the 163 Strength of its Mirrored Boots/)
    expect(notesText).toMatch(/Act 3 Fire Iron Wolf for Enchant/)
    expect(notesText).toMatch(/Skip both in the 86-point core/)
    expect(notesText).toMatch(/Mosaic is disabled on Ladder in Season 16/)
    expect(notesText).toMatch(/Battle Staff in one section and Gnarled Staff in its summary/)
    expect(notesText).toMatch(/needs character level 24/)
  })

  it('keeps all endgame, gear guide, milestone and level page sources resolvable', () => {
    assertSourcesResolve(build, endgamePage, 'endgame page')
    assertSourcesResolve(build, build.milestones, 'milestones')
    assertSourcesResolve(build, pages, 'level pages')
  })
})
