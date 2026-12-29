import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, formatItemRequirement, ITEM_REQUIREMENTS } from './itemRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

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

const build = requireSmiter()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const endgame = endgamePage.endgame

function endgameOption(slotId: string, item: string, tier?: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find(
      (option) => option.item === item && (tier === undefined || option.tier === tier),
    )
}

function milestoneAt(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

function assertRunewordAvailable(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  for (const version of build.versions) {
    expect(word?.versions, `${context} ${runewordId} in ${version}`).toContain(version)
  }
}

function hasNumericOrZeroRequirement(requirement: string): boolean {
  return (
    /\d/.test(requirement) ||
    /no (?:str|strength) or dex|no str or dex|no strength or dexterity/i.test(requirement)
  )
}

describe('smiter-paladin-sc item requirements', () => {
  it('holds the d2data numbers used by the gear plan', () => {
    expect(ITEM_REQUIREMENTS['Phase Blade']).toMatchObject({
      reqstr: 25,
      reqdex: 136,
      levelreq: 54,
    })
    expect(ITEM_REQUIREMENTS['Berserker Axe']).toMatchObject({
      reqstr: 138,
      reqdex: 59,
      levelreq: 64,
    })
    expect(ITEM_REQUIREMENTS['Flail']).toMatchObject({ reqstr: 41, reqdex: 35 })
    expect(ITEM_REQUIREMENTS['Thresher']).toMatchObject({ reqstr: 152, reqdex: 118 })
    expect(ITEM_REQUIREMENTS['Colossus Voulge']).toMatchObject({ reqstr: 210, reqdex: 55 })
    expect(ITEM_REQUIREMENTS['Cryptic Axe']).toMatchObject({ reqstr: 165, reqdex: 103 })
    expect(ITEM_REQUIREMENTS['Giant Thresher']).toMatchObject({ reqstr: 188, reqdex: 140 })
    expect(ITEM_REQUIREMENTS['Sacred Targe']).toMatchObject({
      reqstr: 86,
      reqdex: 0,
      levelreq: 47,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Sacred Rondache']).toMatchObject({ reqstr: 109, levelreq: 52 })
    expect(ITEM_REQUIREMENTS['Gilded Shield']).toMatchObject({ reqstr: 89, levelreq: 38 })
    expect(ITEM_REQUIREMENTS['Vortex Shield']).toMatchObject({ reqstr: 148, levelreq: 66 })
    expect(ITEM_REQUIREMENTS['Targe']).toMatchObject({ reqstr: 16, levelreq: 3, gemsockets: 4 })
    expect(ITEM_REQUIREMENTS['Heraldic Shield']).toMatchObject({ reqstr: 40, levelreq: 12 })
    expect(ITEM_REQUIREMENTS['Akaran Targe']).toMatchObject({ reqstr: 44, levelreq: 26 })
    expect(ITEM_REQUIREMENTS['Akaran Rondache']).toMatchObject({ reqstr: 59, levelreq: 30 })
    expect(ITEM_REQUIREMENTS['Protector Shield']).toMatchObject({ reqstr: 69, levelreq: 34 })
    expect(ITEM_REQUIREMENTS['Winged Helm']).toMatchObject({ reqstr: 115, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Shako']).toMatchObject({ reqstr: 50, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Tiara']).toMatchObject({ reqstr: 0, reqdex: 0, levelreq: 52 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({ reqstr: 103, levelreq: 63 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Wyrmhide']).toMatchObject({ reqstr: 84, levelreq: 50 })
    expect(ITEM_REQUIREMENTS['Scarab Husk']).toMatchObject({ reqstr: 95, levelreq: 51 })
    expect(ITEM_REQUIREMENTS['Wire Fleece']).toMatchObject({ reqstr: 111, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Breast Plate']).toMatchObject({ reqstr: 30, gemsockets: 3 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ gemsockets: 3 })
    expect(ITEM_REQUIREMENTS['Quilted Armor']).toMatchObject({ reqstr: 12, gemsockets: 2 })
    expect(ITEM_REQUIREMENTS['Leather Armor']).toMatchObject({ reqstr: 15 })
    expect(ITEM_REQUIREMENTS['Hard Leather Armor']).toMatchObject({ reqstr: 20 })
    expect(ITEM_REQUIREMENTS['Cap']).toMatchObject({ reqstr: 0 })
    expect(ITEM_REQUIREMENTS['Skull Cap']).toMatchObject({ reqstr: 15 })
    expect(ITEM_REQUIREMENTS['Mask']).toMatchObject({ reqstr: 23 })
    expect(ITEM_REQUIREMENTS['Crown']).toMatchObject({ reqstr: 55 })
    expect(ITEM_REQUIREMENTS['Great Helm']).toMatchObject({ reqstr: 63 })

    expect(formatItemRequirement('Phase Blade')).toBe('25 Str / 136 Dex / level 54')
    expect(formatItemRequirement('Flail')).toBe('41 Str / 35 Dex')
    expect(formatItemRequirement('Sacred Targe')).toBe('86 Str / level 47')
    expect(formatItemRequirement('Gilded Shield')).toBe('89 Str / level 38')
    expect(formatItemRequirement('Vortex Shield')).toBe('148 Str / level 66')
    expect(formatItemRequirement('Thresher')).toBe('152 Str / 118 Dex / level 53')
    expect(formatItemRequirement('Tiara')).toBe('level 52')
    expect(baseRequirement('4-socket Sacred Targe')).toEqual({
      requirement: '86 Str / level 47',
      requiredStrength: 86,
      requiredDexterity: 0,
    })
    expect(baseRequirement('5-socket Phase Blade')).toEqual({
      requirement: '25 Str / 136 Dex / level 54',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(baseRequirement('4-socket body armor', 4).requirement).toBe(
      'Base varies for 4 sockets: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str',
    )
    expect(baseRequirement('3-socket helm', 3).requirement).toBe(
      'Base varies for 3 sockets: Mask 23, Crown 55, Great Helm 63, Winged Helm 115 Str',
    )
  })
})

describe('smiter-paladin-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
    expect(build.milestones.gear).toHaveLength(46)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${milestone.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} tooltip placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      expect(
        hasNumericOrZeroRequirement(resolved.requirement),
        `${context} numeric or zero requirement: ${resolved.requirement}`,
      ).toBe(true)
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} fallback statCheck`).not.toMatch(
        /No single base is pinned/i,
      )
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
      if (
        resolved.requiredStrength === 0 &&
        resolved.requiredDexterity === 0
      ) {
        expect(
          /no Str or Dex|no Strength/i.test(resolved.requirement),
          `${context} zero requirement text`,
        ).toBe(true)
      }
      if (resolved.runewordId) {
        assertRunewordAvailable(resolved.runewordId, context)
        expect(resolved.sockets, `${context} sockets`).toBe(
          findRunewordById(resolved.runewordId)?.sockets,
        )
      }
    }
  })

  it('resolves key early milestones from the d2data base values', () => {
    expect(milestoneAt(5, 'The Gnasher')).toMatchObject({
      base: 'Hand Axe',
      requirement: 'Hand Axe: no Str or Dex requirement; The Gnasher requires level 5',
      requiredStrength: 0,
      requiredDexterity: 0,
      optional: true,
    })
    expect(milestoneAt(5, 'The Gnasher')?.statCheck).toMatch(
      /no Strength or Dexterity requirement/,
    )

    expect(milestoneAt(6, 'Spiked Shield')).toMatchObject({
      base: 'Spiked Shield',
      requirement: 'Spiked Shield: 30 Str; block 10, Smite 5-9, 2 sockets',
      requiredStrength: 30,
      action: 'Gamble a Spiked Shield once you have the gold.',
    })
    expect(milestoneAt(6, 'Spiked Shield')?.statCheck).toMatch(
      /At level 6 your planned stats are 30 Strength and 20 Dexterity, which meets 30 Strength/,
    )

    expect(milestoneAt(9, 'Crushflange')).toMatchObject({
      base: 'Mace',
      requirement: 'Mace: 27 Str; Crushflange requires level 9',
      requiredStrength: 27,
    })
    expect(milestoneAt(9, 'Crushflange')?.statCheck).toMatch(/meets 27 Strength/)

    expect(milestoneAt(13, 'Steel')).toMatchObject({
      base: '2-socket sword, axe or mace',
      runewordId: 'steel',
      runes: 'Tir + El',
      sockets: 2,
      optional: true,
    })
    expect(milestoneAt(13, 'Steel')?.requirement).toMatch(/Steel requires level 13/)
    expect(milestoneAt(13, 'Steel')?.requirement).toMatch(/Scimitar 21 Dex/)

    expect(milestoneAt(15, 'Malice')).toMatchObject({
      base: '3-socket melee weapon',
      runewordId: 'malice',
      runes: 'Ith + El + Eth',
      sockets: 3,
      optional: true,
    })
    expect(milestoneAt(15, 'Malice')?.requirement).toMatch(/Malice requires level 15/)

    expect(milestoneAt(17, 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      runes: 'Tal + Eth',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    })
    expect(milestoneAt(17, 'Stealth')?.statCheck).toMatch(/At level 17 you have 30 Strength/)
    expect(milestoneAt(17, 'Stealth')?.statCheck).toMatch(/fits Quilted, Leather, Hard Leather/)

    expect(milestoneAt(21, "Ancient's Pledge")).toMatchObject({
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      runes: 'Ral + Ort + Tal',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancient's Pledge requires level 21",
    })
    expect(milestoneAt(21, "Ancient's Pledge")?.statCheck).toMatch(/At level 21 you have 30 Strength/)
    expect(milestoneAt(21, "Ancient's Pledge")?.statCheck).toMatch(/fits Targe, Rondache/)
    expect(milestoneAt(21, "Ancient's Pledge")?.statCheck).toMatch(/this runeword needs 3/)

    expect(milestoneAt(25, 'Spirit')).toMatchObject({
      base: '4-socket Paladin shield',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement:
        '4-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Spirit requires level 25',
    })
    expect(milestoneAt(25, 'Spirit')?.statCheck).toMatch(/At level 25 you have 30 Strength/)
    expect(milestoneAt(25, 'Spirit')?.statCheck).toMatch(/fits Targe, Rondache/)

    expect(milestoneAt(25, 'Strength')).toMatchObject({
      base: '2-socket melee weapon',
      runewordId: 'strength',
      runes: 'Amn + Tir',
      sockets: 2,
      optional: true,
      requirement:
        '2-socket melee weapon: Mace 27 Str / Flail 41 Str and 35 Dex; Strength requires level 25',
    })
    expect(milestoneAt(25, 'Strength')?.statCheck).toMatch(
      /At level 25 your planned stats are 30 Strength and 48 Dexterity; only 41 Strength for a Flail is short \(by 11\)/,
    )
    expect(milestoneAt(25, 'Strength')?.statCheck).toMatch(
      /Move 11 points from Vitality into Strength, or use a Mace base at 27 Strength/,
    )
    expect(milestoneAt(25, 'Strength')?.statCheck).not.toMatch(/Dexterity is short/)

    expect(milestoneAt(27, 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      runes: 'Ort + Sol',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Mask 23 / Helm 26 Str; Lore requires level 27',
    })
    expect(milestoneAt(27, 'Lore')?.statCheck).toMatch(/At level 27 you have 30 Strength/)

    expect(milestoneAt(29, 'Rhyme')).toMatchObject({
      base: '2-socket Paladin shield',
      runewordId: 'rhyme',
      runes: 'Shael + Eth',
      sockets: 2,
      requirement:
        '2-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Rhyme requires level 29',
    })

    expect(milestoneAt(29, 'Peace')).toMatchObject({
      base: '3-socket body armor',
      runes: 'Shael + Thul + Amn',
      sockets: 3,
      optional: true,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Peace requires level 29',
    })

    expect(milestoneAt(31, "Moser's Blessed Circle")).toMatchObject({
      base: 'Round Shield',
      requirement: "Round Shield: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
      optional: true,
    })

    expect(milestoneAt(32, "Death's Hand")).toMatchObject({
      base: 'Leather Gloves',
      requirement: "Leather Gloves: no Str or Dex requirement; Death's Hand requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(32, "Death's Guard")).toMatchObject({
      base: 'Sash',
      requirement: "Sash: no Str or Dex requirement; Death's Guard requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(32, "Death's Hand")?.statCheck).toMatch(
      /no Strength or Dexterity requirement/,
    )

    expect(milestoneAt(34, "Guillaume's Face")).toMatchObject({
      base: 'Winged Helm',
      requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(milestoneAt(34, "Guillaume's Face")?.statCheck).toMatch(/short of 115 Strength/)

    expect(milestoneAt(35, 'Black')).toMatchObject({
      base: '3-socket Flail',
      runes: 'Thul + Io + Nef',
      sockets: 3,
      requirement: 'Flail: 41 Str / 35 Dex; Black requires level 35',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(milestoneAt(35, 'Black')?.statCheck).toMatch(
      /At level 35 your planned stats are 30 Strength and 68 Dexterity; only 41 Strength is short \(by 11\)/,
    )
    expect(milestoneAt(35, 'Black')?.statCheck).toMatch(
      /Move 11 points from Vitality into Strength/,
    )
    expect(milestoneAt(35, 'Black')?.statCheck).not.toMatch(/Dexterity is short/)

    expect(milestoneAt(37, 'Smoke')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'smoke',
      runes: 'Nef + Lum',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Smoke requires level 37',
    })

    expect(milestoneAt(41, 'Lionheart')).toMatchObject({
      base: '3-socket body armor',
      runes: 'Hel + Lum + Fal',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Lionheart requires level 41',
    })

    expect(milestoneAt(43, 'Treachery')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'treachery',
      runes: 'Shael + Thul + Lem',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Treachery requires level 43',
    })

    expect(milestoneAt(45, 'Waterwalk')).toMatchObject({
      base: 'Sharkskin Boots',
      requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32',
      requiredStrength: 47,
    })
    expect(milestoneAt(45, "Aldur's Advance")).toMatchObject({
      base: 'Battle Boots',
      requirement: "Battle Boots: 95 Str / level 25; Aldur's Advance requires level 45",
      requiredStrength: 95,
      optional: true,
    })
    expect(milestoneAt(45, 'Wisdom')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'wisdom',
      runes: 'Pul + Ith + Eld',
      sockets: 3,
      optional: true,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Wisdom requires level 45',
    })
  })

  it('resolves key mid and late milestones from the d2data base values', () => {
    expect(milestoneAt(47, 'Duress')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'duress',
      runes: 'Shael + Um + Thul',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Duress requires level 47',
    })
    expect(milestoneAt(47, 'Goblin Toe')).toMatchObject({
      base: 'Light Plated Boots',
      requirement: 'Light Plated Boots: 50 Str; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(milestoneAt(47, 'Gore Rider')).toMatchObject({
      base: 'War Boots',
      requirement: 'War Boots: 125 Str with -25% requirements (~94); Gore Rider requires level 47',
      requiredStrength: 94,
    })
    expect(milestoneAt(47, 'Gore Rider')?.statCheck).toMatch(
      /At level 47 your planned stats are 86 Strength and 97 Dexterity, short of 94 Strength/,
    )
    expect(milestoneAt(47, 'Sacred Targe')).toMatchObject({
      base: 'Sacred Targe',
      requirement: 'Sacred Targe: 86 Str / level 47; block 30, Smite 22-70, 4 sockets',
      requiredStrength: 86,
    })
    expect(milestoneAt(47, 'Sacred Targe')?.statCheck).toMatch(/meets 86 Strength/)
    expect(milestoneAt(47, "Thundergod's Vigor")).toMatchObject({
      base: 'War Belt',
      requirement: "War Belt: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
      optional: true,
    })

    expect(milestoneAt(49, 'Sanctuary')).toMatchObject({
      base: '3-socket Sacred Targe',
      runes: 'Ko + Ko + Mal',
      sockets: 3,
      requirement: 'Sacred Targe: 86 Str / level 47; Sanctuary requires level 49',
      requiredStrength: 86,
    })

    expect(milestoneAt(53, 'Kingslayer')).toMatchObject({
      base: '4-socket sword or axe',
      runes: 'Mal + Um + Gul + Fal',
      sockets: 4,
      optional: true,
      requirement:
        '4-socket sword or axe: Phase Blade 25 Str / 136 Dex / level 54; Kingslayer requires level 53',
    })
    expect(milestoneAt(53, 'Kingslayer')?.statCheck).toMatch(
      /At level 53 your planned stats are 103 Strength and 100 Dexterity; only 136 Dexterity is short \(by 36\)/,
    )
    expect(milestoneAt(53, 'Kingslayer')?.statCheck).toMatch(
      /Move 36 points from Vitality into Dexterity/,
    )
    expect(milestoneAt(53, 'Kingslayer')?.statCheck).not.toMatch(/Strength is short/)

    expect(milestoneAt(55, 'Death')).toMatchObject({
      base: '5-socket Berserker Axe',
      runes: 'Hel + El + Vex + Ort + Gul',
      sockets: 5,
      optional: true,
      requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Death requires level 55',
    })
    expect(milestoneAt(55, 'Death')?.statCheck).toMatch(
      /At level 55 your planned stats are 109 Strength and 103 Dexterity; only 138 Strength is short \(by 29\)/,
    )
    expect(milestoneAt(55, 'Death')?.statCheck).toMatch(
      /Move 29 points from Vitality into Strength/,
    )
    expect(milestoneAt(55, 'Death')?.statCheck).not.toMatch(/Dexterity is short/)

    expect(milestoneAt(57, 'Exile')).toMatchObject({
      base: '4-socket ethereal Paladin shield (Vortex recommended)',
      runes: 'Vex + Ohm + Ist + Dol',
      sockets: 4,
      optional: true,
      requirement: 'Vortex Shield: 148 Str / level 66; Exile requires level 57',
      requiredStrength: 148,
    })

    expect(milestoneAt(59, 'Grief')).toMatchObject({
      base: 'Phase Blade',
      runewordId: 'grief',
      runes: 'Eth + Tir + Lo + Mal + Ral',
      sockets: 5,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(milestoneAt(59, 'Grief')?.statCheck).toMatch(
      /At level 59 your planned stats are 115 Strength and 110 Dexterity; only 136 Dexterity is short \(by 26\)/,
    )
    expect(milestoneAt(59, 'Grief')?.statCheck).toMatch(
      /Move 26 points from Vitality into Dexterity/,
    )
    expect(milestoneAt(59, 'Grief')?.statCheck).not.toMatch(/Strength is short/)

    expect(milestoneAt(61, "Heaven's Light")).toMatchObject({
      base: 'Mighty Scepter',
      requirement: "Mighty Scepter: 125 Str / 65 Dex / level 46; Heaven's Light requires level 61",
      requiredStrength: 125,
      requiredDexterity: 65,
      optional: true,
    })
    expect(milestoneAt(61, "Heaven's Light")?.statCheck).toMatch(
      /At level 61 your planned stats are 115 Strength and 113 Dexterity; only 125 Strength is short \(by 10\)/,
    )
    expect(milestoneAt(61, "Heaven's Light")?.statCheck).toMatch(
      /Move 10 points from Vitality into Strength/,
    )
    expect(milestoneAt(61, "Heaven's Light")?.statCheck).not.toMatch(/Dexterity is short/)

    expect(milestoneAt(61, 'Wizardspike')).toMatchObject({
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
      optional: true,
    })
    expect(milestoneAt(61, 'Wizardspike')?.statCheck).toMatch(
      /meets 38 Strength and 75 Dexterity/,
    )

    expect(milestoneAt(63, 'Chains of Honor')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'chains-of-honor',
      runes: 'Dol + Um + Ber + Ist',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Chains of Honor requires level 63',
      optional: true,
    })
    expect(milestoneAt(63, "Verdungo's Hearty Cord")).toMatchObject({
      base: 'Mithril Coil',
      requirement: "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
      optional: true,
    })

    expect(milestoneAt(65, 'Enigma')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'enigma',
      runes: 'Jah + Ith + Ber',
      sockets: 3,
      optional: true,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
    })
    expect(milestoneAt(65, "Highlord's Wrath")).toMatchObject({
      base: 'Amulet',
      requirement: "No Str or Dex requirement; Highlord's Wrath requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
      optional: true,
    })
    expect(milestoneAt(65, "Seraph's Hymn")).toMatchObject({
      base: 'Amulet',
      requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
      optional: true,
    })

    expect(milestoneAt(67, "Mara's Kaleidoscope")).toMatchObject({
      base: 'Amulet',
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(milestoneAt(68, 'Fleshripper')).toMatchObject({
      base: 'Fanged Knife',
      requirement: 'Fanged Knife: 42 Str / 86 Dex / level 62; Fleshripper requires level 68',
      requiredStrength: 42,
      requiredDexterity: 86,
      optional: true,
    })

    expect(milestoneAt(70, 'Annihilus')).toMatchObject({
      base: 'Charm',
      requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70',
      requiredStrength: 0,
      requiredDexterity: 0,
      optional: true,
    })

    expect(milestoneAt(73, 'Veil of Steel')).toMatchObject({
      base: 'Spired Helm',
      requirement: 'Spired Helm: 192 Str / level 59; Veil of Steel requires level 73',
      requiredStrength: 192,
      optional: true,
    })

    expect(milestoneAt(75, 'Hellfire Torch (Paladin)')).toMatchObject({
      base: 'Charm',
      requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
  })

  it('references only runewords that exist in both supported versions', () => {
    const ids = new Map<string, string>()
    for (const milestone of build.milestones.gear) {
      if (milestone.runewordId) {
        ids.set(milestone.runewordId, `level ${milestone.level} ${milestone.item}`)
      }
    }
    for (const slot of [...endgame.gear, ...endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) {
          ids.set(option.runewordId, `endgame ${slot.slot} ${option.item}`)
          expect(option.sockets, `${slot.slot} ${option.item} sockets`).toBe(
            findRunewordById(option.runewordId)?.sockets,
          )
        }
      }
    }
    expect(ids.size).toBeGreaterThan(0)
    for (const expected of [
      'steel',
      'malice',
      'stealth',
      'ancients-pledge',
      'spirit',
      'strength',
      'lore',
      'rhyme',
      'wisdom',
      'treachery',
      'duress',
      'grief',
      'chains-of-honor',
      'enigma',
      'hustle',
      'call-to-arms',
      'insight',
      'obedience',
      'fortitude',
      'bulwark',
    ]) {
      expect(ids.has(expected), `runeword id ${expected}`).toBe(true)
    }
    for (const [id, context] of ids) assertRunewordAvailable(id, context)
  })
})

describe('smiter-paladin-sc gear guide config', () => {
  it('uses the shield and Smite gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which shields, scepters and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(11)
    expect(guide.keep).toHaveLength(13)
    expect(guide.keepSources).toHaveLength(16)
    expect(build.gearPriorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )

    const priorityNames = guide.priorities.map((priority) => priority.name)
    expect(priorityNames).toEqual([
      'Crushing Blow',
      'Open Wounds',
      'Life Tap',
      'Flat Damage +x on the weapon (Grief and friends)',
      'Shield base: Smite damage and block chance',
      'Increased Attack Speed',
      'Resistances, especially lightning',
      'Cannot Be Frozen',
      'Life, Vitality and 48% Faster Hit Recovery',
      '+skills and Strength are secondary',
      'What to ignore on Smite gear',
    ])

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const priorityByName = new Map(guide.priorities.map((p) => [p.name, p.why]))
    expect(priorityByName.get('Crushing Blow')).toMatch(/Guillaume's Face gives 35%/)
    expect(priorityByName.get('Crushing Blow')).toMatch(/Goblin Toe 25%/)
    expect(priorityByName.get('Crushing Blow')).toMatch(/Duress 15%/)
    expect(priorityByName.get('Crushing Blow')).toMatch(/Black 40%/)
    expect(priorityByName.get('Open Wounds')).toMatch(/Duress gives 33%/)
    expect(priorityByName.get('Open Wounds')).toMatch(/Dracul's Grasp 25%/)
    expect(priorityByName.get('Open Wounds')).toMatch(/Prevent Monster Heal is not a substitute on Ubers/)
    expect(priorityByName.get('Life Tap')).toMatch(/only life sustain that works with Smite/)
    expect(priorityByName.get('Life Tap')).toMatch(/Life Tap wand on swap, Dracul's Grasp, Exile or Last Wish/)
    expect(priorityByName.get('Flat Damage +x on the weapon (Grief and friends)')).toMatch(
      /Grief's 340-400/,
    )
    expect(priorityByName.get('Shield base: Smite damage and block chance')).toMatch(
      /Spiked Shield 5-9/,
    )
    expect(priorityByName.get('Shield base: Smite damage and block chance')).toMatch(
      /Sacred Targe has 22-70/,
    )
    expect(priorityByName.get('Increased Attack Speed')).toMatch(/Steel beats Malice/)
    expect(priorityByName.get('Resistances, especially lightning')).toMatch(/300%\+ lightning resistance/)
    expect(priorityByName.get('Resistances, especially lightning')).toMatch(/309% at 84% maximum/)
    expect(priorityByName.get('Cannot Be Frozen')).toMatch(/Death's Guard, Rhyme and Hearth/)
    expect(priorityByName.get('Life, Vitality and 48% Faster Hit Recovery')).toMatch(
      /5-frame breakpoint/,
    )
    expect(priorityByName.get('+skills and Strength are secondary')).toMatch(/Spirit's \+2 raises Holy Shield and Fanaticism/)
    expect(priorityByName.get('What to ignore on Smite gear')).toMatch(/Deadly Strike/)
    expect(priorityByName.get('What to ignore on Smite gear')).toMatch(/Attack Rating does not matter/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Sacred Targe 86 Str \/ level 47 \/ block 30 \/ Smite 22-70/)
    expect(keepText).toMatch(/Sacred Rondache 109 \/ 52 \/ 28/)
    expect(keepText).toMatch(/Vortex 148 \/ 66 \/ 19 with Smite 5-87/)
    expect(keepText).toMatch(/Gilded 89 Str \/ level 38/)
    expect(keepText).toMatch(/Spiked Shield 30 Str, block 10, Smite 5-9, 2 sockets/)
    expect(keepText).toMatch(/Targe 16 \/ 3/)
    expect(keepText).toMatch(/Ancient's Pledge \(Ral Ort Tal, level 21\)/)
    expect(keepText).toMatch(/Rhyme \(Shael Eth, level 29/)
    expect(keepText).toMatch(/Crystal Sword 43 Str, Broad Sword 48 Str or Long Sword 55 Str and 39 Dex/)
    expect(keepText).toMatch(/3-socket white Flail 41 Str \/ 35 Dex for Black/)
    expect(keepText).toMatch(/5-socket Phase Blade 25 Str \/ 136 Dex \/ level 54 for Grief/)
    expect(keepText).toMatch(/Mage Plate 55 \/ level 25/)
    expect(keepText).toMatch(/Hustle \(Shael Ko Eld\)/)
    expect(keepText).toMatch(/Cap 0, Skull Cap 15, Mask 23, Helm 26 and Crown 55 Str/)
    expect(keepText).toMatch(/Staff of Teleportation from Ormus at level 20-23/)
    expect(keepText).toMatch(/Death's Hand \+ Death's Guard/)
    expect(keepText).toMatch(/Guillaume's Face Winged Helm 115 Str \/ level 34/)
    expect(keepText).toMatch(/Gore Rider War Boots 125 Str with -25% requirements \(~94\)/)
    expect(keepText).toMatch(/Herald of Zakarum Gilded Shield 89 Str \/ level 42/)
    expect(keepText).toMatch(/Hellfire Torch Paladin level 75/)
    expect(keepText).toMatch(/Annihilus level 70/)
    expect(keepText).toMatch(/Insight polearm bases/)
    expect(keepText).toMatch(/The Reaper's Toll Thresher 152 Str \/ 118 Dex \/ level 75/)
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }

    expect(build.scepters).toHaveLength(4)
    for (const line of build.scepters) {
      expect(line.trim(), 'scepter line').not.toBe('')
      expect(line, `em-dash in scepter line ${line}`).not.toContain('\u2014')
    }
    expect(build.scepters.join('\n')).toMatch(/Buy a white Scepter from Akara or Charsi/)
    expect(build.scepters.join('\n')).toMatch(/Reroll magic Sceptres/)
    expect(build.scepters.join('\n')).toMatch(/Heaven's Light is the Mighty Scepter option/)
    expect(build.scepterSources).toHaveLength(5)
    for (const ref of build.scepterSources) {
      expect(sourceById.has(ref.sourceId), `scepter source ${ref.sourceId}`).toBe(true)
    }

    const resolved = resolveGearGuide(build)
    expect(resolved.gearGuide.title).toBe(guide.title)
    expect(resolved.gearGuide.hint).toBe(guide.hint)
    expect(resolved.gearGuide.intro).toBe(guide.intro)
    expect(resolved.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(resolved.gearGuide.keepIntro).toBe(guide.keepIntro)
    expect(resolved.gearGuide.keep).toEqual(guide.keep)
    expect(resolved.gearGuide.priorities.map((item) => item.name)).toEqual(priorityNames)
    for (const priority of resolved.gearGuide.priorities) {
      expect(priority.sources.length, `${priority.name} resolved sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} resolved ${ref.sourceId}`).toBe(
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
  })
})

describe('smiter-paladin-sc endgame completeness', () => {
  it('fills the skill plan and stat targets with the expected facts', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Smite/)
    expect(endgame.summary).toMatch(/Holy Shield/)
    expect(endgame.summary).toMatch(/Fanaticism/)
    expect(endgame.summary).toMatch(/Crushing Blow/)
    expect(endgame.summary).toMatch(/Open Wounds/)
    expect(endgame.summary).toMatch(/Life Tap/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of endgame.summarySources) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toContain('78 points placed')
    expect(endgame.skillPlan.currentAt75).toContain(
      'with the 2 Nightmare Den of Evil and Radament points held for this page',
    )
    for (const phrase of [
      '20 Smite',
      '20 Holy Shield',
      '20 Fanaticism',
      '11 Resist Lightning',
      '1 Salvation',
      'one point each in Might, Charge, Holy Bolt, Blessed Hammer, Blessed Aim and Concentration',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toContain(
      '20 Smite, 20 Holy Shield, 20 Fanaticism, 19 Resist Lightning, 1 Salvation and the six prerequisite one-pointers, for 86 points.',
    )
    expect(endgame.skillPlan.finalTarget).toContain('Resist Lightning 20')
    expect(endgame.skillPlan.finalTarget).toContain('Cleansing, Vigor, Zeal')
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain(
      '2 Nightmare points from Den of Evil and Radament already earned before the level 40 respec but intentionally held',
    )
    expect(endgame.skillPlan.remaining).toContain(
      'plus 2 Nightmare Izual points and 4 Hell points for 8 total',
    )
    expect(endgame.skillPlan.remaining).toContain(
      'All 8 go into Resist Lightning to take it from 11 to 19 for the 86-point tree',
    )
    expect(endgame.skillPlan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(endgame.skillPlan.remaining).toContain('5 per difficulty')
    expect(endgame.skillPlan.remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote).toMatch(/MrLlamaSC's 2021 level 99 view/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Redemption and Meditation/)
    expect(endgame.skillPlan.differenceNote).toMatch(/fills Resist Fire after Resist Lightning/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.skillPlan.sources) {
      expect(sourceById.has(ref.sourceId), `skill plan source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.statTargets).toHaveLength(4)
    expect(endgame.statTargets.map((target) => target.stat)).toEqual([
      'Strength',
      'Dexterity',
      'Vitality',
      'Energy',
    ])
    for (const target of endgame.statTargets) {
      expect(target.target.trim(), `${target.stat} target`).not.toBe('')
      expect(target.note.trim(), `${target.stat} note`).not.toBe('')
      expect(target.target, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.note, `${target.stat} em-dash`).not.toContain('\u2014')
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of target.sources) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const targets = Object.fromEntries(endgame.statTargets.map((entry) => [entry.stat, entry]))
    expect(targets.Strength.target).toBe(
      "115 for Guillaume's Face, 86 for Sacred Targe, 89 for Herald of Zakarum and 148 for an Exile Vortex Shield. The level 75 plan reaches 115.",
    )
    expect(targets.Strength.note).toMatch(/Strength adds 1% Smite damage per point/)
    expect(targets.Strength.note).toMatch(/do not chase 174 for Crown of Ages or 192 for Veil of Steel/)
    expect(targets.Dexterity.target).toBe(
      '136 for a Grief Phase Blade, which also covers 75% block with a Sacred Targe-type shield. Herald of Zakarum needs 112 Dexterity at level 75 for 75% block with Holy Shield 20.',
    )
    expect(targets.Dexterity.note).toMatch(/Smite always hits/)
    expect(targets.Dexterity.note).toMatch(/more Dexterity is wasted/)
    expect(targets.Vitality.target).toBe(
      '194 at level 75 including the 5 Normal Lam Esen points, rising to 204 with the 10 Nightmare and Hell Lam Esen points. Every spare point goes here.',
    )
    expect(targets.Vitality.note).toMatch(/3 life per point plus 2 life per level/)
    expect(targets.Vitality.note).toContain('90 Strength, 116 Dexterity, 169 Vitality and 0 Energy')
    expect(targets.Energy.target).toBe('Base 15 with 0 points spent.')
    expect(targets.Energy.note).toMatch(/Smite costs only 2 mana/)
    expect(targets.Energy.note).toContain('Spirit at 89-112 mana')
  })

  it('fills player and mercenary gear slots with budget, mid and best options and numeric requirements', () => {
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
        expect(option.item.trim(), context).not.toBe('')
        expect(option.why.trim(), `${context} why`).not.toBe('')
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} tooltip placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned placeholder`).not.toMatch(
          /No single base is pinned/i,
        )
        expect(
          hasNumericOrZeroRequirement(option.requirement),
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

    expect(endgameOption('weapon', 'Black', 'budget')).toMatchObject({
      base: '3-socket Flail',
      sockets: 3,
      requirement: 'Flail: 41 Str / 35 Dex; Black requires level 35',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Crushflange', 'budget')).toMatchObject({
      base: 'Mace',
      requirement: 'Mace: 27 Str; Crushflange requires level 9',
      requiredStrength: 27,
    })
    expect(endgameOption('weapon', "The General's Tan Do Li Ga", 'budget')).toMatchObject({
      base: 'Flail',
      requirement: "Flail: 41 Str / 35 Dex; The General's Tan Do Li Ga requires level 21",
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'The Fetid Sprinkler', 'budget')).toMatchObject({
      base: 'Holy Water Sprinkler',
      requirement: 'Holy Water Sprinkler: 76 Str; The Fetid Sprinkler requires level 38',
      requiredStrength: 76,
    })
    expect(endgameOption('weapon', 'The Gnasher', 'budget')).toMatchObject({
      base: 'Hand Axe',
      requirement: 'Hand Axe: no Str or Dex requirement; The Gnasher requires level 5',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon', 'Strength', 'budget')).toMatchObject({
      base: '2-socket melee weapon',
      runewordId: 'strength',
      sockets: 2,
      requirement:
        '2-socket melee weapon: Mace 27 Str / Flail 41 Str and 35 Dex; Strength requires level 25',
    })
    expect(endgameOption('weapon', "Heaven's Light", 'budget')).toMatchObject({
      base: 'Mighty Scepter',
      requirement: "Mighty Scepter: 125 Str / 65 Dex / level 46; Heaven's Light requires level 61",
      requiredStrength: 125,
      requiredDexterity: 65,
    })
    expect(endgameOption('weapon', 'Grief', 'mid')).toMatchObject({
      base: 'Phase Blade',
      runewordId: 'grief',
      sockets: 5,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Death', 'mid')).toMatchObject({
      base: '5-socket Berserker Axe',
      sockets: 5,
      requirement: 'Berserker Axe: 138 Str / 59 Dex / level 64; Death requires level 55',
      requiredStrength: 138,
      requiredDexterity: 59,
    })
    expect(endgameOption('weapon', 'Kingslayer', 'mid')).toMatchObject({
      base: '4-socket Phase Blade',
      sockets: 4,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Kingslayer requires level 53',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Fleshripper', 'mid')).toMatchObject({
      base: 'Fanged Knife',
      requirement: 'Fanged Knife: 42 Str / 86 Dex / level 62; Fleshripper requires level 68',
      requiredStrength: 42,
      requiredDexterity: 86,
    })
    expect(endgameOption('weapon', 'Wizardspike', 'mid')).toMatchObject({
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'Last Wish', 'best')).toMatchObject({
      base: '6-socket Phase Blade',
      sockets: 6,
      requirement: 'Phase Blade: 25 Str / 136 Dex / level 54; Last Wish requires level 65',
      requiredStrength: 25,
      requiredDexterity: 136,
    })

    expect(endgameOption('offhand', "Ancient's Pledge", 'budget')).toMatchObject({
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancient's Pledge requires level 21",
    })
    expect(endgameOption('offhand', 'Gemmed Paladin shield (Perfect Diamonds)', 'budget')).toMatchObject({
      base: '4-socket Paladin shield',
      sockets: 4,
      requirement:
        '4-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; 4 Perfect Diamonds',
    })
    expect(endgameOption('offhand', 'Rhyme Targe', 'budget')).toMatchObject({
      base: 'Targe',
      runewordId: 'rhyme',
      sockets: 2,
      requirement: 'Targe: 16 Str / level 3; Rhyme requires level 29',
      requiredStrength: 16,
    })
    expect(endgameOption('offhand', 'Spirit', 'mid')).toMatchObject({
      base: '4-socket Paladin shield',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        '4-socket Paladin shield: Sacred Targe 86 / Sacred Rondache 109 / Royal Shield 114 / Zakarum Shield 142 / Vortex Shield 148 Str; Spirit requires level 25',
      requiredStrength: 86,
    })
    expect(endgameOption('offhand', 'Sanctuary Sacred Targe', 'mid')).toMatchObject({
      base: '3-socket Sacred Targe',
      sockets: 3,
      requirement: 'Sacred Targe: 86 Str / level 47; Sanctuary requires level 49',
      requiredStrength: 86,
    })
    expect(endgameOption('offhand', "Moser's Blessed Circle", 'mid')).toMatchObject({
      base: 'Round Shield',
      requirement: "Round Shield: 53 Str / level 25; Moser's Blessed Circle requires level 31",
      requiredStrength: 53,
    })
    expect(endgameOption('offhand', 'Herald of Zakarum', 'mid')).toMatchObject({
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    })
    expect(endgameOption('offhand', 'Exile', 'best')).toMatchObject({
      base: '4-socket ethereal Vortex Shield',
      sockets: 4,
      requirement: 'Vortex Shield: 148 Str / level 66; Exile requires level 57',
      requiredStrength: 148,
    })

    expect(endgameOption('helm', 'Lore', 'budget')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Mask 23 / Crown 55 / Great Helm 63 Str; Lore requires level 27',
    })
    expect(endgameOption('helm', 'Hearth, Ground, Temper or Bulwark', 'budget')).toMatchObject({
      base: '3-socket helm',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; the runes require level 35',
    })
    expect(endgameOption('helm', 'Wisdom', 'budget')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'wisdom',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Wisdom requires level 45',
    })
    expect(endgameOption('helm', "Tal Rasha's Horadric Crest", 'budget')).toMatchObject({
      base: 'Death Mask',
      requirement: "Death Mask: 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
      requiredStrength: 55,
    })
    expect(endgameOption('helm', 'Rockstopper', 'budget')).toMatchObject({
      base: 'Sallet',
      requirement: 'Sallet: 43 Str / level 25; Rockstopper requires level 31',
      requiredStrength: 43,
    })
    expect(endgameOption('helm', "Guillaume's Face", 'mid')).toMatchObject({
      base: 'Winged Helm',
      requirement: "Winged Helm: 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(endgameOption('helm', "Kira's Guardian", 'mid')).toMatchObject({
      base: 'Tiara',
      requirement: "Tiara: no Str or Dex requirement / level 52; Kira's Guardian requires level 77",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('helm', 'Harlequin Crest', 'mid')).toMatchObject({
      base: 'Shako',
      requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Crown of Ages', 'best')).toMatchObject({
      base: 'Corona',
      requirement: 'Corona: 174 Str / level 66; Crown of Ages requires level 82',
      requiredStrength: 174,
    })
    expect(endgameOption('helm', 'Veil of Steel', 'best')).toMatchObject({
      base: 'Spired Helm',
      requirement: 'Spired Helm: 192 Str / level 59; Veil of Steel requires level 73',
      requiredStrength: 192,
    })

    expect(endgameOption('body', 'Stealth', 'budget')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    })
    expect(endgameOption('body', 'Hustle', 'budget')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'hustle',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Hustle requires level 39',
    })
    expect(endgameOption('body', "Duriel's Shell", 'budget')).toMatchObject({
      base: 'Cuirass',
      requirement: "Cuirass: 65 Str; Duriel's Shell requires level 41",
      requiredStrength: 65,
    })
    expect(endgameOption('body', 'Guardian Angel', 'budget')).toMatchObject({
      base: 'Templar Coat',
      requirement: 'Templar Coat: 118 Str; Guardian Angel requires level 45',
      requiredStrength: 118,
    })
    expect(endgameOption('body', 'Rattlecage', 'budget')).toMatchObject({
      base: 'Gothic Plate',
      requirement: 'Gothic Plate: 70 Str; Rattlecage requires level 29',
      requiredStrength: 70,
    })
    expect(endgameOption('body', 'Duress', 'mid')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'duress',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Duress requires level 47',
    })
    expect(endgameOption('body', 'Treachery', 'mid')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Treachery requires level 43',
    })
    expect(endgameOption('body', 'Chains of Honor', 'best')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'chains-of-honor',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Chains of Honor requires level 63',
    })
    expect(endgameOption('body', 'Enigma', 'best')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'enigma',
      sockets: 3,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
    })

    expect(endgameOption('gloves', 'Bloodfist', 'budget')).toMatchObject({
      base: 'Heavy Gloves',
      requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', "Death's Hand", 'budget')).toMatchObject({
      base: 'Leather Gloves',
      requirement: "Leather Gloves: no Str or Dex requirement; Death's Hand requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', "Cleglaw's Pincers", 'budget')).toMatchObject({
      base: 'Chain Gloves',
      requirement: "Chain Gloves: 25 Str; Cleglaw's Pincers requires level 4",
      requiredStrength: 25,
    })
    expect(endgameOption('gloves', 'Laying of Hands', 'budget')).toMatchObject({
      base: 'Bramble Mitts',
      requirement: 'Bramble Mitts: 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', "Dracul's Grasp", 'mid')).toMatchObject({
      base: 'Vampirebone Gloves',
      requirement: "Vampirebone Gloves: 50 Str / level 47; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Blood Crafted Gloves', 'best')).toMatchObject({
      requirement:
        'Crafted Blood gloves: Heavy Gloves 0 / Sharkskin 20 / Vampirebone 50 Str; 5-10% Crushing Blow',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('belt', "Death's Guard", 'budget')).toMatchObject({
      base: 'Sash',
      requirement: "Sash: no Str or Dex requirement; Death's Guard requires level 6",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('belt', 'Nightsmoke', 'budget')).toMatchObject({
      base: 'Belt',
      requirement: 'Belt: 25 Str; Nightsmoke requires level 20',
      requiredStrength: 25,
    })
    expect(endgameOption('belt', 'String of Ears', 'budget')).toMatchObject({
      base: 'Demonhide Sash',
      requirement: 'Demonhide Sash: 20 Str / level 24; String of Ears requires level 29',
      requiredStrength: 20,
    })
    expect(endgameOption('belt', 'Goldwrap', 'budget')).toMatchObject({
      base: 'Heavy Belt',
      requirement: 'Heavy Belt: 45 Str; Goldwrap requires level 27',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', "Nosferatu's Coil", 'budget')).toMatchObject({
      base: 'Vampirefang Belt',
      requirement: "Vampirefang Belt: 50 Str / level 51; Nosferatu's Coil requires level 51",
      requiredStrength: 50,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord", 'mid')).toMatchObject({
      base: 'Mithril Coil',
      requirement: "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    })
    expect(endgameOption('belt', "Trang-Oul's Girth", 'mid')).toMatchObject({
      base: 'Troll Belt',
      requirement:
        "Troll Belt: 151 Str with -40% requirements (~91) / level 62; Trang-Oul's Girth requires level 47",
      requiredStrength: 91,
    })
    expect(endgameOption('belt', "Thundergod's Vigor", 'best')).toMatchObject({
      base: 'War Belt',
      requirement: "War Belt: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })

    expect(endgameOption('boots', "Hsarus' Iron Heel", 'budget')).toMatchObject({
      base: 'Chain Boots',
      requirement: "Chain Boots: 30 Str; Hsarus' Iron Heel requires level 3",
      requiredStrength: 30,
    })
    expect(endgameOption('boots', 'Waterwalk', 'budget')).toMatchObject({
      base: 'Sharkskin Boots',
      requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', "Aldur's Advance", 'budget')).toMatchObject({
      base: 'Battle Boots',
      requirement: "Battle Boots: 95 Str / level 25; Aldur's Advance requires level 45",
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Cow King's Hoofs", 'budget')).toMatchObject({
      base: 'Heavy Boots',
      requirement: "Heavy Boots: 18 Str; Cow King's Hoofs requires level 13",
      requiredStrength: 18,
    })
    expect(endgameOption('boots', 'Goblin Toe', 'mid')).toMatchObject({
      base: 'Light Plated Boots',
      requirement: 'Light Plated Boots: 50 Str; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(endgameOption('boots', 'Sandstorm Trek', 'mid')).toMatchObject({
      base: 'Scarabshell Boots',
      requirement: 'Scarabshell Boots: 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'Gore Rider', 'best')).toMatchObject({
      base: 'War Boots',
      requirement: 'War Boots: 125 Str with -25% requirements (~94); Gore Rider requires level 47',
      requiredStrength: 94,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope", 'mid')).toMatchObject({
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Highlord's Wrath", 'mid')).toMatchObject({
      requirement: "No Str or Dex requirement; Highlord's Wrath requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', "Seraph's Hymn", 'mid')).toMatchObject({
      requirement: "No Str or Dex requirement; Seraph's Hymn requires level 65",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('amulet', 'Metalgrid', 'best')).toMatchObject({
      requirement: 'No Str or Dex requirement; Metalgrid requires level 81',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('ring', 'Dwarf Star', 'budget')).toMatchObject({
      requirement: 'No Str or Dex requirement; Dwarf Star requires level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Raven Frost', 'budget')).toMatchObject({
      requirement: 'No Str or Dex requirement; Raven Frost requires level 45',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Stone of Jordan', 'mid')).toMatchObject({
      requirement: 'No Str or Dex requirement; Stone of Jordan requires level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'Wisp Projector', 'best')).toMatchObject({
      requirement: 'No Str or Dex requirement; Wisp Projector requires level 76',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('charms', 'Annihilus', 'mid')).toMatchObject({
      requirement: 'Charm: no Str or Dex requirement; Annihilus requires level 70',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Hellfire Torch (Paladin)', 'best')).toMatchObject({
      requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })

    expect(endgameOption('weapon-swap', 'Wand with Life Tap charges', 'budget')).toMatchObject({
      requirement:
        'Magic wand: no Str or Dex requirement; Life Tap charges shopped at Akara or Drognan in Nightmare (Act 1 or 2)',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Staff of Teleportation', 'mid')).toMatchObject({
      base: 'Battle Staff',
      requirement: 'Battle Staff: no Str or Dex requirement; Teleport charges require level 24',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Marrowwalk', 'budget')).toMatchObject({
      base: 'Boneweave Boots',
      requirement: 'Boneweave Boots: 118 Str / level 54; Marrowwalk requires level 66',
      requiredStrength: 118,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms with Spirit off-hand', 'best')).toMatchObject({
      base: 'Crystal Sword',
      runewordId: 'call-to-arms',
      sockets: 5,
      requirement: 'Crystal Sword: 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })

    expect(endgameOption('merc-weapon', 'Insight', 'budget')).toMatchObject({
      base: '4-socket polearm',
      runewordId: 'insight',
      sockets: 4,
    })
    expect(endgameOption('merc-weapon', 'Insight', 'budget')?.requirement).toMatch(
      /Colossus Voulge 210/,
    )
    expect(endgameOption('merc-weapon', 'Insight', 'budget')?.requirement).toMatch(
      /Thresher 152 Str and 118 Dex/,
    )
    expect(endgameOption('merc-weapon', 'Insight', 'budget')?.requirement).toMatch(
      /Insight requires level 27/,
    )
    expect(endgameOption('merc-weapon', 'Obedience', 'mid')).toMatchObject({
      base: '5-socket polearm',
      runewordId: 'obedience',
      sockets: 5,
      requirement:
        '5-socket polearm: Colossus Voulge 210 Str and 55 Dex / Thresher 152 Str and 118 Dex / Cryptic Axe 165 Str and 103 Dex; Obedience requires level 41',
    })
    expect(endgameOption('merc-weapon', 'Bonehew', 'mid')).toMatchObject({
      base: 'Ogre Axe',
      requirement: 'Ogre Axe: 195 Str / 75 Dex / level 45; Bonehew requires level 64',
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll", 'best')).toMatchObject({
      base: 'Thresher',
      requirement: "Thresher: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    })
    expect(endgameOption('merc-weapon', 'Tomb Reaver', 'best')).toMatchObject({
      base: 'Cryptic Axe',
      requirement: 'Cryptic Axe: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
    })
    expect(endgameOption('merc-armor', 'Smoke', 'budget')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'smoke',
      sockets: 2,
    })
    expect(endgameOption('merc-armor', 'Shaftstop', 'budget')).toMatchObject({
      base: 'Mesh Armor',
      requirement: 'Mesh Armor: 92 Str / level 25; Shaftstop requires level 38',
    })
    expect(endgameOption('merc-armor', 'Treachery', 'mid')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Fortitude', 'best')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'fortitude',
      sockets: 4,
      requirement:
        '4-socket body armor: Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 / Wire Fleece 111 Str; Fortitude requires level 59',
    })
    expect(endgameOption('merc-armor', 'Chains of Honor', 'best')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'chains-of-honor',
      sockets: 4,
    })
    expect(endgameOption('merc-helm', 'Bulwark', 'budget')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Bulwark requires level 35',
    })
    expect(endgameOption('merc-helm', 'Crown of Thieves', 'budget')).toMatchObject({
      base: 'Grand Crown',
      requirement: 'Grand Crown: 103 Str / level 25; Crown of Thieves requires level 49',
    })
    expect(endgameOption('merc-helm', "Andariel's Visage", 'best')).toMatchObject({
      base: 'Demonhead',
      requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83",
    })
    expect(endgameOption('merc-helm', "Kira's Guardian", 'best')).toMatchObject({
      base: 'Tiara',
      requirement: "Tiara: no Str or Dex requirement / level 52; Kira's Guardian requires level 77",
    })

    expect(endgame.mercenary.choice).toBe(
      'Act 2 Desert Mercenary with Might for offense or Holy Freeze for defense.',
    )
    expect(endgame.mercenary.note).toMatch(/Hire from Greiz in Nightmare/)
    expect(endgame.mercenary.note).toMatch(/leave the mercenary out of Ubers/)
    expect(endgame.mercenary.note).toMatch(/Insight for mana/)
    expect(endgame.mercenary.differenceNote).toMatch(/Maxroll uses a Might mercenary/)
    expect(endgame.mercenary.differenceNote).toMatch(/MrLlamaSC prefers Nightmare mercenaries/)
    expect(endgame.mercenary.differenceNote).toMatch(/not worth keeping alive in Ubers/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of endgame.mercenary.sources) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }
  })

  it('lists sourced breakpoints, farming spots and Ubers notes', () => {
    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Chance to Block',
      'Increased Attack Speed (IAS)',
      'Faster Cast Rate (FCR)',
    ])
    const breakpoints = Object.fromEntries(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpoints['Faster Hit Recovery (FHR)'].target).toBe(
      'At least 48% FHR for 5 frames.',
    )
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toMatch(/Paladin frames are 9 at 0%/)
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toMatch(/5 at 48%/)
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toMatch(
      /Bloodfist, Smoke, Guillaume's Face and Rockstopper/,
    )
    expect(breakpoints['Faster Block Rate (FBR)'].target).toBe(
      'No extra FBR needed with Holy Shield active.',
    )
    expect(breakpoints['Faster Block Rate (FBR)'].note).toMatch(
      /2 frames through a hidden mechanic/,
    )
    expect(breakpoints['Chance to Block'].target).toBe(
      '75% Chance to Block with Holy Shield active and your shield equipped.',
    )
    expect(breakpoints['Chance to Block'].note).toContain(
      '112 Dexterity reaches 75% with Herald of Zakarum',
    )
    expect(breakpoints['Chance to Block'].note).toContain(
      '134 with a Sacred Targe-type shield',
    )
    expect(breakpoints['Chance to Block'].note).toContain('136 with Grief Phase Blade')
    expect(breakpoints['Increased Attack Speed (IAS)'].target).toMatch(
      /As much IAS as your weapon base wants/,
    )
    expect(breakpoints['Increased Attack Speed (IAS)'].note).toMatch(
      /Fanaticism plus Grief, Black, Treachery, Highlord's Wrath or Bloodfist/,
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].target).toBe(
      'Not a Smite stat; only helps Life Tap, the Teleport staff and Enigma.',
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].note).toMatch(/Smite does not use FCR/)
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of breakpoint.sources) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    for (const name of [
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
    ]) {
      expect(
        breakpoints[name].sources.some(
          (ref) => ref.sourceId === 'maxroll-breakpoints-animations',
        ),
        `${name} cites the breakpoints resource`,
      ).toBe(true)
    }
    expect(
      breakpoints['Chance to Block'].sources.some(
        (ref) => ref.sourceId === 'mrllama-blocking-guide',
      ),
    ).toBe(true)
    expect(
      breakpoints['Increased Attack Speed (IAS)'].sources.some(
        (ref) => ref.sourceId === 'maxroll-attack-speed',
      ),
    ).toBe(true)

    expect(endgame.farmingSpots).toHaveLength(17)
    for (const farm of endgame.farmingSpots) {
      expect(farm.fromLevel, `${farm.id} fromLevel`).toBe(75)
      expect(farm.toLevel, `${farm.id} toLevel`).toBe(99)
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of farm.sources) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(endgame.farmingSpots.filter((farm) => farm.starter)).toHaveLength(1)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-eldritch')?.starter).toBe(true)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-ubers')).toMatchObject({
      derived: true,
      act: 5,
      difficulty: 'hell',
    })
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-ubers')?.target).toMatch(
      /Hellfire Torch/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-ubers')?.note).toMatch(
      /Life Tap source/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-ubers')?.note).toMatch(
      /over-stacked lightning resistance for Mephisto/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-travincal')?.why).toMatch(
      /not listed as a Starter spot by Maxroll/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-nihlathak')).toMatchObject({
      derived: true,
      act: 5,
    })
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-nihlathak')?.target).toMatch(
      /Key of Destruction/,
    )

    expect(endgame.notes).toHaveLength(18)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'endgame note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `em-dash in endgame note ${note.title}`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of note.sources) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Skill order conflict',
      'Zeal one point vs maxed',
      'Holy Shield prerequisites',
      'Crushing Blow and the modern budget tier',
      'Block target and Dexterity',
      'Prevent Monster Heal on Ubers',
      'Mercenary in Ubers',
      'Fade from Treachery vs Duress',
      'Block animation and FBR',
      'Last Wish Crushing Blow data',
      'Resist Lightning wording',
      'Ubers preparation',
      'Ubers boss routine',
      'Uber Mephisto',
      'Uber Diablo and Baal',
      'Physical immunes and Bone Break',
      'Softcore vs Hardcore',
      'RotW-era items in older d2r',
    ])
    const notesByTitle = Object.fromEntries(endgame.notes.map((note) => [note.title, note]))
    expect(notesByTitle['Holy Shield prerequisites'].text).toContain(
      'requires Charge and Blessed Hammer',
    )
    expect(notesByTitle['Holy Shield prerequisites'].text).toContain('level 24')
    expect(notesByTitle['Zeal one point vs maxed'].text).toMatch(/skips Zeal while leveling/)
    expect(notesByTitle['Block target and Dexterity'].text).toMatch(/75% block/)
    expect(notesByTitle['Block target and Dexterity'].text).toMatch(/73% block/)
    expect(notesByTitle['Prevent Monster Heal on Ubers'].text).toMatch(/does not work on Uber bosses/)
    expect(notesByTitle['Prevent Monster Heal on Ubers'].text).toMatch(/Open Wounds is the reliable/)
    expect(notesByTitle['Mercenary in Ubers'].text).toMatch(
      /not worth keeping alive in Ubers/,
    )
    expect(notesByTitle['Fade from Treachery vs Duress'].text).toMatch(/River of Flame fire/)
    expect(notesByTitle['Fade from Treachery vs Duress'].text).toMatch(/288 seconds/)
    expect(notesByTitle['Last Wish Crushing Blow data'].text).toMatch(/d2data lists Last Wish Crushing Blow at 40-50%/)
    expect(notesByTitle['Resist Lightning wording'].text).toMatch(/0.5% maximum lightning resistance/)
    expect(notesByTitle['Ubers preparation'].text).toMatch(/Farm the three keys/)
    expect(notesByTitle['Ubers preparation'].text).toMatch(/full rejuvenation potions/)
    expect(notesByTitle['Ubers preparation'].text).toMatch(/Pre-proc Fade from Treachery on the River of Flame fire/)
    expect(notesByTitle['Ubers boss routine'].text).toMatch(/Cast Holy Shield, then cast Life Tap/)
    expect(notesByTitle['Ubers boss routine'].text).toMatch(/Dracul's Grasp, Exile or Last Wish/)
    expect(notesByTitle['Ubers boss routine'].text).toMatch(
      /kill Lilith, Duriel and Izual first, then Mephisto, Diablo and Baal/,
    )
    expect(notesByTitle['Uber Mephisto'].text).toMatch(/about -125% lightning resistance/)
    expect(notesByTitle['Uber Mephisto'].text).toMatch(/300% lightning resistance/)
    expect(notesByTitle['Uber Mephisto'].text).toMatch(/309%/)
    expect(notesByTitle['Uber Mephisto'].text).toMatch(/158 lightning resistance/)
    expect(notesByTitle['Uber Diablo and Baal'].text).toMatch(/General's Tan Do Li Ga/)
    expect(notesByTitle['Uber Diablo and Baal'].text).toMatch(/48% slow/)
    expect(notesByTitle['Physical immunes and Bone Break'].text).toMatch(/use Smite knockback/)
    expect(notesByTitle['Softcore vs Hardcore'].text).toMatch(/75% block/)
    expect(notesByTitle['Softcore vs Hardcore'].text).toMatch(/73% block/)
    expect(notesByTitle['RotW-era items in older d2r'].text).toContain(
      'Hearth, Ground, Temper, Bulwark, Wisdom, Hustle and Veil of Steel',
    )
  })

  it('omits questPointScope and reuses the shared howToUse on the endgame page', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.buildId).toBe('smiter-paladin-sc')
    expect(endgamePage.buildName).toBe('Smiter Paladin')
    expect(endgamePage.classId).toBe('paladin')
    expect(endgamePage.mode).toBe('softcore')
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
    const pageKeys = new Set(endgamePage.sources.map((ref) => ref.sourceId))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(ref.sourceId), `endgame page source ${ref.sourceId}`).toBe(true)
    }
  })

  it('keeps endgame copy free of placeholders and em-dashes', () => {
    const strings = collectStrings(endgamePage)
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `quest log in ${context}`).not.toMatch(/quest log/i)
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(/check the item tooltip/i)
      expect(text, `unpinned placeholder in ${context}`).not.toMatch(/No single base is pinned/i)
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
    }
  })
})
