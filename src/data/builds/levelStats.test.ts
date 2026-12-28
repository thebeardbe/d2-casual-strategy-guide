import { describe, expect, it } from 'vitest'
import { CLASS_BASE_STATS, findBuildById, resolveBuildLevel } from './index'
import type { CharacterBuild, StatAllocation } from './types'

function requireBuild(id: string): CharacterBuild {
  const build = findBuildById(id)
  if (!build) throw new Error(`Missing build ${id}`)
  return build
}

function total(stats: StatAllocation): number {
  return stats.strength + stats.dexterity + stats.vitality + stats.energy
}

function expectedStatTotal(level: number): number {
  const levelUpPoints = (level - 1) * 5
  return level >= 25 ? levelUpPoints + 5 : levelUpPoints
}

const build = requireBuild('zealot-paladin-sc')
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)

describe('resolveBuildLevel character stats', () => {
  const paladinBase = {
    strength: 25,
    dexterity: 20,
    vitality: 25,
    energy: 15,
  }

  it('uses the Paladin base stats and excludes them from statTotals', () => {
    expect(CLASS_BASE_STATS.paladin).toEqual(paladinBase)
    for (const page of pages) {
      expect(page.baseStats, `level ${page.level} base`).toEqual(paladinBase)
      expect(page.characterStats, `level ${page.level} character stats`).toEqual({
        strength: page.baseStats.strength + page.statTotals.strength,
        dexterity: page.baseStats.dexterity + page.statTotals.dexterity,
        vitality: page.baseStats.vitality + page.statTotals.vitality,
        energy: page.baseStats.energy + page.statTotals.energy,
      })
      expect(total(page.statTotals), `level ${page.level} statTotals total`).toBe(
        expectedStatTotal(page.level),
      )
    }

    const level1 = pages[0]
    expect(level1.statTotals).toEqual({ strength: 0, dexterity: 0, vitality: 0, energy: 0 })
    expect(level1.characterStats).toEqual(paladinBase)
  })

  it('matches known planned stat totals and character stats at key levels', () => {
    const level10 = resolveBuildLevel(build, 10)
    expect(level10.statTotals).toEqual({ strength: 0, dexterity: 1, vitality: 44, energy: 0 })
    expect(level10.characterStats).toEqual({
      strength: 25,
      dexterity: 21,
      vitality: 69,
      energy: 15,
    })

    const level25 = resolveBuildLevel(build, 25)
    expect(level25.statTotals).toEqual({ strength: 0, dexterity: 1, vitality: 124, energy: 0 })
    expect(total(level25.statTotals), 'level 25 total spent').toBe(125)
    expect(level25.characterStats).toEqual({
      strength: 25,
      dexterity: 21,
      vitality: 149,
      energy: 15,
    })

    const level30 = resolveBuildLevel(build, 30)
    expect(level30.statTotals).toEqual({ strength: 0, dexterity: 58, vitality: 92, energy: 0 })
    expect(total(level30.statTotals), 'level 30 respec total').toBe(150)
    expect(level30.characterStats).toEqual({
      strength: 25,
      dexterity: 78,
      vitality: 117,
      energy: 15,
    })

    const level75 = resolveBuildLevel(build, 75)
    expect(level75.statTotals).toEqual({
      strength: 0,
      dexterity: 148,
      vitality: 227,
      energy: 0,
    })
    expect(total(level75.statTotals), 'level 75 total spent').toBe(375)
    expect(level75.characterStats).toEqual({
      strength: 25,
      dexterity: 168,
      vitality: 252,
      energy: 15,
    })
  })
})

