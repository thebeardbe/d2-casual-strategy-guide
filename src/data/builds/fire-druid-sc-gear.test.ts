import { describe, expect, it } from 'vitest'
import {
  findBuildById,
  resolveBuildEndgame,
  resolveBuildLevel,
  resolveGearGuide,
} from './index'
import { baseRequirement, formatItemRequirement, ITEM_REQUIREMENTS } from './itemRequirements'
import { uniqueSetRequirement } from './uniqueSetRequirements'
import { findRunewordById } from '../runes/runewords'
import type { CharacterBuild } from './types'

function requireFireDruid(): CharacterBuild {
  const build = findBuildById('fire-druid-sc')
  if (!build) throw new Error('Missing fire-druid-sc build')
  return build
}

const build = requireFireDruid()
const sourceById = new Map(build.sources.map((source) => [source.id, source]))
const pages = Array.from({ length: build.lastLevel }, (_, index) =>
  resolveBuildLevel(build, index + 1),
)
const endgamePage = resolveBuildEndgame(build)
const endgame = endgamePage.endgame

function endgameOption(slotId: string, item: string) {
  const slots = [...endgame.gear, ...endgame.mercenary.gear]
  return slots
    .find((slot) => slot.slot === slotId)
    ?.options.find((option) => option.item === item)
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

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap(collectStrings)
  }
  return []
}

