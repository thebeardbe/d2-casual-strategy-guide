import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import {
  ITEM_REQUIREMENTS,
  baseRequirement,
  formatItemRequirement,
  runewordLevelRequirement,
  runewordRequirement,
} from './itemRequirements'
import { findRunewordById, runewordsForVersion } from '../runes/runewords'
import type { CharacterBuild } from './types'

interface ResolvedRefLike {
  sourceId: string
  label: string
  url: string
  at?: number
}

function requireFrenzy(): CharacterBuild {
  const build = findBuildById('frenzy-barbarian-sc')
  if (!build) throw new Error('Missing frenzy-barbarian-sc build')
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

const build = requireFrenzy()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)

function endgameOption(slotId: string, item: string) {
  const slots = [...endgamePage.endgame.gear, ...endgamePage.endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function milestone(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

function baseNameForConsistencyCheck(base: string | undefined): string | undefined {
  if (!base) return undefined
  const socketed = base.match(/^\d+-socket (.+)$/)
  return socketed ? socketed[1] : base
}

describe('frenzy-barbarian-sc item requirements', () => {
  it('holds the d2data numbers for the weapon, armor and helm bases the plan uses', () => {
    expect(ITEM_REQUIREMENTS.Scepter).toEqual({ reqstr: 25, reqdex: 0, levelreq: 0 })
    expect(ITEM_REQUIREMENTS.Flail).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Berserker Axe']).toEqual({
      reqstr: 138,
      reqdex: 59,
      levelreq: 64,
    })
    expect(ITEM_REQUIREMENTS.Bill).toEqual({ reqstr: 95, reqdex: 0, levelreq: 25 })
    expect(ITEM_REQUIREMENTS.Partizan).toEqual({ reqstr: 113, reqdex: 67, levelreq: 23 })
    expect(ITEM_REQUIREMENTS.Thresher).toEqual({ reqstr: 152, reqdex: 118, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Winged Helm']).toMatchObject({ reqstr: 115, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({ reqstr: 103, levelreq: 63 })
    expect(ITEM_REQUIREMENTS['Wire Fleece']).toMatchObject({ reqstr: 111, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Quilted Armor']).toMatchObject({ reqstr: 12, gemsockets: 2 })

    expect(formatItemRequirement('Phase Blade')).toBe('25 Str / 136 Dex / level 54')
    expect(formatItemRequirement('Flail')).toBe('41 Str / 35 Dex')
    expect(formatItemRequirement('Thresher')).toBe('152 Str / 118 Dex / level 53')
    expect(formatItemRequirement('Bill')).toBe('95 Str / level 25')
    expect(formatItemRequirement('Mage Plate')).toBe('55 Str / level 25')
    expect(baseRequirement('3-socket Flail')).toEqual({
      requirement: '41 Str / 35 Dex',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(baseRequirement('5-socket Phase Blade')).toEqual({
      requirement: '25 Str / 136 Dex / level 54',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(baseRequirement('2-socket Cap')).toMatchObject({
      requirement: 'No Str or Dex requirement',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(runewordRequirement('5-socket Phase Blade', 'grief', 5)).toEqual({
      requirement: '5-socket Phase Blade base: 25 Str / 136 Dex; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(runewordRequirement('4-socket Bill', 'insight', 4)).toMatchObject({
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
    })
  })

  it('uses valid runeword ids in both supported versions with matching level requirements', () => {
    const expectedLevels: Record<string, number> = {
      nadir: 13,
      malice: 15,
      stealth: 17,
      strength: 25,
      lore: 27,
      bulwark: 35,
      smoke: 37,
      'unbending-will': 41,
      treachery: 43,
      duress: 47,
      grief: 59,
      'chains-of-honor': 63,
      enigma: 65,
      'breath-of-the-dying': 69,
    }
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    const ids: string[] = []
    for (const entry of build.milestones.gear) {
      if (entry.runewordId) ids.push(entry.runewordId)
    }
    for (const slot of [...build.endgame.gear, ...build.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push(option.runewordId)
      }
    }
    expect(ids.length).toBeGreaterThanOrEqual(14)
    for (const id of ids) {
      const word = findRunewordById(id)
      expect(word, `runeword ${id} exists`).toBeDefined()
      expect(d2rIds.has(id), `${id} exists in d2r`).toBe(true)
      expect(rotwIds.has(id), `${id} exists in d2r-rotw`).toBe(true)
      expect(runewordLevelRequirement(id), `${id} level requirement`).toBeDefined()
    }
    for (const [id, level] of Object.entries(expectedLevels)) {
      expect(findRunewordById(id), `runeword ${id} exists`).toBeDefined()
      expect(runewordLevelRequirement(id), `${id} level requirement`).toBe(level)
    }
    for (const entry of build.milestones.gear) {
      if (!entry.runewordId) continue
      const word = findRunewordById(entry.runewordId)
      expect(word, `${entry.item} runeword`).toBeDefined()
      if (!word) continue
      if (entry.runes) expect(entry.runes, `${entry.item} runes`).toBe(word.runes.join(' + '))
      if (entry.sockets !== undefined) {
        expect(entry.sockets, `${entry.item} sockets`).toBe(word.sockets)
      }
    }
  })
})

describe('frenzy-barbarian-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text, a stat check and valid sources', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const entry of build.milestones.gear) {
      expect(entry.level, `${entry.item} level range`).toBeGreaterThanOrEqual(1)
      expect(entry.level, `${entry.item} level range`).toBeLessThanOrEqual(build.lastLevel)
      const page = pages[entry.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === entry.item && item.slot === entry.slot,
      )
      expect(resolved, `level ${entry.level} ${entry.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${entry.level} ${entry.item}`
      expect(resolved.requirement.trim(), `${context} requirement`).not.toBe('')
      expect(resolved.requirement, `${context} tooltip placeholder`).not.toMatch(
        /check the item tooltip/i,
      )
      expect(resolved.requirement, `${context} unpinned placeholder`).not.toMatch(
        /No single base is pinned/i,
      )
      if (!/\d/.test(resolved.requirement)) {
        expect(resolved.requirement, `${context} zero requirement wording`).toMatch(
          /No Strength or Dexterity requirement|No Str or Dex requirement/i,
        )
      }
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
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
      if (resolved.runewordId) {
        const level = runewordLevelRequirement(resolved.runewordId)
        expect(resolved.requirement, `${context} runeword level`).toContain(
          `requires level ${level}`,
        )
      }

      const baseName = baseNameForConsistencyCheck(resolved.base)
      const baseItem = baseName ? ITEM_REQUIREMENTS[baseName] : undefined
      if (baseItem) {
        if (baseItem.reqstr > 0) {
          expect(resolved.requiredStrength, `${context} d2data Strength`).toBe(baseItem.reqstr)
          expect(resolved.requirement, `${context} Strength text`).toContain(
            `${baseItem.reqstr} Str`,
          )
        } else if (resolved.requiredStrength !== undefined) {
          expect(resolved.requiredStrength, `${context} zero Strength`).toBe(0)
        }
        if (baseItem.reqdex > 0) {
          expect(resolved.requiredDexterity, `${context} d2data Dexterity`).toBe(baseItem.reqdex)
          expect(resolved.requirement, `${context} Dexterity text`).toContain(
            `${baseItem.reqdex} Dex`,
          )
        } else if (resolved.requiredDexterity !== undefined) {
          expect(resolved.requiredDexterity, `${context} zero Dexterity`).toBe(0)
        }
      }
    }
  })

  it('resolves the key leveling milestones and Honour/Grief bases with their requirements', () => {
    const scepter = milestone(2, 'Scepter')
    expect(scepter?.requirement).toBe('Scepter 25 Str')
    expect(scepter?.requiredStrength).toBe(25)
    expect(scepter?.statCheck).toContain('meets 25 Strength')

    const morningStar = milestone(9, 'Morning Star')
    expect(morningStar?.requirement).toBe('Morning Star 36 Str')
    expect(morningStar?.requiredStrength).toBe(36)

    const nadir = milestone(13, 'Nadir')
    expect(nadir?.requirement).toBe('Cap 0 Str; Nadir requires level 13')
    expect(nadir?.runewordId).toBe('nadir')
    expect(nadir?.requiredStrength).toBe(0)
    expect(nadir?.statCheck).toContain('no Strength or Dexterity requirement')

    const malice = milestone(15, 'Malice')
    expect(malice?.requirement).toBe('Flail 41 Str / 35 Dex; Malice requires level 15')
    expect(malice?.requiredStrength).toBe(41)
    expect(malice?.requiredDexterity).toBe(35)
    expect(malice?.runewordId).toBe('malice')

    const stealth = milestone(17, 'Stealth')
    expect(stealth?.requirement).toBe('Quilted Armor 12 Str; Stealth requires level 17')
    expect(stealth?.requiredStrength).toBe(12)

    const teleport = milestone(24, 'Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'Battle Staff 0 Str / no Dex; Teleport charges require level 24',
    )
    expect(teleport?.statCheck).toContain('character level 24')

    const lore = milestone(27, 'Lore')
    expect(lore?.requirement).toBe('Cap 0 Str; Lore requires level 27')
    expect(lore?.requiredStrength).toBe(0)

    const honour = milestone(27, 'Honour')
    expect(honour?.requirement).toBe('War Scepter 55 Str; Honour requires level 27')
    expect(honour?.requiredStrength).toBe(55)

    const secondHonour = milestone(27, 'Honour (second)')
    expect(secondHonour?.requirement).toBe(
      'Knout 82 Str / 73 Dex / level 25; Divine Scepter 103 Str / level 25; Honour requires level 27',
    )
    expect(secondHonour?.requiredStrength).toBe(82)
    expect(secondHonour?.requiredDexterity).toBe(73)

    const rockstopper = milestone(31, 'Rockstopper')
    expect(rockstopper?.requirement).toBe('Sallet 43 Str / level 25; Rockstopper requires level 31')
    expect(rockstopper?.requiredStrength).toBe(43)

    const lawbringer = milestone(43, 'Lawbringer')
    expect(lawbringer?.requirement).toBe(
      'Phase Blade 25 Str / 136 Dex / level 54; Lawbringer requires level 43',
    )
    expect(lawbringer?.statCheck).toContain('Mercenary item')

    const goreRider = milestone(47, 'Gore Rider')
    expect(goreRider?.requirement).toBe(
      'War Boots 125 Str / level 25; Gore Rider requires level 47',
    )
    expect(goreRider?.requiredStrength).toBe(125)

    const oath = milestone(49, 'Oath')
    expect(oath?.requirement).toBe(
      'Balrog Blade 185 Str / 87 Dex / level 53; Oath requires level 49',
    )
    expect(oath?.requiredStrength).toBe(185)
    expect(oath?.requiredDexterity).toBe(87)

    const phaseBlade = milestone(54, 'Phase Blade base')
    expect(phaseBlade?.requirement).toBe('Phase Blade 25 Str / 136 Dex / level 54')
    expect(phaseBlade?.requiredStrength).toBe(25)
    expect(phaseBlade?.requiredDexterity).toBe(136)

    const grief = milestone(59, 'Grief')
    expect(grief?.requirement).toBe(
      'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59',
    )
    expect(grief?.requiredStrength).toBe(25)
    expect(grief?.requiredDexterity).toBe(136)
    expect(grief?.runewordId).toBe('grief')
    expect(grief?.statCheck).toContain('136 Dexterity')

    const highlords = milestone(65, "Highlord's Wrath")
    expect(highlords?.requirement).toBe(
      "Amulets have no Strength or Dexterity requirement; Highlord's Wrath requires level 65",
    )
    expect(highlords?.requiredStrength).toBeUndefined()

    const torch = milestone(75, 'Hellfire Torch')
    expect(torch?.requirement).toBe(
      'Charms have no Strength or Dexterity requirement; Hellfire Torch requires level 75',
    )
    const boneBreak = milestone(75, 'Bone Break')
    expect(boneBreak?.requirement).toBe(
      'Charms have no Strength or Dexterity requirement; Bone Break requires level 75',
    )
  })
})

describe('frenzy-barbarian-sc endgame gear options', () => {
  const expectedPlayerSlots = [
    'weapon',
    'offhand',
    'weapon-swap',
    'helm',
    'body',
    'gloves',
    'belt',
    'boots',
    'amulet',
    'ring',
    'charms',
  ]
  const expectedMercSlots = ['merc-weapon', 'merc-armor', 'merc-helm']

  it('fills every player and mercenary slot with budget, mid and best options and numeric requirements', () => {
    const endgame = endgamePage.endgame
    expect(endgame.gear.map((slot) => slot.slot)).toEqual(expectedPlayerSlots)
    expect(endgame.mercenary.gear.map((slot) => slot.slot)).toEqual(expectedMercSlots)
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
        expect(option.why, `${context} em-dash`).not.toContain('\u2014')
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip|No single base is pinned/i,
        )
        expect(option.requirement, `${context} numeric or zero requirement`).toMatch(
          /\d|No Strength or Dexterity requirement/i,
        )
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
        for (const ref of option.sources) {
          expect(sourceById.has(ref.sourceId), `${context} source ${ref.sourceId}`).toBe(true)
        }
        if (option.runewordId) {
          expect(findRunewordById(option.runewordId), `${context} runeword`).toBeDefined()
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

        const baseName = baseNameForConsistencyCheck(option.base)
        const baseItem = baseName ? ITEM_REQUIREMENTS[baseName] : undefined
        if (baseItem) {
          if (baseItem.reqstr > 0) {
            expect(option.requiredStrength, `${context} d2data Strength`).toBe(baseItem.reqstr)
            expect(option.requirement, `${context} Strength text`).toContain(
              `${baseItem.reqstr} Str`,
            )
          } else if (option.requiredStrength !== undefined) {
            expect(option.requiredStrength, `${context} zero Strength`).toBe(0)
          }
          if (baseItem.reqdex > 0) {
            expect(option.requiredDexterity, `${context} d2data Dexterity`).toBe(baseItem.reqdex)
            expect(option.requirement, `${context} Dexterity text`).toContain(
              `${baseItem.reqdex} Dex`,
            )
          } else if (option.requiredDexterity !== undefined) {
            expect(option.requiredDexterity, `${context} zero Dexterity`).toBe(0)
          }
        }
      }
    }
  })

  it('pins the key player weapon, armor, jewellery and swap options', () => {
    expect(endgameOption('weapon', 'Honour War Scepter')).toMatchObject({
      base: '5-socket War Scepter',
      requirement: 'War Scepter 55 Str; Honour requires level 27',
      requiredStrength: 55,
    })
    expect(endgameOption('weapon', 'Honour Divine Scepter')).toMatchObject({
      requirement: 'Divine Scepter 103 Str / level 25; Honour requires level 27',
      requiredStrength: 103,
    })
    expect(endgameOption('weapon', 'Grief Phase Blade')).toMatchObject({
      base: '5-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Grief Berserker Axe')).toMatchObject({
      base: '5-socket Berserker Axe',
      requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Grief requires level 59',
      requiredStrength: 138,
      requiredDexterity: 59,
    })
    expect(endgameOption('weapon', 'Oath Balrog Blade')).toMatchObject({
      base: '4-socket Balrog Blade',
      requirement: 'Balrog Blade 185 Str / 87 Dex / level 53; Oath requires level 49',
      requiredStrength: 185,
      requiredDexterity: 87,
    })
    expect(endgameOption('offhand', 'Honour Knout')).toMatchObject({
      base: '5-socket Knout',
      requirement: 'Knout 82 Str / 73 Dex / level 25; Honour requires level 27',
      requiredStrength: 82,
      requiredDexterity: 73,
    })
    expect(endgameOption('offhand', 'Grief Phase Blade (second)')).toMatchObject({
      base: '5-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('offhand', 'Last Wish Phase Blade')).toMatchObject({
      base: '6-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Last Wish requires level 65',
      requiredStrength: 25,
      requiredDexterity: 136,
    })

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toBe(
      'Battle Staff 0 Str / no Dex; Teleport charges require level 24',
    )
    expect(endgameOption('weapon-swap', 'Heart of the Oak')).toMatchObject({
      base: '4-socket Flail',
      requirement: 'Flail 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      base: '5-socket Crystal Sword',
      requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })

    expect(endgameOption('helm', 'Lore')).toMatchObject({
      base: '2-socket Cap',
      requirement: 'Cap 0 Str; Lore requires level 27',
      requiredStrength: 0,
    })
    expect(endgameOption('helm', "Arreat's Face")).toMatchObject({
      base: 'Slayer Guard',
      requirement: "Slayer Guard 118 Str / level 40; Arreat's Face requires level 42",
      requiredStrength: 118,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: 'Corona 174 Str / level 66; Crown of Ages requires level 82',
      requiredStrength: 174,
    })
    expect(endgameOption('helm', 'Veil of Steel')).toMatchObject({
      requirement: 'Spired Helm 192 Str / level 59; Veil of Steel requires level 73',
      requiredStrength: 192,
    })

    expect(endgameOption('body', 'Fortitude')).toMatchObject({
      base: '4-socket Archon Plate',
      requirement: 'Archon Plate 103 Str / level 63; Fortitude requires level 59',
      requiredStrength: 103,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      base: '3-socket Mage Plate',
      requirement: 'Mage Plate 55 Str / level 25; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      base: '4-socket Archon Plate',
      requirement: 'Archon Plate 103 Str / level 63; Chains of Honor requires level 63',
      requiredStrength: 103,
    })
    expect(endgameOption('body', 'Treachery')).toMatchObject({
      base: '3-socket Mage Plate',
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Smoke')?.requirement).toMatch(/; Smoke requires level 37$/)

    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Blood-crafted gloves')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    })
    expect(endgameOption('boots', 'Gore Rider')).toMatchObject({
      requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47',
      requiredStrength: 125,
    })
    expect(endgameOption('boots', 'Goblin Toe')).toMatchObject({
      requirement: 'Light Plated Boots 50 Str; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(endgameOption('amulet', "Highlord's Wrath")?.requirement).toBe(
      "Amulets have no Strength or Dexterity requirement. Highlord's Wrath requires level 65",
    )
    expect(endgameOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Amulets have no Strength or Dexterity requirement. Mara's Kaleidoscope requires level 67",
    )
    expect(endgameOption('ring', 'Raven Frost')?.requirement).toBe(
      'Rings have no Strength or Dexterity requirement. Raven Frost requires level 45',
    )
    expect(endgameOption('charms', 'Hellfire Torch')?.requirement).toBe(
      "Charms have no Strength or Dexterity requirement. Hellfire Torch requires level 75",
    )
    expect(endgameOption('charms', 'Bone Break')?.requirement).toBe(
      "Charms have no Strength or Dexterity requirement. Bone Break requires level 75",
    )
  })

  it('pins the mercenary weapon, armor and helmet requirements', () => {
    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      base: '4-socket Bill',
      requirement: 'Bill 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Insight Partizan')).toMatchObject({
      base: '4-socket Partizan',
      requirement: 'Partizan 113 Str / 67 Dex / level 23; Insight requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      base: '5-socket Thresher',
      requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      base: 'Thresher',
      requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Lawbringer Phase Blade')).toMatchObject({
      base: '3-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Lawbringer requires level 43',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('merc-armor', 'Smoke')?.requirement).toMatch(/; Smoke requires level 37$/)
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      base: '4-socket Sacred Armor',
      requirement: 'Sacred Armor 232 Str / level 66; Fortitude requires level 59',
      requiredStrength: 232,
    })
    expect(endgameOption('merc-armor', "The Gladiator's Bane")).toMatchObject({
      base: 'Wire Fleece',
      requirement: "Wire Fleece 111 Str / level 53; The Gladiator's Bane requires level 85",
      requiredStrength: 111,
    })
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      base: '3-socket Winged Helm',
      requirement: 'Winged Helm 115 Str / level 25; Bulwark requires level 35',
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
  })
})

describe('frenzy-barbarian-sc gear guide config', () => {
  it('uses the mace, sword and axe keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which maces, swords, axes and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBe(13)
    expect(guide.keep.length).toBeGreaterThan(10)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      'Enough Strength and Dexterity for gear, rest Vitality',
      'Weapon damage on the actual base',
      'Attack Rating and character level',
      'Increased Attack Speed and weapon speed',
      'Crushing Blow and Deadly Strike',
      'Double Swing and Taunt levels scale Frenzy',
      'Resistances and Cannot Be Frozen',
      'Life steal, mana per kill and Insight',
      'Huge life and Battle Orders',
      '+Skills and FCR on weapon swap',
      'Physical immunity answers',
      'Faster Hit Recovery to 27%',
      'One weapon mastery family',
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
    const byName = (name: string) => guide.priorities.find((priority) => priority.name === name)
    expect(byName('Weapon damage on the actual base')?.why).toMatch(/Grief adds 340 to 400/)
    expect(byName('Double Swing and Taunt levels scale Frenzy')?.why).toMatch(
      /8% per Double Swing level and 8% per Taunt level/,
    )
    expect(byName('Physical immunity answers')?.why).toMatch(
      /Bone Break leaves them at 95% resistance/,
    )
    expect(byName('Faster Hit Recovery to 27%')?.why).toMatch(/27% FHR/)
    expect(byName('One weapon mastery family')?.why).toMatch(/Mace Mastery for Flails and scepters/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Phase Blade: 25 Str \/ 136 Dex \/ level 54/)
    expect(keepText).toMatch(/Berserker Axe: 138 Str \/ 59 Dex \/ level 64/)
    expect(keepText).toMatch(/Balrog Blade: 185 Str \/ 87 Dex \/ level 53/)
    expect(keepText).toMatch(/War Scepter 55 Str/)
    expect(keepText).toMatch(/Knout 82 Str \/ 73 Dex level 25/)
    expect(keepText).toMatch(/Divine Scepter 103 Str level 25/)
    expect(keepText).toMatch(/Flail 41 Str \/ 35 Dex/)
    expect(keepText).toMatch(/Mage Plate 55 Str level 25/)
    expect(keepText).toMatch(/Archon Plate 103 Str level 63/)
    expect(keepText).toMatch(/Sacred Armor 232 Str level 66/)
    expect(keepText).toMatch(/Bill 95 Str level 25/)
    expect(keepText).toMatch(/Thresher 152 Str \/ 118 Dex level 53/)
    expect(keepText).toMatch(/Death's Hand and Death's Guard \(level 6\)/)
    expect(keepText).toMatch(/Gore Rider \(level 47\)/)
    expect(keepText).toMatch(/Hellfire Torch \(level 75\)/)
    expect(keepText).toMatch(/Annihilus \(level 70\)/)
    expect(keepText).toMatch(/Bone Break \(level 75\)/)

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
    expect(resolved.scepters).toEqual(guide.keep)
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
      expect(page.scepters).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('frenzy-barbarian-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary and sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgame.summarySources)) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '19 Frenzy',
      '19 Mace Mastery',
      '14 Battle Orders',
      '15 Double Swing',
      '11 one-pointers',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Max Frenzy, Double Swing, Mace Mastery and Battle Orders at 20 each/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /put the remaining points into Berserk to reach 17 at level 99/,
    )
    expect(endgame.skillPlan.remaining).toContain(
      'The 8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual) finish Frenzy 19 to 20 (+1), Mace Mastery 19 to 20 (+1) and Battle Orders 14 to 20 (+6).',
    )
    expect(endgame.skillPlan.remaining).toContain('24 level-up points from 76 to 99')
    expect(endgame.skillPlan.remaining).toMatch(
      /finish Double Swing 15 to 20 \(\+5\), then take Stun 1, Concentrate 1 and Berserk to 17 \(\+19: 1 \+ 1 \+ 17\)/,
    )
    expect(endgame.skillPlan.remaining).toContain('for 110 total points at level 99')
    expect(endgame.skillPlan.remaining).toContain(
      'The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality.',
    )
    expect(endgame.skillPlan.differenceNote).toContain(
      'The level pages stop at 78 points: 74 level-up points plus the 4 Normal quest points.',
    )
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgame.skillPlan.sources)) {
      expect(sourceById.has(ref.sourceId), `skillPlan source ${ref.sourceId}`).toBe(true)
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
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(target.sources)) {
        expect(sourceById.has(ref.sourceId), `${target.stat} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byStat = new Map(endgame.statTargets.map((target) => [target.stat, target]))
    expect(byStat.get('Strength')?.target).toContain('90 base at 75')
    expect(byStat.get('Strength')?.target).toContain('103 with 13 from gear for a Divine Scepter')
    expect(byStat.get('Strength')?.target).toContain('125 for Arreat\'s Face at 118 and Gore Rider at 125')
    expect(byStat.get('Dexterity')?.target).toContain('73 at 75 for a Knout')
    expect(byStat.get('Dexterity')?.target).toContain('136 for a Phase Blade or Unbending Will')
    expect(byStat.get('Dexterity')?.note).toMatch(/no shield and has no block target/i)
    expect(byStat.get('Vitality')?.target).toBe(
      '287 at 75 with 375 allocated points; every spare point plus the 10 Nightmare and Hell Lam Esen points go here.',
    )
    expect(byStat.get('Vitality')?.note).toMatch(/4 life per point/)
    expect(byStat.get('Vitality')?.note).toMatch(/Battle Orders multiplies that pool/)
    expect(byStat.get('Energy')?.target).toBe('Base 10; no points.')
    expect(byStat.get('Energy')?.note).toMatch(/Insight Meditation/)

    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary from Greiz with Might aura.')
    expect(endgame.mercenary.note).toMatch(/Might adds physical damage/)
    expect(endgame.mercenary.note).toMatch(/the Reaper's Toll Decrepify/)
    expect(endgame.mercenary.differenceNote).toMatch(/Act 5 mercenary with Lawbringer/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgame.mercenary.sources)) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }
  })

  it('covers breakpoints, farming spots and notes with sources', () => {
    const endgame = endgamePage.endgame
    const breakpoints = endgame.breakpoints
    expect(breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Hit Recovery',
      'Faster Cast Rate on swap',
      'Frenzy and Double Swing attack speed',
      'Weapon speed modifiers',
      'Attack Rating and character level',
    ])
    for (const breakpoint of breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(breakpoint.sources)) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(true)
      }
    }
    const byBreakpoint = new Map(breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]))
    expect(byBreakpoint.get('Faster Hit Recovery')?.target).toContain(
      'Aim for at least 27% FHR. Barbarian FHR is 0% 9 frames, 7% 8, 15% 7, 27% 6, 48% 5, 86% 4 and 200% 3.',
    )
    expect(byBreakpoint.get('Faster Cast Rate on swap')?.target).toContain(
      'Aim for at least 63% FCR on weapon swap.',
    )
    expect(byBreakpoint.get('Frenzy and Double Swing attack speed')?.target).toContain(
      'Frenzy V inc = 70 + SIAS + EIAS - WSM per weapon',
    )
    expect(byBreakpoint.get('Weapon speed modifiers')?.target).toContain('Phase Blade -30')
    expect(byBreakpoint.get('Attack Rating and character level')?.note).toMatch(
      /first Frenzy swing misses/,
    )

    const farms = endgame.farmingSpots
    expect(farms.map((farm) => farm.name)).toEqual([
      'The Countess',
      'The Pit',
      'Andariel',
      'Stony Tombs',
      'The Summoner',
      'Travincal',
      'Mephisto',
      'City of the Damned and River of Flame',
      'Chaos Sanctuary and Diablo',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
      'Nihlathak',
      'Worldstone Keep, Throne of Destruction and Baal',
    ])
    for (const farm of farms) {
      expect(farm.id.trim(), 'farm id').not.toBe('')
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBe(99)
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.act, `${farm.id} act`).toBeGreaterThanOrEqual(1)
      expect(farm.act, `${farm.id} act`).toBeLessThanOrEqual(5)
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(farm.sources)) {
        expect(sourceById.has(ref.sourceId), `farm ${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    expect(farms.filter((farm) => farm.starter).map((farm) => farm.name)).toEqual([
      'The Countess',
      'The Pit',
      'Stony Tombs',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
    ])
    expect(farms.some((farm) => farm.starter !== true)).toBe(true)

    const notes = endgame.notes
    expect(notes.map((note) => note.title)).toEqual([
      'Respec count and timing',
      'Fifth maxed skill: Berserk or Taunt',
      'Battle Orders level correction',
      'Weapon mastery family',
      'Dual Grief versus dual Honour',
      'Mercenary choice and auras',
      'Physical immunity answers',
      'Attack speed rules and Frenzy bug',
      'No printed life or attack rating targets',
      'Softcore versus Hardcore',
      'Levels 71 to 75 come from farming',
      'Patch 2.4 skill changes',
    ])
    for (const note of notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.text, `${note.title} em-dash`).not.toContain('\u2014')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(note.sources)) {
        expect(sourceById.has(ref.sourceId), `note ${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteText = new Map(notes.map((note) => [note.title, note.text]))
    expect(noteText.get('Respec count and timing')).toMatch(
      /one Akara respec at 24 for 27 skill points and 115 stat points/,
    )
    expect(noteText.get('Fifth maxed skill: Berserk or Taunt')).toMatch(
      /Taunt to 20 is a valid single-target alternative/,
    )
    expect(noteText.get('Battle Orders level correction')).toMatch(
      /requires level 24 and Shout first/,
    )
    expect(noteText.get('Dual Grief versus dual Honour')).toMatch(
      /dual Honour in a Knout and Divine Scepter/,
    )
    expect(noteText.get('Physical immunity answers')).toMatch(
      /Bone Break brings physical immunes to 95% resistance/,
    )
    expect(noteText.get('Attack speed rules and Frenzy bug')).toMatch(
      /Double Swing only counts IAS on the primary weapon/,
    )
    expect(noteText.get('No printed life or attack rating targets')).toMatch(
      /27% FHR, 63% FCR/,
    )
    expect(noteText.get('Softcore versus Hardcore')).toMatch(
      /10 Nightmare and Hell Lam Esen points for Vitality/,
    )
    expect(noteText.get('Levels 71 to 75 come from farming')).toMatch(
      /playthrough stops around level 70 in Act 5 Hell/,
    )
    expect(noteText.get('Patch 2.4 skill changes')).toMatch(/Grim Ward/)
  })

  it('keeps endgame and level copy free of em-dashes and placeholder wording', () => {
    const strings: string[] = []
    const collectStrings = (value: unknown) => {
      if (typeof value === 'string') strings.push(value)
      else if (Array.isArray(value)) value.forEach(collectStrings)
      else if (value && typeof value === 'object') {
        Object.values(value as Record<string, unknown>).forEach(collectStrings)
      }
    }
    collectStrings({ pages, endgame: endgamePage })
    for (const text of new Set(strings)) {
      expect(text, `em-dash in ${JSON.stringify(text)}`).not.toContain('\u2014')
      expect(text, `placeholder in ${JSON.stringify(text)}`).not.toMatch(
        /check the item tooltip|quest log|\bplaceholder\b|\bTODO\b/i,
      )
    }
  })
})
