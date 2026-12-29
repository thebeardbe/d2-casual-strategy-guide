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

function requireWhirlwind(): CharacterBuild {
  const build = findBuildById('whirlwind-barbarian-sc')
  if (!build) throw new Error('Missing whirlwind-barbarian-sc build')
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

const build = requireWhirlwind()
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

describe('whirlwind-barbarian-sc item requirements', () => {
  it('holds the d2data numbers for polearms, swords, axes, armor and shields', () => {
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
    expect(ITEM_REQUIREMENTS['Cryptic Axe']).toEqual({ reqstr: 165, reqdex: 103, levelreq: 59 })
    expect(ITEM_REQUIREMENTS['Giant Thresher']).toEqual({
      reqstr: 188,
      reqdex: 140,
      levelreq: 66,
    })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Archon Plate']).toMatchObject({ reqstr: 103, levelreq: 63 })
    expect(ITEM_REQUIREMENTS['Wire Fleece']).toMatchObject({ reqstr: 111, levelreq: 53 })
    expect(ITEM_REQUIREMENTS['Quilted Armor']).toMatchObject({ reqstr: 12, gemsockets: 2 })
    expect(ITEM_REQUIREMENTS['Studded Leather']).toMatchObject({ reqstr: 27, gemsockets: 2 })
    expect(ITEM_REQUIREMENTS['Bone Shield']).toMatchObject({ reqstr: 25, gemsockets: 2 })
    expect(ITEM_REQUIREMENTS['Kite Shield']).toMatchObject({ reqstr: 47, gemsockets: 3 })
    expect(ITEM_REQUIREMENTS.Monarch).toMatchObject({ reqstr: 156, levelreq: 54, gemsockets: 4 })
    expect(ITEM_REQUIREMENTS['Winged Helm']).toMatchObject({ reqstr: 115, levelreq: 25 })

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
    expect(baseRequirement('4-socket Dusk Shroud')).toEqual({
      requirement: '77 Str / level 49',
      requiredStrength: 77,
      requiredDexterity: 0,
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
    expect(runewordRequirement('5-socket Thresher', 'obedience', 5)).toEqual({
      requirement: '5-socket Thresher base: 152 Str / 118 Dex; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(runewordRequirement('4-socket Bill', 'insight', 4)).toMatchObject({
      requirement: '4-socket Bill base: 95 Str; Insight requires level 27',
      requiredStrength: 95,
    })
  })

  it('uses valid runeword ids in both supported versions and matching level requirements', () => {
    const expectedLevels: Record<string, number> = {
      nadir: 13,
      malice: 15,
      stealth: 17,
      strength: 25,
      insight: 27,
      bulwark: 35,
      smoke: 37,
      hustle: 39,
      obedience: 41,
      'unbending-will': 41,
      treachery: 43,
      wisdom: 45,
      grief: 59,
      fortitude: 59,
      enigma: 65,
    }
    const d2rIds = new Set(runewordsForVersion('d2r').map((word) => word.id))
    const rotwIds = new Set(runewordsForVersion('d2r-rotw').map((word) => word.id))
    const ids: string[] = []
    for (const milestoneEntry of build.milestones.gear) {
      if (milestoneEntry.runewordId) ids.push(milestoneEntry.runewordId)
    }
    for (const slot of [...build.endgame.gear, ...build.endgame.mercenary.gear]) {
      for (const option of slot.options) {
        if (option.runewordId) ids.push(option.runewordId)
      }
    }
    expect(ids.length).toBeGreaterThan(10)
    for (const id of ids) {
      expect(findRunewordById(id), `runeword ${id} exists`).toBeDefined()
      expect(d2rIds.has(id), `${id} exists in d2r`).toBe(true)
      expect(rotwIds.has(id), `${id} exists in d2r-rotw`).toBe(true)
    }
    for (const [id, level] of Object.entries(expectedLevels)) {
      expect(findRunewordById(id), `runeword ${id} exists`).toBeDefined()
      expect(runewordLevelRequirement(id), `${id} level requirement`).toBe(level)
    }
  })
})

describe('whirlwind-barbarian-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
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
    }
  })

  it('resolves key milestones from the d2data base and unique values', () => {
    const scepter = milestone(2, 'Scepter')
    expect(scepter?.requirement).toBe('Scepter 25 Str')
    expect(scepter?.requiredStrength).toBe(25)
    expect(scepter?.statCheck).toContain('meets 25 Strength')

    const bloodfist = milestone(9, 'Bloodfist')
    expect(bloodfist?.requirement).toBe('Heavy Gloves 0 Str; Bloodfist requires level 9')
    expect(bloodfist?.requiredStrength).toBe(0)
    expect(bloodfist?.statCheck).toContain('no Strength or Dexterity requirement')

    const nadir = milestone(13, 'Nadir')
    expect(nadir?.requirement).toBe('Cap 0 Str; Nadir requires level 13')
    expect(nadir?.runewordId).toBe('nadir')
    expect(nadir?.requiredStrength).toBe(0)

    const malice = milestone(15, 'Malice')
    expect(malice?.requirement).toBe('Flail 41 Str / 35 Dex; Malice requires level 15')
    expect(malice?.requiredStrength).toBe(41)
    expect(malice?.requiredDexterity).toBe(35)
    expect(malice?.runewordId).toBe('malice')
    expect(malice?.statCheck).toContain('meets 41 Strength and 35 Dexterity')

    const stealth = milestone(17, 'Stealth')
    expect(stealth?.requirement).toBe('Quilted Armor 12 Str; Stealth requires level 17')
    expect(stealth?.requiredStrength).toBe(12)
    expect(stealth?.statCheck).toContain('meets 12 Strength')

    const teleport = milestone(24, 'Staff of Teleportation')
    expect(teleport?.requirement).toBe(
      'Battle Staff 0 Str / no Dex; Teleport charges require level 24',
    )
    expect(teleport?.statCheck).toContain('character level 24')

    const insight = milestone(27, 'Insight')
    expect(insight?.requirement).toBe('Bill 95 Str / level 25; Insight requires level 27')
    expect(insight?.requiredStrength).toBe(95)
    expect(insight?.statCheck).toContain('short of 95 Strength')

    const obedience = milestone(41, 'Obedience')
    expect(obedience?.requirement).toBe(
      'Partizan 113 Str / 67 Dex / level 23; Obedience requires level 41',
    )
    expect(obedience?.requiredStrength).toBe(113)
    expect(obedience?.requiredDexterity).toBe(67)
    expect(obedience?.statCheck).toContain('short of 113 Strength and 67 Dexterity')

    const unbending = milestone(41, 'Unbending Will')
    expect(unbending?.requirement).toBe(
      'Phase Blade 25 Str / 136 Dex / level 54; Unbending Will requires level 41',
    )
    expect(unbending?.requiredStrength).toBe(25)
    expect(unbending?.requiredDexterity).toBe(136)

    const arreats = milestone(42, "Arreat's Face")
    expect(arreats?.requirement).toBe("Slayer Guard 118 Str; Arreat's Face requires level 42")
    expect(arreats?.requiredStrength).toBe(118)
    expect(arreats?.statCheck).toContain('short of 118 Strength')

    const ravenFrost = milestone(45, 'Raven Frost')
    expect(ravenFrost?.requirement).toBe(
      'Rings have no Strength or Dexterity requirement; Raven Frost requires level 45',
    )
    expect(ravenFrost?.requiredStrength).toBeUndefined()

    const goreRider = milestone(47, 'Gore Rider')
    expect(goreRider?.requirement).toBe(
      'War Boots 125 Str / level 25; Gore Rider requires level 47',
    )
    expect(goreRider?.requiredStrength).toBe(125)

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

    const reapers = milestone(75, "The Reaper's Toll")
    expect(reapers?.requirement).toBe(
      "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    )
    expect(reapers?.requiredStrength).toBe(152)
    expect(reapers?.requiredDexterity).toBe(118)
    expect(reapers?.statCheck).toContain('Mercenary item')

    const boneBreak = milestone(75, 'Bone Break')
    expect(boneBreak?.requirement).toBe(
      'Charms have no Strength or Dexterity requirement; Bone Break requires level 75',
    )
    expect(boneBreak?.requiredStrength).toBeUndefined()

    const torch = milestone(75, 'Hellfire Torch')
    expect(torch?.requirement).toBe(
      'Charms have no Strength or Dexterity requirement; Hellfire Torch requires level 75',
    )
  })
})

