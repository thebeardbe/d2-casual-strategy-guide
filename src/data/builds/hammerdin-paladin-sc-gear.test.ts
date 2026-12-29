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

function requireHammerdin(): CharacterBuild {
  const build = findBuildById('hammerdin-paladin-sc')
  if (!build) throw new Error('Missing hammerdin-paladin-sc build')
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

const build = requireHammerdin()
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

describe('hammerdin-paladin-sc item requirements', () => {
  it('holds the d2data numbers used by the gear plan', () => {
    expect(ITEM_REQUIREMENTS['Scimitar']).toMatchObject({ reqstr: 0, reqdex: 21 })
    expect(ITEM_REQUIREMENTS['Scepter']).toMatchObject({ reqstr: 25 })
    expect(ITEM_REQUIREMENTS['Crystal Sword']).toMatchObject({ reqstr: 43, reqdex: 0 })
    expect(ITEM_REQUIREMENTS['Broad Sword']).toMatchObject({ reqstr: 48 })
    expect(ITEM_REQUIREMENTS['Long Sword']).toMatchObject({ reqstr: 55, reqdex: 39 })
    expect(ITEM_REQUIREMENTS['Flail']).toMatchObject({ reqstr: 41, reqdex: 35 })
    expect(ITEM_REQUIREMENTS['Sacred Targe']).toMatchObject({
      reqstr: 86,
      levelreq: 47,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Gilded Shield']).toMatchObject({ reqstr: 89, levelreq: 38 })
    expect(ITEM_REQUIREMENTS['Akaran Targe']).toMatchObject({ reqstr: 44, levelreq: 26 })
    expect(ITEM_REQUIREMENTS['Monarch']).toMatchObject({ reqstr: 156, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Shako']).toMatchObject({ reqstr: 50, levelreq: 43 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toMatchObject({
      reqstr: 25,
      reqdex: 136,
      levelreq: 54,
    })
    expect(ITEM_REQUIREMENTS['Thresher']).toMatchObject({ reqstr: 152, reqdex: 118 })
    expect(ITEM_REQUIREMENTS['Colossus Voulge']).toMatchObject({ reqstr: 210, reqdex: 55 })
    expect(ITEM_REQUIREMENTS['Cryptic Axe']).toMatchObject({ reqstr: 165, reqdex: 103 })

    expect(formatItemRequirement('Crystal Sword')).toBe('43 Str')
    expect(formatItemRequirement('Long Sword')).toBe('55 Str / 39 Dex')
    expect(formatItemRequirement('Sacred Targe')).toBe('86 Str / level 47')
    expect(formatItemRequirement('Monarch')).toBe('156 Str / level 54')
    expect(baseRequirement('4-socket Crystal Sword')).toEqual({
      requirement: '43 Str',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(baseRequirement('4-socket Sacred Targe')).toEqual({
      requirement: '86 Str / level 47',
      requiredStrength: 86,
      requiredDexterity: 0,
    })
  })
})

describe('hammerdin-paladin-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirement text and a stat check', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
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
        expect(resolved.sockets, `${context} sockets`).toBe(
          findRunewordById(resolved.runewordId)?.sockets,
        )
      }
    }
  })

  it('resolves key milestones from the d2data base values', () => {
    expect(milestoneAt(3, 'Scepter')).toMatchObject({
      base: 'Scepter',
      requirement: 'Scepter: 25 Str',
      requiredStrength: 25,
    })
    expect(milestoneAt(7, 'Blood Crescent (Scimitar)')).toMatchObject({
      base: 'Scimitar',
      requirement: 'Scimitar: 21 Dex; Blood Crescent requires level 7',
      requiredDexterity: 21,
      optional: true,
    })
    expect(milestoneAt(13, 'Steel')).toMatchObject({
      base: '2-socket Scimitar',
      runewordId: 'steel',
      sockets: 2,
      requirement: 'Scimitar: 21 Dex; Steel requires level 13',
      requiredDexterity: 21,
    })
    expect(milestoneAt(17, 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      sockets: 2,
    })
    expect(milestoneAt(17, 'Stealth')?.requirement).toMatch(/Quilted 12/)
    expect(milestoneAt(17, 'Stealth')?.requirement).toMatch(/Stealth requires level 17/)
    expect(milestoneAt(17, 'Stealth')?.statCheck).toMatch(/At level 17 you have 25 Strength/)

    expect(milestoneAt(21, "Ancients' Pledge")).toMatchObject({
      base: '3-socket Paladin shield',
      runewordId: 'ancients-pledge',
      sockets: 3,
    })
    expect(milestoneAt(21, "Ancients' Pledge")?.requirement).toMatch(/Targe 16/)
    expect(milestoneAt(21, "Ancients' Pledge")?.requirement).toMatch(/Crown 65/)
    expect(milestoneAt(21, "Ancients' Pledge")?.requirement).toMatch(/requires level 21/)
    expect(milestoneAt(21, "Ancients' Pledge")?.statCheck).toMatch(
      /At level 21 you have 43 Strength/,
    )
    expect(milestoneAt(21, "Ancients' Pledge")?.statCheck).toMatch(/this runeword needs 3/)

    expect(milestoneAt(24, 'Staff of Teleportation')).toMatchObject({
      base: 'Battle Staff',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(24, 'Staff of Teleportation')?.requirement).toMatch(
      /no Str or Dex requirement/,
    )
    expect(milestoneAt(24, 'Staff of Teleportation')?.requirement).toMatch(/level 24/)

    expect(milestoneAt(25, 'Spirit')).toMatchObject({
      base: 'Crystal Sword',
      runewordId: 'spirit',
      sockets: 4,
      requirement:
        'Crystal Sword: 43 Str / Broad Sword: 48 Str / Long Sword: 55 Str and 39 Dex; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(milestoneAt(25, 'Spirit')?.statCheck).toMatch(/meets 43 Strength/)
    expect(milestoneAt(25, "Natalya's Soul")).toMatchObject({
      base: 'Mesh Boots',
      requirement: "Mesh Boots: 65 Str / level 25; Natalya's Soul requires level 25",
      requiredStrength: 65,
      optional: true,
    })

    expect(milestoneAt(27, 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      sockets: 2,
    })
    expect(milestoneAt(27, 'Lore')?.requirement).toMatch(/Cap 0/)
    expect(milestoneAt(27, 'Lore')?.requirement).toMatch(/Lore requires level 27/)
    expect(milestoneAt(27, 'Lore')?.statCheck).toMatch(/At level 27 you have 43 Strength/)

    expect(milestoneAt(27, 'Insight')).toMatchObject({
      base: '4-socket polearm',
      runewordId: 'insight',
      sockets: 4,
    })
    expect(milestoneAt(27, 'Insight')?.requirement).toMatch(/Thresher 152 Str and 118 Dex/)
    expect(milestoneAt(27, 'Insight')?.requirement).toMatch(/Insight requires level 27/)

    expect(milestoneAt(31, 'Spirit Targe (first)')).toMatchObject({
      base: 'Akaran Targe',
      runewordId: 'spirit',
      sockets: 4,
      requiredStrength: 44,
    })
    expect(milestoneAt(31, 'Spirit Targe (first)')?.statCheck).toMatch(/short of 44 Strength/)
    expect(milestoneAt(31, 'Spirit Targe (first)')?.statCheck).toMatch(
      /Move 1 point from Vitality into Strength/,
    )

    expect(milestoneAt(42, 'Herald of Zakarum')).toMatchObject({
      base: 'Gilded Shield',
      requirement: 'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    })
    expect(milestoneAt(47, 'Spirit Sacred Targe')).toMatchObject({
      base: 'Sacred Targe',
      runewordId: 'spirit',
      sockets: 4,
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    })
    expect(milestoneAt(47, 'Spirit Sacred Targe')?.statCheck).toMatch(/short of 86 Strength/)
    expect(milestoneAt(47, 'Spirit Sacred Targe')?.statCheck).toMatch(
      /43 points from Vitality into Strength/,
    )

    expect(milestoneAt(55, 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requirement: 'Flail: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(milestoneAt(57, 'Call to Arms War Scepter')).toMatchObject({
      base: 'War Scepter',
      runewordId: 'call-to-arms',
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
    expect(milestoneAt(62, 'Harlequin Crest')).toMatchObject({
      base: 'Shako',
      requirement: 'Shako: 50 Str / level 43; Harlequin Crest requires level 62',
      requiredStrength: 50,
    })
    expect(milestoneAt(65, 'Enigma')).toMatchObject({
      base: '3-socket body armor',
      runewordId: 'enigma',
      sockets: 3,
    })
    expect(milestoneAt(65, 'Enigma')?.requirement).toMatch(/Mage Plate 55/)
    expect(milestoneAt(65, 'Enigma')?.requirement).toMatch(/Enigma requires level 65/)
    expect(milestoneAt(67, "Mara's Kaleidoscope")).toMatchObject({
      base: 'Amulet',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(71, "Gheed's Wager")).toMatchObject({
      base: 'Troll Belt',
      requirement: "Troll Belt: 151 Str / level 62; Gheed's Wager requires level 71",
      requiredStrength: 151,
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
          expect(option.sockets, `${slot.slot} ${option.item} sockets`).toBe(
            findRunewordById(option.runewordId)?.sockets,
          )
        }
      }
    }
    expect(ids.size).toBeGreaterThan(0)
    for (const [id, context] of ids) assertRunewordAvailable(id, context)
  })
})

describe('hammerdin-paladin-sc gear guide config', () => {
  it('uses the shield, scepter and base keep guide with valid priorities and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which shields, scepters and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities).toHaveLength(13)
    expect(guide.keep).toHaveLength(12)
    expect(guide.keepSources.length).toBeGreaterThan(0)
    expect(build.gearPriorities.map((item) => item.name)).toEqual(
      guide.priorities.map((item) => item.name),
    )

    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      '+ to All Skills, Paladin Skills and Combat Skills',
      'Faster Cast Rate: 75% minimum, 125% next',
      'Faster Hit Recovery: at least 86%',
      'Resistances: cap Cold, Fire and Lightning at 75%',
      'Life, Vitality and attributes',
      'Mana, mana per kill and mana regen',
      'Strength and Dexterity only for gear and 75% block',
      'Damage reduction and defense for survivability',
      'Magic Find is optional',
      'Mercenary survivability stats',
      'Movement speed and a teleport staff',
      'Weapon-swap utility',
      'Paladin shield base over Monarch',
    ]) {
      expect(priorityNames, `priority ${name}`).toContain(name)
    }

    for (const priority of guide.priorities) {
      expect(priority.name.trim(), 'priority name').not.toBe('')
      expect(priority.why.trim(), `${priority.name} why`).not.toBe('')
      expect(priority.why, `${priority.name} em-dash`).not.toContain('\u2014')
      expect(priority.sources.length, `${priority.name} sources`).toBeGreaterThan(0)
      for (const ref of priority.sources) {
        expect(sourceById.has(ref.sourceId), `${priority.name} source ${ref.sourceId}`).toBe(true)
      }
    }

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Crystal Sword 43 Str \(preferred\), Broad Sword 48 Str/)
    expect(keepText).toMatch(/Long Sword 55 Str and 39 Dex/)
    expect(keepText).toMatch(/Sacred Targe 86 Str \/ level 47 \/ block 30/)
    expect(keepText).toMatch(/Akaran Targe 44 \/ 26 \/ 10/)
    expect(keepText).toMatch(/Targe 16 Str \/ level 3/)
    expect(keepText).toMatch(/Kite Shield 47 Str/)
    expect(keepText).toMatch(/4-socket Flail \(41 Str and 35 Dex\)/)
    expect(keepText).toMatch(/5-socket War Scepter \(55 Str\)/)
    expect(keepText).toMatch(/Mage Plate 55/)
    expect(keepText).toMatch(/2-socket Cap 0 Str/)
    expect(keepText).toMatch(/Insight \(Ral Tir Tal Sol, level 27\)/)
    expect(keepText).toMatch(/Colossus Voulge 210 Str and 55 Dex/)
    expect(keepText).toMatch(/Magefist Light Gauntlets 45 Str level 23/)
    expect(keepText).toMatch(/Arachnid Mesh Spiderweb Sash 50 Str level 80/)
    expect(keepText).toMatch(/War Traveler Battle Boots 95 Str level 42/)
    expect(keepText).toMatch(/Harlequin Crest Shako 50 Str level 62/)
    expect(keepText).toMatch(/Gheed's Fortune level 62/)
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

describe('hammerdin-paladin-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, breakpoints, farms and notes', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Blessed Hammer/i)
    expect(endgame.summary).toMatch(/Holy Shield/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    for (const phrase of [
      '20 Blessed Hammer',
      '20 Vigor',
      '20 Concentration',
      '11 Blessed Aim',
      'one point each in Charge, Smite, Holy Bolt, Might, Prayer, Defiance and Cleansing',
    ]) {
      expect(endgame.skillPlan.currentAt75, `currentAt75 ${phrase}`).toContain(phrase)
    }
    expect(endgame.skillPlan.finalTarget).toMatch(
      /Max Blessed Hammer, Vigor, Concentration and Blessed Aim/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(
      /one point each in Holy Shield, Cleansing, Redemption, Fanaticism, Smite, Charge, Holy Bolt, Might, Prayer and Defiance/,
    )
    expect(endgame.skillPlan.finalTarget).toMatch(/later points into Resist Lightning/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 in Nightmare and 4 in Hell')
    expect(endgame.skillPlan.remaining).toContain('Blessed Aim 11 to 16')
    expect(endgame.skillPlan.remaining).toMatch(/Holy Shield, Redemption and Fanaticism/)
    expect(endgame.skillPlan.remaining).toContain('86-point setup')
    expect(endgame.skillPlan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(endgame.skillPlan.remaining).toContain('5 per difficulty')
    expect(endgame.skillPlan.remaining).toMatch(/Vitality/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Holy Shield, Redemption or Fanaticism/)
    expect(endgame.skillPlan.differenceNote).toMatch(/MrLlamaSC level 99 advice/)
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
      expect(target.sources.length, `${target.stat} sources`).toBeGreaterThan(0)
    }
    const targets = Object.fromEntries(endgame.statTargets.map((entry) => [entry.stat, entry]))
    expect(targets.Strength.target).toContain(
      '86 for Spirit Sacred Targe, 89 for Herald of Zakarum and 43 at level 75',
    )
    expect(targets.Strength.target).toMatch(/Avoid the 156 Strength Monarch/)
    expect(targets.Strength.note).toMatch(/Strength only unlocks gear/i)
    expect(targets.Strength.note).toContain('18 Strength points for 43 total')
    expect(targets.Dexterity.target).toContain('75% Chance to Block with Holy Shield active')
    expect(targets.Dexterity.target).toContain('Flail 35')
    expect(targets.Dexterity.target).toContain('Bone Knife 75')
    expect(targets.Dexterity.target).toContain('Caduceus 70')
    expect(targets.Dexterity.target).toContain('Phase Blade 136')
    expect(targets.Dexterity.note).toContain('141 Dexterity with Herald of Zakarum at level 99')
    expect(targets.Vitality.target).toContain('357 allocated points for 382 Vitality at level 75')
    expect(targets.Vitality.note).toContain('3 life per point')
    expect(targets.Vitality.note).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(targets.Energy.target).toBe('Base 15; 0 points after the level 19 respec.')
    expect(targets.Energy.note).toMatch(/10 points at levels 12 and 13/)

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
    expect(endgameOption('weapon', 'Heart of the Oak', 'mid')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      sockets: 4,
      requirement: 'Flail: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(endgameOption('weapon', "Astreon's Iron Ward", 'best')).toMatchObject({
      base: 'Caduceus',
      requirement:
        "Caduceus: 97 Str / 70 Dex / level 66; Astreon's Iron Ward requires level 60",
      requiredStrength: 97,
      requiredDexterity: 70,
    })
    expect(endgameOption('offhand', 'Spirit', 'mid')).toMatchObject({
      base: 'Akaran Targe',
      runewordId: 'spirit',
      requiredStrength: 44,
    })
    expect(endgameOption('offhand', 'Spirit', 'best')).toMatchObject({
      base: 'Sacred Targe',
      runewordId: 'spirit',
      requirement: 'Sacred Targe: 86 Str / level 47; Spirit requires level 25',
      requiredStrength: 86,
    })
    expect(endgameOption('offhand', 'Herald of Zakarum', 'best')).toMatchObject({
      base: 'Gilded Shield',
      requirement:
        'Gilded Shield: 89 Str / level 38; Herald of Zakarum requires level 42',
      requiredStrength: 89,
    })
    expect(endgameOption('offhand', 'Phoenix', 'best')?.requirement).toBe(
      'Sacred Targe: 86 Str / level 47; Phoenix requires level 65',
    )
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
    expect(endgameOption('body', 'Enigma', 'best')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      sockets: 3,
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Enigma', 'best')?.requirement).toMatch(/Mage Plate 55/)
    expect(endgameOption('body', 'Enigma', 'best')?.requirement).toMatch(
      /Enigma requires level 65/,
    )
    expect(endgameOption('gloves', 'Magefist', 'mid')).toMatchObject({
      base: 'Light Gauntlets',
      requirement: 'Light Gauntlets: 45 Str; Magefist requires level 23',
      requiredStrength: 45,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord", 'mid')).toMatchObject({
      base: 'Mithril Coil',
      requirement:
        "Mithril Coil: 106 Str / level 56; Verdungo's Hearty Cord requires level 63",
      requiredStrength: 106,
    })
    expect(endgameOption('boots', 'War Traveler', 'best')).toMatchObject({
      base: 'Battle Boots',
      requirement: 'Battle Boots: 95 Str / level 25; War Traveler requires level 42',
      requiredStrength: 95,
    })
    expect(endgameOption('amulet', "Mara's Kaleidoscope", 'mid')).toMatchObject({
      requirement: "No Str or Dex requirement; Mara's Kaleidoscope requires level 67",
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('ring', 'The Stone of Jordan', 'mid')).toMatchObject({
      requirement: 'No Str or Dex requirement; The Stone of Jordan requires level 29',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(endgameOption('charms', 'Black Cleft or Renewed Black Cleft', 'best')).toMatchObject(
      {
        requirement: 'Charm: no Str or Dex requirement; Black Cleft requires level 75',
        requiredStrength: 0,
        requiredDexterity: 0,
      },
    )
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
      /Thresher 152 Str and 118 Dex/,
    )
    expect(endgameOption('merc-weapon', 'Insight', 'budget')?.requirement).toMatch(
      /Insight requires level 27/,
    )
    expect(endgameOption('merc-armor', 'Fortitude', 'best')?.requirement).toMatch(
      /Fortitude requires level 59/,
    )
    expect(endgameOption('merc-helm', "Andariel's Visage", 'best')).toMatchObject({
      base: 'Demonhead',
      requirement: "Demonhead: 102 Str / level 55; Andariel's Visage requires level 83",
    })

    expect(endgame.mercenary.choice).toBe(
      'Act 2 Desert Mercenary with Holy Freeze aura.',
    )
    expect(endgame.mercenary.note).toMatch(/Holy Freeze slows packs/)
    expect(endgame.mercenary.note).toMatch(/Insight supplies Meditation/)
    expect(endgame.mercenary.note).toMatch(/Greiz/)
    expect(endgame.mercenary.differenceNote).toMatch(
      /MrLlamaSC says Holy Freeze is preferred and Might is acceptable/,
    )
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Chance to Block',
    ])
    const breakpoints = Object.fromEntries(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].target).toContain(
      '75% FCR for 10 frames; 125% FCR for 9 frames.',
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].note).toContain(
      'Two Spirits plus 30% FCR jewellery reach 80% minimum',
    )
    expect(breakpoints['Faster Hit Recovery (FHR)'].target).toContain('86% FHR for 4 frames')
    expect(breakpoints['Faster Hit Recovery (FHR)'].target).toContain('48% FHR for 5 frames')
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toContain('55% FHR')
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toContain('110%')
    expect(breakpoints['Faster Block Rate (FBR)'].note).toContain(
      'reduces the block animation to 2 frames',
    )
    expect(breakpoints['Chance to Block'].target).toContain(
      '75% Chance to Block with Holy Shield active',
    )
    expect(breakpoints['Chance to Block'].note).toContain(
      '141 Dexterity with Herald of Zakarum at level 99',
    )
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
        breakpoints[name].sources.some((ref) => ref.sourceId === 'maxroll-breakpoints-animations'),
        `${name} cites the breakpoints resource`,
      ).toBe(true)
    }
    expect(
      breakpoints['Chance to Block'].sources.some(
        (ref) => ref.sourceId === 'mrllama-zealot-block-guide',
      ),
    ).toBe(true)

    expect(endgame.farmingSpots).toHaveLength(19)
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
    expect(endgame.farmingSpots.filter((farm) => farm.starter).length).toBe(11)
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-chaos')?.why).toMatch(
      /150% damage to demons and undead/,
    )
    expect(endgame.farmingSpots.find((farm) => farm.id === 'endgame-nihlathak')?.why).toMatch(
      /Nature's Peace/,
    )

    expect(endgame.notes).toHaveLength(10)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'endgame note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Respec level and allocation conflict',
      'Leveling vs endgame skill plan',
      'Spirit shield base and Herald of Zakarum',
      'Mercenary aura',
      '75% vs 125% FCR arithmetic',
      'Magic immunes and Wave 2 Unravelers',
      'Terror Zones, Sunder and RotW upgrades',
      'Softcore vs Hardcore',
      'Magic Find variant',
      'Patch 2.6 helm runewords',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
    const notesByTitle = Object.fromEntries(endgame.notes.map((note) => [note.title, note]))
    expect(notesByTitle['Respec level and allocation conflict'].text).toContain(
      'Maxroll puts the respec at level 19',
    )
    expect(notesByTitle['Leveling vs endgame skill plan'].text).toContain(
      'reaches 78 points at level 75',
    )
    expect(notesByTitle['75% vs 125% FCR arithmetic'].text).toMatch(/sums to 100%/)
    expect(notesByTitle['Magic immunes and Wave 2 Unravelers'].text).toMatch(
      /Renewed Black Cleft/,
    )
  })

  it('omits questPointScope and reuses the shared howToUse on the endgame page', () => {
    expect(endgamePage).not.toHaveProperty('questPointScope')
    expect(endgamePage.buildId).toBe('hammerdin-paladin-sc')
    expect(endgamePage.buildName).toBe('Hammerdin Paladin')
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

  it('describes level 75 Dexterity from the actual 20 total, not the refunded Scimitar point', () => {
    const level75 = pages[74]
    const dexTarget = endgame.statTargets.find((target) => target.stat === 'Dexterity')
    expect(level75.characterStats.dexterity).toBe(20)
    expect(dexTarget?.target).toContain('75% Chance to Block with Holy Shield active')
    expect(dexTarget?.note).toMatch(/level 75 plan keeps base 20 with 0 allocated Dexterity/i)
    expect(dexTarget?.note).not.toMatch(/level 75 plan keeps base 20 plus the Scimitar point/i)
  })
})