describe('resolveBuildLevel current and next gear', () => {
  it('resolves current gear at or below the level and next gear above it', () => {
    for (const page of pages) {
      for (const item of page.currentGear) {
        expect(
          item.level,
          `level ${page.level} current gear ${item.item}`,
        ).toBeLessThanOrEqual(page.level)
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
      }
      const slots = page.currentGear.map((item) => item.slot)
      expect(new Set(slots).size, `level ${page.level} unique current slots`).toBe(slots.length)

      for (const item of page.nextGear) {
        expect(
          item.level,
          `level ${page.level} next gear ${item.item}`,
        ).toBeGreaterThan(page.level)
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

  it('tracks the latest milestone per slot and keeps removed gear out', () => {
    const level1 = resolveBuildLevel(build, 1)
    expect(level1.currentGear).toEqual([])
    expect(level1.nextGear.map((item) => item.level)).toEqual([3, 13])

    const level25 = resolveBuildLevel(build, 25)
    expect(level25.gear.map((item) => item.item)).toEqual(["Ancient's Pledge"])
    expect(level25.currentGear.map((item) => item.item)).toContain("Ancient's Pledge")
    expect(level25.currentGear.map((item) => item.item)).not.toContain('Spirit')
    expect(level25.nextGear.every((item) => item.level > 25)).toBe(true)

    const level35 = resolveBuildLevel(build, 35)
    const currentItems = level35.currentGear.map((item) => item.item)
    expect(currentItems).toContain('Lore')
    expect(currentItems).toContain('Honor')
    expect(currentItems).not.toContain('Nadir')

    const level75 = resolveBuildLevel(build, 75)
    expect(level75.gear.map((item) => item.item)).toEqual(['Grief', 'Fortitude'])
    expect(level75.nextGear).toEqual([])
  })
})

describe('resolveBuildLevel gear requirements and stat checks', () => {
  it('gives every gear milestone real requirement text and a stat check', () => {
    const gearPages = pages.filter((page) => page.gear.length > 0)
    expect(gearPages.length).toBeGreaterThan(0)
    for (const page of gearPages) {
      for (const item of page.gear) {
        expect(item.requirement.trim(), `level ${page.level} ${item.item} requirement`).not.toBe('')
        expect(item.requirement, `level ${page.level} ${item.item} placeholder`).not.toMatch(
          /check the item tooltip/i,
        )
        expect(item.requirement, `level ${page.level} ${item.item} numbers`).toMatch(/\d/)
        expect(item.statCheck?.trim(), `level ${page.level} ${item.item} statCheck`).not.toBe('')
        expect(item.sources.length, `level ${page.level} ${item.item} sources`).toBeGreaterThan(0)
      }
    }
  })

  it('computes requirement text and stat checks from the d2data base values', () => {
    const level3 = resolveBuildLevel(build, 3)
    const scepter = level3.gear.find((item) => item.item === 'Scepter')
    expect(scepter?.base).toBeUndefined()
    expect(scepter?.requirement).toBe('25 Str')
    expect(scepter?.requiredStrength).toBe(25)
    expect(scepter?.statCheck).toContain('At level 3 your planned stats are 25 Strength')
    expect(scepter?.statCheck).toContain('meets 25 Strength')

    const level13 = resolveBuildLevel(build, 13)
    const steel = level13.gear.find((item) => item.item === 'Steel')
    expect(steel?.requirement).toBe('21 Dex')
    expect(steel?.requiredDexterity).toBe(21)
    expect(steel?.statCheck).toContain('21 Dexterity')
    const nadir = level13.gear.find((item) => item.item === 'Nadir')
    expect(nadir?.requirement).toBe(
      'Base varies: Cap 0, Skull Cap 15, Bone Helm 25, Helm 26, Full Helm 41 Str',
    )
    expect(nadir?.requirement).not.toContain('Winged Helm')
    expect(nadir?.statCheck).toContain('At level 13 you have 25 Strength')

    const level25 = resolveBuildLevel(build, 25)
    const ancientsPledge = level25.gear.find((item) => item.item === "Ancient's Pledge")
    expect(ancientsPledge?.requirement).toContain('Sacred Targe 86 Str')
    expect(ancientsPledge?.statCheck).toContain('At level 25 you have 25 Strength')
    expect(ancientsPledge?.statCheck).toContain('Rondache needs 26 Strength')

    const level43 = resolveBuildLevel(build, 43)
    const treachery = level43.gear.find((item) => item.item === 'Treachery')
    expect(treachery?.requirement).toBe(
      'Base varies for 3 sockets: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str',
    )

    const level44 = resolveBuildLevel(build, 44)
    const spirit = level44.gear.find((item) => item.item === 'Spirit')
    expect(spirit?.requirement).toContain('4-socket Paladin shield bases')
    expect(spirit?.requirement).toContain('Targe 16 Str / level 3')
    expect(spirit?.requirement).toContain('Sacred Targe 86 Str / level 47')

    const level75 = resolveBuildLevel(build, 75)
    const grief = level75.gear.find((item) => item.item === 'Grief')
    expect(grief?.requirement).toBe('25 Str / 136 Dex / level 54')
    expect(grief?.requiredStrength).toBe(25)
    expect(grief?.requiredDexterity).toBe(136)
    expect(grief?.statCheck).toContain('which meets 25 Strength and 136 Dexterity')

    const fortitude = level75.gear.find((item) => item.item === 'Fortitude')
    expect(fortitude?.requirement).toBe(
      'Base varies for 4 sockets: Dusk Shroud 77, Wyrmhide 84, Scarab Husk 95, Archon Plate 103, Wire Fleece 111 Str',
    )
  })
})