describe('whirlwind-barbarian-sc endgame gear options', () => {
  const expectedPlayerSlots = [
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
  ]
  const expectedMercSlots = ['merc-weapon', 'merc-armor', 'merc-helm']

  it('fills every player and mercenary slot with budget, mid and best options', () => {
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
        expect(option.requirement.trim(), `${context} requirement`).not.toBe('')
        expect(option.requirement, `${context} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(option.requirement, `${context} unpinned`).not.toMatch(
          /No single base is pinned/i,
        )
        if (!/\d/.test(option.requirement)) {
          expect(option.requirement, `${context} zero requirement wording`).toMatch(
            /no Strength or Dexterity requirement/i,
          )
        }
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

  it('pins the key endgame weapons, armor, jewellery and mercenary options', () => {
    expect(endgameOption('weapon', 'Insight')).toMatchObject({
      base: '4-socket Bill',
      requirement: 'Bill 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('weapon', 'Honour')).toMatchObject({
      requirement: 'Partizan 113 Str / 67 Dex / level 23; Honour requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
    })
    expect(endgameOption('weapon', 'Oath')).toMatchObject({
      requirement: 'Legend Sword 175 Str / 100 Dex / level 44; Oath requires level 49',
      requiredStrength: 175,
      requiredDexterity: 100,
    })
    expect(endgameOption('weapon', 'Obedience')).toMatchObject({
      base: '5-socket Thresher',
      requirement: 'Thresher 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('weapon', 'Grief')).toMatchObject({
      base: '5-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('weapon', 'Grief (Berserker Axe)')).toMatchObject({
      base: '5-socket Berserker Axe',
      requirement: 'Berserker Axe 138 Str / 59 Dex / level 64; Grief requires level 59',
      requiredStrength: 138,
      requiredDexterity: 59,
    })
    expect(endgameOption('weapon', 'Unbending Will')).toMatchObject({
      base: '6-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Unbending Will requires level 41',
      requiredStrength: 25,
      requiredDexterity: 136,
    })

    expect(endgameOption('offhand', 'Grief Phase Blade (second)')).toMatchObject({
      base: '5-socket Phase Blade',
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Grief requires level 59',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('offhand', 'Last Wish')).toMatchObject({
      requirement: 'Phase Blade 25 Str / 136 Dex / level 54; Last Wish requires level 65',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('offhand', 'Phoenix')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Phoenix requires level 65',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield (Hardcore)')).toMatchObject({
      requirement: 'Monarch 156 Str / level 54; Stormshield requires level 73',
      requiredStrength: 156,
    })

    expect(endgameOption('helm', "Arreat's Face")).toMatchObject({
      requirement: "Slayer Guard 118 Str; Arreat's Face requires level 42",
      requiredStrength: 118,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: 'Corona 174 Str; Crown of Ages requires level 82',
      requiredStrength: 174,
    })
    expect(endgameOption('helm', 'Veil of Steel')).toMatchObject({
      requirement: 'Spired Helm 192 Str; Veil of Steel requires level 73',
      requiredStrength: 192,
    })
    expect(endgameOption('helm', 'Rockstopper')).toMatchObject({
      requirement: 'Sallet 43 Str / level 25; Rockstopper requires level 31',
      requiredStrength: 43,
    })
    expect(endgameOption('helm', 'Peasant Crown')).toMatchObject({
      requirement: 'War Hat 20 Str / level 22; Peasant Crown requires level 28',
      requiredStrength: 20,
    })

    expect(endgameOption('body', 'Fortitude')).toMatchObject({
      base: '4-socket Dusk Shroud',
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      base: '3-socket Mage Plate',
      requirement: 'Mage Plate 55 Str / level 25; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Chains of Honor')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Chains of Honor requires level 63',
      requiredStrength: 77,
    })
    expect(endgameOption('body', "Immortal King's Soul Cage")).toMatchObject({
      requirement: "Sacred Armor 232 Str; Immortal King's Soul Cage requires level 76",
      requiredStrength: 232,
    })
    expect(endgameOption('body', 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
    })
    expect(endgameOption('body', 'Treachery')).toMatchObject({
      base: '3-socket Mage Plate',
      requirement: 'Mage Plate 55 Str / level 25; Treachery requires level 43',
      requiredStrength: 55,
    })

    expect(endgameOption('gloves', 'Laying of Hands')).toMatchObject({
      requirement: 'Bramble Mitts 50 Str / level 42; Laying of Hands requires level 63',
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Steelrend')).toMatchObject({
      requirement: 'Ogre Gauntlets 185 Str; Steelrend requires level 70',
      requiredStrength: 185,
    })
    expect(endgameOption('gloves', "Dracul's Grasp")).toMatchObject({
      requirement: "Vampirebone Gloves 50 Str; Dracul's Grasp requires level 76",
      requiredStrength: 50,
    })
    expect(endgameOption('gloves', 'Blood-crafted gloves')?.requirement).toBe(
      'Crafted item: no Strength or Dexterity requirement.',
    )

    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: "Mithril Coil 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })
    expect(endgameOption('belt', "Trang-Oul's Girth")).toMatchObject({
      requirement: "Troll Belt 151 Str / level 62; Trang-Oul's Girth requires level 47",
      requiredStrength: 151,
    })
    expect(endgameOption('belt', 'Shopped 3-row belt')).toMatchObject({
      requirement: 'Belt 25 Str',
      requiredStrength: 25,
    })

    expect(endgameOption('boots', 'Gore Rider')).toMatchObject({
      requirement: 'War Boots 125 Str / level 25; Gore Rider requires level 47',
      requiredStrength: 125,
    })
    expect(endgameOption('boots', 'Goblin Toe')).toMatchObject({
      requirement: 'Light Plated Boots 50 Str; Goblin Toe requires level 22',
      requiredStrength: 50,
    })
    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: 'Battle Boots 95 Str / level 25; War Traveler requires level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', "Hsarus' Iron Heel")).toMatchObject({
      requirement: "Chain Boots 30 Str; Hsarus' Iron Heel requires level 3",
      requiredStrength: 30,
    })

    expect(endgameOption('amulet', "Highlord's Wrath")?.requirement).toBe(
      "Amulets have no Strength or Dexterity requirement. Highlord's Wrath requires level 65",
    )
    expect(endgameOption('amulet', "Mara's Kaleidoscope")?.requirement).toBe(
      "Amulets have no Strength or Dexterity requirement. Mara's Kaleidoscope requires level 67",
    )
    expect(endgameOption('amulet', 'Rare life and resistance amulet')?.requirement).toBe(
      'Amulets have no Strength or Dexterity requirement.',
    )

    expect(endgameOption('ring', 'Raven Frost')?.requirement).toBe(
      'Rings have no Strength or Dexterity requirement. Raven Frost requires level 45',
    )
    expect(endgameOption('ring', "Bul-Kathos' Wedding Band")?.requirement).toBe(
      "Rings have no Strength or Dexterity requirement. Bul-Kathos' Wedding Band requires level 58",
    )
    expect(endgameOption('ring', 'The Stone of Jordan')?.requirement).toBe(
      'Rings have no Strength or Dexterity requirement. The Stone of Jordan requires level 29',
    )

    expect(endgameOption('charms', 'Hellfire Torch and Annihilus')?.requirement).toBe(
      "Charms have no Strength or Dexterity requirement. Hellfire Torch requires level 75; Annihilus requires level 70",
    )
    expect(endgameOption('charms', 'Bone Break')?.requirement).toBe(
      "Charms have no Strength or Dexterity requirement. Bone Break requires level 75",
    )

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')?.requirement).toBe(
      'Battle Staff 0 Str / no Dex; Teleport charges require level 24',
    )
    expect(endgameOption('weapon-swap', 'Heart of the Oak')).toMatchObject({
      requirement: 'Flail 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Crystal Sword 43 Str; Call to Arms requires level 57',
      requiredStrength: 43,
    })

    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', "Ethereal The Reaper's Toll")).toMatchObject({
      requirement:
        "Ethereal Thresher 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Bonehew')).toMatchObject({
      requirement: 'Ogre Axe 195 Str / 75 Dex / level 45; Bonehew requires level 64',
      requiredStrength: 195,
      requiredDexterity: 75,
    })
    expect(endgameOption('merc-weapon', 'Tomb Reaver')).toMatchObject({
      requirement: 'Cryptic Axe 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
      requiredStrength: 165,
      requiredDexterity: 103,
    })

    expect(endgameOption('merc-armor', 'Smoke')).toMatchObject({
      requirement: 'Quilted Armor 12 Str; Smoke requires level 37',
      requiredStrength: 12,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement: 'Dusk Shroud 77 Str / level 49; Fortitude requires level 59',
      requiredStrength: 77,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: "Demonhead 102 Str / level 55; Andariel's Visage requires level 83",
      requiredStrength: 102,
    })
    expect(endgameOption('merc-helm', "Tal Rasha's Horadric Crest")).toMatchObject({
      requirement: "Death Mask 55 Str / level 25; Tal Rasha's Horadric Crest requires level 66",
      requiredStrength: 55,
    })
    expect(endgameOption('merc-helm', 'Bulwark')).toMatchObject({
      requirement: 'Winged Helm 115 Str / level 25; Bulwark requires level 35',
      requiredStrength: 115,
    })
  })
})

describe('whirlwind-barbarian-sc gear guide config', () => {
  it('uses the polearm, sword and axe keep guide with valid priorities, keep bullets and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which swords, polearms and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBe(13)
    expect(guide.keep.length).toBeGreaterThan(10)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      'Weapon damage on the actual base',
      'Increased Attack Speed to the 4-frame tick',
      'Attack Rating and character level',
      'A mana solution',
      'Capped elemental resistances',
      'Life and Vitality multiplied by Battle Orders',
      'Crushing Blow for bosses and the Ancients',
      'Deadly Strike and Open Wounds',
      'Cannot Be Frozen, optional but preferred',
      'Physical immunity answers',
      'Magic find on top of a working kit',
      'Faster Run/Walk and a teleport staff before Enigma',
      'Faster Hit Recovery to 27% and Faster Cast Rate to 63%',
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

    const ias = guide.priorities.find((priority) =>
      /Increased Attack Speed/.test(priority.name),
    )
    expect(ias?.why).toMatch(/Phase Blade needs 13% IAS/)
    expect(ias?.why).toMatch(/-10 base 8%/)
    expect(ias?.why).toMatch(/0 base 20%/)
    expect(ias?.why).toMatch(/patch 2\.4\.3/)
    const mana = guide.priorities.find((priority) => /A mana solution/.test(priority.name))
    expect(mana?.why).toMatch(/12\.5 to 13 mana per spin/)
    const resists = guide.priorities.find((priority) => /Capped elemental resistances/.test(priority.name))
    expect(resists?.why).toMatch(/cap fire, cold and lightning resistance/)
    const life = guide.priorities.find((priority) =>
      /Life and Vitality multiplied by Battle Orders/.test(priority.name),
    )
    expect(life?.why).toMatch(/4 life per point/)
    const cbf = guide.priorities.find((priority) => /Cannot Be Frozen/.test(priority.name))
    expect(cbf?.why).toMatch(/Raven Frost, Duriel's Shell, Trang-Oul's Girth, Rhyme and Wisdom/)
    const immunes = guide.priorities.find((priority) => /Physical immunity answers/.test(priority.name))
    expect(immunes?.why).toMatch(/Bone Break leaves monsters at 95% resistance/)
    const recovery = guide.priorities.find((priority) => /Faster Hit Recovery/.test(priority.name))
    expect(recovery?.why).toMatch(/27% FHR/)
    expect(recovery?.why).toMatch(/63% FCR/)
    expect(recovery?.why).toMatch(/FCR does nothing for Whirlwind itself/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
    }
    for (const ref of guide.keepSources) {
      expect(sourceById.has(ref.sourceId), `keep source ${ref.sourceId}`).toBe(true)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Bill \(95 Str/)
    expect(keepText).toMatch(/Thresher \(152 Str \/ 118 Dex, level 53\)/)
    expect(keepText).toMatch(/Giant Thresher \(188 Str \/ 140 Dex, level 66\)/)
    expect(keepText).toMatch(/Phase Blade \(25 Str \/ 136 Dex, level 54\)/)
    expect(keepText).toMatch(/Berserker Axe \(138 Str \/ 59 Dex, level 64\)/)
    expect(keepText).toMatch(/Flail 41 Str \/ 35 Dex|3-socket Flails \(41 Str \/ 35 Dex\)/)
    expect(keepText).toMatch(/Mage Plate 55 \(level 25\)/)
    expect(keepText).toMatch(/Dusk Shroud 77 \(level 49\)/)
    expect(keepText).toMatch(/Archon Plate 103 \(level 63\)/)
    expect(keepText).toMatch(/Destroyer Helm 151 \(level 54\)/)
    expect(keepText).toMatch(/Sanders Riprap \(Heavy Boots 18 Str, level 20\)/)
    expect(keepText).toMatch(/Arreat's Face \(42\)/)
    expect(keepText).toMatch(/Gheed's Fortune \(62\)/)
    expect(keepText).toMatch(/Bone Break \(75\)/)
    expect(keepText).toMatch(/Hellfire Torch \(75\)/)
    expect(keepText).toMatch(/Annihilus \(70\)/)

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
      expect(page.scepters).toEqual(guide.keep)
    }
    expect(endgamePage.gearGuide.title).toBe(guide.title)
    expect(endgamePage.gearGuide.keepTitle).toBe(guide.keepTitle)
    expect(endgamePage.gearGuide.keep).toEqual(guide.keep)
  })
})

describe('whirlwind-barbarian-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary and sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgame.summarySources)) {
      expect(sourceById.has(ref.sourceId), `summary source ${ref.sourceId}`).toBe(true)
    }

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '19 Whirlwind',
      '20 Blade Mastery',
      '15 Battle Orders',
      '5 Double Swing',
      '2 Frenzy',
      '17 one-pointers',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Max Whirlwind, Blade Mastery, Battle Orders, Find Potion and Berserk/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /8 Nightmare and Hell quest points finish Whirlwind 20, Battle Orders 20, Iron Skin 1 and Natural Resistance 1/,
    )
    expect(endgame.skillPlan.remaining).toContain(
      'The 8 Nightmare and Hell quest skill points (4 per difficulty from Den of Evil, Radament and Izual) are saved for this page',
    )
    expect(endgame.skillPlan.remaining).toMatch(
      /put 1 in Whirlwind, 1 in Iron Skin, 1 in Natural Resistance and 5 in Battle Orders/,
    )
    expect(endgame.skillPlan.remaining).toContain(
      'The 10 Nightmare and Hell Lam Esen stat points (5 per difficulty) go into Vitality',
    )
    expect(endgame.skillPlan.remaining).toMatch(/levels 76\+ max Find Potion then Berserk/)
    expect(endgame.skillPlan.differenceNote).toMatch(
      /86-point level 75 target includes 8 Nightmare and Hell quest points/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Find Potion moves onto the level pages at 72/,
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
    expect(byStat.get('Strength')?.target).toContain('41 for leveling Flails')
    expect(byStat.get('Strength')?.target).toContain("118 for Arreat's Face")
    expect(byStat.get('Strength')?.target).toContain('125 for Gore Rider')
    expect(byStat.get('Strength')?.target).toContain('138 for a Berserker Axe')
    expect(byStat.get('Strength')?.target).toContain('152 for a Thresher')
    expect(byStat.get('Strength')?.target).toContain('165 for a Cryptic Axe')
    expect(byStat.get('Strength')?.note).toContain(
      'The dual Grief Phase Blade target is 125 Strength and 136 Dexterity with 189 Vitality at level 75',
    )
    expect(byStat.get('Dexterity')?.target).toContain('35 for Flails')
    expect(byStat.get('Dexterity')?.target).toContain('136 for a Phase Blade')
    expect(byStat.get('Dexterity')?.target).toContain('59 for a Berserker Axe')
    expect(byStat.get('Dexterity')?.target).toContain('118 for a Thresher')
    expect(byStat.get('Dexterity')?.note).toMatch(/no shield and has no block target/i)
    expect(byStat.get('Vitality')?.target).toBe(
      'Every spare point; 364 Vitality at level 75 with 375 points allocated.',
    )
    expect(byStat.get('Vitality')?.note).toMatch(/4 life per point/)
    expect(byStat.get('Vitality')?.note).toMatch(/Battle Orders multiplies it/)
    expect(byStat.get('Vitality')?.note).toMatch(/189 Vitality/)
    expect(byStat.get('Vitality')?.note).toMatch(/10 Nightmare and Hell Lam Esen points go here/)
    expect(byStat.get('Energy')?.target).toBe('Base 10; none.')
    expect(byStat.get('Energy')?.note).toMatch(/12\.5 to 13 mana per spin/)
    expect(byStat.get('Energy')?.note).toMatch(/Insight's Meditation aura/)

    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary from Greiz with Might aura.')
    expect(endgame.mercenary.note).toMatch(/Might adds damage/)
    expect(endgame.mercenary.note).toMatch(/The Reaper's Toll Decrepify/)
    expect(endgame.mercenary.note).toMatch(/Act 1 fire mercenary/)
    expect(endgame.mercenary.differenceNote?.trim()).not.toBe('')
    expect(endgame.mercenary.differenceNote).toMatch(/ethereal The Reaper's Toll/)
    expect(endgame.mercenary.differenceNote).toMatch(/Act 5 mercenaries/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
    for (const ref of collectRefs(endgame.mercenary.sources)) {
      expect(sourceById.has(ref.sourceId), `mercenary source ${ref.sourceId}`).toBe(true)
    }
  })

  it('covers Whirlwind breakpoints, IAS and FHR/FCR targets with sources', () => {
    const breakpoints = endgamePage.endgame.breakpoints
    expect(breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Whirlwind tick frames',
      'Increased Attack Speed',
      'Faster Hit Recovery',
      'Faster Cast Rate',
      'Attack Rating and character level',
    ])
    for (const breakpoint of breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(breakpoint.sources)) {
        expect(sourceById.has(ref.sourceId), `${breakpoint.name} source ${ref.sourceId}`).toBe(
          true,
        )
      }
    }
    const ticks = breakpoints[0]
    expect(ticks.target).toBe(
      '4 frames is the fastest one-handed tick; hits land on frame 4 and frame 8.',
    )
    expect(ticks.note).toMatch(/Short whirlwinds always hit frames 4 and 8/)
    expect(ticks.note).toMatch(/Patch 2\.4\.3 made gear IAS count/)
    expect(ticks.note).toMatch(/capped two-handers at 5 frames/)

    const ias = breakpoints[1]
    expect(ias.target).toBe(
      'Phase Blade 13% IAS for 4 frames; a -10 base 8% IAS and a 0 base 20% IAS for 5 frames.',
    )
    expect(ias.note).toMatch(/Berserker Axe needs IAS help/)
    expect(ias.note).toMatch(/Grief Phase Blade at 30 to 40% IAS/)

    const fhr = breakpoints[2]
    expect(fhr.target).toBe('At least 27% FHR.')
    expect(fhr.note).toMatch(/27% FHR breakpoint/)
    expect(fhr.note).toMatch(/Spirit supplies 55%, Rockstopper 30% and Twitchthroe 20%/)

    const fcr = breakpoints[3]
    expect(fcr.target).toBe('At least 63% FCR for buffs and Teleport.')
    expect(fcr.note).toMatch(/FCR speeds up Battle Orders, Battle Command, Battle Cry and Teleport, not Whirlwind/)

    const attackRating = breakpoints[4]
    expect(attackRating.target).toBe('Be over-leveled and stack attack rating.')
    expect(attackRating.note).toMatch(/Chance to hit scales with your character level and attack rating/)
    expect(attackRating.note).toMatch(/\+50% baseline attack rating since 2\.4/)
  })

  it('lists starter and endgame farming spots and notes with sources', () => {
    const endgame = endgamePage.endgame
    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    const ids = endgame.farmingSpots.map((farm) => farm.id)
    expect(new Set(ids).size, 'unique farm ids').toBe(ids.length)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.sources.length, `${farm.id} sources`).toBeGreaterThan(0)
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
      expect(farm.difficulty).toBe('hell')
      for (const ref of collectRefs(farm.sources)) {
        expect(sourceById.has(ref.sourceId), `${farm.id} source ${ref.sourceId}`).toBe(true)
      }
    }
    const starterNames = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    expect(starterNames).toEqual([
      'The Countess',
      'The Pit',
      'Stony Tombs',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
    ])
    const byName = new Map(endgame.farmingSpots.map((farm) => [farm.name, farm]))
    expect(byName.get('Chaos Sanctuary and Diablo')?.starter).toBeUndefined()
    expect(byName.get('Travincal')?.starter).toBeUndefined()
    expect(byName.get('Mephisto')?.players).toBe('players 3')

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
      for (const ref of collectRefs(note.sources)) {
        expect(sourceById.has(ref.sourceId), `${note.title} source ${ref.sourceId}`).toBe(true)
      }
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Leveling route conflict',
      'Respec count and timing',
      'Weapon family and mastery',
      'Where Insight lives',
      'Dexterity and block',
      'Shout, Find Potion and max order',
      'Whirlwind does not proc on-hit effects',
      'Cannot Be Frozen is optional',
      'Obedience requirements line',
      'Patch 2.4 Whirlwind changes',
      'Hardcore differences',
      'Mercenary care',
      'Mercenary aura and Act 5 option',
      'No printed life target',
      'Terror Zones',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const noteText = new Map(endgame.notes.map((note) => [note.title, note.text]))
    expect(noteText.get('Leveling route conflict')).toMatch(
      /Maxroll publishes no Whirlwind leveling path/,
    )
    expect(noteText.get('Respec count and timing')).toMatch(/2 respecs remain/)
    expect(noteText.get('Respec count and timing')).toMatch(/Hell respec is optional/)
    expect(noteText.get('Weapon family and mastery')).toMatch(
      /Blade Mastery with dual Grief Phase Blades is the Maxroll softcore default/,
    )
    expect(noteText.get('Where Insight lives')).toMatch(/self-wielded Insight/)
    expect(noteText.get('Dexterity and block')).toMatch(
      /softcore Whirlwind plan carries no shield/,
    )
    expect(noteText.get('Dexterity and block')).toMatch(/136 Phase Blade/)
    expect(noteText.get('Whirlwind does not proc on-hit effects')).toMatch(
      /Crescent Moon Static Field and Lawbringer Decrepify do not fire on Whirlwind/,
    )
    expect(noteText.get('Obedience requirements line')).toMatch(/minus 20% requirements/)
    expect(noteText.get('Obedience requirements line')).toMatch(/unconfirmed/)
    expect(noteText.get('Patch 2.4 Whirlwind changes')).toMatch(/\+30%/)
    expect(noteText.get('Patch 2.4 Whirlwind changes')).toMatch(/\+50% baseline attack rating/)
    expect(noteText.get('Hardcore differences')).toMatch(/Stormshield 75% block/)
    expect(noteText.get('Hardcore differences')).toMatch(/2 respecs in reserve/)
    expect(noteText.get('No printed life target')).toMatch(/27% FHR, 63% FCR/)
    expect(noteText.get('Terror Zones')).toMatch(/Nightmare Terror Zones stop at 71/)
  })
})
