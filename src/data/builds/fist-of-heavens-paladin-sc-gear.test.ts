import { describe, expect, it } from 'vitest'
import {
  ITEM_REQUIREMENTS,
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { formatItemRequirement } from './itemRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

function requireFohPaladin(): CharacterBuild {
  const build = findBuildById('fist-of-heavens-paladin-sc')
  if (!build) throw new Error('Missing fist-of-heavens-paladin-sc build')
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

function refKey(ref: {
  sourceId: string
  at?: number
  derived?: boolean
  note?: string
}): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireFohPaladin()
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

describe('fist-of-heavens-paladin-sc item requirements', () => {
  it('holds the d2data numbers used by the gear plan', () => {
    expect(ITEM_REQUIREMENTS['Scepter']).toMatchObject({ reqstr: 25 })
    expect(ITEM_REQUIREMENTS['Crystal Sword']).toMatchObject({ reqstr: 43, reqdex: 0 })
    expect(ITEM_REQUIREMENTS['Broad Sword']).toMatchObject({ reqstr: 48 })
    expect(ITEM_REQUIREMENTS['Long Sword']).toMatchObject({ reqstr: 55, reqdex: 39 })
    expect(ITEM_REQUIREMENTS['Flail']).toMatchObject({ reqstr: 41, reqdex: 35 })
    expect(ITEM_REQUIREMENTS['Sacred Targe']).toMatchObject({
      reqstr: 86,
      reqdex: 0,
      levelreq: 47,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Gilded Shield']).toMatchObject({ reqstr: 89, levelreq: 38 })
    expect(ITEM_REQUIREMENTS['Akaran Targe']).toMatchObject({ reqstr: 44, levelreq: 26 })
    expect(ITEM_REQUIREMENTS['Heraldic Shield']).toMatchObject({ reqstr: 40, levelreq: 12 })
    expect(ITEM_REQUIREMENTS['Targe']).toMatchObject({ reqstr: 16, levelreq: 3 })
    expect(ITEM_REQUIREMENTS['Monarch']).toMatchObject({ reqstr: 156, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Shako']).toMatchObject({ reqstr: 50, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Diadem']).toMatchObject({ reqstr: 0, levelreq: 64 })
    expect(ITEM_REQUIREMENTS['War Hat']).toMatchObject({ reqstr: 20, levelreq: 22 })
    expect(ITEM_REQUIREMENTS['Scarabshell Boots']).toMatchObject({ reqstr: 91, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Winged Helm']).toMatchObject({ reqstr: 115, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Crown']).toMatchObject({ reqstr: 55 })

    expect(formatItemRequirement('Crystal Sword')).toBe('43 Str')
    expect(formatItemRequirement('Long Sword')).toBe('55 Str / 39 Dex')
    expect(formatItemRequirement('Sacred Targe')).toBe('86 Str / level 47')
    expect(formatItemRequirement('Flail')).toBe('41 Str / 35 Dex')
    expect(formatItemRequirement('Monarch')).toBe('156 Str / level 54')
  })
})

describe('fist-of-heavens-paladin-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(50)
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
        assertRunewordAvailable(resolved.runewordId, context)
        if (resolved.sockets !== undefined) {
          expect(resolved.sockets, `${context} sockets`).toBe(
            findRunewordById(resolved.runewordId)?.sockets,
          )
        }
      }
    }
  })

  it('resolves key milestones from the d2data base values', () => {
    expect(milestoneAt(3, 'Scepter')).toMatchObject({
      base: 'Scepter',
      requirement: 'Scepter: 25 Str',
      requiredStrength: 25,
      derived: true,
    })
    expect(milestoneAt(6, 'Magic Scepter with staffmods')).toMatchObject({
      base: 'Scepter',
      requirement: 'Scepter: 25 Str; Grand Scepter needs 37 Str',
      requiredStrength: 25,
      optional: true,
    })
    expect(milestoneAt(9, 'Bloodfist')).toMatchObject({
      base: 'Heavy Gloves',
      requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
      optional: true,
    })
    expect(milestoneAt(10, 'Nokozan Relic')).toMatchObject({
      base: 'Amulet',
      requirement: 'No Str or Dex requirement; Nokozan Relic requires level 10',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(17, 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      runes: 'Tal + Eth',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    })
    expect(milestoneAt(17, 'Stealth')?.statCheck).toMatch(/At level 17 you have 25 Strength/)
    expect(milestoneAt(17, 'Stealth')?.statCheck).toMatch(/fits Quilted, Leather, Hard Leather/)

    expect(milestoneAt(21, "Ancients' Pledge")).toMatchObject({
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      runes: 'Ral + Ort + Tal',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancients' Pledge requires level 21",
    })
    expect(milestoneAt(21, "Ancients' Pledge")?.statCheck).toMatch(/At level 21 you have 30 Strength/)
    expect(milestoneAt(21, "Ancients' Pledge")?.statCheck).toMatch(/fits Targe, Rondache/)
    expect(milestoneAt(21, "Ancients' Pledge")?.statCheck).toMatch(/this runeword needs 3/)

    expect(milestoneAt(24, 'Staff of Teleportation')).toMatchObject({
      base: 'Battle Staff',
      requiredStrength: 0,
      requiredDexterity: 0,
      requirement: 'Battle Staff: no Str or Dex requirement; Teleport charges require level 24',
    })
    expect(milestoneAt(24, 'Staff of Teleportation')?.statCheck).toMatch(
      /no Strength or Dexterity requirement/,
    )

    expect(milestoneAt(25, 'Spirit')).toMatchObject({
      base: 'Crystal Sword',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement:
        'Crystal Sword: 43 Str / Broad Sword: 48 Str / Long Sword: 55 Str and 39 Dex; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(milestoneAt(25, 'Spirit')?.statCheck).toMatch(/meets 43 Strength/)

    expect(milestoneAt(27, 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      runes: 'Ort + Sol',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Helm 26 / Mask 23 Str; Lore requires level 27',
    })
    expect(milestoneAt(27, 'Lore')?.statCheck).toMatch(/At level 27 you have 43 Strength/)
    expect(milestoneAt(27, 'Lore')?.statCheck).toMatch(/fits all listed 2-socket helm bases/)

    expect(milestoneAt(27, 'Insight')).toMatchObject({
      base: '4-socket polearm',
      runewordId: 'insight',
      runes: 'Ral + Tir + Tal + Sol',
      sockets: 4,
      statCheck: 'Mercenary gear does not use your character Strength or Dexterity.',
    })
    expect(milestoneAt(27, 'Insight')?.requirement).toMatch(/Colossus Voulge 210/)
    expect(milestoneAt(27, 'Insight')?.requirement).toMatch(/Thresher 152 Str and 118 Dex/)
    expect(milestoneAt(27, 'Insight')?.requirement).toMatch(/Insight requires level 27/)

    expect(milestoneAt(29, 'Rhyme Targe')).toMatchObject({
      base: '2-socket Paladin shield',
      runewordId: 'rhyme',
      runes: 'Shael + Eth',
      sockets: 2,
      requirement:
        '2-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Rhyme requires level 29',
      optional: true,
    })

    expect(milestoneAt(37, 'Spirit Paladin shield (first)')).toMatchObject({
      base: '4-socket Paladin shield',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement:
        'Heraldic Shield 40 / Akaran Targe 44 / Akaran Rondache 59 / Protector Shield 69 Str; Spirit requires level 25',
      requiredStrength: 40,
    })
    expect(milestoneAt(37, 'Spirit Paladin shield (first)')?.statCheck).toBe(
      'At level 37 your planned stats are 47 Strength and 20 Dexterity, which meets 40 Strength.',
    )
    expect(milestoneAt(37, 'Spirit Paladin shield (first)')?.statCheck).toMatch(
      /47 Strength and 20 Dexterity/,
    )
    expect(milestoneAt(37, 'Spirit Paladin shield (first)')?.statCheck).toMatch(
      /meets 40 Strength/,
    )

    expect(milestoneAt(42, 'Herald of Zakarum')).toMatchObject({
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    })
    expect(milestoneAt(42, 'Herald of Zakarum')?.statCheck).toMatch(/short of 89 Strength/)
    expect(milestoneAt(42, 'Herald of Zakarum')?.statCheck).toMatch(
      /Move 42 points from Vitality into Strength/,
    )

    expect(milestoneAt(47, 'Spirit Sacred Targe')).toMatchObject({
      base: 'Sacred Targe',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    })
    expect(milestoneAt(47, 'Spirit Sacred Targe')?.statCheck).toMatch(/short of 86 Strength/)
    expect(milestoneAt(47, 'Spirit Sacred Targe')?.statCheck).toMatch(
      /Move 39 points from Vitality into Strength/,
    )

    expect(milestoneAt(53, 'Principle')).toMatchObject({
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Principle requires level 53',
    })
    expect(milestoneAt(53, 'Principle')?.statCheck).toMatch(/At level 53 you have 47 Strength/)
    expect(milestoneAt(53, 'Principle')?.statCheck).toMatch(/Mage Plate needs 55 Strength/)

    expect(milestoneAt(55, 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      runes: 'Ko + Vex + Pul + Thul',
      sockets: 4,
      requirement: 'Flail: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(milestoneAt(55, 'Heart of the Oak')?.statCheck).toMatch(
      /meets 41 Strength and 35 Dexterity/,
    )

    expect(milestoneAt(57, 'Call to Arms War Scepter')).toMatchObject({
      base: 'War Scepter',
      runewordId: 'call-to-arms',
      runes: 'Amn + Ral + Mal + Ist + Ohm',
      sockets: 5,
      requirement: 'War Scepter: 55 Str; Call to Arms requires level 57',
      requiredStrength: 55,
    })
    expect(milestoneAt(61, 'Wizardspike')).toMatchObject({
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(milestoneAt(61, 'Wizardspike')?.statCheck).toMatch(
      /meets 38 Strength and 75 Dexterity/,
    )
    expect(milestoneAt(62, 'Harlequin Crest')).toMatchObject({
      base: 'Shako',
      requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(milestoneAt(65, 'Enigma')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'enigma',
      runes: 'Jah + Ith + Ber',
      sockets: 3,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
    })
    expect(milestoneAt(67, "Mara's Kaleidoscope")).toMatchObject({
      base: 'Amulet',
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(75, 'Hellfire Torch (Paladin)')).toMatchObject({
      base: 'Large Charm',
      requirement: 'Charm: no Str or Dex requirement; Hellfire Torch requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(75, 'Black Cleft or Renewed Black Cleft')).toMatchObject({
      base: 'Small Charm',
      requirement: 'Charm: no Str or Dex requirement; Black Cleft requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
  })

  it('marks mercenary milestones as not using the character stats', () => {
    const mercMilestones = build.milestones.gear.filter((entry) =>
      entry.slot.startsWith('merc-'),
    )
    expect(mercMilestones.length).toBeGreaterThan(0)
    for (const milestone of mercMilestones) {
      expect(milestone.statCheck, `${milestone.level} ${milestone.item}`).toBe(
        'Mercenary gear does not use your character Strength or Dexterity.',
      )
    }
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
          if (option.sockets !== undefined) {
            expect(option.sockets, `${slot.slot} ${option.item} sockets`).toBe(
              findRunewordById(option.runewordId)?.sockets,
            )
          }
        }
      }
    }
    expect(ids.size).toBeGreaterThan(0)
    for (const [id, context] of ids) assertRunewordAvailable(id, context)
  })
})

describe('fist-of-heavens-paladin-sc gear guide config', () => {
  it('uses the scepter and gear keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which scepters and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(13)
    expect(guide.keep).toHaveLength(14)
    expect(guide.keepSources).toHaveLength(9)
    expect(build.gearPriorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )

    const priorityNames = guide.priorities.map((priority) => priority.name)
    expect(priorityNames).toEqual([
      '+ to All Skills, Paladin Skills and Combat Skills',
      'Faster Cast Rate: 75% minimum, 125% next',
      'Faster Hit Recovery: at least 48%',
      'Resistances: cap Cold, Fire and Lightning at 75%',
      '+Lightning Skill Damage and -Enemy Lightning Resistance after 125% FCR',
      'Life, Vitality and attributes',
      'Mana, mana per kill and mana regen',
      'Strength and Dexterity only for gear and 75% block',
      'Crushing Blow and Smite only on the Tri-Brid',
      'Magic Find is a swap, not a requirement',
      'Mercenary gear: max resistances, life leech, high damage, defense or DR, Cannot Be Frozen',
      'Movement: Vigor and Charge, then Enigma',
      'Paladin shields over Monarch',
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
    expect(priorityByName.get('Faster Cast Rate: 75% minimum, 125% next')).toMatch(/76%/)
    expect(priorityByName.get('Faster Cast Rate: 75% minimum, 125% next')).toMatch(/125%/)
    expect(priorityByName.get('Faster Hit Recovery: at least 48%')).toMatch(/55% FHR/)
    expect(priorityByName.get('Faster Hit Recovery: at least 48%')).toMatch(/48% breakpoint/)
    expect(priorityByName.get('Resistances: cap Cold, Fire and Lightning at 75%')).toMatch(/-100/)
    expect(
      priorityByName.get('+Lightning Skill Damage and -Enemy Lightning Resistance after 125% FCR'),
    ).toMatch(/125% FCR breakpoint/)
    expect(priorityByName.get('Paladin shields over Monarch')).toMatch(/Sacred Targe/)
    expect(priorityByName.get('Paladin shields over Monarch')).toMatch(/86 Strength and 30 block/)

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword 43 Str \(preferred\), Broad Sword 48 Str/)
    expect(keepText).toMatch(/Long Sword 55 Str and 39 Dex/)
    expect(keepText).toMatch(/Sacred Targe 86 Str \/ level 47 \/ block 30/)
    expect(keepText).toMatch(/Sacred Rondache 109 \/ 52 \/ 28/)
    expect(keepText).toMatch(/Targe 16 Str \/ level 3/)
    expect(keepText).toMatch(/Kite Shield 47 Str/)
    expect(keepText).toMatch(/4-socket Flail \(41 Str and 35 Dex\)/)
    expect(keepText).toMatch(/5-socket War Scepter \(55 Str\)/)
    expect(keepText).toMatch(/Mage Plate 55 \(level 25\)/)
    expect(keepText).toMatch(/2-socket Cap 0/)
    expect(keepText).toMatch(/Insight \(Ral Tir Tal Sol, level 27\)/)
    expect(keepText).toMatch(/Colossus Voulge 210 \/ Stygian Pike 168 \/ Thresher 152 Str and 118 Dex/)
    expect(keepText).toMatch(/Magefist Light Gauntlets 45 Str level 23/)
    expect(keepText).toMatch(/Arachnid Mesh Spiderweb Sash 50 Str level 80/)
    expect(keepText).toMatch(/War Traveler Battle Boots 95 Str level 42/)
    expect(keepText).toMatch(/Harlequin Crest Shako 50 Str level 62/)
    expect(keepText).toMatch(/Gheed's Fortune level 62/)
    expect(keepText).toMatch(/Hellfire Torch Paladin level 75/)
    expect(keepText).toMatch(/Black Cleft or Renewed Black Cleft level 75/)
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

describe('fist-of-heavens-paladin-sc endgame completeness', () => {
  it('fills the skill plan and stat targets with the expected facts', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Fist of the Heavens/i)
    expect(endgame.summary).toMatch(/Holy Bolt/)
    expect(endgame.summary).toMatch(/Conviction/)
    expect(endgame.summary).toMatch(/Holy Shield/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Fist of the Heavens',
      '20 Holy Bolt',
      '17 Conviction',
      'one point each in Holy Shield, Salvation, Prayer, Cleansing, Defiance, Vigor, Blessed Aim, Concentration and Fanaticism',
      'twelve prerequisite one-pointers',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toContain(
      '20 Fist of the Heavens, 20 Holy Bolt, 20 Conviction, 5 Holy Shock and 21 one-pointers, for 86 points with all quest rewards.',
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/Holy Shock to 20/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Resist Fire and Resist Lightning in pairs/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 in Nightmare and 4 in Hell')
    expect(endgame.skillPlan.remaining).toContain('3 in Conviction')
    expect(endgame.skillPlan.remaining).toContain('5 in Holy Shock')
    expect(endgame.skillPlan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(endgame.skillPlan.remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Maxroll prints Fist of the Heavens, Holy Bolt, Holy Shock, then Conviction/)
    expect(endgame.skillPlan.differenceNote).toMatch(/skill level 25 cap/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Paladin leveling guide/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)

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
      '47 at level 75 (22 allocated), 86 for Spirit Sacred Targe, 89 for Herald of Zakarum, 103 for Divine Scepter or Archon Plate and 125 for Mighty Scepter.',
    )
    expect(targets.Strength.note).toMatch(/Strength only unlocks gear/)
    expect(targets.Strength.note).toMatch(/22 points/)
    expect(targets.Dexterity.target).toBe(
      '115 at level 75 (95 allocated) for about 75% Chance to Block with Holy Shield on, plus gear needs such as Flail 35 and Bone Knife 75.',
    )
    expect(targets.Dexterity.note).toMatch(/No source gives an exact Dexterity number for 75% block/)
    expect(targets.Dexterity.note).toMatch(/65-67% block/)
    expect(targets.Dexterity.note).toMatch(/Check the character screen with Holy Shield active/)
    expect(targets.Vitality.target).toBe(
      '283 at level 75 (258 allocated, including the 5 Normal Lam Esen points); every spare point goes here.',
    )
    expect(targets.Vitality.note).toContain('3 life per point plus 2 life per level')
    expect(targets.Vitality.note).toContain('10 Nightmare and Hell Lam Esen points')
    expect(targets.Vitality.note).toContain('5 per difficulty')
    expect(targets.Energy.target).toBe('Base 15; 0 points after the level 50 respec.')
    expect(targets.Energy.note).toMatch(/early 5 points refund at the level 50 respec/)
    expect(targets.Energy.note).toContain('Spirit at 89-112 mana')
    expect(targets.Energy.note).toContain('Lore')
    expect(targets.Energy.note).toContain('Insight Meditation aura')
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
        if (option.requiredStrength === 0) {
          expect(
            /0 Str|no Str or Dex|no Strength/i.test(option.requirement),
            `${context} zero Strength requirement text`,
          ).toBe(true)
        }
        if (option.requiredDexterity === 0) {
          expect(
            /0 Dex|no Str or Dex|no Dexterity/i.test(option.requirement),
            `${context} zero Dexterity requirement text`,
          ).toBe(true)
        }
      }
    }

    expect(endgameOption('weapon', 'Spirit', 'budget')).toMatchObject({
      base: 'Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        'Crystal Sword: 43 Str / Broad Sword: 48 Str / Long Sword: 55 Str and 39 Dex; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Suicide Branch', 'budget')).toMatchObject({
      base: 'Burnt Wand',
      requirement: 'Burnt Wand: 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Wizardspike', 'budget')).toMatchObject({
      base: 'Bone Knife',
      requirement: 'Bone Knife: 38 Str / 75 Dex / level 43; Wizardspike requires level 61',
      requiredStrength: 38,
      requiredDexterity: 75,
    })
    expect(endgameOption('weapon', 'Heart of the Oak', 'mid')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requirement: 'Flail: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', 'Hand of Blessed Light', 'mid')).toMatchObject({
      base: 'Divine Scepter',
      requirement: 'Divine Scepter: 103 Str / level 25; Hand of Blessed Light requires level 42',
      requiredStrength: 103,
    })
    expect(endgameOption('weapon', 'Rose Branded War Scepter of the Apprentice', 'best')).toMatchObject(
      {
        base: 'War Scepter',
        requirement: 'War Scepter: 55 Str; magic War Scepter with +2 Paladin skills and 20% FCR',
        requiredStrength: 55,
      },
    )
    expect(endgameOption('weapon', "Heaven's Light", 'best')).toMatchObject({
      base: 'Mighty Scepter',
      requirement: "Mighty Scepter: 125 Str / 65 Dex / level 46; Heaven's Light requires level 61",
      requiredStrength: 125,
      requiredDexterity: 65,
    })
    expect(endgameOption('weapon', "Astreon's Iron Ward", 'best')).toMatchObject({
      base: 'Caduceus',
      requirement: "Caduceus: 97 Str / 70 Dex / level 66; Astreon's Iron Ward requires level 60",
      requiredStrength: 97,
      requiredDexterity: 70,
    })

    expect(endgameOption('offhand', "Ancients' Pledge", 'budget')).toMatchObject({
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
      requirement:
        "3-socket Paladin shield: Targe 16 / Rondache 26 / Heraldic 40 / Aerin 50 / Crown 65 Str; Ancients' Pledge requires level 21",
    })
    expect(endgameOption('offhand', 'Spirit', 'budget')).toMatchObject({
      base: 'Heraldic Shield',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        'Heraldic Shield 40 / Akaran Targe 44 / Akaran Rondache 59 / Protector Shield 69 Str; Spirit requires level 25',
      requiredStrength: 40,
    })
    expect(endgameOption('offhand', 'Spirit', 'mid')).toMatchObject({
      base: 'Sacred Targe',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    })
    expect(endgameOption('offhand', 'Herald of Zakarum', 'mid')).toMatchObject({
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    })
    expect(endgameOption('offhand', 'Spirit Sacred Targe', 'best')).toMatchObject({
      base: 'Sacred Targe',
      runewordId: 'spirit',
      sockets: 4,
      requiredStrength: 86,
    })
    expect(endgameOption('offhand', 'Herald of Zakarum', 'best')).toMatchObject({
      base: 'Gilded Shield',
      requiredStrength: 89,
    })

    expect(endgameOption('helm', 'Lore', 'budget')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
      requirement:
        '2-socket helm: Cap 0 / Skull Cap 15 / Helm 26 / Mask 23 Str; Lore requires level 27',
    })
    expect(endgameOption('helm', 'Harlequin Crest', 'mid')).toMatchObject({
      base: 'Shako',
      requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(endgameOption('helm', "Griffon's Eye", 'best')).toMatchObject({
      base: 'Diadem',
      requirement: "Diadem: 0 Str / level 64; Griffon's Eye requires level 76",
      requiredStrength: 0,
    })
    expect(endgameOption('helm', 'Crown of Ages', 'best')).toMatchObject({
      base: 'Corona',
      requirement: 'Corona: 174 Str / level 66; Crown of Ages requires level 82',
      requiredStrength: 174,
    })

    expect(endgameOption('body', 'Stealth', 'budget')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
      requirement:
        '2-socket body armor: Quilted 12 / Leather 15 / Hard Leather 20 / Breast 30 Str; Stealth requires level 17',
    })
    expect(endgameOption('body', 'Smoke', 'budget')?.requirement).toMatch(/Smoke requires level 37/)
    expect(endgameOption('body', "Skullder's Ire", 'mid')).toMatchObject({
      base: 'Russet Armor',
      requirement: "Russet Armor: 97 Str / level 25; Skullder's Ire requires level 42",
      requiredStrength: 97,
    })
    expect(endgameOption('body', 'Principle', 'mid')).toMatchObject({
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor: Breast Plate 30 / Light Plate 41 / Mage Plate 55 Str; Principle requires level 53',
      requiredStrength: 30,
    })
    expect(endgameOption('body', 'Enigma', 'best')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      sockets: 3,
      requirement:
        '3-socket body armor: Mage Plate 55 / Dusk Shroud 77 / Wyrmhide 84 / Archon Plate 103 Str; Enigma requires level 65',
      requiredStrength: 55,
    })

    expect(endgameOption('gloves', 'Bloodfist', 'budget')).toMatchObject({
      base: 'Heavy Gloves',
      requirement: 'Heavy Gloves: no Str or Dex requirement; Bloodfist requires level 9',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('gloves', 'Magefist', 'mid')).toMatchObject({
      base: 'Light Gauntlets',
      requirement: 'Light Gauntlets: 45 Str; Magefist requires level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws", 'best')).toMatchObject({
      base: 'Heavy Bracers',
      requirement: "Heavy Bracers: 58 Str / level 25; Trang-Oul's Claws requires level 45",
      requiredStrength: 58,
    })

    expect(endgameOption('belt', "Tal Rasha's Fire-Spun Cloth", 'mid')).toMatchObject({
      base: 'Mesh Belt',
      requirement: "Mesh Belt: 58 Str / level 25; Tal Rasha's Fire-Spun Cloth requires level 53",
      requiredStrength: 58,
    })
    expect(endgameOption('belt', 'Arachnid Mesh', 'best')).toMatchObject({
      base: 'Spiderweb Sash',
      requirement: 'Spiderweb Sash: 50 Str / level 46; Arachnid Mesh requires level 80',
      requiredStrength: 50,
    })
    expect(endgameOption('belt', "Gheed's Wager", 'best')).toMatchObject({
      base: 'Troll Belt',
      requirement: "Troll Belt: 151 Str / level 62; Gheed's Wager requires level 71",
      requiredStrength: 151,
    })

    expect(endgameOption('boots', 'Waterwalk', 'budget')).toMatchObject({
      base: 'Sharkskin Boots',
      requirement: 'Sharkskin Boots: 47 Str / level 25; Waterwalk requires level 32',
      requiredStrength: 47,
    })
    expect(endgameOption('boots', 'Sandstorm Trek', 'mid')).toMatchObject({
      base: 'Scarabshell Boots',
      requirement: 'Scarabshell Boots: 91 Str / level 49; Sandstorm Trek requires level 64',
      requiredStrength: 91,
    })
    expect(endgameOption('boots', 'War Traveler', 'best')).toMatchObject({
      base: 'Battle Boots',
      requirement: 'Battle Boots: 95 Str / level 25; War Traveler requires level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('boots', 'Gore Rider', 'best')).toMatchObject({
      base: 'War Boots',
      requirement:
        'War Boots: 125 Str (94 effective with 25% reduced requirements) / level 25; Gore Rider requires level 47',
      requiredStrength: 94,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope", 'best')).toMatchObject({
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'The Stone of Jordan', 'mid')).toMatchObject({
      requirement: 'No Str or Dex requirement; The Stone of Jordan requires level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Black Cleft or Renewed Black Cleft', 'best')).toMatchObject({
      requirement: 'Charm: no Str or Dex requirement; Black Cleft requires level 75',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms', 'best')).toMatchObject({
      base: 'War Scepter',
      runewordId: 'call-to-arms',
      sockets: 5,
      requirement: 'War Scepter: 55 Str; Call to Arms requires level 57',
      requiredStrength: 55,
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
    expect(endgameOption('merc-weapon', 'Insight in a Thresher', 'mid')).toMatchObject({
      base: 'Thresher',
      requirement: 'Thresher: 152 Str / 118 Dex / level 53; Insight requires level 27',
    })
    expect(endgameOption('merc-weapon', 'Insight in a Giant Thresher', 'best')).toMatchObject({
      base: 'Giant Thresher',
      runewordId: 'insight',
      sockets: 4,
      requirement: 'Giant Thresher: 188 Str / 140 Dex / level 66; Insight requires level 27',
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll", 'best')).toMatchObject({
      base: 'Thresher',
      requirement: "Thresher: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
    })
    expect(endgameOption('merc-armor', 'Treachery', 'mid')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'treachery',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Treachery', 'mid')?.requirement).toMatch(
      /Treachery requires level 43/,
    )
    expect(endgameOption('merc-armor', 'Duress', 'mid')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'duress',
      sockets: 3,
    })
    expect(endgameOption('merc-armor', 'Fortitude', 'best')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'fortitude',
      sockets: 4,
    })
    expect(endgameOption('merc-armor', 'Fortitude', 'best')?.requirement).toMatch(
      /Fortitude requires level 59/,
    )
    expect(endgameOption('merc-helm', 'Bulwark', 'budget')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'bulwark',
      sockets: 3,
      requirement:
        '3-socket helm: Mask 23 / Crown 55 / Great Helm 63 / Winged Helm 115 Str; Bulwark requires level 35',
    })
    expect(endgameOption('merc-helm', 'Cure', 'budget')?.runewordId).toBe('cure')
    expect(endgameOption('merc-helm', 'Temper', 'budget')?.runewordId).toBe('temper')
    expect(endgameOption('merc-helm', 'Ground', 'budget')?.runewordId).toBe('ground')
    expect(endgameOption('merc-helm', "Andariel's Visage", 'best')).toMatchObject({
      base: 'Demonhead',
      requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83",
    })
    expect(endgameOption('merc-helm', "Kira's Guardian", 'best')).toMatchObject({
      base: 'Tiara',
      requirement: "Tiara: 0 Str / level 52; Kira's Guardian requires level 77",
    })

    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary with Might aura.')
    expect(endgame.mercenary.note).toMatch(/Hire from Greiz in Act 2 Nightmare/)
    expect(endgame.mercenary.note).toMatch(/Might adds mercenary damage/)
    expect(endgame.mercenary.note).toMatch(/Insight supplies Meditation/)
    expect(endgame.mercenary.note).toMatch(/max resistances, life leech, defense or damage reduction/)
    expect(endgame.mercenary.differenceNote).toMatch(
      /Maxroll's Mercenary tab picks Might while its Starter variant text says Holy Freeze/,
    )
    expect(endgame.mercenary.differenceNote).toMatch(/Both carry Insight/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)
  })

  it('lists sourced breakpoints, farming spots and notes', () => {
    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Chance to Block',
    ])
    const breakpoints = Object.fromEntries(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].target).toBe(
      '75% FCR for 10 frames; 125% FCR for 9 frames.',
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].note).toContain(
      'Aim for at least 75% FCR; two Spirits plus one 10% FCR piece reaches 76%.',
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].note).toMatch(/125% later/)
    expect(breakpoints['Faster Hit Recovery (FHR)'].target).toBe('48% FHR for 5 frames.')
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toContain(
      'One Spirit gives 55% FHR, so the Spirit sword covers the target on its own.',
    )
    expect(breakpoints['Faster Block Rate (FBR)'].target).toBe(
      'No extra FBR needed with Holy Shield active.',
    )
    expect(breakpoints['Faster Block Rate (FBR)'].note).toContain(
      'Holy Shield reduces the block animation to 2 frames through a hidden mechanic.',
    )
    expect(breakpoints['Chance to Block'].target).toBe(
      '75% Chance to Block with Holy Shield active.',
    )
    expect(breakpoints['Chance to Block'].note).toContain(
      'the plan has 115 Dexterity at level 75',
    )
    expect(breakpoints['Chance to Block'].note).toContain('65-67% block')
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
    }
    for (const name of [
      'Faster Cast Rate (FCR)',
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
        (ref) => ref.sourceId === 'maxroll-fist-of-the-heavens-paladin',
      ),
    ).toBe(true)

    expect(endgame.farmingSpots).toHaveLength(21)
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
    }
    expect(endgame.farmingSpots.filter((farm) => farm.starter)).toHaveLength(11)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-mausoleum')?.starter).toBe(
      true,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-countess')?.starter).toBe(
      true,
    )
    expect(
      endgame.farmingSpots.find((farm) => farm.id === 'endgame-ancient-tunnels')?.starter,
    ).toBe(true)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-chaos')?.starter).toBe(true)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-mephisto')?.starter).toBeUndefined()
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-mephisto')?.why).toMatch(
      /not starter-friendly/i,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-stony-tomb')?.starter).toBeUndefined()
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-nihlathak')?.why).toMatch(
      /Nature's Peace/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-baal')?.why).toMatch(
      /demon or undead/,
    )

    expect(endgame.notes).toHaveLength(14)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'endgame note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    expect(noteTitles).toEqual([
      'FoH-first route vs Maxroll leveling',
      'Skill order deviation',
      'Respec level and points',
      'Mercenary aura',
      'Conviction cap',
      'Fist of the Heavens cast delay',
      'FHR and block targets',
      'Mephisto and the starter table',
      'Wave 2 and magic immunes',
      'Softcore vs Hardcore',
      'Paladin base Strength',
      'Ubers and the Tri-Brid',
      'Terror Zones and sunder charms',
      'Missing RotW item data',
    ])
    const notesByTitle = Object.fromEntries(endgame.notes.map((note) => [note.title, note]))
    expect(notesByTitle['FoH-first route vs Maxroll leveling'].text).toContain(
      'levels with Holy Bolt from level 6',
    )
    expect(notesByTitle['Respec level and points'].text).toContain('level 49 or 50')
    expect(notesByTitle['Respec level and points'].text).toContain('level 50')
    expect(notesByTitle['Conviction cap'].text).toMatch(/skill level 25 including \+skills/)
    expect(notesByTitle['Conviction cap'].text).toMatch(/-150% resistance cap/)
    expect(notesByTitle['Fist of the Heavens cast delay'].text).toContain('0.4 second')
    expect(notesByTitle['Fist of the Heavens cast delay'].text).toContain('1 second')
    expect(notesByTitle['FHR and block targets'].text).toContain('75% Chance to Block')
    expect(notesByTitle['FHR and block targets'].text).toContain('65-67% block')
    expect(notesByTitle['Mephisto and the starter table'].text).toMatch(/farming table wins/)
    expect(notesByTitle['Wave 2 and magic immunes'].text).toMatch(/Holy Bolt damages undead/)
    expect(notesByTitle['Softcore vs Hardcore'].text).toMatch(/75% block and full damage/)
    expect(notesByTitle['Paladin base Strength'].text).toContain('25')
    expect(notesByTitle['Ubers and the Tri-Brid'].text).toMatch(/300 resistances/)
    expect(notesByTitle['Terror Zones and sunder charms'].text).toMatch(/Black Cleft/)
    expect(notesByTitle['Missing RotW item data'].text).toMatch(/Spectral Shard/)
  })

  it('reuses the shared howToUse on the endgame page and includes gear guide sources', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.buildId).toBe('fist-of-heavens-paladin-sc')
    expect(endgamePage.buildName).toBe('Fist of Heavens Paladin')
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
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgamePage.gearGuide.priorities.flatMap((item) => item.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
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
