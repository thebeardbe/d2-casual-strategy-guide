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
  label?: string
  url?: string
  at?: number
  derived?: boolean
  note?: string
}

function requireSummonDruid(): CharacterBuild {
  const build = findBuildById('summon-druid-sc')
  if (!build) throw new Error('Missing summon-druid-sc build')
  return build
}

function refKey(ref: ResolvedRefLike): string {
  return `${ref.sourceId}|${ref.at ?? ''}|${ref.derived ? '1' : '0'}|${ref.note ?? ''}`
}

const build = requireSummonDruid()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const endgame = endgamePage.endgame

function assertResolvedRefs(refs: ResolvedRefLike[], context: string): void {
  expect(refs.length, `${context} sources`).toBeGreaterThan(0)
  for (const ref of refs) {
    const source = sourceById.get(ref.sourceId)
    expect(source, `${context} source ${ref.sourceId}`).toBeDefined()
    if (!source) continue
    if (ref.label !== undefined) {
      expect(ref.label).toBe(source.label)
      expect(ref.label.trim(), `${context} label`).not.toBe('')
    }
    if (ref.url !== undefined) {
      expect(ref.url, `${context} url`).toMatch(/^https?:\/\//)
      expect(() => new URL(ref.url as string), `${context} url parses`).not.toThrow()
    }
    if (ref.at !== undefined) {
      expect(source.kind, `${context} timestamped video source`).toBe('video')
      if (ref.url !== undefined) {
        expect(ref.url.endsWith(`&t=${ref.at}s`), `${context} url ${ref.url}`).toBe(true)
      }
    }
  }
}

const ZERO_REQUIREMENT = /no (?:Strength or Dexterity|Str or Dex) requirement/i

function assertConcreteRequirement(requirement: string, context: string): void {
  expect(requirement.trim(), `${context} requirement`).not.toBe('')
  expect(requirement, `${context} tooltip placeholder`).not.toMatch(/check the item tooltip/i)
  expect(requirement, `${context} unpinned placeholder`).not.toMatch(/No single base is pinned/i)
  if (!ZERO_REQUIREMENT.test(requirement)) {
    expect(requirement, `${context} numeric requirement`).toMatch(/\d/)
  }
}

function assertRunewordValid(runewordId: string, context: string): void {
  const word = findRunewordById(runewordId)
  expect(word, `${context} runeword ${runewordId}`).toBeDefined()
  if (!word) return
  for (const version of build.versions) {
    expect(word.versions, `${context} ${runewordId} available in ${version}`).toContain(version)
  }
}

function endgameOption(slotId: string, item: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
}

function milestoneAt(level: number, item: string) {
  return pages[level - 1].gear.find((entry) => entry.item === item)
}

describe('summon-druid-sc item requirements', () => {
  it('holds the d2data numbers for the Druid, sword, shield and polearm bases', () => {
    expect(ITEM_REQUIREMENTS['Dusk Shroud'].gemsockets).toBe(4)
    expect(ITEM_REQUIREMENTS['Crystal Sword'].reqstr).toBe(43)
    expect(ITEM_REQUIREMENTS['Broad Sword'].reqstr).toBe(48)
    expect(ITEM_REQUIREMENTS['Long Sword']).toEqual({ reqstr: 55, reqdex: 39, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Large Shield'].reqstr).toBe(34)
    expect(ITEM_REQUIREMENTS['Kite Shield'].reqstr).toBe(47)
    expect(ITEM_REQUIREMENTS['Monarch']).toMatchObject({
      reqstr: 156,
      reqdex: 0,
      levelreq: 54,
      gemsockets: 4,
    })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Dusk Shroud']).toMatchObject({ reqstr: 77, levelreq: 49 })
    expect(ITEM_REQUIREMENTS['Mage Plate'].gemsockets).toBe(3)
    expect(ITEM_REQUIREMENTS['Flail']).toEqual({ reqstr: 41, reqdex: 35, levelreq: 0 })
    expect(ITEM_REQUIREMENTS['Monarch'].gemsockets).toBe(4)
    expect(ITEM_REQUIREMENTS['Phase Blade']).toEqual({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Bill']).toMatchObject({ reqstr: 95, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Thresher']).toMatchObject({
      reqstr: 152,
      reqdex: 118,
      levelreq: 53,
    })
    expect(ITEM_REQUIREMENTS['Thresher'].reqdex).toBe(118)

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
    expect(runewordRequirement('Flail', 'heart-of-the-oak', 4)).toEqual({
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(runewordRequirement('Mage Plate', 'enigma', 3)).toEqual({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
      requiredDexterity: 0,
    })
    expect(baseRequirement('staff with Teleport charges')).toEqual({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
  })
})

describe('summon-druid-sc gear milestones and stat checks', () => {
  it('gives every gear milestone concrete requirements, stat checks, sources and valid runewords', () => {
    expect(build.milestones.gear.length).toBeGreaterThan(0)
    for (const milestone of build.milestones.gear) {
      const page = pages[milestone.level - 1]
      const resolved = page.gear.find(
        (item) => item.item === milestone.item && item.slot === milestone.slot,
      )
      expect(resolved, `level ${milestone.level} ${milestone.item}`).toBeDefined()
      if (!resolved) continue
      const context = `level ${milestone.level} ${resolved.item}`
      assertConcreteRequirement(resolved.requirement, context)
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.statCheck, `${context} placeholder statCheck`).not.toMatch(
        /No single base is pinned/i,
      )
      assertResolvedRefs(resolved.sources, context)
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
        assertRunewordValid(resolved.runewordId, context)
        if (resolved.sockets !== undefined) {
          expect(resolved.sockets, `${context} sockets`).toBe(
            findRunewordById(resolved.runewordId)?.sockets,
          )
        }
      }
    }
  })

  it('resolves key milestones from the d2data base values and planned stats', () => {
    expect(milestoneAt(5, 'Druid pelt with +skills')).toMatchObject({
      base: 'Wolf Head',
      requirement: 'Wolf Head base: 16 Str / level 3',
      requiredStrength: 16,
      derived: true,
    })
    expect(milestoneAt(5, '2-socket gray body armor')).toMatchObject({
      base: '2-socket body armor',
      sockets: 2,
      derived: true,
    })
    expect(milestoneAt(5, '2-socket gray helm')).toMatchObject({
      base: '2-socket helm',
      sockets: 2,
      derived: true,
    })

    expect(milestoneAt(17, 'Stealth')).toMatchObject({
      base: '2-socket body armor',
      runewordId: 'stealth',
      runes: 'Tal + Eth',
      sockets: 2,
      requirement:
        '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    })
    expect(milestoneAt(24, 'Staff of Teleportation')).toMatchObject({
      slot: 'weapon-swap',
      base: 'staff with Teleport charges',
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
    expect(milestoneAt(25, 'Spirit')).toMatchObject({
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(milestoneAt(26, "Ancient's Pledge")).toMatchObject({
      base: '3-socket Kite Shield',
      runewordId: 'ancients-pledge',
      runes: 'Ral + Ort + Tal',
      sockets: 3,
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(milestoneAt(27, 'Lore')).toMatchObject({
      base: '2-socket helm',
      runewordId: 'lore',
      runes: 'Ort + Sol',
      sockets: 2,
    })
    expect(milestoneAt(27, 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(milestoneAt(29, 'Rhyme')).toMatchObject({
      base: '2-socket Bone Shield',
      runewordId: 'rhyme',
      runes: 'Shael + Eth',
      sockets: 2,
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
      optional: true,
    })
    expect(milestoneAt(32, 'Waterwalk')).toMatchObject({
      ...uniqueSetRequirement('Waterwalk'),
    })
    expect(milestoneAt(35, 'Bulwark')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'bulwark',
      runes: 'Shael + Io + Sol',
      sockets: 3,
    })
    expect(milestoneAt(35, 'Bulwark')?.requirement).toContain('Bulwark requires level 35')
    expect(milestoneAt(35, 'Insight')).toMatchObject({
      base: '4-socket Bill',
      runewordId: 'insight',
      runes: 'Ral + Tir + Tal + Sol',
      sockets: 4,
      requirement: '4-socket Bill base: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
      derived: true,
    })
    expect(milestoneAt(35, 'Insight')?.statCheck).toContain('Mercenary item')

    expect(milestoneAt(42, "Jalal's Mane")).toMatchObject({
      base: 'Totemic Mask',
      requirement:
        "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    expect(milestoneAt(45, "Trang-Oul's Claws")).toMatchObject({
      ...uniqueSetRequirement("Trang-Oul's Claws"),
    })
    expect(milestoneAt(49, 'Rain')).toMatchObject({
      base: '3-socket body armor',
      sockets: 3,
      requirement:
        '3-socket body armor base: Breast Plate 30, Ring Mail 36, Light Plate 41, Mage Plate 55 Str; Rain requires level 49',
      derived: true,
    })
    expect(milestoneAt(55, 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      runes: 'Ko + Vex + Pul + Thul',
      sockets: 4,
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(milestoneAt(59, 'Fortitude')).toMatchObject({
      base: '4-socket body armor',
      runewordId: 'fortitude',
      sockets: 4,
    })
    expect(milestoneAt(59, 'Fortitude')?.requirement).toContain(
      'Fortitude requires level 59',
    )
    expect(milestoneAt(59, 'Fortitude')?.statCheck).toContain('Mercenary item')
    expect(milestoneAt(62, 'Harlequin Crest')).toMatchObject({
      ...uniqueSetRequirement('Harlequin Crest'),
      optional: true,
    })
    expect(milestoneAt(62, "Gheed's Fortune")).toMatchObject({
      ...uniqueSetRequirement("Gheed's Fortune"),
      optional: true,
    })

    expect(milestoneAt(63, 'Beast')).toMatchObject({
      base: 'War Scepter',
      sockets: 5,
      requirement:
        'War Scepter base: 55 Str / level 0; Berserker Axe 138 Str / 59 Dex / level 64; Beast requires level 63',
      requiredStrength: 55,
    })
    expect(milestoneAt(65, 'Enigma')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      runes: 'Jah + Ith + Ber',
      sockets: 3,
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(milestoneAt(67, 'Metamorphosis')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'metamorphosis',
      runes: 'Io + Cham + Fal',
      sockets: 3,
      optional: true,
    })
    expect(milestoneAt(67, 'Metamorphosis')?.requirement).toContain(
      'Metamorphosis requires level 67',
    )
    expect(milestoneAt(70, 'Annihilus')).toMatchObject({
      ...uniqueSetRequirement('Annihilus'),
      optional: true,
    })
    expect(milestoneAt(73, 'Stormshield')).toMatchObject({
      ...uniqueSetRequirement('Stormshield'),
      optional: true,
    })
    expect(milestoneAt(74, 'Ravenlore')).toMatchObject({
      base: 'Sky Spirit',
      requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74',
      requiredStrength: 113,
      optional: true,
    })
    expect(milestoneAt(75, 'Spirit Monarch')).toMatchObject({
      base: '4-socket Monarch',
      runewordId: 'spirit',
      runes: 'Tal + Thul + Ort + Amn',
      sockets: 4,
      requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
      requiredStrength: 156,
      optional: true,
    })
    expect(milestoneAt(75, 'Bone Break')).toMatchObject({
      requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75',
    })
    expect(milestoneAt(75, 'Hellfire Torch')).toMatchObject({
      ...uniqueSetRequirement('Hellfire Torch'),
      optional: true,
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
          if (option.sockets !== undefined) {
            expect(option.sockets, `${slot.slot} ${option.item} sockets`).toBe(
              findRunewordById(option.runewordId)?.sockets,
            )
          }
        }
      }
    }
    expect(ids.size).toBeGreaterThan(0)
    for (const [id, context] of ids) assertRunewordValid(id, context)
  })
})

describe('summon-druid-sc gear guide config', () => {
  it('uses the pelt, sword and base keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which pelts, swords and gear to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    expect(guide.priorities.map((priority) => priority.name)).toEqual([
      '+Summoning Skills and +All Skills first',
      '+Dire Wolf, +Grizzly, +Raven and +Heart of Wolverine on pelts and amulets',
      'Heart of Wolverine level',
      'Faster Cast Rate to 99% then 163%',
      'Faster Hit Recovery to 63%',
      'Resistances, fire and lightning first',
      'Life, Vitality and gear attributes',
      'Damage reduction and life for Hardcore',
      'Magic Find second',
      'A Teleport source before Enigma',
      'Physical immunity tools',
      'Mercenary survivability first, then damage',
      'Cost efficiency',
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

    for (const line of guide.keep) {
      expect(line.trim(), 'keep line').not.toBe('')
      expect(line, `em-dash in keep line ${line}`).not.toContain('\u2014')
      expect(line, `quest log in keep line ${line}`).not.toMatch(/quest log/i)
    }
    const keepText = guide.keep.join('\n')
    expect(keepText).toMatch(/Druid pelts: Wolf Head 16 Str \/ level 3/)
    expect(keepText).toMatch(/2-socket non-magic body armor for Stealth/)
    expect(keepText).toMatch(/4-socket swords for Spirit: Crystal Sword 43 Str, Broad Sword 48 Str/)
    expect(keepText).toMatch(/4-socket shields: Monarch 156 Str \/ level 54 for Spirit/)
    expect(keepText).toMatch(/4-socket Flail \(41 Str \/ 35 Dex\) for Heart of the Oak/)
    expect(keepText).toMatch(/Polearms for the mercenary: Bill 95 Str/)
    expect(keepText).toMatch(/A Teleport charge staff/)
    expect(keepText).toMatch(/Runes to bank: Tal, Eth, Tir, Ral/)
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

describe('summon-druid-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, breakpoints, farms and notes', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Summon Druid/)
    expect(endgame.summary).toMatch(/respecs at level 26/)
    expect(endgame.summary).toMatch(/Heart of Wolverine/)
    expect(endgame.summary).toMatch(/Enigma/)
    expect(endgame.summarySources.length).toBeGreaterThan(0)
    assertResolvedRefs(endgame.summarySources, 'endgame summary')

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Raven')
    expect(endgame.skillPlan.currentAt75).toContain('20 Summon Dire Wolf')
    expect(endgame.skillPlan.currentAt75).toContain('20 Summon Grizzly')
    expect(endgame.skillPlan.currentAt75).toContain('12 Summon Spirit Wolf')
    expect(endgame.skillPlan.currentAt75).toContain('1 Oak Sage')
    expect(endgame.skillPlan.currentAt75).toContain('1 Werebear')
    expect(endgame.skillPlan.currentAt75).toContain('1 Maul')
    expect(endgame.skillPlan.currentAt75).toContain('1 Shock Wave')
    expect(endgame.skillPlan.currentAt75).toContain('1 Poison Creeper')
    expect(endgame.skillPlan.currentAt75).toContain('1 Carrion Vine')
    expect(endgame.skillPlan.finalTarget).toContain('costs 108 points')
    expect(endgame.skillPlan.finalTarget).toContain('fits at level 99 with 2 spare')
    expect(endgame.skillPlan.finalTarget).toMatch(/Werewolf 1 as the omitted prerequisite for Lycanthropy/)
    expect(endgame.skillPlan.finalTarget).toMatch(
      /those 2 spare points raise Lycanthropy to 3 at 110 points/,
    )
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 per difficulty')
    expect(endgame.skillPlan.remaining).toContain('finish Summon Spirit Wolf from 12 to 20 for 86 total')
    expect(endgame.skillPlan.remaining).toContain(
      'The 108-point Standard list counts Lycanthropy 1 and leaves 2 points spare at 99; those 2 spare points raise Lycanthropy from 1 to 3.',
    )
    expect(endgame.skillPlan.remaining).toMatch(/10 more stat points \(5 per difficulty\) for Vitality/)
    expect(endgame.skillPlan.differenceNote).toMatch(/omits Maul, Poison Creeper and Werewolf/)
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Maul and Poison Creeper are in the leveling plan/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(
      /Werewolf 1 is in the final target before Lycanthropy/,
    )
    expect(endgame.skillPlan.differenceNote).toMatch(/Starter variant skips Carrion Vine/)
    expect(endgame.skillPlan.sources.length).toBeGreaterThan(0)
    assertResolvedRefs(endgame.skillPlan.sources, 'endgame skill plan')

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
      assertResolvedRefs(target.sources, `stat target ${target.stat}`)
    }
    const targets = Object.fromEntries(
      endgame.statTargets.map((target) => [target.stat, target]),
    )
    expect(targets.Strength.target).toMatch(/48 for a Broad Sword Spirit base and a 47 Strength Kite Shield/)
    expect(targets.Strength.target).toMatch(/65 for Jalal's Mane, 95 for War Traveler or Aldur's Advance/)
    expect(targets.Strength.target).toMatch(/about 100 with Enigma toward a 156 Strength Spirit Monarch/)
    expect(targets.Strength.note).toMatch(/33 points for 48 total Strength/)
    expect(targets.Dexterity.target).toMatch(/Base 20 with 0 allocated points/)
    expect(targets.Dexterity.target).toMatch(/35 for a Flail Heart of the Oak or Call to Arms/)
    expect(targets.Dexterity.target).toMatch(/136 for a Phase Blade/)
    expect(targets.Dexterity.target).toMatch(/Softcore has no block target/)
    expect(targets.Vitality.target).toMatch(/342 points at level 75 for 367 total Vitality/)
    expect(targets.Vitality.note).toMatch(/33 Strength, 0 Dexterity, 342 Vitality and 0 Energy including the 5 Normal Lam Esen points/)
    expect(targets.Energy.target).toBe('Base 20 with 0 allocated points.')
    expect(targets.Energy.note).toMatch(/Insight mercenary/)

    expect(endgame.mercenary.choice).toBe('Act 2 Desert Mercenary with Might aura.')
    expect(endgame.mercenary.note).toMatch(/Insight and cheap gear first/)
    expect(endgame.mercenary.note).toMatch(/The Reaper's Toll, Fortitude and Guillaume's Face for Decrepify procs/)
    expect(endgame.mercenary.differenceNote).toMatch(/Infinity is not recommended/)
    expect(endgame.mercenary.differenceNote).toMatch(/Act 5 Frenzy mercenaries early/)
    assertResolvedRefs(endgame.mercenary.sources, 'mercenary')

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Werebear form',
      'Mercenary Jab',
    ])
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      assertResolvedRefs(breakpoint.sources, `breakpoint ${breakpoint.name}`)
    }
    const fcr = endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Faster Cast Rate (FCR)')
    expect(fcr?.target).toContain('99% FCR first, then 163%')
    expect(fcr?.note).toContain('0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163')
    const fhr = endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Faster Hit Recovery (FHR)')
    expect(fhr?.target).toContain('63% FHR breakpoint')
    expect(fhr?.note).toContain('0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456')
    const werebear = endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Werebear form')
    expect(werebear?.target).toContain('0, 7, 15, 26, 40, 63, 99 and 163')
    expect(werebear?.note).toContain('You cannot cast Teleport while shapeshifted.')
    expect(endgame.breakpoints.find((breakpoint) => breakpoint.name === 'Mercenary Jab')?.target).toBe(
      '9 frame Jab at 75% increased attack speed.',
    )

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), `${farm.id} name`).not.toBe('')
      expect(farm.target.trim(), `${farm.id} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.id} why`).not.toBe('')
      expect(farm.difficulty, `${farm.id} difficulty`).toBe('hell')
      expect(farm.fromLevel, `${farm.id} from`).toBe(75)
      expect(farm.toLevel, `${farm.id} to`).toBe(99)
      assertResolvedRefs(farm.sources, `endgame farm ${farm.id}`)
    }
    const starterFarms = endgame.farmingSpots.filter((farm) => farm.starter)
    expect(starterFarms.map((farm) => farm.name)).toEqual([
      'Mausoleum',
      'The Countess',
      'The Pit',
      'Andariel',
      'Stony Tombs',
      'Arachnid Lair',
      'Lower Kurast',
      'Mephisto',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ])
    for (const name of [
      'Ancient Tunnels',
      'Travincal',
      'Chaos Sanctuary',
      'Nihlathak',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
    ]) {
      expect(endgame.farmingSpots.map((farm) => farm.name)).toContain(name)
    }
    const baal = endgame.farmingSpots.find((farm) => farm.name === 'Baal and the Waves')
    expect(baal?.starter).not.toBe(true)

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      assertResolvedRefs(note.sources, `note ${note.title}`)
    }
    expect(endgame.notes.map((note) => note.title)).toEqual([
      'Softcore priorities',
      'Hardcore differences',
      'Leveling route',
      'Max order',
      'Spirit choice',
      'Auras and pets',
      'Werebear and Shock Wave',
      'Physical immunes',
      'Infinity and the mercenary',
      'Carrion Vine is optional',
      'Gear above level 75',
      'Small source conflicts',
    ])
    const maxOrder = endgame.notes.find((note) => note.title === 'Max order')
    expect(maxOrder?.text).toMatch(/Raven first, then Summon Dire Wolf, Summon Grizzly, Summon Spirit Wolf and Heart of Wolverine/)
    expect(maxOrder?.text).toMatch(/2021 guide and Hell playthrough preferred bear before dire wolf/)
    const omitted = endgame.notes.find((note) => note.title === 'Werebear and Shock Wave')
    expect(omitted?.text).toMatch(/One point each in Werebear, Maul and Shock Wave/)
    const physical = endgame.notes.find((note) => note.title === 'Physical immunes')
    expect(physical?.text).toMatch(/Bone Break sets physical immunes to 95% physical resistance/)
    const gearAbove = endgame.notes.find((note) => note.title === 'Gear above level 75')
    expect(gearAbove?.text).toMatch(/Aldur's Deception 76, Arachnid Mesh 80, Crown of Ages 82/)
    expect(gearAbove?.text).toMatch(/Tomb Reaver 84 and Wisp Projector 76/)
  })

  it('gives every endgame gear option a requirement, sources and budget/mid/best tiers', () => {
    const playerSlots = endgame.gear
    expect(playerSlots.map((slot) => slot.slot)).toEqual([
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

    for (const slot of [...playerSlots, ...endgame.mercenary.gear]) {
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
        assertConcreteRequirement(option.requirement, context)
        assertResolvedRefs(option.sources, context)
        if (option.runewordId) assertRunewordValid(option.runewordId, context)
      }
    }
  })

  it('uses the expected numbers and runeword requirements on key endgame options', () => {
    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Suicide Branch')).toMatchObject({
      requirement: 'Burnt Wand base: 25 Str / level 19; Suicide Branch requires level 33',
      requiredStrength: 25,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')?.requirement).toBe(
      'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
    )
    expect(endgameOption('weapon', 'Beast')).toMatchObject({
      requirement:
        'War Scepter base: 55 Str / level 0; Berserker Axe 138 Str / 59 Dex / level 64; Beast requires level 63',
      requiredStrength: 55,
    })
    expect(endgameOption('weapon', 'Blade of Ali Baba')).toMatchObject({
      requirement: 'Tulwar base: 70 Str / 42 Dex / level 25; Blade of Ali Baba requires level 35',
      requiredStrength: 70,
      requiredDexterity: 42,
    })

    expect(endgameOption('offhand', "Ancient's Pledge")?.requirement).toBe(
      "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
    )
    expect(endgameOption('offhand', 'Sanctuary')).toMatchObject({
      requirement: '3-socket Monarch base: 156 Str / level 54; Sanctuary requires level 49',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Spirit Monarch')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Spirit runes require level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: uniqueSetRequirement('Stormshield').requirement,
      requiredStrength: 156,
    })

    expect(endgameOption('helm', 'Lore')?.requirement).toContain('Lore requires level 27')
    expect(endgameOption('helm', "Jalal's Mane")).toMatchObject({
      requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    expect(endgameOption('helm', 'Metamorphosis')?.requirement).toContain(
      'Metamorphosis requires level 67',
    )
    expect(endgameOption('helm', 'Harlequin Crest')).toMatchObject({
      requirement: uniqueSetRequirement('Harlequin Crest').requirement,
      requiredStrength: 50,
    })
    expect(endgameOption('helm', 'Ravenlore')).toMatchObject({
      requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74',
      requiredStrength: 113,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: uniqueSetRequirement('Crown of Ages').requirement,
      requiredStrength: 174,
    })

    expect(endgameOption('body', 'Stealth')?.requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('body', 'Fortitude')).toBeUndefined()

    expect(endgameOption('gloves', 'Magefist')).toMatchObject({
      requirement: uniqueSetRequirement('Magefist').requirement,
      requiredStrength: 45,
    })
    expect(endgameOption('gloves', "Trang-Oul's Claws")).toMatchObject({
      requirement: uniqueSetRequirement("Trang-Oul's Claws").requirement,
      requiredStrength: 58,
    })

    expect(endgameOption('belt', 'Goldwrap')).toMatchObject({
      requirement: uniqueSetRequirement('Goldwrap').requirement,
      requiredStrength: 45,
    })
    expect(endgameOption('belt', "Verdungo's Hearty Cord")).toMatchObject({
      requirement: uniqueSetRequirement("Verdungo's Hearty Cord").requirement,
      requiredStrength: 106,
    })
    expect(endgameOption('belt', "Thundergod's Vigor")).toMatchObject({
      requirement: "War Belt base: 110 Str / level 25; Thundergod's Vigor requires level 47",
      requiredStrength: 110,
    })

    expect(endgameOption('boots', 'War Traveler')).toMatchObject({
      requirement: uniqueSetRequirement('War Traveler').requirement,
    })
    expect(endgameOption('boots', 'Sandstorm Trek')).toMatchObject({
      requirement: uniqueSetRequirement('Sandstorm Trek').requirement,
      requiredStrength: 91,
    })

    expect(endgameOption('amulet', "Mara's Kaleidoscope")).toMatchObject({
      requirement: uniqueSetRequirement("Mara's Kaleidoscope").requirement,
    })
    expect(endgameOption('ring', 'The Stone of Jordan')).toMatchObject({
      requirement: uniqueSetRequirement('Stone of Jordan').requirement,
    })
    expect(endgameOption('charms', 'Bone Break')).toMatchObject({
      requirement: 'Charm: no Strength or Dexterity requirement; Bone Break requires level 75',
    })
    expect(endgameOption('charms', "Gheed's Fortune")).toMatchObject({
      requirement: uniqueSetRequirement("Gheed's Fortune").requirement,
    })
    expect(endgameOption('charms', 'Hellfire Torch')).toMatchObject({
      requirement: uniqueSetRequirement('Hellfire Torch').requirement,
    })
    expect(endgameOption('charms', 'Annihilus')).toMatchObject({
      requirement: uniqueSetRequirement('Annihilus').requirement,
    })

    expect(endgameOption('weapon-swap', 'Staff of Teleportation')).toMatchObject({
      requirement: 'No Str or Dex requirement; shop staves need level 24 for Teleport charges',
    })
    expect(endgameOption('weapon-swap', "Naj's Puzzler")).toMatchObject({
      requirement: "Elder Staff base: 44 Str / 37 Dex; Naj's Puzzler requires level 78",
      requiredStrength: 44,
      requiredDexterity: 37,
    })
    expect(endgameOption('weapon-swap', 'Call to Arms')).toMatchObject({
      requirement: 'Flail base: 41 Str / 35 Dex; Call to Arms requires level 57',
      requiredStrength: 41,
      requiredDexterity: 35,
    })

    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      requirement: '4-socket Bill base: 95 Str / level 25; Insight requires level 27',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Hustle')).toMatchObject({
      requirement: '3-socket Bill base: 95 Str / level 25; Hustle requires level 39',
      requiredStrength: 95,
    })
    expect(endgameOption('merc-weapon', 'Obedience')).toMatchObject({
      requirement: 'Thresher base: 152 Str / 118 Dex / level 53; Obedience requires level 41',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Lawbringer')).toMatchObject({
      requirement: 'Phase Blade base: 25 Str / 136 Dex / level 54; Lawbringer requires level 43',
      requiredStrength: 25,
      requiredDexterity: 136,
    })
    expect(endgameOption('merc-weapon', "The Reaper's Toll")).toMatchObject({
      requirement: "Thresher base: 152 Str / 118 Dex / level 53; The Reaper's Toll requires level 75",
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Pride')).toMatchObject({
      requirement: '4-socket Thresher base: 152 Str / 118 Dex / level 53; Pride requires level 67',
      requiredStrength: 152,
      requiredDexterity: 118,
    })
    expect(endgameOption('merc-weapon', 'Tomb Reaver')).toMatchObject({
      requirement: 'Cryptic Axe base: 165 Str / 103 Dex / level 59; Tomb Reaver requires level 84',
      requiredStrength: 165,
      requiredDexterity: 103,
    })
    expect(endgameOption('merc-armor', 'Fortitude')?.requirement).toContain(
      'Fortitude requires level 59',
    )
    expect(endgameOption('merc-helm', 'Bulwark')?.requirement).toContain(
      'Bulwark requires level 35',
    )
    expect(endgameOption('merc-helm', "Guillaume's Face")).toMatchObject({
      requirement: "Winged Helm base: 115 Str / level 25; Guillaume's Face requires level 34",
      requiredStrength: 115,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: uniqueSetRequirement("Andariel's Visage").requirement,
      requiredStrength: 102,
    })
  })

  it('resolves every endgame source and gear-guide source onto the endgame page', () => {
    const pageKeys = new Set(endgamePage.sources.map(refKey))
    for (const ref of [
      ...endgame.summarySources,
      ...endgame.skillPlan.sources,
      ...endgame.statTargets.flatMap((target) => target.sources),
      ...endgame.gear.flatMap((slot) => slot.options.flatMap((option) => option.sources)),
      ...endgame.mercenary.sources,
      ...endgame.mercenary.gear.flatMap((slot) =>
        slot.options.flatMap((option) => option.sources),
      ),
      ...endgame.breakpoints.flatMap((breakpoint) => breakpoint.sources),
      ...endgame.farmingSpots.flatMap((farm) => farm.sources),
      ...endgame.notes.flatMap((note) => note.sources),
      ...endgamePage.gearGuide.priorities.flatMap((priority) => priority.sources),
      ...endgamePage.gearGuide.keepSources,
    ]) {
      expect(pageKeys.has(refKey(ref)), `endgame page source ${refKey(ref)}`).toBe(true)
    }
  })
})