describe('fire-druid-sc item requirements', () => {
  it('holds the d2data numbers used by the gear plan', () => {
    expect(ITEM_REQUIREMENTS['Crystal Sword']).toMatchObject({ reqstr: 43, reqdex: 0 })
    expect(ITEM_REQUIREMENTS['Broad Sword']).toMatchObject({ reqstr: 48 })
    expect(ITEM_REQUIREMENTS['Long Sword']).toMatchObject({ reqstr: 55, reqdex: 39 })
    expect(ITEM_REQUIREMENTS['Kite Shield']).toMatchObject({ reqstr: 47 })
    expect(ITEM_REQUIREMENTS['Monarch']).toMatchObject({ reqstr: 156, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Mage Plate']).toMatchObject({ reqstr: 55, levelreq: 25 })
    expect(ITEM_REQUIREMENTS['Flail']).toMatchObject({ reqstr: 41, reqdex: 35 })
    expect(ITEM_REQUIREMENTS['Phase Blade']).toMatchObject({ reqstr: 25, reqdex: 136, levelreq: 54 })
    expect(ITEM_REQUIREMENTS['Giant Thresher']).toMatchObject({
      reqstr: 188,
      reqdex: 140,
      levelreq: 66,
    })

    expect(formatItemRequirement('Crystal Sword')).toBe('43 Str')
    expect(formatItemRequirement('Monarch')).toBe('156 Str / level 54')
    expect(formatItemRequirement('Flail')).toBe('41 Str / 35 Dex')
    expect(baseRequirement('4-socket Crystal Sword')).toEqual({
      requirement: '43 Str',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(baseRequirement('4-socket Monarch')).toEqual({
      requirement: '156 Str / level 54',
      requiredStrength: 156,
      requiredDexterity: 0,
    })
  })
})

describe('fire-druid-sc gear milestones and stat checks', () => {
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
      expect(resolved.statCheck?.trim(), `${context} statCheck`).not.toBe('')
      expect(resolved.sources.length, `${context} sources`).toBeGreaterThan(0)
      expect(
        /\d/.test(resolved.requirement) || /no (?:str|strength)/i.test(resolved.requirement),
        `${context} numeric or zero requirement`,
      ).toBe(true)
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
      if (resolved.runewordId) assertRunewordAvailable(resolved.runewordId, context)
    }
  })

  it('resolves key milestones from the d2data base values', () => {
    expect(milestoneAt(17, 'Stealth')?.requirement).toBe(
      '2-socket body armor: Base varies: Quilted 12, Leather 15, Hard Leather 20, Studded 27, Ring Mail 36 Str; Stealth requires level 17',
    )
    expect(milestoneAt(19, 'Leaf')).toMatchObject({
      base: 'Short Staff',
      runewordId: 'leaf',
      requirement: 'Short Staff base: No Str or Dex requirement; Leaf requires level 19',
      requiredStrength: 0,
      requiredDexterity: 0,
    })
    expect(milestoneAt(21, "Ancient's Pledge")).toMatchObject({
      runewordId: 'ancients-pledge',
      requirement: "3-socket Kite Shield base: 47 Str; Ancient's Pledge requires level 21",
      requiredStrength: 47,
    })
    expect(milestoneAt(25, 'Spirit')).toMatchObject({
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
      requiredDexterity: 0,
    })
    expect(milestoneAt(25, 'Spirit (endgame goal)')).toMatchObject({
      base: '4-socket Monarch',
      requirement: 'Monarch base: 156 Str / level 54; Spirit requires level 25',
      requiredStrength: 156,
      optional: true,
    })
    expect(milestoneAt(27, 'Lore')).toMatchObject({
      base: '2-socket Antlers',
      requirement: 'Antlers base: 24 Str / level 12; Lore requires level 27',
      requiredStrength: 24,
    })
    expect(milestoneAt(29, 'Rhyme')).toMatchObject({
      requirement: '2-socket Bone Shield base: 25 Str; Rhyme requires level 29',
      requiredStrength: 25,
      optional: true,
    })
    expect(milestoneAt(42, "Jalal's Mane")).toMatchObject({
      requirement: "Totemic Mask base: 65 Str / level 41; Jalal's Mane requires level 42",
      requiredStrength: 65,
    })
    expect(milestoneAt(55, 'Heart of the Oak')).toMatchObject({
      base: 'Flail',
      runewordId: 'heart-of-the-oak',
      requirement: 'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
      requiredStrength: 41,
      requiredDexterity: 35,
    })
    expect(milestoneAt(55, 'Flickering Flame')).toMatchObject({
      base: '3-socket helm',
      runewordId: 'flickering-flame',
    })
    expect(milestoneAt(55, 'Flickering Flame')?.requirement).toContain(
      'Flickering Flame requires level 55',
    )
    expect(milestoneAt(65, 'Enigma')).toMatchObject({
      base: 'Mage Plate',
      runewordId: 'enigma',
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(milestoneAt(66, 'Infinity')).toMatchObject({
      requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63',
      requiredStrength: 188,
      requiredDexterity: 140,
    })
    expect(milestoneAt(74, 'Ravenlore')).toMatchObject({
      requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74',
      requiredStrength: 113,
    })
    expect(milestoneAt(75, 'Flame Rift sunder charm')).toMatchObject({
      requirement: 'Charm: 0 Str / 0 Dex; Flame Rift requires level 75',
      statCheck: 'Charms have no Strength or Dexterity requirement.',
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
    for (const [id, context] of ids) assertRunewordAvailable(id, context)
  })
})

describe('fire-druid-sc gear guide config', () => {
  it('uses the pelt, staff and base keep guide with valid priorities, keep list and sources', () => {
    const guide = build.gearGuide
    expect(guide.title).toBe('What makes gear good')
    expect(guide.hint.trim()).not.toBe('')
    expect(guide.intro.trim()).not.toBe('')
    expect(guide.keepTitle).toBe('Which pelts, staves and bases to keep')
    expect(guide.keepIntro.trim()).not.toBe('')
    expect(guide.priorities.length).toBeGreaterThan(0)
    expect(guide.keep.length).toBeGreaterThan(0)
    expect(guide.keepSources.length).toBeGreaterThan(0)

    const priorityNames = guide.priorities.map((priority) => priority.name)
    for (const name of [
      '+ to skills first',
      '-enemy fire resistance',
      '+% fire skill damage',
      'Strength only to unlock gear',
      'Dexterity only for gear or block',
      'Life and Oak Sage scaling',
      'Resistances to 75 in Hell',
      'FCR to a useful breakpoint',
      'Faster Hit Recovery',
      'Mana sustain',
      'Magic Find on farming swaps',
      'Fire-immunity tools',
      'Cheap bases and socket guarantees',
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
    expect(keepText).toMatch(/Short Staff, Long Staff and Battle Staff/)
    expect(keepText).toMatch(/Keep any pelt with \+Fissure, \+Firestorm, \+Volcano, \+Armageddon, \+Oak Sage or \+Grizzly/)
    expect(keepText).toMatch(/Monarch 156 Strength and level 54/)
    expect(keepText).toMatch(/Unique and set keepers: Jalal's Mane/)
    expect(keepText).toMatch(/Ravenlore \(113 Strength, level 74\)/)
    expect(keepText).toMatch(/Stormshield \(156 Strength, level 73\)/)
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

describe('fire-druid-sc endgame completeness', () => {
  it('fills the skill plan, stat targets, mercenary, breakpoints, farms and notes', () => {
    expect(endgame.summary.trim()).not.toBe('')
    expect(endgame.summary).toMatch(/Fissure/i)
    expect(endgame.summary).toMatch(/Infinity/i)
    expect(endgame.summarySources.length).toBeGreaterThan(0)

    expect(endgame.skillPlan.currentAt75).toContain('78 points spent')
    expect(endgame.skillPlan.currentAt75).toContain('20 Firestorm')
    expect(endgame.skillPlan.currentAt75).toContain('20 Fissure')
    expect(endgame.skillPlan.currentAt75).toContain('20 Volcano')
    expect(endgame.skillPlan.currentAt75).toContain('12 Armageddon')
    expect(endgame.skillPlan.currentAt75).toContain('1 Molten Boulder')
    expect(endgame.skillPlan.currentAt75).toContain('1 Raven')
    expect(endgame.skillPlan.currentAt75).toContain('1 Oak Sage')
    expect(endgame.skillPlan.currentAt75).toContain('1 Spirit Wolf')
    expect(endgame.skillPlan.currentAt75).toContain('1 Dire Wolf')
    expect(endgame.skillPlan.currentAt75).toContain('1 Grizzly')
    expect(endgame.skillPlan.finalTarget).toContain('86-point planner Starter tree')
    expect(endgame.skillPlan.finalTarget).toContain('20 Armageddon')
    expect(endgame.skillPlan.finalTarget).toMatch(/max Oak Sage last/)
    expect(endgame.skillPlan.finalTarget).toMatch(/Cyclone Armor/)
    expect(endgame.skillPlan.remaining).toContain('8 Nightmare and Hell quest skill points')
    expect(endgame.skillPlan.remaining).toContain('4 in Nightmare and 4 in Hell')
    expect(endgame.skillPlan.remaining).toContain('12 to 20 for 86 total')
    expect(endgame.skillPlan.remaining).toContain('10 Nightmare and Hell Lam Esen stat points')
    expect(endgame.skillPlan.remaining).toContain('5 per difficulty')
    expect(endgame.skillPlan.remaining).toContain('Vitality')
    expect(endgame.skillPlan.differenceNote).toMatch(/Molten Boulder fourth and Armageddon fifth/)
    expect(endgame.skillPlan.differenceNote).toMatch(/Pure fire needs no respec/)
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
    expect(targets.Strength.target).toContain('60 total at level 75 with 45 allocated plus base 15')
    expect(targets.Strength.target).toContain('156 only for a Monarch')
    expect(targets.Dexterity.target).toContain('Base 20 with 0 allocated points')
    expect(targets.Dexterity.target).toContain('15 points for 35')
    expect(targets.Vitality.target).toContain('330 allocated for 355 total')
    expect(targets.Vitality.target).toContain('340 allocated at endgame, for 365 total')
    expect(targets.Energy.target).toBe('Base 20 with 0 allocated points.')

    for (const slotId of [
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
    ]) {
      expect(
        endgame.gear.some((slot) => slot.slot === slotId),
        `player gear slot ${slotId}`,
      ).toBe(true)
    }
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
        expect(option.sources.length, `${context} sources`).toBeGreaterThan(0)
      }
    }

    expect(endgameOption('weapon', 'Spirit')).toMatchObject({
      base: '4-socket Crystal Sword',
      runewordId: 'spirit',
      requirement: '4-socket Crystal Sword base: 43 Str; Spirit requires level 25',
      requiredStrength: 43,
    })
    expect(endgameOption('weapon', 'Heart of the Oak')?.requirement).toBe(
      'Flail base: 41 Str / 35 Dex; Heart of the Oak requires level 55',
    )
    expect(endgameOption('offhand', 'Spirit (Monarch)')).toMatchObject({
      requirement: '4-socket Monarch base: 156 Str; Spirit requires level 25',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Phoenix (Monarch)')).toMatchObject({
      requirement: 'Monarch base: 156 Str / level 54; Phoenix requires level 65',
      requiredStrength: 156,
    })
    expect(endgameOption('offhand', 'Stormshield')).toMatchObject({
      requirement: uniqueSetRequirement('Stormshield').requirement,
      requiredStrength: 156,
    })
    expect(endgameOption('helm', 'Ravenlore')).toMatchObject({
      requirement: 'Sky Spirit base: 113 Str / level 62; Ravenlore requires level 74',
      requiredStrength: 113,
    })
    expect(endgameOption('helm', 'Crown of Ages')).toMatchObject({
      requirement: uniqueSetRequirement('Crown of Ages').requirement,
      requiredStrength: 174,
    })
    expect(endgameOption('body', 'Enigma')).toMatchObject({
      requirement: 'Mage Plate base: 55 Str; Enigma requires level 65',
      requiredStrength: 55,
    })
    expect(endgameOption('merc-weapon', 'Insight')).toMatchObject({
      base: 'Partizan',
      requirement: 'Partizan base: 113 Str / 67 Dex; Insight requires level 27',
      requiredStrength: 113,
      requiredDexterity: 67,
    })
    expect(endgameOption('merc-weapon', 'Infinity')).toMatchObject({
      requirement: 'Giant Thresher base: 188 Str / 140 Dex / level 66; Infinity requires level 63',
      requiredStrength: 188,
      requiredDexterity: 140,
    })
    expect(endgameOption('merc-armor', 'Fortitude')).toMatchObject({
      requirement: 'Sacred Armor base: 232 Str / level 66; Fortitude requires level 59',
      requiredStrength: 232,
    })
    expect(endgameOption('merc-helm', "Andariel's Visage")).toMatchObject({
      requirement: uniqueSetRequirement("Andariel's Visage").requirement,
      requiredStrength: 102,
    })

    expect(endgame.mercenary.choice).toBe(
      'Act 2 Desert Mercenary with Might or Holy Freeze aura.',
    )
    expect(endgame.mercenary.note).toMatch(/Insight, Treachery and Bulwark/)
    expect(endgame.mercenary.differenceNote).toMatch(/Might with Infinity/)
    expect(endgame.mercenary.sources.length).toBeGreaterThan(0)

    expect(endgame.breakpoints.map((breakpoint) => breakpoint.name)).toEqual([
      'Faster Cast Rate (FCR)',
      'Faster Hit Recovery (FHR)',
      'Faster Block Rate (FBR)',
      'Cast delays',
    ])
    const breakpoints = Object.fromEntries(
      endgame.breakpoints.map((breakpoint) => [breakpoint.name, breakpoint]),
    )
    expect(breakpoints['Faster Cast Rate (FCR)'].target).toContain('99%')
    expect(breakpoints['Faster Cast Rate (FCR)'].note).toContain(
      '0, 4, 10, 11, 19, 30, 46, 63, 68, 99, 142 and 163',
    )
    expect(breakpoints['Faster Hit Recovery (FHR)'].target).toContain('At least 29% FHR')
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toContain(
      '0, 3, 7, 13, 19, 29, 42, 63, 99, 174 and 456',
    )
    expect(breakpoints['Faster Hit Recovery (FHR)'].note).toContain(
      '0, 5, 10, 16, 26, 39, 56, 86, 152 and 377',
    )
    expect(breakpoints['Faster Block Rate (FBR)'].note).toContain(
      '0, 6, 13, 20, 32, 52 and 86',
    )
    expect(breakpoints['Cast delays'].target).toBe(
      'Firestorm 0.6s, Molten Boulder 2s, Fissure 2s, Volcano 4s, Armageddon 6s and Hurricane 6s.',
    )
    for (const breakpoint of endgame.breakpoints) {
      expect(breakpoint.target.trim(), `${breakpoint.name} target`).not.toBe('')
      expect(breakpoint.note.trim(), `${breakpoint.name} note`).not.toBe('')
      expect(breakpoint.sources.length, `${breakpoint.name} sources`).toBeGreaterThan(0)
    }

    expect(endgame.farmingSpots.length).toBeGreaterThan(0)
    for (const farm of endgame.farmingSpots) {
      expect(farm.name.trim(), 'farm name').not.toBe('')
      expect(farm.target.trim(), `${farm.name} target`).not.toBe('')
      expect(farm.why.trim(), `${farm.name} why`).not.toBe('')
      expect(farm.sources.length, `${farm.name} sources`).toBeGreaterThan(0)
      expect(farm.fromLevel).toBe(75)
      expect(farm.toLevel).toBe(99)
    }
    const starterFarms = endgame.farmingSpots
      .filter((farm) => farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'Mausoleum',
      'The Countess',
      'Andariel',
      'The Secret Cow Level',
      'Stony Tomb',
      'Flayer Jungle',
      'Lower Kurast',
      'Eldritch the Rectifier',
      'Shenk the Overseer',
      'Pindleskin',
    ]) {
      expect(starterFarms, `starter farm ${name}`).toContain(name)
    }
    const nonStarterFarms = endgame.farmingSpots
      .filter((farm) => !farm.starter)
      .map((farm) => farm.name)
    for (const name of [
      'Mephisto',
      'Ancient Tunnels',
      'The Summoner',
      "Tal Rasha's Tombs",
      'Sewers',
      'Drifter Cavern',
      'Nihlathak',
      'Icy Cellar',
      'Worldstone Keep and Throne of Destruction',
      'Baal and the Waves',
      'Ubers (Pandemonium)',
    ]) {
      expect(nonStarterFarms, `endgame farm ${name}`).toContain(name)
    }
    const hellMephisto = endgame.farmingSpots.find((farm) => farm.name === 'Mephisto')
    expect(hellMephisto?.note).toMatch(/does not mark Mephisto as Starter/)

    expect(endgame.notes.length).toBeGreaterThan(0)
    for (const note of endgame.notes) {
      expect(note.title.trim(), 'note title').not.toBe('')
      expect(note.text.trim(), `${note.title} text`).not.toBe('')
      expect(note.sources.length, `${note.title} sources`).toBeGreaterThan(0)
    }
    const noteTitles = endgame.notes.map((note) => note.title)
    for (const title of [
      'Armageddon before Molten Boulder',
      'Block is optional on Softcore',
      'Mercenary aura conflict',
      'Magic Find variant',
      'Mephisto Starter status',
      'Pure fire versus wind in Hell',
      'Hardcore differences',
      'Cyclone Armor and summons',
      'No respec needed',
    ]) {
      expect(noteTitles, `endgame note ${title}`).toContain(title)
    }
  })

  it('keeps endgame gear, farms and notes phrasing free of placeholders and em-dashes', () => {
    const strings = collectStrings({ endgame, gearGuide: build.gearGuide })
    for (const text of new Set(strings)) {
      const context = JSON.stringify(text)
      expect(text, `tooltip placeholder in ${context}`).not.toMatch(/check the item tooltip/i)
      expect(text, `unpinned base in ${context}`).not.toMatch(/No single base is pinned/i)
      expect(text, `quest log in ${context}`).not.toMatch(/quest log/i)
      expect(text, `em-dash in ${context}`).not.toContain('\u2014')
      expect(text, `internal mode wording in ${context}`).not.toMatch(
        /mode\s*['"](?:softcore|hardcore)['"]/i,
      )
    }
  })
})
